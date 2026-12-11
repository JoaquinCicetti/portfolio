import { PIN_PITCH } from '../layout.ts'
import type { PackageKind, PackageSpec, Side } from '../packages.ts'
import { Gold } from './materials.tsx'

const ROTATION: Record<Side, number> = {
  north: 0,
  west: Math.PI / 2,
  south: Math.PI,
  east: -Math.PI / 2,
}

const LEG_SIZE: Record<PackageKind, [width: number, thickness: number]> = {
  qfp: [0.08, 0.03],
  plcc: [0.1, 0.07],
  qfn: [0.12, 0.015],
  dip: [0.1, 0.04],
  tube: [0.1, 0.04],
}

function slotsFor(count: number) {
  const middle = (count - 1) / 2
  return Array.from({ length: count }, (_, index) => index - middle)
}

export function Legs({ spec }: { spec: PackageSpec }) {
  const [width, thickness] = LEG_SIZE[spec.kind]
  const slots = slotsFor(spec.legsPerSide)

  return (
    <>
      {spec.sides.map((side) => {
        const isRow = side === 'north' || side === 'south'
        const edge = isRow ? spec.halfHeight : spec.halfWidth
        const reach = edge + spec.legLength / 2
        return (
          <group key={side} rotation={[0, 0, ROTATION[side]]}>
            {slots.map((slot) => (
              <mesh key={slot} position={[slot * PIN_PITCH, reach, thickness / 2]}>
                <boxGeometry args={[width, spec.legLength + 0.06, thickness]} />
                <Gold />
              </mesh>
            ))}
          </group>
        )
      })}
    </>
  )
}
