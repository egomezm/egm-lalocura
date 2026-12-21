export type Slot =
  | { kind: 'student'; id: string; name: string; picked: boolean }
  | { kind: 'duck' }

export const MAX_DUCKS = 40

// Duck sections are sized so that landing on one has about `percent` chance,
// based on students still waiting. Capped so the wheel stays readable.
export function duckCount(remaining: number, percent: number): number {
  if (remaining <= 0 || percent <= 0) return 0
  const p = Math.min(percent, 90) / 100
  const d = Math.round((remaining * p) / (1 - p))
  return Math.max(1, Math.min(d, 4 * remaining, MAX_DUCKS))
}

export function buildSlots(
  students: { id: string; preferredName: string }[],
  picked: ReadonlySet<string>,
  percent: number,
): Slot[] {
  const remaining = students.filter((s) => !picked.has(s.id)).length
  const ducks = duckCount(remaining, percent)
  const total = students.length + ducks
  const duckAt = new Set<number>()
  for (let k = 0; k < ducks; k++)
    duckAt.add(Math.floor(((k + 0.5) * total) / ducks))

  const slots: Slot[] = []
  let next = 0
  for (let i = 0; i < total; i++) {
    if (duckAt.has(i)) {
      slots.push({ kind: 'duck' })
    } else {
      const s = students[next++]
      slots.push({
        kind: 'student',
        id: s.id,
        name: s.preferredName,
        picked: picked.has(s.id),
      })
    }
  }
  return slots
}

export const isEligible = (s: Slot) => s.kind === 'duck' || !s.picked

// Returns a slot index, or -1 if nothing can be picked. `rand` is in [0, 1).
export function pickIndex(slots: Slot[], rand: number): number {
  const eligible = slots.flatMap((s, i) => (isEligible(s) ? [i] : []))
  if (eligible.length === 0) return -1
  return eligible[
    Math.min(eligible.length - 1, Math.floor(rand * eligible.length))
  ]
}

// Total rotation (degrees, clockwise) so slot `index` ends under the top pointer.
export function rotationFor(
  index: number,
  total: number,
  current: number,
  jitter: number,
  turns = 5,
): number {
  const seg = 360 / total
  const target = (index + 0.5) * seg + jitter * seg * 0.7
  const desired = ((-target % 360) + 360) % 360
  const now = ((current % 360) + 360) % 360
  const delta = (desired - now + 360) % 360
  return current + turns * 360 + delta
}
