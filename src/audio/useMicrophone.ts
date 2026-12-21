import { useEffect, useRef, useState } from 'react'
import {
  createDetector,
  dbToMeter,
  rmsToDb,
  thresholdDb,
  type Limits,
} from './detector'

export type MicStatus =
  'off' | 'starting' | 'listening' | 'denied' | 'unavailable'

interface Options {
  enabled: boolean
  sensitivity: number
  limits: Limits
  onLoud: () => void
  onQuiet: () => void
}

const TICK_MS = 100

export function useMicrophone(opts: Options) {
  const [status, setStatus] = useState<MicStatus>(
    opts.enabled ? 'starting' : 'off',
  )
  const [level, setLevel] = useState(0)
  const latest = useRef(opts)
  useEffect(() => {
    latest.current = opts
  })

  useEffect(() => {
    if (!opts.enabled) return
    let cancelled = false
    let stream: MediaStream | null = null
    let ctx: AudioContext | null = null
    let timer: ReturnType<typeof setInterval> | undefined

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('unavailable')
        return
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      } catch (e) {
        const name = e instanceof DOMException ? e.name : ''
        setStatus(
          name === 'NotAllowedError' || name === 'SecurityError'
            ? 'denied'
            : 'unavailable',
        )
        return
      }
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      ctx = new AudioContext()
      await ctx.resume()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      ctx.createMediaStreamSource(stream).connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      const detector = createDetector()
      setStatus('listening')

      timer = setInterval(() => {
        analyser.getFloatTimeDomainData(buf)
        let sum = 0
        for (const v of buf) sum += v * v
        const db = rmsToDb(Math.sqrt(sum / buf.length))
        setLevel(dbToMeter(db))
        const o = latest.current
        const isLoud = db > thresholdDb(o.sensitivity)
        const ev = detector.tick(isLoud, TICK_MS, o.limits)
        if (ev === 'loud') o.onLoud()
        else if (ev === 'quiet') o.onQuiet()
      }, TICK_MS)
    }

    void start()
    return () => {
      cancelled = true
      clearInterval(timer)
      stream?.getTracks().forEach((t) => t.stop())
      void ctx?.close()
    }
  }, [opts.enabled])

  return { status: opts.enabled ? status : 'off', level }
}
