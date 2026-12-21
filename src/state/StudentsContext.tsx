import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { load, save } from './storage'
import { useSettings } from './SettingsContext'

export interface Student {
  id: string
  preferredName: string
  extra: Record<string, string>
}

interface StudentsState {
  students: Student[]
  setStudents: (s: Student[]) => void
  clear: () => void
}

const Ctx = createContext<StudentsState | null>(null)

export function StudentsProvider({ children }: { children: ReactNode }) {
  const { persist } = useSettings()
  const [students, setStudents] = useState<Student[]>(() =>
    load<Student[]>('students', []),
  )

  useEffect(() => save('students', students), [students, persist])

  const value: StudentsState = {
    students,
    setStudents,
    clear: () => setStudents([]),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStudents() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStudents must be used inside StudentsProvider')
  return ctx
}
