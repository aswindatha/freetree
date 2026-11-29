/**
 * Lightweight, dependency-free rate limiter that runs on the Edge Runtime.
 *
 * It keeps counters in an in-memory map attached to `globalThis`, so it is a
 * best-effort, per-isolate guard rather than a distributed one. For a free-tier
 * deployment this is enough to blunt casual abuse (a single client hammering
 * the tracking endpoint) without adding an Upstash/Redis dependency. For true
 * multi-region enforcement, swap the storage behind `consume()` for a Redis
 * `INCR`+`EXPIRE` — the call sites do not change.
 */

type Bucket = { count: number; resetAt: number };

declare global {
  // Reuse the map across hot reloads and repeated invocations in one isolate.
  var __ftRateBuckets: Map<string, Bucket> | undefined;
}

const buckets: Map<string, Bucket> =
  globalThis.__ftRateBuckets ?? (globalThis.__ftRateBuckets = new Map());

// Keep the map from growing without bound as keys expire.
let lastSweep = 0;
function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * Attempt to consume one token for `key` within a rolling window.
 * @returns `true` when still under `limit`, `false` when the caller is throttled.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  sweep(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }

  if (existing.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((existing.resetAt - now) / 1000) };
  }

  existing.count += 1;
  return { ok: true, retryAfter: 0 };
}

/** Canonical UUID v4/v1 shape — used to reject malformed tracking ids cheaply. */
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}
