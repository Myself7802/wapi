import { config } from "../config.js";
import { tooManyRequests } from "../lib/errors.js";

// In-memory sliding-window limiter, keyed by API key id.
// Good enough for a single-instance MVP; use Redis for multi-instance later.
const hits = new Map();

export function rateLimit(req, res, next) {
  const keyId = req.apiKey?.id;
  if (!keyId) return next();

  const now = Date.now();
  const windowMs = 60 * 1000;
  const limit = config.rateLimitPerMinute;

  const timestamps = (hits.get(keyId) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= limit) {
    res.set("Retry-After", "60");
    return next(tooManyRequests(`Rate limit of ${limit} requests/minute exceeded.`));
  }
  timestamps.push(now);
  hits.set(keyId, timestamps);

  res.set("X-RateLimit-Limit", String(limit));
  res.set("X-RateLimit-Remaining", String(Math.max(0, limit - timestamps.length)));
  next();
}
