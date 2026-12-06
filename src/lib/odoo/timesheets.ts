import type { DateRange, GroupedEntry, OdooSession, TimesheetEntry } from '@shared/types'
import type { OdooClient } from './client'
import type { AnalyticLineRow } from './types'
import { groupTimesheetEntries } from './grouping'

const TIMESHEET_FIELDS = ['id', 'date', 'project_id', 'task_id', 'name', 'unit_amount']

async function fetchEntries(client: OdooClient, session: OdooSession, range: DateRange): Promise<TimesheetEntry[]> {
  const rows = await client.searchRead<AnalyticLineRow>(
    'account.analytic.line',
    [
      ['employee_id.user_id', '=', session.uid],
      ['date', '>=', range.from],
      ['date', '<=', range.to],
      ['project_id', '!=', false]
    ],
    TIMESHEET_FIELDS,
    { order: 'date asc' }
  )

  return rows.map((row) => ({
    id: row.id,
    date: row.date,
    projectId: row.project_id ? row.project_id[0] : false,
    projectName: row.project_id ? row.project_id[1] : '(no project)',
    taskId: row.task_id ? row.task_id[0] : false,
    taskName: row.task_id ? row.task_id[1] : '(no task)',
    description: row.name ?? '',
    hours: row.unit_amount
  }))
}

export async function fetchGroupedTimesheets(
  client: OdooClient,
  session: OdooSession,
  range: DateRange
): Promise<GroupedEntry[]> {
  const entries = await fetchEntries(client, session, range)
  return groupTimesheetEntries(entries)
}

/**
 * The "previous logged day" is the most recent date before today that has any timesheet
 * entries for this user — not literal calendar-yesterday. This correctly handles weekend
 * work and multi-day gaps without the user having to adjust anything.
 */
export async function fetchDefaultRange(client: OdooClient, session: OdooSession, today: string): Promise<DateRange> {
  const rows = await client.searchRead<Pick<AnalyticLineRow, 'date'>>(
    'account.analytic.line',
    [
      ['employee_id.user_id', '=', session.uid],
      ['date', '<', today]
    ],
    ['date'],
    { order: 'date desc', limit: 1 }
  )

  const lastDate = rows[0]?.date ?? today
  return { from: lastDate, to: lastDate }
}
