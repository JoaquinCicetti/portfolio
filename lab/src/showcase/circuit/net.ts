import type { Vector3 } from 'three'

export type NetKind = 'bus' | 'skip' | 'stub' | 'decor'

export interface Net {
  points: Vector3[]
  kind: NetKind
  radius: number
  endsInVia: boolean
  carriesPulse: boolean
}

export function net(
  points: Vector3[],
  kind: NetKind,
  radius: number,
  extra: Partial<Net> = {},
): Net {
  return { points, kind, radius, endsInVia: false, carriesPulse: false, ...extra }
}
