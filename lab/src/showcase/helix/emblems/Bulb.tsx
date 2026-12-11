import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'

const GLASS_RADIUS = 0.5
const GLASS_HEIGHT = 0.18
const NECK_HEIGHT = 0.3
const NECK_Y = -0.38
const CAP_RADIUS = 0.2
const THREADS = [-0.58, -0.66, -0.74]
const FILAMENT_RADIUS = 0.13
const PULSE_SPEED = 1.1
const PULSE_DEPTH = 0.18
const QUARTER_TURN = Math.PI / 2

export function Bulb({ color }: { color: string }) {
  const filament = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    const mesh = filament.current
    if (!mesh || REDUCED_MOTION) {
      return
    }
    const pulse = Math.sin(clock.elapsedTime * PULSE_SPEED)
    mesh.scale.setScalar(1 + pulse * PULSE_DEPTH)
  })

  return (
    <group rotation={[0.2, 0, -0.3]} scale={0.85}>
      <mesh position={[0, GLASS_HEIGHT, 0]}>
        <sphereGeometry args={[GLASS_RADIUS, 40, 28]} />
        <GlassMaterial color={color} opacity={0.3} glow={0.45} />
      </mesh>
      <mesh position={[0, NECK_Y, 0]}>
        <cylinderGeometry args={[0.3, CAP_RADIUS, NECK_HEIGHT, 40, 1, true]} />
        <GlassMaterial color={color} opacity={0.3} glow={0.45} />
      </mesh>
      <mesh ref={filament} position={[0, GLASS_HEIGHT, 0]}>
        <sphereGeometry args={[FILAMENT_RADIUS, 20, 14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, GLASS_HEIGHT, 0]} rotation={[QUARTER_TURN, 0, 0]}>
        <torusGeometry args={[FILAMENT_RADIUS * 1.9, 0.012, 8, 48]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {THREADS.map((height) => (
        <mesh key={height} position={[0, height, 0]} rotation={[QUARTER_TURN, 0, 0]}>
          <torusGeometry args={[CAP_RADIUS, 0.03, 10, 40]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  )
}
