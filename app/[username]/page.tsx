import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

import { PublicProfile } from "@/components/PublicProfile";
import { normalizeTheme } from "@/lib/theme";
import type { Profile, ProfileLink } from "@/lib/types";
import { siteUrl } from "@/lib/utils";

export const runtime = "edge";
export const revalidate = 60;

type PublicProfileData = Profile & { links: ProfileLink[] };

/**
 * Public profiles are fetched with the anon key (RLS exposes only active
 * links) and cached at the edge for 60 seconds. React `cache` dedupes the call
 * between `generateMetadata` and the page render in the same request.
 */
const getProfile = cache(async (username: string): Promise<PublicProfileData | null> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;

  const supabase = createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, { ...init, next: { revalidate: 60 } } as RequestInit),
    },
  });

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, user_id, username, display_name, bio, avatar_url, theme, created_at, links(id, profile_id, title, subtitle, url, icon, position, is_active)",
    )
    .eq("username", username)
    .maybeSingle();

  if (error || !data) return null;

  const profile = data as unknown as Profile & { links: ProfileLink[] | null };
  const links = (profile.links ?? [])
    .filter((link) => link.is_active)
    .sort((a, b) => a.position - b.position);

  return {
    ...profile,
    bio: profile.bio ?? "",
    theme: normalizeTheme(profile.theme),
    links,
  };
});

function safeUsername(raw: string) {
  try {
    const decoded = decodeURIComponent(raw).trim().toLowerCase();
    return /^[a-z0-9-]{3,30}$/.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { username: string };
}): Promise<Metadata> {
  const username = safeUsername(params.username);
  const profile = username ? await getProfile(username) : null;

  if (!profile) {
    return {
      title: "Profile not found",
      robots: { index: false, follow: false },
    };
  }

  const name = profile.display_name || profile.username;
  const description =
    profile.bio?.trim() || `All of ${name}'s links in one place.`;
  const url = `${siteUrl()}/${profile.username}`;
  const fallbackImage = `${siteUrl()}/api/og?name=${encodeURIComponent(
    name,
  )}&username=${encodeURIComponent(profile.username)}`;
  const image = profile.avatar_url || fallbackImage;

  return {
    title: `${name} (@${profile.username})`,
    description,
    // Profiles with no active links are not worth indexing — they are
    // placeholders that will be updated. Once the first link goes live the
    // ISR revalidation (60 s) picks up the change and the page becomes eligible.
    robots: profile.links.length === 0
      ? { index: false, follow: false }
      : undefined,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "profile",
      title: `${name} (@${profile.username})`,
      description,
      url,
      siteName: "FreeTree",
      images: [{ url: image, alt: name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} (@${profile.username})`,
      description,
      images: [image],
    },
  };
}

export default async function ProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const username = safeUsername(params.username);
  const profile = username ? await getProfile(username) : null;

  if (!profile) {
    notFound();
  }

  // Person + sameAs structured data helps search engines and AI assistants
  // associate the profile with the creator's other destinations.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateCreated: profile.created_at,
    mainEntity: {
      "@type": "Person",
      name: profile.display_name || profile.username,
      alternateName: `@${profile.username}`,
      description: profile.bio || undefined,
      image: profile.avatar_url || undefined,
      url: `${siteUrl()}/${profile.username}`,
      sameAs: profile.links.map((link) => link.url),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicProfile profile={profile} links={profile.links} />
    </>
  );
}
