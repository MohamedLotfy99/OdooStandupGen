/** Tiny typed wrapper over localStorage; everything the app persists lives under these keys. */
export const KEYS = {
  credentials: 'standup.credentials',
  settings: 'standup.settings',
  history: 'standup.history'
} as const

export function load<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function save(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function remove(key: string): void {
  localStorage.removeItem(key)
}
