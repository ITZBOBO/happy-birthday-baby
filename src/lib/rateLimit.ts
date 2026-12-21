/**
 * Lightweight server-side sliding-window rate limiter.
 * Protects AI companion and AI narration endpoints from abuse.
 */

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  const cutoff = now - windowMs;
  const existing = buckets.get(key);
  const recent = existing ? existing.timestamps.filter((ts) => ts > cutoff) : [];

  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterMs = Math.max(0, oldest + windowMs - now);
    buckets.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0, retryAfterMs };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });

  // Opportunistic cleanup to avoid unbounded memory growth
  if (buckets.size > 500) {
    for (const [bucketKey, bucket] of buckets.entries()) {
      if (bucket.timestamps.every((ts) => ts <= cutoff)) {
        buckets.delete(bucketKey);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterMs: 0,
  };
}

export function resetRateLimitStore(): void {
  buckets.clear();
}
