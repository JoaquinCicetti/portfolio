import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'

const DIAL_RADIUS = 0.62
const BAND_RADIUS = 0.5
const ARC_START = -Math.PI / 4
const ARC_LENGTH = (Math.PI * 3) / 2
const TICK_COUNT = 9
const TICK_RADIUS = 0.4
const NEEDLE_LENGTH = 0.44
const NEEDLE_REST = Math.PI / 2
const NEEDLE_SWING = 1.7
const SWEEP_SPEED = 0.7
const FACE_FORWARD = Math.PI / 2

function tickAngle(index: number) {
  const step = ARC_LENGTH / (TICK_COUNT - 1)
  return ARC_START + index * step
}

export function Gauge({ color }: { color: string }) {
  const needle = useRef<Group>(null)

  useFrame(({ clock }) => {
    const pivot = needle.current
    if (!pivot || REDUCED_MOTION) {
      return
    }
    const sweep = Math.sin(clock.elapsedTime * SWEEP_SPEED)
    pivot.rotation.z = NEEDLE_REST - sweep * NEEDLE_SWING
  })

  const ticks = Array.from({ length: TICK_COUNT }, (_, index) => tickAngle(index))

  return (
    <group rotation={[0.3, -0.35, 0.05]} scale={0.95}>
      <mesh rotation={[FACE_FORWARD, 0, 0]}>
        <cylinderGeometry args={[DIAL_RADIUS, DIAL_RADIUS, 0.08, 48]} />
        <GlassMaterial color={color} opacity={0.22} glow={0.3} />
      </mesh>
      <mesh rotation={[0, 0, ARC_START]} position={[0, 0, 0.05]}>
        <torusGeometry args={[BAND_RADIUS, 0.035, 10, 64, ARC_LENGTH]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      {ticks.map((angle) => (
        <mesh
          key={angle}
          position={[Math.cos(angle) * TICK_RADIUS, Math.sin(angle) * TICK_RADIUS, 0.05]}
          rotation={[0, 0, angle]}
        >
          <boxGeometry args={[0.07, 0.016, 0.016]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      <group ref={needle} position={[0, 0, 0.08]} rotation={[0, 0, NEEDLE_REST]}>
        <mesh position={[NEEDLE_LENGTH / 2, 0, 0]}>
          <boxGeometry args={[NEEDLE_LENGTH, 0.03, 0.02]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.09]}>
        <sphereGeometry args={[0.06, 20, 14]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}
