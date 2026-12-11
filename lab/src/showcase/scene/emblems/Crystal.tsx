import { useMemo } from 'react'
import { EdgesGeometry, IcosahedronGeometry } from 'three'
import { GlassMaterial } from './GlassMaterial.tsx'

const RADIUS = 0.75

export function Crystal({ color }: { color: string }) {
  const body = useMemo(() => new IcosahedronGeometry(RADIUS), [])
  const edges = useMemo(() => new EdgesGeometry(body), [body])

  return (
    <group>
      <mesh geometry={body}>
        <GlassMaterial color={color} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={color} />
      </lineSegments>
    </group>
  )
}
