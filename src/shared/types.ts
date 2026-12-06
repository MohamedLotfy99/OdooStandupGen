export interface OdooCredentials {
  url: string
  db: string
  username: string
  /** Either the account password or an Odoo API key — Odoo's external API accepts both. */
  secret: string
}

export interface OdooSession {
  url: string
  db: string
  username: string
  uid: number
}

export interface TimesheetEntry {
  id: number
  date: string // YYYY-MM-DD
  projectId: number | false
  projectName: string
  taskId: number | false
  taskName: string
  description: string
  hours: number
}

export interface GroupedEntry {
  projectId: number | false
  projectName: string
  taskId: number | false
  taskName: string
  descriptions: string[]
  hours: number
}

export interface OpenTask {
  id: number
  projectName: string
  taskName: string
  stageName: string
}

export type DateRange = { from: string; to: string } // inclusive, YYYY-MM-DD

export interface StandupSource {
  yesterday: GroupedEntry[]
  todayFromTimesheet: GroupedEntry[]
  todayManualText: string
}

export interface AiSettings {
  provider: 'gemini' | 'none'
  apiKey: string
  model: string
  promptTemplate: string
}

export interface AppSettings {
  ai: AiSettings
  theme: 'system' | 'light' | 'dark'
  autoCopyAfterGenerate: boolean
}

export interface StandupHistoryEntry {
  id: string
  createdAt: string // ISO timestamp
  rangeLabel: string
  text: string
}
