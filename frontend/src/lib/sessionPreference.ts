// A blocked tab store or full quota must not strand the UI mid-switch.
// A failed write shadows any older value for the rest of this page.
const fallback = new Map<string, string | null>()

export function readPreference(key: string): string | null {
  if (fallback.has(key)) return fallback.get(key) ?? null
  try { return sessionStorage.getItem(key) } catch { return null }
}

export function savePreference(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, value)
    fallback.delete(key)
  } catch {
    fallback.set(key, value)
  }
}
