import "server-only";

const requestCache = new Map<string, { expiresAt: number; value: Promise<unknown> }>();
const rateWindows = new Map<string, number[]>();
const WINDOW_MS = 60_000; const MAX_REQUESTS = 5; const IDEMPOTENCY_TTL_MS = 30_000;

export async function guardedContentExecution<T>(userId: string, idempotencyKey: string, execute: () => Promise<T>): Promise<T> {
  const now = Date.now(); const recent = (rateWindows.get(userId) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) throw new ContentExecutionGuardError("RATE_LIMITED");
  const cacheKey = `${userId}:${idempotencyKey}`; const cached = requestCache.get(cacheKey);
  if (cached && cached.expiresAt > now) return cached.value as Promise<T>;
  recent.push(now); rateWindows.set(userId, recent);
  const value = execute(); requestCache.set(cacheKey, { expiresAt: now + IDEMPOTENCY_TTL_MS, value });
  try { return await value; } finally { prune(now); }
}

export class ContentExecutionGuardError extends Error { constructor(readonly reason: "RATE_LIMITED") { super(reason); this.name = "ContentExecutionGuardError"; } }
function prune(now: number) { for (const [key, entry] of requestCache) if (entry.expiresAt <= now) requestCache.delete(key); }
