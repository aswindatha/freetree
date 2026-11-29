import { isReservedUsername } from "@/lib/reserved-usernames";
import { isValidUsername, normalizeUrl } from "@/lib/utils";
import { isValidHex } from "@/lib/theme";
import type { Theme } from "@/lib/types";

/**
 * Centralized, server-side validation and sanitization. The browser already
 * constrains these fields, but a production app must never trust the client:
 * every write path (server actions, route handlers) re-validates here before
 * touching the database. Everything returns trimmed, length-capped, safe text.
 */

export const LIMITS = {
  username: 30,
  displayName: 60,
  bio: 160,
  linkTitle: 80,
  linkSubtitle: 120,
  linkUrl: 2048,
  linkIcon: 8,
} as const;

/**
 * Strip ASCII control characters and surrounding whitespace from user text.
 * React escapes on render, so this focuses on keeping stored data clean rather
 * than preventing XSS. Newlines are preserved (bios use them deliberately).
 */
export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  // Remove control characters except tab, newline and carriage return.
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  return cleaned.trim().slice(0, maxLen);
}

/** Collapse a username to lowercase and validate its shape and availability. */
export function validateUsername(raw: unknown): {
  value?: string;
  error?: string;
} {
  const username = sanitizeText(raw, LIMITS.username).toLowerCase();

  if (!isValidUsername(username)) {
    return {
      error:
        "Usernames must be 3–30 characters and use only lowercase letters, numbers, and hyphens.",
    };
  }
  if (isReservedUsername(username)) {
    return { error: "That username is reserved. Please pick another one." };
  }
  return { value: username };
}

export type ValidatedLinkInput = {
  title: string;
  url: string;
  subtitle: string;
  icon: string;
};

/**
 * Validate and normalize the fields of a link. Returns a typed error message on
 * the first failure, matching the copy used in the client dialog.
 */
export function validateLinkInput(raw: {
  title: unknown;
  url: unknown;
  subtitle?: unknown;
  icon?: unknown;
}): { value?: ValidatedLinkInput; error?: string } {
  const title = sanitizeText(raw.title, LIMITS.linkTitle);
  if (!title) {
    return { error: "Add a title for this link." };
  }

  const url = normalizeUrl(typeof raw.url === "string" ? raw.url : "");
  if (!url) {
    return {
      error: "Enter a valid http(s) URL, like https://example.com.",
    };
  }
  if (url.length > LIMITS.linkUrl) {
    return { error: "That URL is too long." };
  }

  const subtitle = sanitizeText(raw.subtitle, LIMITS.linkSubtitle);
  const icon = sanitizeText(raw.icon, LIMITS.linkIcon);

  return { value: { title, url, subtitle, icon } };
}

/** Validate display name + bio pulled from profile forms. */
export function validateProfileFields(raw: {
  displayName: unknown;
  bio: unknown;
}): { displayName: string; bio: string } {
  return {
    displayName: sanitizeText(raw.displayName, LIMITS.displayName),
    bio: sanitizeText(raw.bio, LIMITS.bio),
  };
}

/**
 * Coerce an untrusted theme object into a safe Theme, rejecting any non-hex
 * colors and unknown styles. Used by the appearance save path server-side.
 */
export function sanitizeTheme(input: unknown): {
  value?: Theme;
  error?: string;
} {
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const styles = ["solid", "outline", "shadow"] as const;
  const style = styles.includes(raw.style as (typeof styles)[number])
    ? (raw.style as Theme["style"])
    : "solid";

  const bg = typeof raw.bg === "string" && isValidHex(raw.bg) ? raw.bg : null;
  const button =
    typeof raw.button === "string" && isValidHex(raw.button) ? raw.button : null;
  const buttonText =
    typeof raw.buttonText === "string" && isValidHex(raw.buttonText)
      ? raw.buttonText
      : null;

  if (!bg || !button || !buttonText) {
    return { error: "Colors must be valid hex values, like #0f5132." };
  }

  return { value: { bg, button, buttonText, style } };
}
