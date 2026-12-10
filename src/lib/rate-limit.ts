/**
 * Proxy-safe client IP extraction and sliding-window rate limiting.
 *
 * Security model:
 * - Client-supplied X-Forwarded-For / X-Real-IP headers are NEVER trusted unless
 *   TRUST_PROXY=1 is explicitly set (behind our Caddy reverse proxy, which overwrites
 *   X-Real-IP and X-Forwarded-For with {remote_host}).
 * - When TRUST_PROXY is not enabled (e.g. direct connections or standalone testing),
 *   all requests share the "direct" per-IP bucket so spoofing X-Forwarded-For cannot
 *   bypass rate limits.
 * - Every rate-limited endpoint also enforces a global sliding-window cap to bound
 *   total DB writes and outbound emails even across distributed callers.
 */

const perIpHits = new Map<string, number[]>();
const globalHits = new Map<string, number[]>();

export function getClientIp(req: Request): string {
  if (process.env.TRUST_PROXY === "1") {
    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp && realIp.length <= 64) return realIp;

    const xff = req.headers.get("x-forwarded-for");
    if (xff) {
      // Take the rightmost entry appended by our trusted reverse proxy, never index 0
      const parts = xff
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      const rightmost = parts[parts.length - 1];
      if (rightmost && rightmost.length <= 64) return rightmost;
    }
  }
  return "direct";
}

export function checkRateLimit(opts: {
  bucket: string;
  ip: string;
  windowMs: number;
  maxPerIp: number;
  maxGlobal: number;
}): boolean {
  const now = Date.now();
  const ipKey = `${opts.bucket}:${opts.ip}`;
  const prevIp = (perIpHits.get(ipKey) || []).filter((ts) => now - ts < opts.windowMs);
  const prevGlobal = (globalHits.get(opts.bucket) || []).filter((ts) => now - ts < opts.windowMs);

  if (prevIp.length >= opts.maxPerIp || prevGlobal.length >= opts.maxGlobal) {
    perIpHits.set(ipKey, prevIp);
    globalHits.set(opts.bucket, prevGlobal);
    return true;
  }

  prevIp.push(now);
  prevGlobal.push(now);
  perIpHits.set(ipKey, prevIp);
  globalHits.set(opts.bucket, prevGlobal);

  // Opportunistic map pruning to bound memory usage
  if (perIpHits.size > 5000) {
    for (const [k, list] of perIpHits) {
      if (list.every((ts) => now - ts >= opts.windowMs)) perIpHits.delete(k);
    }
  }

  return false;
}
