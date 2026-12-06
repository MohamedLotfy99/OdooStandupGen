import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AppSettings } from '@shared/types'
import { settingsApi } from './settingsApi'

const SETTINGS_KEY = ['settings']

export function useSettingsQuery() {
  return useQuery({ queryKey: SETTINGS_KEY, queryFn: settingsApi.get })
}

export function useSaveSettingsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (settings: AppSettings) => settingsApi.set(settings),
    onSuccess: (_data, settings) => {
      queryClient.setQueryData(SETTINGS_KEY, settings)
    }
  })
}
