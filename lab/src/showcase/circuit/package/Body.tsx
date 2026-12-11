import { useMemo } from 'react'
import { BoxGeometry, EdgesGeometry } from 'three'
import type { PackageKind, PackageSpec } from '../packages.ts'
import { BODY, CERAMIC, STEEL } from './materials.tsx'

const THICKNESS: Record<PackageKind, number> = {
  qfp: 0.14,
  plcc: 0.2,
  qfn: 0.08,
  dip: 0.22,
  tube: 0.26,
}

const QUARTER_TURN = Math.PI / 2

export function bodyThickness(spec: PackageSpec) {
  return THICKNESS[spec.kind]
}

function TubeBase({ spec }: { spec: PackageSpec }) {
  const height = bodyThickness(spec)
  return (
    <mesh position={[0, 0, height / 2]} rotation={[QUARTER_TURN, 0, 0]}>
      <cylinderGeometry args={[spec.halfWidth * 0.9, spec.halfWidth, height, 40]} />
      <meshStandardMaterial color={STEEL} metalness={0.8} roughness={0.35} />
    </mesh>
  )
}

function Block({ spec, color }: { spec: PackageSpec; color: string }) {
  const height = bodyThickness(spec)
  const size: [number, number, number] = [spec.halfWidth * 2, spec.halfHeight * 2, height]
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(...size)), [size])
  const shade = spec.kind === 'dip' ? CERAMIC : BODY

  return (
    <group position={[0, 0, height / 2]}>
      <mesh>
        <boxGeometry args={size} />
        <meshStandardMaterial color={shade} roughness={0.6} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={color} transparent opacity={0.7} />
      </lineSegments>
    </group>
  )
}

function PinOneMark({ spec }: { spec: PackageSpec }) {
  const height = bodyThickness(spec)
  const x = -spec.halfWidth + 0.15
  const y = spec.halfHeight - 0.15
  return (
    <mesh position={[x, y, height + 0.002]}>
      <circleGeometry args={[0.045, 16]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
  )
}

export function Body({ spec, color }: { spec: PackageSpec; color: string }) {
  if (spec.kind === 'tube') {
    return <TubeBase spec={spec} />
  }
  return (
    <>
      <Block spec={spec} color={color} />
      <PinOneMark spec={spec} />
    </>
  )
}
