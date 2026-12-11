export type PackageKind = 'qfp' | 'tube' | 'dip' | 'plcc' | 'qfn'
export type Side = 'north' | 'south' | 'east' | 'west'
export type Housing = 'dome' | 'tube' | 'vitrine'

export interface PackageSpec {
  kind: PackageKind
  halfWidth: number
  halfHeight: number
  legLength: number
  legsPerSide: number
  sides: Side[]
  housing: Housing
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
    legLength: 0.16,
    legsPerSide: 5,
    sides: ALL_SIDES,
    housing: 'dome',
    emblemLift: 0.69,
    emblemScale: 0.6,
  },
  tube: {
    kind: 'tube',
    halfWidth: 0.62,
    halfHeight: 0.62,
    legLength: 0.22,
    legsPerSide: 3,
    sides: ROWS,
    housing: 'tube',
    emblemLift: 0.95,
    emblemScale: 0.55,
  },
  dip: {
    kind: 'dip',
    halfWidth: 1.05,
    halfHeight: 0.62,
    legLength: 0.22,
    legsPerSide: 7,
    sides: ROWS,
    housing: 'vitrine',
    emblemLift: 0.75,
    emblemScale: 0.58,
  },
  plcc: {
    kind: 'plcc',
    halfWidth: 0.78,
    halfHeight: 0.78,
    legLength: 0.1,
    legsPerSide: 5,
    sides: ALL_SIDES,
    housing: 'dome',
    emblemLift: 0.72,
    emblemScale: 0.6,
  },
  qfn: {
    kind: 'qfn',
    halfWidth: 0.78,
    halfHeight: 0.78,
    legLength: 0.05,
    legsPerSide: 5,
    sides: ALL_SIDES,
    housing: 'dome',
    emblemLift: 0.62,
    emblemScale: 0.6,
  },
}

const ORDER: PackageKind[] = ['qfp', 'tube', 'dip', 'plcc', 'qfn']

export function packageOf(index: number) {
  return SPECS[ORDER[index % ORDER.length]]
}

export function hasSide(spec: PackageSpec, side: Side) {
  return spec.sides.includes(side)
}

export function slotReach(spec: PackageSpec) {
  return Math.floor((spec.legsPerSide - 1) / 2)
}
