import { describe, expect, it } from 'vitest'
import { groupTimesheetEntries } from './grouping'
import type { TimesheetEntry } from '@shared/types'

function entry(overrides: Partial<TimesheetEntry> = {}): TimesheetEntry {
  return {
    id: 1,
    date: '2026-07-20',
    projectId: 10,
    projectName: 'Employee Transfer',
    taskId: 100,
    taskName: 'Salary handling',
    description: 'Fixed salary computation',
    hours: 2,
    ...overrides
  }
}

describe('groupTimesheetEntries', () => {
  it('merges entries with the same project/task and sums hours', () => {
    const result = groupTimesheetEntries([
      entry({ hours: 2, description: 'Fixed salary computation' }),
      entry({ hours: 1.5, description: 'Workflow fix' })
    ])

    expect(result).toHaveLength(1)
    expect(result[0].hours).toBe(3.5)
    expect(result[0].descriptions).toEqual(['Fixed salary computation', 'Workflow fix'])
  })

  it('keeps different tasks within the same project separate', () => {
    const result = groupTimesheetEntries([
      entry({ taskId: 100, taskName: 'Salary handling' }),
      entry({ taskId: 200, taskName: 'Promotion module', description: 'Created icon' })
    ])

    expect(result).toHaveLength(2)
  })

  it('deduplicates identical descriptions within a group', () => {
    const result = groupTimesheetEntries([
      entry({ description: 'Investigated accounting issue' }),
      entry({ description: 'Investigated accounting issue' })
    ])

    expect(result[0].descriptions).toEqual(['Investigated accounting issue'])
    expect(result[0].hours).toBe(4)
  })

  it('handles entries with no project or task (false)', () => {
    const result = groupTimesheetEntries([entry({ projectId: false, projectName: '(no project)', taskId: false, taskName: '(no task)' })])

    expect(result[0].projectId).toBe(false)
    expect(result[0].taskId).toBe(false)
  })

  it('sorts groups by hours descending', () => {
    const result = groupTimesheetEntries([
      entry({ taskId: 100, hours: 1 }),
      entry({ taskId: 200, hours: 5 })
    ])

    expect(result[0].taskId).toBe(200)
    expect(result[1].taskId).toBe(100)
  })

  it('ignores empty/whitespace-only descriptions', () => {
    const result = groupTimesheetEntries([entry({ description: '   ' })])
    expect(result[0].descriptions).toEqual([])
  })

  it('returns an empty array for no entries', () => {
    expect(groupTimesheetEntries([])).toEqual([])
  })
})
