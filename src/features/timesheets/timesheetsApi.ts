import type { DateRange, GroupedEntry, OpenTask } from '@shared/types'
import { getActiveSession } from '../../lib/session'
import { fetchDefaultRange, fetchGroupedTimesheets } from '../../lib/odoo/timesheets'
import { fetchOpenTasks } from '../../lib/odoo/tasks'

export const timesheetsApi = {
  fetchGrouped: async (range: DateRange): Promise<GroupedEntry[]> => {
    const { client, session } = getActiveSession()
    return fetchGroupedTimesheets(client, session, range)
  },
  fetchDefaultRange: async (): Promise<DateRange> => {
    const { client, session } = getActiveSession()
    return fetchDefaultRange(client, session, new Date().toISOString().slice(0, 10))
  },
  fetchOpenTasks: async (): Promise<OpenTask[]> => {
    const { client, session } = getActiveSession()
    return fetchOpenTasks(client, session)
  }
}
