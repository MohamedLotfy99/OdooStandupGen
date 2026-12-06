import type { OdooCredentials, OdooSession } from '@shared/types'
import { OdooClient, clientFromCredentials } from './odoo/client'

interface ActiveSession {
  session: OdooSession
  client: OdooClient
}

let active: ActiveSession | null = null

export async function login(creds: OdooCredentials): Promise<OdooSession> {
  const session = await OdooClient.authenticate(creds.url, creds.db, creds.username, creds.secret)
  active = { session, client: clientFromCredentials(creds, session.uid) }
  return session
}

export function logout(): void {
  active = null
}

export function getActiveSession(): ActiveSession {
  if (!active) throw new Error('Not logged in.')
  return active
}
