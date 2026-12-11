export type Level = 'nominal' | 'high' | 'critical'

const HIGH_FROM = 0.75
const CRITICAL_FROM = 0.9

export const LEVEL_COLOR: Record<Level, string> = {
  nominal: 'bg-ok',
  high: 'bg-warn',
  critical: 'bg-alert',
}

export function levelOf(ratio: number): Level {
  if (ratio >= CRITICAL_FROM) {
    return 'critical'
  }
  if (ratio >= HIGH_FROM) {
    return 'high'
  }
  return 'nominal'
}
