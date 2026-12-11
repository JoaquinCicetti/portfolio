export type PackageKind = 'qfp' | 'round' | 'dip' | 'plcc' | 'qfn'
export type Side = 'north' | 'south' | 'east' | 'west'
export type PadShape = 'strip' | 'ring'

export interface PackageSpec {
  kind: PackageKind
  halfWidth: number
  halfHeight: number
  legLength: number
  legsPerSide: number
  sides: Side[]
  pad: PadShape
  emblemLift: number
  emblemScale: number
}

const ALL_SIDES: Side[] = ['north', 'south', 'east', 'west']
const ROWS: Side[] = ['north', 'south']

const SPECS: Record<PackageKind, PackageSpec> = {
  qfp: {
    kind: 'qfp',
    halfWidth: 0.8,
    halfHeight: 0.8,
    legLength: 0.24,
    legsPerSide: 5,
    sides: ALL_SIDES,
    pad: 'strip',
    emblemLift: 0.42,
    emblemScale: 0.64,
  },
  round: {
    kind: 'round',
    halfWidth: 0.8,
    halfHeight: 0.8,
    legLength: 0.22,
    legsPerSide: 3,
    sides: ROWS,
    pad: 'ring',
    emblemLift: 0.42,
    emblemScale: 0.64,
  },
  dip: {
    kind: 'dip',
    halfWidth: 1.1,
    halfHeight: 0.8,
    legLength: 0.26,
    legsPerSide: 7,
    sides: ROWS,
    pad: 'ring',
    emblemLift: 0.42,
    emblemScale: 0.64,
  },
  plcc: {
    kind: 'plcc',
    halfWidth: 0.78,
    halfHeight: 0.78,
    legLength: 0.2,
    legsPerSide: 5,
    sides: ALL_SIDES,
    pad: 'strip',
    emblemLift: 0.42,
    emblemScale: 0.62,
  },
  qfn: {
    kind: 'qfn',
    halfWidth: 0.78,
    halfHeight: 0.78,
    legLength: 0.16,
    legsPerSide: 5,
    sides: ALL_SIDES,
    pad: 'strip',
    emblemLift: 0.42,
    emblemScale: 0.62,
  },
}

const ORDER: PackageKind[] = ['qfp', 'round', 'dip', 'plcc', 'qfn']

export function packageOf(index: number) {
  return SPECS[ORDER[index % ORDER.length]]
}

export function hasSide(spec: PackageSpec, side: Side) {
  return spec.sides.includes(side)
}
