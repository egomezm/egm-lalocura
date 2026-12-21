export type MicEvent = 'loud' | 'quiet' | null

export interface Limits {
  loudMs: number
  quietMs: number
}

// Sensitivity 0-100 maps to a threshold of -20 dBFS (least) to -60 dBFS (most).
export function thresholdDb(sensitivity: number): number {
  return -20 - 0.4 * Math.min(100, Math.max(0, sensitivity))
}

export function rmsToDb(rms: number): number {
  return rms > 0 ? 20 * Math.log10(rms) : -100
}

// Maps a dBFS value to 0..1 for the level meter.
export function dbToMeter(db: number): number {
  return Math.min(1, Math.max(0, (db + 70) / 70))
}

export function createDetector() {
  let loud = 0
  let quiet = 0
  return {
    tick(isLoud: boolean, dtMs: number, limits: Limits): MicEvent {
      if (isLoud) {
        quiet = 0
        loud += dtMs
        if (loud >= limits.loudMs) {
          loud = 0
          return 'loud'
        }
      } else {
        loud = 0
        quiet += dtMs
        if (quiet >= limits.quietMs) {
          quiet = 0
          return 'quiet'
        }
      }
      return null
    },
  }
}
