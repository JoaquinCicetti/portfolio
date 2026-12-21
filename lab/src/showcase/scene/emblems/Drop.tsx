import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector2 } from 'three'
import type { Group } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'

const BELLY_RADIUS = 0.5
const TIP_HEIGHT = 1.05
/** Where the belly's circle meets the straight sides, so the outline has no corner. */
const SHOULDER_ANGLE = Math.asin(BELLY_RADIUS / TIP_HEIGHT)
const PROFILE_STEPS = 32
const WATER_LEVEL = -0.05
const WATER_RADIUS = Math.sqrt(BELLY_RADIUS ** 2 - WATER_LEVEL ** 2) * 0.96
const SWAY_SPEED = 1.1
const SWAY_ANGLE = 0.09
const QUARTER_TURN = Math.PI / 2

function dropProfile() {
  const sweep = Math.PI / 2 + SHOULDER_ANGLE
  const belly = Array.from({ length: PROFILE_STEPS + 1 }, (_, step) => {
    const angle = -Math.PI / 2 + (step / PROFILE_STEPS) * sweep
    const radius = Math.max(0, Math.cos(angle) * BELLY_RADIUS)
    return new Vector2(radius, Math.sin(angle) * BELLY_RADIUS)
  })
  return [...belly, new Vector2(0, TIP_HEIGHT)]
}

export function Drop({ color }: { color: string }) {
  const water = useRef<Group>(null)
  const profile = useMemo(dropProfile, [])

  useFrame(({ clock }) => {
    const group = water.current
    if (!group || REDUCED_MOTION) {
      return
    }
    group.rotation.z = Math.sin(clock.elapsedTime * SWAY_SPEED) * SWAY_ANGLE
  })

  return (
    <group rotation={[0.2, 0, -0.15]} position={[0, -0.22, 0]}>
      <mesh>
        <latheGeometry args={[profile, 48]} />
        <GlassMaterial color={color} opacity={0.35} glow={0.45} />
      </mesh>
      <group ref={water} position={[0, WATER_LEVEL, 0]}>
        <mesh rotation={[QUARTER_TURN, 0, 0]}>
          <circleGeometry args={[WATER_RADIUS, 48]} />
          <GlassMaterial color={color} opacity={0.6} glow={0.6} />
        </mesh>
        <mesh rotation={[QUARTER_TURN, 0, 0]}>
          <torusGeometry args={[WATER_RADIUS, 0.016, 8, 64]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  )
}
