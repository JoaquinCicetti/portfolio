import { useMemo } from 'react'
import { link } from './layout.ts'

const VIA_RADIUS = 0.07
const VIA_RING = 0.022
const PAD_COLOR = '#c9a45c'
const BESIDE_BUS = 0.42

export function Vias({ projectCount }: { projectCount: number }) {
  const positions = useMemo(() => {
    const links = Array.from({ length: Math.max(projectCount - 1, 0) }, (_, index) => {
      return link(index, BESIDE_BUS)
    })
    return links.flatMap((points) => [points[1], points[2]])
  }, [projectCount])

  return (
    <>
      {positions.map((position) => (
        <mesh key={position.toArray().join()} position={position}>
          <torusGeometry args={[VIA_RADIUS, VIA_RING, 8, 20]} />
          <meshStandardMaterial
            color={PAD_COLOR}
            emissive={PAD_COLOR}
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
    </>
  )
}
