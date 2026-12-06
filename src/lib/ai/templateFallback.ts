import type { AiProvider, GroupedEntryWithUrl, StandupPromptInput } from './types'

function bulletsFor(entries: GroupedEntryWithUrl[]): string[] {
  return entries
    .filter((g) => g.descriptions.length > 0 || g.hours > 0)
    .map((g) => {
      const label = g.taskName && g.taskName !== '(no task)' ? `${g.projectName} — ${g.taskName}` : g.projectName
      const detail = g.descriptions.join('; ')
      const link = g.taskUrl ? ` (${g.taskUrl})` : ''
      return detail ? `• ${label}: ${detail}${link}` : `• ${label}${link}`
    })
}

/** Used when no AI provider is configured, or when the configured provider fails — the app
 * still produces a usable (if less polished) standup instead of erroring out. */
export class TemplateFallbackProvider implements AiProvider {
  async generateStandup(input: StandupPromptInput): Promise<string> {
    const yesterdayBullets = bulletsFor(input.yesterday)
    const todayBullets = input.todayManualText.trim()
      ? input.todayManualText
          .trim()
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => (line.startsWith('•') ? line : `• ${line}`))
      : bulletsFor(input.todayGrouped)

    const yesterdaySection = yesterdayBullets.length ? yesterdayBullets.join('\n') : '• (no entries found)'
    const todaySection = todayBullets.length ? todayBullets.join('\n') : '• (add today\'s plan)'

    return `Yesterday\n${yesterdaySection}\n\nToday\n${todaySection}`
  }
}
