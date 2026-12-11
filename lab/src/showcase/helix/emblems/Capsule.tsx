import { GlassMaterial } from './GlassMaterial.tsx'

const RADIUS = 0.36
const HALF_LENGTH = 0.42
const QUARTER_TURN = Math.PI / 2
const FULL_TURN = Math.PI * 2
const GRAINS: [x: number, y: number, z: number][] = [
  [0.08, -0.2, 0.05],
  [-0.12, -0.34, -0.06],
  [0.02, -0.5, 0.1],
  [0.14, -0.42, -0.1],
  [-0.06, -0.62, 0.02],
  [-0.14, -0.14, 0.12],
]

interface HalfProps {
  color: string
  opacity: number
  flipped?: boolean
}

function CapsuleHalf({ color, opacity, flipped = false }: HalfProps) {
  return (
    <group rotation={[flipped ? Math.PI : 0, 0, 0]}>
      <mesh position={[0, HALF_LENGTH / 2, 0]}>
        <cylinderGeometry args={[RADIUS, RADIUS, HALF_LENGTH, 40, 1, true]} />
        <GlassMaterial color={color} opacity={opacity} glow={0.25} />
      </mesh>
      <mesh position={[0, HALF_LENGTH, 0]}>
        <sphereGeometry args={[RADIUS, 40, 20, 0, FULL_TURN, 0, QUARTER_TURN]} />
        <GlassMaterial color={color} opacity={opacity} glow={0.25} />
      </mesh>
    </group>
  )
}

export function Capsule({ color }: { color: string }) {
  return (
    <group rotation={[0.25, 0, -0.65]} scale={1.15}>
      <CapsuleHalf color={color} opacity={0.85} />
      <CapsuleHalf color={color} opacity={0.18} flipped />
      <mesh rotation={[QUARTER_TURN, 0, 0]}>
        <torusGeometry args={[RADIUS * 1.02, 0.012, 8, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
      </mesh>
      {GRAINS.map((position) => (
        <mesh key={position.join()} position={position}>
          <sphereGeometry args={[0.055, 12, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  )
}
