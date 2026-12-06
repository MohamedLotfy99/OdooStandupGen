import { create } from 'zustand'

interface StandupState {
  text: string
  todayManualText: string
  usedAi: boolean | null
  aiError: string | null
  generating: boolean
  setText: (text: string) => void
  setTodayManualText: (text: string) => void
  setResult: (text: string, usedAi: boolean, aiError?: string) => void
  setGenerating: (generating: boolean) => void
}

export const useStandupStore = create<StandupState>((set) => ({
  text: '',
  todayManualText: '',
  usedAi: null,
  aiError: null,
  generating: false,
  setText: (text) => set({ text }),
  setTodayManualText: (todayManualText) => set({ todayManualText }),
  setResult: (text, usedAi, aiError) => set({ text, usedAi, aiError: aiError ?? null }),
  setGenerating: (generating) => set({ generating })
}))
