"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type AnalyticsChartsProps = {
  data: { label: string; views: number }[];
};

export function AnalyticsCharts({ data }: AnalyticsChartsProps) {
  const total = data.reduce((sum, point) => sum + point.views, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile views</CardTitle>
        <CardDescription>
          Last 7 days · {total.toLocaleString()} {total === 1 ? "view" : "views"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className="h-[260px] w-full"
          role="img"
          aria-label={`Bar chart showing daily profile views over the last 7 days. Total: ${total.toLocaleString()} views.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                dy={6}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={40}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--accent))" }}
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid hsl(var(--border))",
                  background: "hsl(var(--popover))",
                  color: "hsl(var(--popover-foreground))",
                  fontSize: 12,
                  boxShadow: "0 8px 24px -12px rgb(0 0 0 / 0.25)",
                }}
              />
              <Bar
                dataKey="views"
                name="Profile views"
                fill="hsl(var(--primary))"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Views are counted anonymously. No IP addresses, cookies, or user
          agents are stored, and your own visits are excluded.
        </p>
      </CardContent>
    </Card>
  );
}
