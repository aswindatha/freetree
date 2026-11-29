/**
 * Lightweight health-check endpoint.
 *
 * Deployed uptime monitors, container orchestrators, and Vercel status checks
 * can hit this route to confirm the Next.js server is responding. It
 * intentionally does NOT touch the database — a transient Supabase blip should
 * not mark the whole app as unhealthy from an infrastructure perspective.
 *
 * Set CHECK_DB=1 in the environment to also verify Supabase connectivity.
 */
export const runtime = "edge";
export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/admin";

const VERSION = "1.0.0";

export async function GET() {
  const body: Record<string, unknown> = {
    status: "ok",
    version: VERSION,
    timestamp: new Date().toISOString(),
  };

  if (process.env.CHECK_DB === "1") {
    try {
      const supabase = createAdminClient();
      const { error } = await supabase.from("profiles").select("id").limit(1);
      body.db = error ? "unreachable" : "ok";
      if (error) body.status = "degraded";
    } catch {
      body.db = "unreachable";
      body.status = "degraded";
    }
  }

  const statusCode = body.status === "ok" ? 200 : 503;

  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
