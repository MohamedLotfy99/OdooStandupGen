import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { StandupHistoryEntry } from '@shared/types'
import { historyApi } from './historyApi'

const HISTORY_KEY = ['history']

export function useHistoryQuery() {
  return useQuery({ queryKey: HISTORY_KEY, queryFn: historyApi.list })
}

export function useAddHistoryMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (entry: Omit<StandupHistoryEntry, 'id'>) => historyApi.add(entry),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: HISTORY_KEY })
  })
}

export function useClearHistoryMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: historyApi.clear,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: HISTORY_KEY })
  })
}
