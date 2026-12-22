import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMicrophone } from '../audio/useMicrophone'
import { ClassroomScene } from '../components/ClassroomScene'
import { MicMeter } from '../components/MicMeter'
import { PercentBadge } from '../components/PercentBadge'
import { BUTTON_STEP, useLaLocura } from '../state/LaLocuraContext'
import { useSettings } from '../state/SettingsContext'

type Side = 'left' | 'right' | 'center'
type Feedback = {
  kind: 'good' | 'bad'
  side: Side
  label: string
  id: number
} | null

export function Presentation() {
  const { settings } = useSettings()
  const { percent, adjust } = useLaLocura()
  const navigate = useNavigate()
  const [start] = useState(() => Date.now())
  const [now, setNow] = useState(start)
  const [feedback, setFeedback] = useState<Feedback>(null)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!feedback) return
    const id = setTimeout(() => setFeedback(null), 1600)
    return () => clearTimeout(id)
  }, [feedback])

  const totalMs = settings.timerMinutes * 60_000
  const elapsed = Math.min(totalMs, now - start)
  const progress = Math.round((elapsed / totalMs) * 100)
  const done = elapsed >= totalMs

  const act = (kind: 'good' | 'bad', side: Side, label: string) => {
    adjust(kind === 'good' ? BUTTON_STEP : -BUTTON_STEP)
    setFeedback({ kind, side, label, id: Date.now() })
  }

  const mic = useMicrophone({
    enabled: settings.micEnabled,
    sensitivity: settings.micSensitivity,
    limits: {
      loudMs: settings.micLoudSeconds * 1000,
      quietMs: settings.micQuietSeconds * 1000,
    },
    onLoud: () => act('bad', 'center', 'Too loud'),
    onQuiet: () => adjust(settings.micQuietStep),
  })

  const btn =
    'absolute rounded-3xl px-6 py-5 text-2xl font-extrabold active:scale-95 '
  const good =
    btn +
    'border-2 border-white/80 bg-green-400 text-green-950 shadow-[0_0_16px_#4ade80] hover:bg-green-300 '
  const bad =
    btn +
    'border-2 border-white/80 bg-red-400 text-red-950 shadow-[0_0_16px_#f87171] hover:bg-red-300 '

  return (
    <div className="fixed inset-0 z-50">
      <ClassroomScene percent={percent} />

      <div
        role="progressbar"
        aria-label="Time elapsed"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="absolute left-0 right-0 top-0 h-4 bg-black/40"
      >
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-pink-500 transition-[width] duration-1000 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="absolute left-1/2 top-6 -translate-x-1/2">
        <PercentBadge />
      </div>
      <div className="absolute left-1/2 top-[4.5rem] -translate-x-1/2">
        <MicMeter
          status={mic.status}
          level={mic.level}
          sensitivity={settings.micSensitivity}
        />
      </div>
      {done && (
        <div className="absolute left-1/2 top-28 -translate-x-1/2 pill px-6 py-2 text-xl font-bold">
          Time&apos;s up!
        </div>
      )}

      <button
        className={good + 'left-6 top-10'}
        onClick={() => act('good', 'left', settings.labels.raisedHand)}
      >
        {settings.labels.raisedHand}
      </button>
      <button
        className={good + 'right-6 top-10'}
        onClick={() => act('good', 'right', settings.labels.quietFocus)}
      >
        {settings.labels.quietFocus}
      </button>
      <button
        className={bad + 'bottom-6 left-6'}
        onClick={() => act('bad', 'left', settings.labels.interrupting)}
      >
        {settings.labels.interrupting}
      </button>
      <button
        className={bad + 'bottom-6 right-6'}
        onClick={() => act('bad', 'right', settings.labels.offTask)}
      >
        {settings.labels.offTask}
      </button>

      <button
        onClick={() => navigate('/hub')}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 btn-yellow px-10 py-4 text-2xl font-extrabold"
      >
        Stop
      </button>

      {feedback && (
        <div
          key={feedback.id}
          data-testid={`feedback-${feedback.kind}`}
          data-side={feedback.side}
          className={`anim-pop pointer-events-none absolute flex flex-col items-center gap-2 ${
            feedback.side === 'left'
              ? 'left-6'
              : feedback.side === 'right'
                ? 'right-6'
                : 'left-1/2 -ml-24 w-48'
          } ${feedback.kind === 'good' ? 'top-[22%]' : 'bottom-[22%]'}`}
        >
          <span className="text-9xl drop-shadow-[0_0_12px_#fff]">
            {feedback.kind === 'good' ? '👍' : '👎'}
          </span>
          <span className="pill px-5 py-2 text-3xl font-extrabold">
            {feedback.label}
          </span>
        </div>
      )}
    </div>
  )
}
