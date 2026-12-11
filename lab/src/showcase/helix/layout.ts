export const RADIUS = 2.2
export const EMBLEM_RADIUS = 3.1
export const RUNG_ANGLE = 0.42
export const RUNG_RISE = 0.55
export const RUNGS_PER_PROJECT = 5
export const PADDING_RUNGS = 7

export type Strand = 0 | 1
export type Point = [x: number, y: number, z: number]

export function rungOfProject(index: number) {
  return PADDING_RUNGS + index * RUNGS_PER_PROJECT
}

export function rungCount(projectCount: number) {
  const gaps = Math.max(projectCount - 1, 0)
  return PADDING_RUNGS * 2 + gaps * RUNGS_PER_PROJECT + 1
}

export function focusedRung(progress: number, projectCount: number) {
  const gaps = Math.max(projectCount - 1, 0)
  return PADDING_RUNGS + progress * gaps * RUNGS_PER_PROJECT
}

export function strandPoint(rung: number, strand: Strand, radius = RADIUS): Point {
  const angle = rung * RUNG_ANGLE + strand * Math.PI
  const x = radius * Math.sin(angle)
  const y = -rung * RUNG_RISE
  const z = radius * Math.cos(angle)
  return [x, y, z]
}
