import type { GroupedEntry } from '@shared/types'

export type GroupedEntryWithUrl = GroupedEntry & { taskUrl: string | null }

export interface StandupPromptInput {
  yesterday: GroupedEntryWithUrl[]
  todayGrouped: GroupedEntryWithUrl[]
  todayManualText: string
  promptTemplate: string
}

export interface AiProvider {
  generateStandup(input: StandupPromptInput): Promise<string>
}
