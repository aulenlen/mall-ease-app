export interface AuthExpiredPayload {
  url?: string
  message?: string
}

type AuthExpiredListener = (payload: AuthExpiredPayload) => void

const listeners = new Set<AuthExpiredListener>()

export function onAuthExpired(listener: AuthExpiredListener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function emitAuthExpired(payload: AuthExpiredPayload) {
  for (const listener of listeners) {
    try {
      listener(payload)
    } catch {
      // ignore
    }
  }
}

