"use client";

import { ArrowUpRight } from "lucide-react";

import type { ProfileLink, Theme } from "@/lib/types";
import { buttonStyle, readableTextColor } from "@/lib/theme";
import { getInitials } from "@/lib/utils";

type ProfilePreviewProps = {
  displayName: string;
  username: string;
  bio: string;
  avatarUrl: string | null;
  theme: Theme;
  links: ProfileLink[];
};

/**
 * Presentational, phone-sized preview of the public page. It shares the same
 * theme helpers as the real page, so what you see here is what visitors get.
 */
export function ProfilePreview({
  displayName,
  username,
  bio,
  avatarUrl,
  theme,
  links,
}: ProfilePreviewProps) {
  const textColor = readableTextColor(theme.bg);
  const activeLinks = links
    .filter((link) => link.is_active)
    .sort((a, b) => a.position - b.position);

  return (
    <div className="mx-auto w-full max-w-[340px]">
      <div
        className="overflow-hidden rounded-[2.4rem] border-[9px] border-zinc-900 shadow-2xl"
        style={{ backgroundColor: theme.bg, color: textColor }}
      >
        <div
          className="max-h-[640px] overflow-y-auto px-5 py-8"
          style={{ backgroundColor: theme.bg, color: textColor }}
        >
          <div className="flex flex-col items-center text-center">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                className="h-[76px] w-[76px] rounded-full object-cover ring-4 ring-white/20"
              />
            ) : (
              <div
                className="flex h-[76px] w-[76px] items-center justify-center rounded-full text-xl font-bold ring-4 ring-white/20"
                style={{
                  backgroundColor: theme.button,
                  color: theme.buttonText,
                }}
              >
                {getInitials(displayName, username)}
              </div>
            )}
            <p className="mt-3 text-lg font-bold leading-tight" style={{ color: textColor }}>
              {displayName || "Your name"}
            </p>
            <p className="text-xs opacity-60">@{username || "username"}</p>
            {bio && (
              <p
                className="mt-2 max-w-[240px] text-xs leading-relaxed opacity-80"
                style={{ color: textColor }}
              >
                {bio}
              </p>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            {activeLinks.length === 0 ? (
              <p className="rounded-xl border border-dashed px-3 py-6 text-center text-xs opacity-50">
                Your active links will appear here.
              </p>
            ) : (
              activeLinks.map((link) => (
                <div
                  key={link.id}
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-transform"
                  style={buttonStyle(theme)}
                >
                  {link.icon && (
                    <span className="text-base leading-none">{link.icon}</span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold leading-tight">
                      {link.title}
                    </span>
                    {link.subtitle && (
                      <span className="mt-0.5 block truncate text-[11px] opacity-70">
                        {link.subtitle}
                      </span>
                    )}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                </div>
              ))
            )}
          </div>

          <p className="mt-7 text-center text-[10px] opacity-40" style={{ color: textColor }}>
            Made with FreeTree
          </p>
        </div>
      </div>
    </div>
  );
}
