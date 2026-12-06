import type { StandupHistoryEntry } from '@shared/types'
import { KEYS, load, save } from '../../lib/storage'

const MAX_ENTRIES = 100

function readAll(): StandupHistoryEntry[] {
  return load<StandupHistoryEntry[]>(KEYS.history) ?? []
}

export const historyApi = {
  list: async (): Promise<StandupHistoryEntry[]> =>
    readAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  add: async (entry: Omit<StandupHistoryEntry, 'id'>): Promise<StandupHistoryEntry> => {
    const withId: StandupHistoryEntry = { ...entry, id: crypto.randomUUID() }
    save(KEYS.history, [...readAll(), withId].slice(-MAX_ENTRIES))
    return withId
  },
  clear: async (): Promise<void> => save(KEYS.history, [])
}
