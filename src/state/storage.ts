const PREF_KEY = 'lalocura.persist'
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000

interface Envelope<T> {
  value: T
  expires: number
}

export function getPersistPref(): boolean {
  return localStorage.getItem(PREF_KEY) === '1'
}

export function setPersistPref(on: boolean) {
  if (on) localStorage.setItem(PREF_KEY, '1')
  else {
    localStorage.removeItem(PREF_KEY)
    Object.keys(localStorage)
      .filter((k) => k.startsWith('lalocura.data.'))
      .forEach((k) => localStorage.removeItem(k))
  }
}

export function load<T>(key: string, fallback: T): T {
  const name = `lalocura.data.${key}`
  const raw =
    sessionStorage.getItem(name) ??
    (getPersistPref() ? localStorage.getItem(name) : null)
  if (!raw) return fallback
  try {
    const env = JSON.parse(raw) as Envelope<T>
    if (env.expires < Date.now()) return fallback
    return env.value
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T) {
  const name = `lalocura.data.${key}`
  const raw = JSON.stringify({
    value,
    expires: Date.now() + MAX_AGE_MS,
  } satisfies Envelope<T>)
  sessionStorage.setItem(name, raw)
  if (getPersistPref()) localStorage.setItem(name, raw)
}
