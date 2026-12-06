import type { GroupedEntry } from '@shared/types'
import { settingsApi } from '../settings/settingsApi'
import { createAiProvider, TemplateFallbackProvider } from '../../lib/ai'
import type { GroupedEntryWithUrl } from '../../lib/ai/types'
import { getActiveSession } from '../../lib/session'
import { buildTaskUrl } from '../../lib/odoo/taskUrl'

interface GenerateInput {
  yesterday: GroupedEntry[]
  todayFromTimesheet: GroupedEntry[]
  todayManualText: string
}

function withTaskUrls(entries: GroupedEntry[], baseUrl: string): GroupedEntryWithUrl[] {
  return entries.map((entry) => ({ ...entry, taskUrl: entry.taskId ? buildTaskUrl(baseUrl, entry.taskId) : null }))
}

export const standupApi = {
  generate: async (input: GenerateInput): Promise<{ text: string; usedAi: boolean; aiError?: string }> => {
    const settings = await settingsApi.get()
    const provider = createAiProvider(settings.ai)
    const { session } = getActiveSession()
    const promptInput = {
      yesterday: withTaskUrls(input.yesterday, session.url),
      todayGrouped: withTaskUrls(input.todayFromTimesheet, session.url),
      todayManualText: input.todayManualText,
      promptTemplate: settings.ai.promptTemplate
    }

    if (!provider) {
      const text = await new TemplateFallbackProvider().generateStandup(promptInput)
      return { text, usedAi: false, aiError: 'No AI provider configured in Settings.' }
    }

    try {
      return { text: await provider.generateStandup(promptInput), usedAi: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      const text = await new TemplateFallbackProvider().generateStandup(promptInput)
      return { text, usedAi: false, aiError: message }
    }
  }
}
