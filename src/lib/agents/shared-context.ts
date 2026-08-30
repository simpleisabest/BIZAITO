type ContextEntry<T> = Readonly<{ value: T; expiresAt: number }>;

const contextCache = new Map<string, ContextEntry<unknown>>();

export function setSharedContext<T>(key: string, value: T, ttlMs = 60_000, now = Date.now()) {
  contextCache.set(key, { value, expiresAt: now + ttlMs });
}

export function getSharedContext<T>(key: string, now = Date.now()): T | undefined {
  const entry = contextCache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= now) {
    contextCache.delete(key);
    return undefined;
  }
  return entry.value as T;
}

export function clearSharedContext() {
  contextCache.clear();
}
