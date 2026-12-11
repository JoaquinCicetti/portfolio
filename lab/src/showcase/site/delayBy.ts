import type { CSSProperties } from 'react'

export function delayBy(milliseconds: number): CSSProperties {
  return { animationDelay: `${milliseconds}ms` }
}
