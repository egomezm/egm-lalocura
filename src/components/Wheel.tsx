import type { Slot } from '../randomizer/wheel'

const R = 96
const PALETTE = [
  '#f472b6',
  '#fb923c',
  '#facc15',
  '#4ade80',
  '#22d3ee',
  '#a78bfa',
]

const point = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180
  return [r * Math.sin(a), -r * Math.cos(a)] as const
}

export function Wheel(props: {
  slots: Slot[]
  rotation: number
  spinning: boolean
  durationMs: number
}) {
  const { slots } = props
  const n = slots.length
  const seg = 360 / n
  const fontSize = Math.max(4, Math.min(9, ((2 * Math.PI * 60) / n) * 0.6))
  const maxChars = Math.floor(70 / (0.55 * fontSize))

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
      <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 text-4xl drop-shadow">
        🔻
      </div>
      <svg
        viewBox="-100 -100 200 200"
        role="img"
        aria-label="Randomizer wheel"
        className="h-full w-full"
        style={{
          transform: `rotate(${props.rotation}deg)`,
          transition: props.spinning
            ? `transform ${props.durationMs}ms cubic-bezier(0.17, 0.67, 0.12, 0.99)`
            : 'none',
        }}
      >
        {slots.map((s, i) => {
          const a0 = i * seg
          const a1 = (i + 1) * seg
          const [x0, y0] = point(a0, R)
          const [x1, y1] = point(a1, R)
          const mid = a0 + seg / 2
          const isDuck = s.kind === 'duck'
          const picked = !isDuck && s.picked
          const fill = isDuck
            ? '#5b21b6'
            : picked
              ? '#1e1b4b'
              : PALETTE[i % PALETTE.length]
          const label = isDuck
            ? '🦆'
            : s.name.length > maxChars
              ? `${s.name.slice(0, maxChars - 1)}…`
              : s.name
          return (
            <g
              key={i}
              data-testid={isDuck ? 'slot-duck' : 'slot-student'}
              data-picked={picked ? 'true' : 'false'}
            >
              {n === 1 ? (
                <circle r={R} fill={fill} stroke="#0b0830" strokeWidth={0.8} />
              ) : (
                <path
                  d={`M0 0 L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z`}
                  fill={fill}
                  stroke="#0b0830"
                  strokeWidth={0.8}
                />
              )}
              <text
                transform={`rotate(${mid - 90}) translate(22 0)`}
                dominantBaseline="middle"
                fontSize={isDuck ? fontSize * 1.3 : fontSize}
                fontWeight={700}
                fill={picked ? '#64748b' : '#0b0830'}
              >
                {label}
              </text>
            </g>
          )
        })}
        <circle r={10} fill="#0b0830" stroke="#22d3ee" strokeWidth={2} />
      </svg>
    </div>
  )
}
