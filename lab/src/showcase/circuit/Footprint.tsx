import { useMemo } from 'react'
import { BufferGeometry, Vector3 } from 'three'
import { FOOT, LANES } from './layout.ts'

const HALF = 0.95
const CORNER = 0.22
const PAD_SIZE: [number, number, number] = [0.1, 0.16, 0.02]
const PAD_COLOR = '#c9a45c'
const SILK_COLOR = '#9db1d9'

function outline() {
  const corners = [
    [-HALF + CORNER, HALF],
    [HALF, HALF],
    [HALF, -HALF],
    [-HALF, -HALF],
    [-HALF, HALF - CORNER],
    [-HALF + CORNER, HALF],
  ]
  const points = corners.map(([x, y]) => new Vector3(x, y, 0.005))
  return new BufferGeometry().setFromPoints(points)
}

export function Footprint({ x, y }: { x: number; y: number }) {
  const silk = useMemo(outline, [])
  const pads = LANES.flatMap((lane) => [
    [lane, FOOT],
    [lane, -FOOT],
  ])

  return (
    <group position={[x, y, 0]}>
      <line>
        <primitive object={silk} attach="geometry" />
        <lineBasicMaterial color={SILK_COLOR} transparent opacity={0.35} />
      </line>
      {pads.map(([padX, padY]) => (
        <mesh key={`${padX}:${padY}`} position={[padX, padY, 0.01]}>
          <boxGeometry args={PAD_SIZE} />
          <meshStandardMaterial
            color={PAD_COLOR}
            emissive={PAD_COLOR}
            emissiveIntensity={0.4}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  )
}
