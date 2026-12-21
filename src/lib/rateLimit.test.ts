import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, resetRateLimitStore } from './rateLimit';

describe('Sliding-window Rate Limiter', () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it('allows requests up to the limit, blocks excess, and recovers after the window', () => {
    const t0 = 1_000_000;
    expect(checkRateLimit('visitor-1', 2, 10_000, t0).allowed).toBe(true);
    expect(checkRateLimit('visitor-1', 2, 10_000, t0 + 100).allowed).toBe(true);

    const blocked = checkRateLimit('visitor-1', 2, 10_000, t0 + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);

    // Different visitor stays unaffected
    expect(checkRateLimit('visitor-2', 2, 10_000, t0 + 200).allowed).toBe(true);

    // Original visitor recovers once window slides past t0
    expect(checkRateLimit('visitor-1', 2, 10_000, t0 + 10_001).allowed).toBe(true);
  });
});
