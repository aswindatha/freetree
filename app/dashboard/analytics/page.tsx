import { redirect } from "next/navigation";
import { Download, Eye, MousePointerClick } from "lucide-react";

import { AnalyticsCharts } from "@/components/AnalyticsCharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSessionProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Analytics",
};

type DailyRow = { day: string; views: number };
type ClickCountRow = { link_id: string; clicks: number };

export default async function AnalyticsPage() {
  const { supabase, user, profile } = await getSessionProfile();

  if (!user) {
    redirect("/login");
  }

  if (!profile) {
    redirect("/dashboard/setup");
  }

  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - 6);

  const [viewsCount, clicksCount, dailyViews, linksResult, clickCounts] =
    await Promise.all([
      supabase
        .from("profile_views")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", profile.id),
      supabase
        .from("link_clicks")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", profile.id),
      supabase.rpc("get_daily_views", {
        profile_uuid: profile.id,
        since_date: since.toISOString(),
      }),
      supabase
        .from("links")
        .select("id, title, is_active")
        .eq("profile_id", profile.id),
      supabase.rpc("get_link_click_counts", { profile_uuid: profile.id }),
    ]);

  const dailyRows = (dailyViews.data as DailyRow[] | null) ?? [];
  const dailyMap = new Map(
    dailyRows.map((row) => [String(row.day), Number(row.views) || 0]),
  );

  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(since);
    date.setUTCDate(since.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return {
      label: date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      views: dailyMap.get(key) ?? 0,
    };
  });

  const counts = new Map(
    ((clickCounts.data as ClickCountRow[] | null) ?? []).map((row) => [
      row.link_id,
      Number(row.clicks) || 0,
    ]),
  );

  const linkRows = (
    (linksResult.data as { id: string; title: string; is_active: boolean }[] | null) ??
    []
  )
    .map((link) => ({
      id: link.id,
      title: link.title,
      isActive: link.is_active,
      clicks: counts.get(link.id) ?? 0,
    }))
    .sort((a, b) => b.clicks - a.clicks);

  const maxClicks = Math.max(1, ...linkRows.map((row) => row.clicks));
  const totalViews = viewsCount.count ?? 0;
  const totalClicks = clicksCount.count ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quiet numbers, no surveillance. Your own visits are not counted.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild className="shrink-0">
          <a href="/api/analytics/export" download>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </a>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total profile views
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight">
              {totalViews.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              All time, excluding visits from your account.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total link clicks
            </CardTitle>
            <MousePointerClick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight">
              {totalClicks.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Every tap on a link button, all time.
            </p>
          </CardContent>
        </Card>
      </div>

      <AnalyticsCharts data={chartData} />

      <Card>
        <CardHeader>
          <CardTitle>Clicks by link</CardTitle>
          <CardDescription>All-time clicks, sorted by popularity.</CardDescription>
        </CardHeader>
        <CardContent>
          {linkRows.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Add a link to start collecting clicks.
            </p>
          ) : (
            <div className="space-y-4">
              {linkRows.map((row) => (
                <div key={row.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-medium">{row.title}</span>
                      {!row.isActive && (
                        <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                          Hidden
                        </Badge>
                      )}
                    </div>
                    <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                      {row.clicks.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.max(2, (row.clicks / maxClicks) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
