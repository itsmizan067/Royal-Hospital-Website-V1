/**
 * Sliding-window rate limiter & progressive login lockout calculator.
 * Pure & clock-injectable for deterministic unit and integration testing.
 */
export function createSlidingWindowRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 15,
  now = () => Date.now(),
} = {}) {
  const buckets = new Map();

  function prune(key, currentMs) {
    const timestamps = buckets.get(key) || [];
    const cutoff = currentMs - windowMs;
    const active = timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      buckets.delete(key);
    } else {
      buckets.set(key, active);
    }
    return active;
  }

  return {
    consume(key) {
      const currentMs = now();
      const active = prune(key, currentMs);
      if (active.length >= maxRequests) {
        const retryAfterMs = Math.max(1000, active[0] + windowMs - currentMs);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }
      active.push(currentMs);
      buckets.set(key, active);
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - active.length),
        retryAfterSeconds: 0,
      };
    },
    check(key) {
      const currentMs = now();
      const active = prune(key, currentMs);
      if (active.length >= maxRequests) {
        const retryAfterMs = Math.max(1000, active[0] + windowMs - currentMs);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - active.length),
        retryAfterSeconds: 0,
      };
    },
    reset(key) {
      if (key === undefined) {
        buckets.clear();
      } else {
        buckets.delete(key);
      }
    },
  };
}

/**
 * Progressive brute-force lockout schedule for administrative accounts:
 * - Attempts 1-4: no lock
 * - Attempts 5-7: 5 minute lock
 * - Attempts 8-9: 15 minute lock
 * - Attempts 10+: 30 minute lock
 */
export function computeProgressiveLockoutMs(failedAttempts) {
  const count = Number(failedAttempts) || 0;
  if (count >= 10) return 30 * 60 * 1000;
  if (count >= 8) return 15 * 60 * 1000;
  if (count >= 5) return 5 * 60 * 1000;
  return 0;
}

export function getClientIp(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req?.ip || req?.socket?.remoteAddress || 'unknown';
}
