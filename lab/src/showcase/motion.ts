const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

const touchQuery = window.matchMedia('(pointer: coarse)')

export const REDUCED_MOTION = reducedMotionQuery.matches
export const TOUCH_SCROLL = touchQuery.matches

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

export function smoothstep(value: number) {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}
