/**
 * GET /api/username-check?username=foo
 *
 * Returns { available: boolean } for a single username. Used by the SetupForm
 * and SettingsForm for live availability feedback without submitting the form.
 *
 * Edge-safe: uses the anon key so RLS governs visibility. Rate-limited per IP
 * to prevent enumeration attacks (e.g. scraping to find short usernames).
 */
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { isReservedUsername } from "@/lib/reserved-usernames";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "edge";

const USERNAME_RE = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

export async function GET(request: Request) {
  // 30 checks per minute per IP — enough for a real user filling a form.
  const { ok, retryAfter } = rateLimit(`uname:${clientIp(request)}`, 30, 60_000);
  if (!ok) {
    return NextResponse.json(
      { error: "Too many requests", retryAfter },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const { searchParams } = new URL(request.url);
  const raw = (searchParams.get("username") ?? "").trim().toLowerCase();

  if (!USERNAME_RE.test(raw)) {
    return NextResponse.json({
      available: false,
      reason: "invalid_format",
    });
  }

  if (isReservedUsername(raw)) {
    return NextResponse.json({
      available: false,
      reason: "reserved",
    });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    // Can't verify without Supabase — fail open and let the form submission
    // handle the real check server-side.
    return NextResponse.json({ available: true });
  }

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", raw)
      .maybeSingle();

    return NextResponse.json({
      available: !data,
      ...(data ? { reason: "taken" } : {}),
    });
  } catch {
    // If the check fails, be optimistic — the server action will re-verify.
    return NextResponse.json({ available: true });
  }
}
