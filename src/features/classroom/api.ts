import { api } from '../../api/client'
import type { Student } from './types'

export const loadStudents = () => api<Student[]>('/students')
export const saveStudents = (students: Student[]) =>
  api<void>('/students', { method: 'PUT', body: JSON.stringify(students) })
