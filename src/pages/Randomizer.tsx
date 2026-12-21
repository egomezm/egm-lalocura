import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Wheel } from '../components/Wheel'
import {
  buildSlots,
  isEligible,
  pickIndex,
  rotationFor,
  type Slot,
} from '../randomizer/wheel'
import { useSettings } from '../state/SettingsContext'
import { useStudents } from '../state/StudentsContext'
import { load, save } from '../state/storage'

const SPIN_MS = 4000
const REVEAL_MS = 5000
const base = import.meta.env.BASE_URL

type Phase = 'idle' | 'spinning' | 'reveal'

export function Randomizer() {
  const { students } = useStudents()
  const { persist, settings } = useSettings()
  const [pickedIds, setPickedIds] = useState<string[]>(() => load('picked', []))
  const [rotation, setRotation] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [result, setResult] = useState<Slot | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => save('picked', pickedIds), [pickedIds, persist])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const picked = useMemo(() => new Set(pickedIds), [pickedIds])
  const slots = useMemo(
    () => buildSlots(students, picked, settings.duckSlots),
    [students, picked, settings.duckSlots],
  )
  const remaining = students.filter((s) => !picked.has(s.id)).length

  function spin() {
    const idx = pickIndex(slots, Math.random())
    if (idx < 0 || phase !== 'idle') return
    const chosen = slots[idx]
    setRotation(rotationFor(idx, slots.length, rotation, Math.random() - 0.5))
    setResult(chosen)
    setPhase('spinning')
    timers.current = [
      setTimeout(() => setPhase('reveal'), SPIN_MS),
      setTimeout(() => finish(chosen), SPIN_MS + REVEAL_MS),
    ]
  }

  function finish(chosen: Slot | null) {
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (chosen?.kind === 'student') {
      const id = chosen.id
      setPickedIds((ids) => (ids.includes(id) ? ids : [...ids, id]))
    }
    setResult(null)
    setRotation(0)
    setPhase('idle')
  }

  if (students.length === 0)
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow">
        <h2 className="text-3xl font-bold">Randomizer</h2>
        <p className="mt-2 text-lg">Add your students first.</p>
        <Link to="/upload" className="mt-4 inline-block text-xl underline">
          Go to Students
        </Link>
      </div>
    )

  const finished = !slots.some(isEligible) || remaining === 0

  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-6 shadow">
      <h2 className="text-3xl font-bold">Randomizer</h2>
      <Wheel
        slots={slots}
        rotation={rotation}
        spinning={phase === 'spinning'}
        durationMs={SPIN_MS}
      />
      <p className="text-sm text-gray-600">
        {remaining} of {students.length} students left · {settings.duckSlots} La
        Locura {settings.duckSlots === 1 ? 'spot' : 'spots'}
      </p>

      {finished ? (
        <div className="flex flex-col items-center gap-2">
          <p className="text-xl font-bold">Everyone has had a turn! 🎉</p>
          <button
            onClick={() => setPickedIds([])}
            className="rounded-full bg-purple-600 px-8 py-3 text-xl font-bold text-white"
          >
            Start over
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <button
            onClick={spin}
            disabled={phase !== 'idle'}
            className="rounded-full bg-purple-600 px-12 py-4 text-3xl font-extrabold text-white shadow-lg hover:bg-purple-700 disabled:opacity-50"
          >
            Spin
          </button>
          {pickedIds.length > 0 && phase === 'idle' && (
            <button
              onClick={() => setPickedIds([])}
              className="rounded-full bg-gray-200 px-4 py-2"
            >
              Reset picks
            </button>
          )}
        </div>
      )}

      <Link to="/hub" className="underline">
        Back to menu
      </Link>

      {phase === 'reveal' && result && (
        <div
          role="status"
          data-testid="reveal"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/70 text-center text-white"
        >
          {result.kind === 'duck' ? (
            <>
              <img
                src={`${base}img/duck.jpg`}
                alt="La Locura duck"
                className="anim-pop-stay h-72 w-72 rounded-full"
              />
              <p className="text-6xl font-extrabold">¡La Locura!</p>
            </>
          ) : (
            <>
              <p className="text-8xl">🎉</p>
              <p className="anim-pop-stay text-8xl font-extrabold">
                {result.name}
              </p>
            </>
          )}
          <button
            onClick={() => finish(result)}
            className="mt-4 rounded-full bg-white px-10 py-3 text-2xl font-bold text-purple-700"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  )
}
