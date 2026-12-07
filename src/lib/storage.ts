const PREFIX = "cw:"

export type CacheEntry<T> = { value: T; savedAt: number }

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage full or blocked — the app keeps working without it */
  }
}

export function readCache<T>(key: string, maxAgeMs: number): { value: T; savedAt: number; stale: boolean } | null {
  const entry = readJson<CacheEntry<T> | null>(key, null)
  if (!entry || typeof entry.savedAt !== "number") return null
  return { value: entry.value, savedAt: entry.savedAt, stale: Date.now() - entry.savedAt > maxAgeMs }
}

export function writeCache<T>(key: string, value: T): number {
  const savedAt = Date.now()
  writeJson(key, { value, savedAt } satisfies CacheEntry<T>)
  return savedAt
}
