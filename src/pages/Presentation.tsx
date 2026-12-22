import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMicrophone } from '../audio/useMicrophone'
import { ClassroomScene } from '../components/ClassroomScene'
import { MicMeter } from '../components/MicMeter'
import { PercentBadge } from '../components/PercentBadge'
import { useLaLocura } from '../state/LaLocuraContext'
import { useSettings } from '../state/SettingsContext'

type Feedback = { kind: 'good' | 'bad'; id: number } | null

const base = import.meta.env.BASE_URL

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

  const act = (kind: 'good' | 'bad') => {
    adjust(kind === 'good' ? settings.positiveStep : -settings.negativeStep)
    setFeedback({ kind, id: Date.now() })
  }

  const mic = useMicrophone({
    enabled: settings.micEnabled,
    sensitivity: settings.micSensitivity,
    limits: {
      loudMs: settings.micLoudSeconds * 1000,
      quietMs: settings.micQuietSeconds * 1000,
    },
    onLoud: () => act('bad'),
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

      <button className={good + 'left-6 top-10'} onClick={() => act('good')}>
        {settings.labels.raisedHand}
      </button>
      <button className={good + 'right-6 top-10'} onClick={() => act('good')}>
        {settings.labels.quietFocus}
      </button>
      <button className={bad + 'bottom-6 left-6'} onClick={() => act('bad')}>
        {settings.labels.interrupting}
      </button>
      <button className={bad + 'bottom-6 right-6'} onClick={() => act('bad')}>
        {settings.labels.offTask}
      </button>

      <button
        onClick={() => navigate('/hub')}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 btn-yellow px-10 py-4 text-2xl font-extrabold"
      >
        Stop
      </button>

      {feedback?.kind === 'good' && (
        <div
          key={feedback.id}
          data-testid="feedback-good"
          className="anim-slide-in pointer-events-none absolute left-1/4 top-1/3 text-9xl"
        >
          👍
        </div>
      )}
      {feedback?.kind === 'bad' && (
        <img
          key={feedback.id}
          data-testid="feedback-bad"
          src={`${base}img/duck.jpg`}
          alt="La Locura duck"
          className="anim-pop pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 mix-blend-multiply"
        />
      )}
    </div>
  )
}
