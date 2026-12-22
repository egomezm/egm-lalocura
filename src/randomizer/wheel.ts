export type Slot =
  | { kind: 'student'; id: string; name: string; picked: boolean }
  | { kind: 'duck'; id: string; picked: boolean }

export const MAX_DUCKS = 5
export const duckId = (n: number) => `duck-${n}`

const clampDucks = (n: number) =>
  Math.max(0, Math.min(MAX_DUCKS, Math.round(n)))

// Fisher-Yates shuffle (returns a new array).
function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Random placement of every student and each La Locura appearance on the wheel.
export function makeOrder(
  studentIds: string[],
  duckSlots: number,
  rand: () => number = Math.random,
): string[] {
  const ducks = Array.from({ length: clampDucks(duckSlots) }, (_, i) =>
    duckId(i + 1),
  )
  return shuffle([...studentIds, ...ducks], rand)
}

// A stored order is only reusable if it holds exactly the expected entries.
export function orderMatches(
  order: string[],
  studentIds: string[],
  duckSlots: number,
): boolean {
  const expected = [
    ...studentIds,
    ...Array.from({ length: clampDucks(duckSlots) }, (_, i) => duckId(i + 1)),
  ]
  return (
    order.length === expected.length &&
    new Set(order).size === expected.length &&
    expected.every((id) => order.includes(id))
  )
}

export function buildSlots(
  students: { id: string; preferredName: string }[],
  picked: ReadonlySet<string>,
  order: string[],
): Slot[] {
  const byId = new Map(students.map((s) => [s.id, s]))
  return order.flatMap((id): Slot[] => {
    const student = byId.get(id)
    if (student)
      return [
        {
          kind: 'student',
          id,
          name: student.preferredName,
          picked: picked.has(id),
        },
      ]
    return id.startsWith('duck-')
      ? [{ kind: 'duck', id, picked: picked.has(id) }]
      : []
  })
}

export const isEligible = (s: Slot) => !s.picked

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
