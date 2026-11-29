/**
 * Usernames that would collide with application routes or confuse users.
 * A username must never be one of these, regardless of case.
 */
export const RESERVED_USERNAMES = new Set<string>([
  "dashboard",
  "login",
  "signup",
  "api",
  "admin",
  "settings",
  "about",
  "privacy",
  "terms",
  "pricing",
  "blog",
  "help",
  "support",
  "auth",
  "freetree",
  "www",
]);

export function isReservedUsername(username: string) {
  return RESERVED_USERNAMES.has(username.trim().toLowerCase());
}
