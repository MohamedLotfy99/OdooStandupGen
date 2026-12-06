import type { GroupedEntry, TimesheetEntry } from '@shared/types'

/** Buckets raw timesheet lines by (project, task) so the AI never sees duplicate-heavy raw rows. */
export function groupTimesheetEntries(entries: TimesheetEntry[]): GroupedEntry[] {
  const groups = new Map<string, GroupedEntry>()

  for (const entry of entries) {
    const key = `${entry.projectId}::${entry.taskId}`
    const existing = groups.get(key)
    const description = entry.description.trim()

    if (existing) {
      if (description && !existing.descriptions.includes(description)) {
        existing.descriptions.push(description)
      }
      existing.hours += entry.hours
    } else {
      groups.set(key, {
        projectId: entry.projectId,
        projectName: entry.projectName,
        taskId: entry.taskId,
        taskName: entry.taskName,
        descriptions: description ? [description] : [],
        hours: entry.hours
      })
    }
  }

  return [...groups.values()].sort((a, b) => b.hours - a.hours)
}
