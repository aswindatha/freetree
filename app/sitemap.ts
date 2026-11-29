import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

import { RESERVED_USERNAMES } from "@/lib/reserved-usernames";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

/**
 * Public profile pages are indexed; app routes are not listed. If the database
 * is unreachable at generation time we degrade to just the landing page rather
 * than failing the build/request.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const entries: MetadataRoute.Sitemap = [
    {
      url: base,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/privacy`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${base}/terms`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return entries;

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("profiles")
      .select("username, created_at")
      .not("username", "in", `(${Array.from(RESERVED_USERNAMES).join(",")})`)
      .order("created_at", { ascending: false })
      .limit(50_000);

    if (error || !data) return entries;

    for (const profile of data) {
      entries.push({
        url: `${base}/${profile.username}`,
        lastModified: profile.created_at
          ? new Date(profile.created_at).toISOString()
          : undefined,
        changeFrequency: "daily",
        priority: 0.7,
      });
    }
  } catch {
    // Never let sitemap generation break the site.
  }

  return entries;
}
