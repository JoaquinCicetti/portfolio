import { useMemo } from 'react'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const SIDE = 1.15
const DEPTH = 0.42
const FACE_Z = DEPTH / 2
const QUARTER_TURN = Math.PI / 2

function SoftMaterial({ color, shade = 1 }: { color: string; shade?: number }) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={0.12 * shade}
      roughness={0.85}
    />
  )
}

export function Soft({ color }: { color: string }) {
  const tile = useMemo(() => new RoundedBoxGeometry(SIDE, SIDE, DEPTH, 8, 0.2), [])
  const track = useMemo(() => new RoundedBoxGeometry(0.5, 0.22, 0.1, 6, 0.1), [])

  return (
    <group rotation={[-0.25, -0.5, 0.08]}>
      <mesh geometry={tile}>
        <SoftMaterial color={color} />
      </mesh>
      <mesh geometry={track} position={[0, 0.24, FACE_Z - 0.02]}>
        <meshStandardMaterial color="#aab1c4" roughness={0.9} />
      </mesh>
      <mesh position={[0.13, 0.24, FACE_Z + 0.05]}>
        <sphereGeometry args={[0.1, 24, 16]} />
        <SoftMaterial color="#ffffff" shade={3} />
      </mesh>
      <mesh position={[-0.22, -0.2, FACE_Z]} rotation={[QUARTER_TURN, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.1, 32]} />
        <SoftMaterial color="#ffffff" shade={2} />
      </mesh>
      <mesh position={[0.22, -0.2, FACE_Z]}>
        <torusGeometry args={[0.14, 0.035, 12, 40]} />
        <meshStandardMaterial color="#aab1c4" roughness={0.9} />
      </mesh>
    </group>
  )
}
