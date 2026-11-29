/**
 * CSV analytics export.
 *
 * GET /api/analytics/export
 *
 * Returns two sections in a single CSV file:
 *   1. Daily view counts (last 90 days)
 *   2. Per-link click totals (all time)
 *
 * Requires an authenticated session. Returns 401 for anonymous callers.
 * The filename is derived from the username so it's immediately identifiable
 * in a downloads folder.
 */
import { NextResponse } from "next/server";

import { getSessionProfile } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type DailyRow = { day: string; views: number };
type ClickRow = { link_id: string; clicks: number };
type LinkRow = { id: string; title: string; url: string };

function escapeCsv(value: string): string {
  // Quote a field if it contains a comma, quote, or newline.
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { profile } = await getSessionProfile();

  if (!profile) {
    return NextResponse.json(
      { error: "Create your profile before exporting analytics." },
      { status: 404 },
    );
  }

  // 90-day window covers a useful period without being overwhelming.
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 89);
  since.setUTCHours(0, 0, 0, 0);

  const [dailyResult, linksResult, clickCountsResult] = await Promise.all([
    supabase.rpc("get_daily_views", {
      profile_uuid: profile.id,
      since_date: since.toISOString(),
    }),
    supabase
      .from("links")
      .select("id, title, url")
      .eq("profile_id", profile.id),
    supabase.rpc("get_link_click_counts", { profile_uuid: profile.id }),
  ]);

  const rows: string[][] = [];

  // Section header: profile metadata
  rows.push(["# FreeTree Analytics Export"]);
  rows.push(["Username", escapeCsv(profile.username)]);
  rows.push(["Exported at", new Date().toISOString()]);
  rows.push(["Window", "Last 90 days"]);
  rows.push([]);

  // Section 1: Daily views
  rows.push(["Daily Profile Views"]);
  rows.push(["Date", "Views"]);

  const dailyData = (dailyResult.data as DailyRow[] | null) ?? [];
  const dailyMap = new Map(
    dailyData.map((r) => [String(r.day).slice(0, 10), Number(r.views) || 0]),
  );

  for (let i = 0; i < 90; i++) {
    const d = new Date(since);
    d.setUTCDate(since.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    rows.push([key, String(dailyMap.get(key) ?? 0)]);
  }

  rows.push([]);

  // Section 2: Link click totals
  rows.push(["Link Click Totals (All Time)"]);
  rows.push(["Link Title", "URL", "Clicks"]);

  const links = (linksResult.data as LinkRow[] | null) ?? [];
  const clickCounts = new Map(
    ((clickCountsResult.data as ClickRow[] | null) ?? []).map((r) => [
      r.link_id,
      Number(r.clicks) || 0,
    ]),
  );

  const sorted = [...links].sort(
    (a, b) => (clickCounts.get(b.id) ?? 0) - (clickCounts.get(a.id) ?? 0),
  );

  for (const link of sorted) {
    rows.push([
      escapeCsv(link.title),
      escapeCsv(link.url),
      String(clickCounts.get(link.id) ?? 0),
    ]);
  }

  const csv = rows
    .map((row) => (row.length === 0 ? "" : row.join(",")))
    .join("\r\n");

  const filename = `freetree-${profile.username}-analytics-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
