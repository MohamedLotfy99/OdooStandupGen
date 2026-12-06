import type { AppSettings } from '@shared/types'
import { DEFAULT_SETTINGS } from '@shared/defaults'
import { KEYS, load, save } from '../../lib/storage'

export const settingsApi = {
  get: async (): Promise<AppSettings> => {
    const saved = load<Partial<AppSettings>>(KEYS.settings)
    return { ...DEFAULT_SETTINGS, ...saved, ai: { ...DEFAULT_SETTINGS.ai, ...saved?.ai } }
  },
  set: async (settings: AppSettings): Promise<void> => save(KEYS.settings, settings)
}
