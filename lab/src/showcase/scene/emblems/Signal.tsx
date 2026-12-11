import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group, Mesh, MeshBasicMaterial } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'

const CORE_RADIUS = 0.26
const RING_COUNT = 3
const RING_START = 0.34
const RING_REACH = 0.5
const PULSE_SPEED = 0.18
const STILL_PHASES = [0.15, 0.5, 0.85]

function ringPhase(time: number, index: number) {
  if (REDUCED_MOTION) {
    return STILL_PHASES[index]
  }
  return (time * PULSE_SPEED + index / RING_COUNT) % 1
}

export function Signal({ color }: { color: string }) {
  const rings = useRef<Group>(null)

  useFrame(({ clock }) => {
    const group = rings.current
    if (!group) {
      return
    }
    group.children.forEach((child, index) => {
      const ring = child as Mesh
      const phase = ringPhase(clock.elapsedTime, index)
      const material = ring.material as MeshBasicMaterial
      ring.scale.setScalar(RING_START + phase * RING_REACH)
      material.opacity = 0.8 * (1 - phase)
    })
  })

  return (
    <group rotation={[0.25, -0.35, 0]}>
      <mesh>
        <sphereGeometry args={[CORE_RADIUS, 32, 20]} />
        <GlassMaterial color={color} opacity={0.75} glow={0.6} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <group ref={rings}>
        {STILL_PHASES.map((phase) => (
          <mesh key={phase}>
            <torusGeometry args={[1, 0.018, 8, 72]} />
            <meshBasicMaterial color={color} transparent />
          </mesh>
        ))}
      </group>
    </group>
  )
}
