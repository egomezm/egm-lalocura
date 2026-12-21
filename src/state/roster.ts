import type { Student } from './StudentsContext'

export type Row = (string | number | boolean | Date | null | undefined)[]

const text = (v: Row[number]) => (v == null ? '' : String(v).trim())

export function detectNameColumn(headers: string[]): number {
  const patterns = [/preferred|nick|goes by|called/i, /first|given/i, /name/i]
  for (const p of patterns) {
    const i = headers.findIndex((h) => p.test(h))
    if (i >= 0) return i
  }
  return 0
}

export function buildStudents(
  rows: Row[],
  nameCol: number,
  extraCols: number[],
): Student[] {
  const headers = rows[0]?.map(text) ?? []
  return rows
    .slice(1)
    .filter((r) => text(r[nameCol]) !== '')
    .map((r, i) => ({
      id: String(i + 1),
      preferredName: text(r[nameCol]),
      extra: Object.fromEntries(
        extraCols.map((c) => [headers[c] || `Column ${c + 1}`, text(r[c])]),
      ),
    }))
}
