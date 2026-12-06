import { useQuery } from '@tanstack/react-query'
import type { DateRange } from '@shared/types'
import { timesheetsApi } from './timesheetsApi'

export function useDefaultRangeQuery() {
  return useQuery({
    queryKey: ['timesheets', 'defaultRange'],
    queryFn: timesheetsApi.fetchDefaultRange
  })
}

export function useGroupedTimesheetsQuery(range: DateRange | null) {
  return useQuery({
    queryKey: ['timesheets', 'grouped', range],
    queryFn: () => timesheetsApi.fetchGrouped(range as DateRange),
    enabled: range !== null
  })
}

export function useOpenTasksQuery(enabled: boolean) {
  return useQuery({
    queryKey: ['timesheets', 'openTasks'],
    queryFn: timesheetsApi.fetchOpenTasks,
    enabled
  })
}
