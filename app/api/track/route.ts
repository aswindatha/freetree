import { cookies } from "next/headers";

import { createAdminClient } from "@/lib/supabase/admin";
import { isUuid, rateLimit } from "@/lib/rate-limit";

export const runtime = "edge";

type TrackPayload = {
  type?: unknown;
  id?: unknown;
};

// Keep bodies tiny: a legitimate payload is well under 200 bytes. Anything
// larger is abuse or a mistake and is rejected before we parse JSON.
const MAX_BODY_BYTES = 1024;
// Generous enough for real traffic bursts, tight enough to stop flooding.
const RATE_LIMIT_PER_MINUTE = 120;

function noContent() {
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}

/** Best-effort visitor identity for the rate limiter (never persisted). */
function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

/**
 * Reads the lightweight owner marker written by middleware while the dashboard
 * is open. Using this cookie avoids validating auth tokens (and potentially
 * rotating refresh tokens) on every public profile view.
 */
function getViewerId(): string | null {
  try {
    return cookies().get("ft-viewer")?.value ?? null;
  } catch {
    return null;
  }
}

/**
 * Anonymous tracking endpoint. Uses the service-role key so public visitors can
 * insert rows even though RLS deliberately blocks direct inserts. Returns 204
 * for every outcome so analytics failures are invisible to honest visitors.
 */
export async function POST(request: Request) {
  try {
    // Throttle per IP before doing any parsing or database work.
    const { ok } = rateLimit(`track:${clientIp(request)}`, RATE_LIMIT_PER_MINUTE, 60_000);
    if (!ok) return noContent();

    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > MAX_BODY_BYTES) return noContent();

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return noContent();

    let payload: TrackPayload | null = null;
    try {
      payload = JSON.parse(raw) as TrackPayload;
    } catch {
      return noContent();
    }
    if (!payload) return noContent();

    const { type, id } = payload;
    if ((type !== "view" && type !== "click") || !isUuid(id)) {
      return noContent();
    }

    const countryHeader =
      request.headers.get("x-vercel-ip-country") ??
      request.headers.get("cf-ipcountry") ??
      "";
    const country = /^[A-Za-z]{2}$/.test(countryHeader)
      ? countryHeader.toUpperCase()
      : null;

    const admin = createAdminClient();

    if (type === "view") {
      const { data: profile } = await admin
        .from("profiles")
        .select("id, user_id")
        .eq("id", id)
        .maybeSingle();

      if (!profile) return noContent();

      const viewerId = getViewerId();
      if (viewerId && viewerId === profile.user_id) {
        return noContent();
      }

      await admin
        .from("profile_views")
        .insert({ profile_id: profile.id, country });
    } else {
      const { data: link } = await admin
        .from("links")
        .select("id, profile_id")
        .eq("id", id)
        .maybeSingle();

      if (!link) return noContent();

      await admin
        .from("link_clicks")
        .insert({ link_id: link.id, profile_id: link.profile_id, country });
    }
  } catch {
    // Swallow every error: visitors should never see analytics failures.
  }

  return noContent();
}
