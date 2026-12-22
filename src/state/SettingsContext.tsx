import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { getPersistPref, load, save, setPersistPref } from './storage'

export interface Settings {
  timerMinutes: number
  micEnabled: boolean
  micSensitivity: number
  micLoudSeconds: number
  micQuietSeconds: number
  micQuietStep: number
  startPercent: number
  positiveStep: number
  negativeStep: number
  duckSlots: number
  labels: {
    raisedHand: string
    quietFocus: string
    interrupting: string
    offTask: string
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export const DEFAULT_SETTINGS: Settings = {
  timerMinutes: 10,
  micEnabled: false,
  micSensitivity: 50,
  micLoudSeconds: 3,
  micQuietSeconds: 10,
  micQuietStep: 1,
  startPercent: 50,
  positiveStep: 5,
  negativeStep: 5,
  duckSlots: 1,
  labels: {
    raisedHand: 'Raised Hand',
    quietFocus: 'Quiet Focus',
    interrupting: 'Interrupting',
    offTask: 'Off Task',
  },
}

interface SettingsState {
  settings: Settings
  save: (next: Settings) => void
  persist: boolean
  setPersist: (on: boolean) => void
}

const Ctx = createContext<SettingsState | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...load('settings', DEFAULT_SETTINGS),
  }))
  const [persist, setPersistState] = useState(getPersistPref)

  useEffect(() => save('settings', settings), [settings, persist])

  const value: SettingsState = {
    settings,
    save: setSettings,
    persist,
    setPersist: (on) => {
      setPersistPref(on)
      setPersistState(on)
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
