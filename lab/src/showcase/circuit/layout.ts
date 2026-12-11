import { Vector3 } from 'three'

export const SPACING = 3.8
export const SIDE = 1.0
export const LIFT = 0.55
export const FOOT = 0.62
export const LANES = [-0.16, 0, 0.16]
export const LEAD = 2.5

const DIAGONAL_SHIFT = Math.SQRT2 - 1

export function componentX(index: number) {
  return index % 2 === 0 ? SIDE : -SIDE
}

export function componentY(index: number) {
  return -index * SPACING
}

export function componentPosition(index: number): [number, number, number] {
  return [componentX(index), componentY(index), LIFT]
}

export function link(fromIndex: number, lane: number) {
  const toIndex = fromIndex + 1
  const startX = componentX(fromIndex)
  const endX = componentX(toIndex)
  const top = componentY(fromIndex) - FOOT
  const bottom = componentY(toIndex) + FOOT
  const run = Math.abs(endX - startX)
  const direction = Math.sign(endX - startX)
  const middle = (top + bottom) / 2
  const bend = lane * DIAGONAL_SHIFT * direction
  return [
    new Vector3(startX + lane, top, 0),
    new Vector3(startX + lane, middle + run / 2 + bend, 0),
    new Vector3(endX + lane, middle - run / 2 + bend, 0),
    new Vector3(endX + lane, bottom, 0),
  ]
}

export function traceThrough(projectCount: number, lane: number) {
  const first = componentX(0) + lane
  const last = projectCount - 1
  const lastX = componentX(last) + lane
  const points = [new Vector3(first, LEAD, 0)]
  for (let index = 0; index < last; index += 1) {
    points.push(...link(index, lane))
  }
  points.push(new Vector3(lastX, componentY(last) - LEAD, 0))
  return points
}

export function segmentsFor(projectCount: number, lane: number) {
  const last = projectCount - 1
  const firstX = componentX(0) + lane
  const lastX = componentX(last) + lane
  const leadIn = [new Vector3(firstX, LEAD, 0), new Vector3(firstX, FOOT, 0)]
  const leadOut = [
    new Vector3(lastX, componentY(last) - FOOT, 0),
    new Vector3(lastX, componentY(last) - LEAD, 0),
  ]
  const links = Array.from({ length: Math.max(last, 0) }, (_, index) => link(index, lane))
  return [leadIn, ...links, leadOut]
}
