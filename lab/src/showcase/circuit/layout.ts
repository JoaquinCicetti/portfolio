import { Vector3 } from 'three'

export const SPACING = 3.7
export const SIDE = 1.05
export const CHIP_HALF = 0.8
export const PIN_LENGTH = 0.16
export const PIN_PITCH = 0.24
export const PIN_SLOTS = [-2, -1, 0, 1, 2]
export const BUS_SLOTS = [-1, 0, 1]
export const LEAD = 3
export const CHIP_HEIGHT = 0.14
export const BUBBLE_RADIUS = 0.7
export const BUBBLE_LIFT = CHIP_HEIGHT + 0.55

export type Side = 'north' | 'south' | 'east' | 'west'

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
  return [chipX(index), chipY(index), BUBBLE_LIFT]
}

export function pinTip(index: number, side: Side, slot: number) {
  const x = chipX(index)
  const y = chipY(index)
  const reach = CHIP_HALF + PIN_LENGTH
  const along = slot * PIN_PITCH
  if (side === 'north') {
    return new Vector3(x + along, y + reach, 0)
  }
  if (side === 'south') {
    return new Vector3(x + along, y - reach, 0)
  }
  const sideX = side === 'east' ? reach : -reach
  return new Vector3(x + sideX, y + along, 0)
}

export function outwardSide(index: number): Side {
  return outwardOf(index) > 0 ? 'east' : 'west'
}

export function inwardSide(index: number): Side {
  return outwardOf(index) > 0 ? 'west' : 'east'
}
