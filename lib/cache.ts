/* In-memory TTL cache, shared per warm serverless instance. Not persistent
   across cold starts or multiple instances — a best-effort speedup and a
   defense against bursts of repeat lookups for the same address, not a
   correctness guarantee. */

type Entry = { value: unknown; expires: number };

const store = new Map<string, Entry>();

export function getCached<T>(key: string): T | undefined {
  const hit = store.get(key);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) { store.delete(key); return undefined; }
  return hit.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs: number): T {
  store.set(key, { value, expires: Date.now() + ttlMs });
  return value;
}

export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = getCached<T>(key);
  if (hit !== undefined) return hit;
  const value = await fn();
  setCached(key, value, ttlMs);
  return value;
}
