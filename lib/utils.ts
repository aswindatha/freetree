import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Usernames: lowercase letters, numbers and hyphens only, 3–30 characters. */
export const USERNAME_REGEX = /^[a-z0-9-]{3,30}$/;

export function isValidUsername(value: string) {
  return USERNAME_REGEX.test(value);
}

/**
 * Normalize user-entered URLs. Accepts `example.com`, `https://example.com`
 * and rejects anything that is not http(s) (e.g. javascript: or data:).
 */
export function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const hasScheme = /^[a-z][a-z\d+\-.]*:/i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname || (!url.hostname.includes(".") && url.hostname !== "localhost")) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

/** Pretty URL label for dashboards: strip the protocol and trailing slash. */
export function displayUrl(url: string) {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname}${parsed.pathname === "/" ? "" : parsed.pathname}`;
  } catch {
    return url;
  }
}

export function getInitials(displayName: string, username: string) {
  const source = displayName.trim() || username;
  const parts = source.split(/\s+/).filter(Boolean).slice(0, 2);
  if (parts.length === 0) return "?";
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function truncate(value: string, max: number) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

export function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000"
  );
}

export function profileUrl(username: string) {
  return `${siteUrl()}/${username}`;
}
