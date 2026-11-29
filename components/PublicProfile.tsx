import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { TrackView, TrackedLink } from "@/components/TrackedLink";
import {
  buttonStyle,
  normalizeTheme,
  readableTextColor,
  themeCssVars,
} from "@/lib/theme";
import type { Profile, ProfileLink } from "@/lib/types";
import { getInitials } from "@/lib/utils";

type PublicProfileProps = {
  profile: Profile;
  links: ProfileLink[];
};

/**
 * The visitor-facing page. Rendered on the edge runtime, themed with inline
 * CSS variables, and intentionally lightweight so it paints fast on mobile.
 */
export function PublicProfile({ profile, links }: PublicProfileProps) {
  const theme = normalizeTheme(profile.theme);
  const textColor = readableTextColor(theme.bg);
  const activeLinks = links
    .filter((link) => link.is_active)
    .sort((a, b) => a.position - b.position);

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        ...themeCssVars(theme),
        backgroundColor: theme.bg,
        color: textColor,
      }}
    >
      <TrackView profileId={profile.id} />

      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col px-5 pb-8 pt-14 sm:pt-20">
        <header className="flex flex-col items-center text-center">
          {profile.avatar_url ? (
            <Image
              src={profile.avatar_url}
              alt={`${profile.display_name || profile.username} avatar`}
              width={88}
              height={88}
              className="h-[88px] w-[88px] rounded-full object-cover shadow-lg ring-4 ring-white/20"
              priority
            />
          ) : (
            <div
              className="flex h-[88px] w-[88px] items-center justify-center rounded-full text-2xl font-bold shadow-lg ring-4 ring-white/20"
              style={{ backgroundColor: theme.button, color: theme.buttonText }}
              aria-hidden="true"
            >
              {getInitials(profile.display_name, profile.username)}
            </div>
          )}

          <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight">
            {profile.display_name || profile.username}
          </h1>
          <p className="mt-0.5 text-sm opacity-60">@{profile.username}</p>
          {profile.bio ? (
            <p className="mt-3 max-w-[360px] whitespace-pre-line text-sm leading-relaxed opacity-85">
              {profile.bio}
            </p>
          ) : null}
        </header>

        <nav
          className="mt-8 flex flex-col gap-3"
          aria-label={`${profile.display_name || profile.username} links`}
        >
          {activeLinks.length === 0 ? (
            <p className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm opacity-50">
              This page is still growing. Check back soon.
            </p>
          ) : (
            activeLinks.map((link) => (
              <TrackedLink
                key={link.id}
                href={link.url}
                linkId={link.id}
                style={buttonStyle(theme)}
                className="group flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
              >
                {link.icon ? (
                  <span className="shrink-0 text-xl leading-none" aria-hidden="true">
                    {link.icon}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold leading-tight">
                    {link.title}
                  </span>
                  {link.subtitle ? (
                    <span className="mt-0.5 block truncate text-xs opacity-70">
                      {link.subtitle}
                    </span>
                  ) : null}
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 opacity-50 transition-opacity group-hover:opacity-90"
                  aria-hidden="true"
                />
              </TrackedLink>
            ))
          )}
        </nav>

        <footer className="mt-12 flex justify-center">
          <a
            href="/"
            className="text-xs opacity-40 transition-opacity hover:opacity-70"
            style={{ color: textColor }}
          >
            Made with FreeTree
          </a>
        </footer>
      </main>
    </div>
  );
}
