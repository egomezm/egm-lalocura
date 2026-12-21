import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { load, save } from './storage'

export const DEFAULT_PERCENT = 50

interface LaLocuraState {
  percent: number
  adjust: (delta: number) => void
  setPercent: (value: number) => void
}

const Ctx = createContext<LaLocuraState | null>(null)
const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)))

export function LaLocuraProvider({ children }: { children: ReactNode }) {
  const [percent, setRaw] = useState(() => load('percent', DEFAULT_PERCENT))

  useEffect(() => save('percent', percent), [percent])

  const value: LaLocuraState = {
    percent,
    setPercent: (v) => setRaw(clamp(v)),
    adjust: (d) => setRaw((p) => clamp(p + d)),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLaLocura() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useLaLocura must be used inside LaLocuraProvider')
  return ctx
}
