import { describe, expect, it } from 'vitest'
import { TemplateFallbackProvider } from './templateFallback'
import type { GroupedEntryWithUrl } from './types'

function group(overrides: Partial<GroupedEntryWithUrl> = {}): GroupedEntryWithUrl {
  return {
    projectId: 1,
    projectName: 'Employee Transfer',
    taskId: 10,
    taskName: 'Salary handling',
    descriptions: ['Fixed salary computation'],
    hours: 3,
    taskUrl: null,
    ...overrides
  }
}

describe('TemplateFallbackProvider', () => {
  const provider = new TemplateFallbackProvider()

  it('renders yesterday bullets from grouped entries', async () => {
    const text = await provider.generateStandup({
      yesterday: [group()],
      todayGrouped: [],
      todayManualText: '',
      promptTemplate: ''
    })

    expect(text).toContain('Yesterday')
    expect(text).toContain('• Employee Transfer — Salary handling: Fixed salary computation')
  })

  it('prefers manual today text over todayGrouped when both are present', async () => {
    const text = await provider.generateStandup({
      yesterday: [],
      todayGrouped: [group({ descriptions: ['should not appear'] })],
      todayManualText: 'Continue testing\nReview PRs',
      promptTemplate: ''
    })

    expect(text).toContain('• Continue testing')
    expect(text).toContain('• Review PRs')
    expect(text).not.toContain('should not appear')
  })

  it('falls back to todayGrouped when no manual text given', async () => {
    const text = await provider.generateStandup({
      yesterday: [],
      todayGrouped: [group()],
      todayManualText: '',
      promptTemplate: ''
    })

    expect(text).toContain('• Employee Transfer — Salary handling: Fixed salary computation')
  })

  it('appends the task URL after the bullet when present', async () => {
    const text = await provider.generateStandup({
      yesterday: [group({ taskUrl: 'https://x.odoo.com/web#id=10&model=project.task&view_type=form' })],
      todayGrouped: [],
      todayManualText: '',
      promptTemplate: ''
    })

    expect(text).toContain(
      '• Employee Transfer — Salary handling: Fixed salary computation (https://x.odoo.com/web#id=10&model=project.task&view_type=form)'
    )
  })

  it('omits the link parentheses when taskUrl is null', async () => {
    const text = await provider.generateStandup({
      yesterday: [group({ taskUrl: null })],
      todayGrouped: [],
      todayManualText: '',
      promptTemplate: ''
    })

    expect(text).toContain('• Employee Transfer — Salary handling: Fixed salary computation\n')
  })

  it('shows placeholders when both yesterday and today are empty', async () => {
    const text = await provider.generateStandup({
      yesterday: [],
      todayGrouped: [],
      todayManualText: '',
      promptTemplate: ''
    })

    expect(text).toContain('(no entries found)')
    expect(text).toContain("(add today's plan)")
  })
})
