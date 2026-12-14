import { Vector3 } from 'three'
import { SPACING } from '../framing.ts'
import { packageOf } from './packages.ts'
import type { Side } from './packages.ts'

export const SIDE = 1.3
export const PIN_PITCH = 0.24
export const PIN_SLOTS = [-2, -1, 0, 1, 2]
export const BUS_SLOTS = [-1, 0, 1]
export const LEAD = 3

export function chipX(index: number) {
  return index % 2 === 0 ? SIDE : -SIDE
}

export function chipY(index: number) {
  return -index * SPACING
}

export function outwardOf(index: number) {
  return Math.sign(chipX(index))
}

export function emblemPosition(index: number): [number, number, number] {
  return [chipX(index), chipY(index), packageOf(index).emblemLift]
}

export function pinTip(index: number, side: Side, slot: number) {
  const x = chipX(index)
  const y = chipY(index)
  const spec = packageOf(index)
  const along = slot * PIN_PITCH
  const reachY = spec.halfHeight + spec.legLength
  const reachX = spec.halfWidth + spec.legLength
  if (side === 'north') {
    return new Vector3(x + along, y + reachY, 0)
  }
  if (side === 'south') {
    return new Vector3(x + along, y - reachY, 0)
  }
  const sideX = side === 'east' ? reachX : -reachX
  return new Vector3(x + sideX, y + along, 0)
}

export function outwardSide(index: number): Side {
  return outwardOf(index) > 0 ? 'east' : 'west'
}

export function inwardSide(index: number): Side {
  return outwardOf(index) > 0 ? 'west' : 'east'
}
