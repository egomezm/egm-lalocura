import { dbToMeter, thresholdDb } from '../audio/detector'
import type { MicStatus } from '../audio/useMicrophone'

const messages: Partial<Record<MicStatus, string>> = {
  starting: 'Starting microphone…',
  denied:
    'Microphone blocked. Allow it in the browser to use listening; the buttons still work.',
  unavailable: 'No microphone found. The buttons still work.',
}

export function MicMeter(props: {
  status: MicStatus
  level: number
  sensitivity: number
}) {
  if (props.status === 'off') return null
  if (props.status !== 'listening')
    return (
      <div
        role="status"
        className="rounded-full bg-white/90 px-4 py-1 text-sm font-semibold"
      >
        {messages[props.status]}
      </div>
    )
  return (
    <div
      role="status"
      aria-label="Microphone listening"
      className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold"
    >
      🎤
      <div className="relative h-3 w-32 overflow-hidden rounded bg-gray-300">
        <div
          data-testid="mic-level"
          className="h-full bg-green-500 transition-[width] duration-100"
          style={{ width: `${props.level * 100}%` }}
        />
        <div
          className="absolute top-0 h-full w-0.5 bg-red-600"
          style={{
            left: `${dbToMeter(thresholdDb(props.sensitivity)) * 100}%`,
          }}
        />
      </div>
    </div>
  )
}
