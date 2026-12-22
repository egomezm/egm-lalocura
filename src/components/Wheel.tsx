import { useEffect, useRef } from 'react'
import { playWoodTick } from '../randomizer/tick'
import type { Slot } from '../randomizer/wheel'

const R = 96
const PALETTE = [
  '#ec4899',
  '#f59e0b',
  '#a855f7',
  '#3b82f6',
  '#14b8a6',
  '#f472b6',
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
  const fontSize = Math.max(4, Math.min(10, ((2 * Math.PI * 60) / n) * 0.55))
  const maxChars = Math.floor(62 / (0.6 * fontSize))
  const svgRef = useRef<SVGGElement>(null)
  const pinRef = useRef<SVGGElement>(null)

  // Tick every time a slice edge passes the pin while the wheel is spinning.
  useEffect(() => {
    if (!props.spinning || n < 2) return
    const sliceAtPin = () => {
      const el = svgRef.current
      if (!el) return 0
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform)
      const deg = (Math.atan2(m.b, m.a) * 180) / Math.PI
      return Math.floor((((-deg % 360) + 360) % 360) / seg)
    }
    let last = sliceAtPin()
    let raf = requestAnimationFrame(function loop() {
      const cur = sliceAtPin()
      if (cur !== last) {
        last = cur
        playWoodTick()
        pinRef.current?.animate(
          [{ transform: 'rotate(-28deg)' }, { transform: 'rotate(0deg)' }],
          { duration: 140, easing: 'ease-out' },
        )
      }
      raf = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(raf)
  }, [props.spinning, n, seg])

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
      <svg
        viewBox="-108 -114 216 222"
        role="img"
        aria-label="Randomizer wheel"
        className="h-full w-full"
      >
        <circle r={106} fill="#facc15" />
        <circle r={100} fill="#2563eb" />
        <g
          ref={svgRef}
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
            const picked = s.picked
            const fill = isDuck
              ? '#7c3aed'
              : picked
                ? '#1e1b4b'
                : PALETTE[i % PALETTE.length]
            const label = isDuck
              ? 'LA LOCURA'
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
                  <circle r={R} fill={fill} stroke="#fff" strokeWidth={0.8} />
                ) : (
                  <path
                    d={`M0 0 L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z`}
                    fill={fill}
                    stroke="#fff"
                    strokeWidth={0.8}
                  />
                )}
                <text
                  transform={`rotate(${mid - 90}) translate(${R - 6} 0)`}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fontSize={fontSize}
                  fontWeight={800}
                  letterSpacing={0.5}
                  fill={picked ? '#64748b' : '#fff'}
                >
                  {label.toUpperCase()}
                </text>
              </g>
            )
          })}
          <circle r={24} fill="#fff" />
          <circle r={20} fill="#db2777" stroke="#2563eb" strokeWidth={3} />
        </g>
        <g ref={pinRef} style={{ transformOrigin: '0px -96px' }}>
          <path d="M-5 -108 L5 -108 L0 -88 Z" fill="#ef4444" stroke="#7f1d1d" />
          <circle cx={0} cy={-106} r={4} fill="#ef4444" stroke="#7f1d1d" />
        </g>
      </svg>
    </div>
  )
}
