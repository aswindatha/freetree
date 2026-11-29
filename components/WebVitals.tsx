"use client";

import { useReportWebVitals } from "next/web-vitals";

/**
 * Reports Core Web Vitals (LCP, FCP, CLS, INP, TTFB) in production.
 *
 * Metrics are logged to `console.debug` by default. Wire them to your own
 * analytics sink (Vercel Speed Insights, Sentry, Datadog, etc.) by replacing
 * the callback body. Mount once inside the root layout.
 *
 * In development the hook is a no-op so the console stays clean.
 */
export function WebVitals() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV === "production") {
      // Replace this with a call to your analytics endpoint.
      console.debug("[Web Vitals]", metric.name, `${metric.value.toFixed(1)}ms`, metric.id);
    }
  });

  return null;
}
