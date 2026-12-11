import type { Vector3 } from 'three'

export type PartKind = 'resistor' | 'capacitor' | 'diode' | 'inductor'

export interface Part {
  kind: PartKind
  at: Vector3
  angle: number
}

export type NetKind = 'bus' | 'skip' | 'stub' | 'decor'

export interface Net {
  points: Vector3[]
  kind: NetKind
  radius: number
  endsInVia: boolean
  startsInVia: boolean
  carriesPulse: boolean
  part?: Part
}

export function net(
  points: Vector3[],
  kind: NetKind,
  radius: number,
  extra: Partial<Net> = {},
): Net {
  return {
    points,
    kind,
    radius,
    endsInVia: false,
    startsInVia: false,
    carriesPulse: false,
    ...extra,
  }
}
