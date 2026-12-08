interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const maxEntries = 5_000;

/**
 * Best-effort fixed-window limiter for a single server instance.
 *
 * It protects the signup email quota from bursts; a multi-instance deployment
 * should back this with a shared store (for example Redis or Upstash).
 */
export function hitRateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });

    if (buckets.size > maxEntries) {
      for (const [entryKey, entry] of buckets) {
        if (entry.resetAt <= now) buckets.delete(entryKey);
      }
    }

    return false;
  }

  bucket.count += 1;
  return bucket.count > limit;
}
