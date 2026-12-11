import { PIN_PITCH } from '../layout.ts'
import type { PackageSpec, Side } from '../packages.ts'
import { Gold } from './materials.tsx'

const ROTATION: Record<Side, number> = {
  north: 0,
  west: Math.PI / 2,
  south: Math.PI,
  east: -Math.PI / 2,
}

const STRIP_WIDTH = 0.1
const STRIP_THICKNESS = 0.014
const RING_RADIUS = 0.065
const RING_TUBE = 0.026
const TUCK = 0.08
const LEAD_WIDTH = 0.06

function slotsFor(count: number) {
  const middle = (count - 1) / 2
  return Array.from({ length: count }, (_, index) => index - middle)
}

function Strip({ along, edge, length }: { along: number; edge: number; length: number }) {
  return (
    <mesh position={[along, edge + (length - TUCK) / 2, STRIP_THICKNESS / 2]}>
      <boxGeometry args={[STRIP_WIDTH, length + TUCK, STRIP_THICKNESS]} />
      <Gold />
    </mesh>
  )
}

function Ring({ along, edge, length }: { along: number; edge: number; length: number }) {
  const centre = edge + length * 0.55
  const leadLength = centre - RING_RADIUS - edge + TUCK
  return (
    <>
      <mesh position={[along, centre, RING_TUBE / 2]}>
        <torusGeometry args={[RING_RADIUS, RING_TUBE, 10, 28]} />
        <Gold />
      </mesh>
      <mesh position={[along, edge - TUCK + leadLength / 2, STRIP_THICKNESS / 2]}>
        <boxGeometry args={[LEAD_WIDTH, leadLength, STRIP_THICKNESS]} />
        <Gold />
      </mesh>
    </>
  )
}

export function Pads({ spec }: { spec: PackageSpec }) {
  const Pad = spec.pad === 'ring' ? Ring : Strip
  const slots = slotsFor(spec.legsPerSide)

  return (
    <>
      {spec.sides.map((side) => {
        const isRow = side === 'north' || side === 'south'
        const edge = isRow ? spec.halfHeight : spec.halfWidth
        return (
          <group key={side} rotation={[0, 0, ROTATION[side]]}>
            {slots.map((slot) => (
              <Pad
                key={slot}
                along={slot * PIN_PITCH}
                edge={edge}
                length={spec.legLength}
              />
            ))}
          </group>
        )
      })}
    </>
  )
}
