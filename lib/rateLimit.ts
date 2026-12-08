/* Simple per-IP sliding-window limiter, in-memory per warm instance. This is a
   speed bump against casual abuse of the free explorer/threat APIs this
   session depends on, not a hard guarantee — a determined caller spread
   across instances or IPs can still get through. */

const hits = new Map<string, number[]>();

export function isRateLimited(ip: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const existing = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (existing.length >= limit) {
    hits.set(ip, existing);
    return true;
  }
  existing.push(now);
  hits.set(ip, existing);
  return false;
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') ?? 'unknown';
}
