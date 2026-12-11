import { useMemo } from 'react'
import { BoxGeometry, EdgesGeometry } from 'three'
import { GlassMaterial } from '../../scene/emblems/GlassMaterial.tsx'
import type { PackageSpec } from '../packages.ts'
import { bodyThickness } from './Body.tsx'
import { Gold } from './materials.tsx'

const QUARTER_TURN = Math.PI / 2
const DOME_RADIUS = 0.7
const TUBE_RADIUS = 0.5
const TUBE_HEIGHT = 1.2

interface Props {
  spec: PackageSpec
  color: string
}

function Dome({ spec, color }: Props) {
  const base = bodyThickness(spec)
  const rise = spec.emblemLift - base
  const seal = Math.sqrt(Math.max(DOME_RADIUS ** 2 - rise ** 2, 0.01))
  return (
    <>
      <mesh position={[0, 0, base + 0.002]}>
        <torusGeometry args={[seal, 0.02, 8, 48]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0, spec.emblemLift]} rotation={[QUARTER_TURN, 0, 0]}>
        <sphereGeometry args={[DOME_RADIUS, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.79]} />
        <GlassMaterial color={color} opacity={0.12} glow={0.2} />
      </mesh>
    </>
  )
}

function Tube({ spec, color }: Props) {
  const base = bodyThickness(spec)
  const centre = base + TUBE_HEIGHT / 2
  return (
    <group rotation={[QUARTER_TURN, 0, 0]}>
      <mesh position={[0, centre, 0]}>
        <cylinderGeometry args={[TUBE_RADIUS, TUBE_RADIUS, TUBE_HEIGHT, 40, 1, true]} />
        <GlassMaterial color={color} opacity={0.12} glow={0.2} />
      </mesh>
      <mesh position={[0, base + TUBE_HEIGHT, 0]}>
        <sphereGeometry args={[TUBE_RADIUS, 40, 16, 0, Math.PI * 2, 0, QUARTER_TURN]} />
        <GlassMaterial color={color} opacity={0.12} glow={0.2} />
      </mesh>
      <mesh position={[0, base + 0.04, 0]} rotation={[QUARTER_TURN, 0, 0]}>
        <torusGeometry args={[TUBE_RADIUS, 0.025, 8, 48]} />
        <Gold />
      </mesh>
    </group>
  )
}

function Vitrine({ spec, color }: Props) {
  const base = bodyThickness(spec)
  const size: [number, number, number] = [
    spec.halfWidth * 1.6,
    spec.halfHeight * 1.6,
    1.05,
  ]
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(...size)), [size])
  return (
    <group position={[0, 0, base + size[2] / 2]}>
      <mesh>
        <boxGeometry args={size} />
        <GlassMaterial color={color} opacity={0.1} glow={0.2} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={color} transparent opacity={0.55} />
      </lineSegments>
    </group>
  )
}

export function Housing({ spec, color }: Props) {
  if (spec.housing === 'tube') {
    return <Tube spec={spec} color={color} />
  }
  if (spec.housing === 'vitrine') {
    return <Vitrine spec={spec} color={color} />
  }
  return <Dome spec={spec} color={color} />
}
