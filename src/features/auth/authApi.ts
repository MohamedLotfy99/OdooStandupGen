import type { OdooCredentials, OdooSession } from '@shared/types'
import { KEYS, load, remove, save } from '../../lib/storage'
import { login, logout } from '../../lib/session'

export const authApi = {
  login: async (creds: OdooCredentials): Promise<OdooSession> => {
    const session = await login(creds)
    save(KEYS.credentials, creds)
    return session
  },
  logout: async (): Promise<void> => {
    logout()
    remove(KEYS.credentials)
  },
  restoreSession: async (): Promise<OdooSession | null> => {
    const creds = load<OdooCredentials>(KEYS.credentials)
    if (!creds) return null
    try {
      return await login(creds)
    } catch {
      // Saved credentials no longer work (password changed, revoked key, etc).
      remove(KEYS.credentials)
      return null
    }
  }
}
