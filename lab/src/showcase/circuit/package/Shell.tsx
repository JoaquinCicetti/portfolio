import { useMemo } from 'react'
import { BoxGeometry, EdgesGeometry } from 'three'
import { GlassMaterial } from '../../scene/emblems/GlassMaterial.tsx'
import type { PackageSpec } from '../packages.ts'

export const SHELL_HEIGHT = 1.2

export function Shell({ spec, color }: { spec: PackageSpec; color: string }) {
  const size: [number, number, number] = [
    spec.halfWidth * 2,
    spec.halfHeight * 2,
    SHELL_HEIGHT,
  ]
  const box = useMemo(() => new BoxGeometry(...size), [size[0], size[1]])
  const edges = useMemo(() => new EdgesGeometry(box), [box])

  return (
    <group position={[0, 0, SHELL_HEIGHT / 2]}>
      <mesh geometry={box}>
        <GlassMaterial color={color} opacity={0.08} glow={0.2} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={color} transparent opacity={0.75} />
      </lineSegments>
    </group>
  )
}
