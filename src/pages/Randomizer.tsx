import type { ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { primeAudio } from '../randomizer/tick'
import { Wheel } from '../components/Wheel'
import {
  buildSlots,
  makeOrder,
  orderMatches,
  pickIndex,
  rotationFor,
  type Slot,
} from '../randomizer/wheel'
import { useSettings } from '../state/SettingsContext'
import { useStudents, type Student } from '../state/StudentsContext'
import { load, save } from '../state/storage'

const SPIN_MS = 4000
const REVEAL_MS = 5000
const base = import.meta.env.BASE_URL

type Phase = 'idle' | 'spinning' | 'reveal'

const DEFAULT_ACTIVITIES = [
  'Story Time',
  'English',
  'Math',
  'Science',
  'Social',
  'Special',
]

function Spinner(props: {
  students: Student[]
  ducks: number
  suffix: string
  noun: string
  panel: (reset: { onReset: () => void; canReset: boolean }) => ReactNode
}) {
  const { students, ducks, suffix, noun, panel } = props
  const { persist } = useSettings()
  const settings = { duckSlots: ducks }
  const [pickedIds, setPickedIds] = useState<string[]>(() =>
    load('picked' + suffix, []),
  )
  const [rotation, setRotation] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [result, setResult] = useState<Slot | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(
    () => save('picked' + suffix, pickedIds),
    [pickedIds, persist, suffix],
  )
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const picked = useMemo(() => new Set(pickedIds), [pickedIds])
  const studentIds = useMemo(() => students.map((s) => s.id), [students])
  const [order, setOrder] = useState<string[]>(() => load('wheel' + suffix, []))

  // Keep a stable random layout; reshuffle only when the roster or duck count changes.
  useEffect(() => {
    if (!orderMatches(order, studentIds, settings.duckSlots)) {
      setOrder(makeOrder(studentIds, settings.duckSlots))
    }
  }, [order, studentIds, settings.duckSlots])
  useEffect(() => save('wheel' + suffix, order), [order, persist, suffix])

  const slots = useMemo(
    () => buildSlots(students, picked, order),
    [students, picked, order],
  )
  const remaining = students.filter((s) => !picked.has(s.id)).length

  function startOver() {
    setPickedIds([])
    setOrder(makeOrder(studentIds, settings.duckSlots))
  }

  function spin() {
    const idx = pickIndex(slots, Math.random())
    if (idx < 0 || phase !== 'idle') return
    const chosen = slots[idx]
    setRotation(rotationFor(idx, slots.length, rotation, Math.random() - 0.5))
    setResult(chosen)
    setPhase('spinning')
    primeAudio()
    timers.current = [
      setTimeout(() => setPhase('reveal'), SPIN_MS),
      setTimeout(() => finish(chosen), SPIN_MS + REVEAL_MS),
    ]
  }

  function finish(chosen: Slot | null) {
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (chosen) {
      const id = chosen.id
      setPickedIds((ids) => (ids.includes(id) ? ids : [...ids, id]))
    }
    setResult(null)
    setRotation(0)
    setPhase('idle')
  }

  const finished = remaining === 0

  return (
    <div className="flex flex-col items-center gap-4">
      <Wheel
        slots={slots}
        rotation={rotation}
        spinning={phase === 'spinning'}
        durationMs={SPIN_MS}
      />
      <p className="text-sm text-slate-300">
        {remaining} of {students.length} {noun} left
        {slots.some((s) => s.kind === 'duck') &&
          ` · La Locura ${slots.filter((s) => s.kind === 'duck' && !s.picked).length} of ${settings.duckSlots} left`}
      </p>

      {finished ? (
        <div className="flex flex-col items-center gap-2">
          <p className="text-xl font-bold">
            {suffix ? 'All done!' : 'Everyone has had a turn!'} 🎉
          </p>
          <button
            onClick={startOver}
            className="btn px-8 py-3 text-xl font-bold text-white"
          >
            Start over
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <button
            onClick={spin}
            disabled={phase !== 'idle'}
            className="btn px-12 py-4 text-3xl font-extrabold"
          >
            Spin
          </button>
        </div>
      )}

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
            className="mt-4 btn-yellow px-10 py-3 text-2xl font-bold"
          >
            Try again
          </button>
        </div>
      )}
      {panel({
        onReset: startOver,
        canReset: pickedIds.length > 0 && phase === 'idle',
      })}
    </div>
  )
}

const ICON_BTN = 'h-6 w-6 rounded text-base font-bold leading-none text-white'

type Mode = 'students' | 'activities'

export function Randomizer() {
  const { students } = useStudents()
  const { persist, settings } = useSettings()
  const [mode, setMode] = useState<Mode>(() => load('wheelMode', 'students'))
  const [activities, setActivities] = useState<string[]>(() =>
    load('activities', DEFAULT_ACTIVITIES),
  )
  const [draft, setDraft] = useState(activities)
  const [justSaved, setJustSaved] = useState(false)

  useEffect(() => save('wheelMode', mode), [mode, persist])
  useEffect(() => save('activities', activities), [activities, persist])

  const clean = draft.map((a) => a.trim()).filter(Boolean)
  const unique = [...new Set(clean)]
  const dirty = JSON.stringify(unique) !== JSON.stringify(activities)

  const activityItems: Student[] = useMemo(
    () =>
      activities.map((name) => ({
        id: `activity:${name}`,
        preferredName: name,
        extra: {},
      })),
    [activities],
  )

  function edit(fn: (d: string[]) => string[]) {
    setDraft(fn)
    setJustSaved(false)
  }

  function onSave() {
    setActivities(unique)
    setDraft(unique)
    setJustSaved(true)
  }

  const [open, setOpen] = useState(false)

  const panel = (reset?: { onReset: () => void; canReset: boolean }) => (
    <section className="w-full max-w-md self-center">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-left font-bold"
      >
        <span>Options</span>
        <span aria-hidden>{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <div
          data-testid="options-panel"
          className="mt-2 flex flex-col gap-3 text-sm"
        >
          <label className="flex items-center gap-2">
            <span className="font-semibold">Spin for:</span>
            <select
              value={mode}
              aria-label="Spin for"
              onChange={(e) => setMode(e.target.value as Mode)}
              className="rounded border p-1"
            >
              <option value="students">Students</option>
              <option value="activities">Activities</option>
            </select>
          </label>

          {reset && (
            <button
              onClick={reset.onReset}
              disabled={!reset.canReset}
              className="btn-soft self-start px-3 py-1 disabled:opacity-50"
            >
              Reset picks
            </button>
          )}

          {mode === 'activities' && (
            <div data-testid="activity-editor" className="flex flex-col gap-1">
              <h3 className="font-bold">Activities</h3>
              {draft.length === 0 && (
                <button
                  aria-label="Add activity"
                  onClick={() => edit(() => [''])}
                  className={`${ICON_BTN} bg-green-500`}
                >
                  +
                </button>
              )}
              {draft.map((a, i) => (
                <div key={i} className="flex items-center gap-1">
                  <input
                    type="text"
                    aria-label={`Activity ${i + 1}`}
                    maxLength={30}
                    value={a}
                    onChange={(e) =>
                      edit((d) =>
                        d.map((x, j) => (j === i ? e.target.value : x)),
                      )
                    }
                    className="w-44 rounded border px-2 py-0.5"
                  />
                  <button
                    aria-label={`Add activity after ${i + 1}`}
                    onClick={() =>
                      edit((d) => [...d.slice(0, i + 1), '', ...d.slice(i + 1)])
                    }
                    className={`${ICON_BTN} bg-green-500`}
                  >
                    +
                  </button>
                  <button
                    aria-label={`Remove activity ${i + 1}`}
                    onClick={() => edit((d) => d.filter((_, j) => j !== i))}
                    className={`${ICON_BTN} bg-red-500`}
                  >
                    −
                  </button>
                </div>
              ))}
              <div className="mt-1 flex items-center gap-3">
                <button
                  onClick={onSave}
                  disabled={!dirty}
                  className="btn px-4 py-0.5 font-bold text-white disabled:opacity-50"
                >
                  Save
                </button>
                <span role="status" className="text-slate-300">
                  {dirty ? 'Unsaved changes' : justSaved ? 'Saved ✓' : ''}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )

  return (
    <div className="flex flex-col gap-4 card p-6">
      <h2 className="text-center text-3xl font-bold">Randomizer</h2>

      {mode === 'students' && students.length === 0 ? (
        <>
          <div className="text-center">
            <p className="mt-2 text-lg">Add your students first.</p>
            <Link to="/upload" className="mt-4 inline-block text-xl underline">
              Go to Students
            </Link>
          </div>
          {panel()}
        </>
      ) : mode === 'students' ? (
        <Spinner
          key="students"
          students={students}
          ducks={settings.duckSlots}
          suffix=""
          noun="students"
          panel={panel}
        />
      ) : activities.length === 0 ? (
        <>
          <p className="text-center text-lg">Add at least one activity.</p>
          {panel()}
        </>
      ) : (
        <Spinner
          key={`activities:${activities.join('|')}`}
          students={activityItems}
          ducks={0}
          suffix="-activities"
          noun="activities"
          panel={panel}
        />
      )}

      <Link to="/hub" className="text-center underline">
        Back to menu
      </Link>
    </div>
  )
}
