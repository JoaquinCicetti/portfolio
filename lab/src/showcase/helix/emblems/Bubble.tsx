import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'

const BODY_RADIUS = 0.62
const BODY_SQUASH = 0.76
const DOT_RADIUS = 0.075
const DOT_GAP = 0.26
const DOTS = [-1, 0, 1]
const TYPING_SPEED = 2.2
const TYPING_LAG = 0.7
const TYPING_RISE = 0.07

export function Bubble({ color }: { color: string }) {
  const dots = useRef<Group>(null)

  useFrame(({ clock }) => {
    const group = dots.current
    if (!group || REDUCED_MOTION) {
      return
    }
    group.children.forEach((dot, index) => {
      const wave = Math.sin(clock.elapsedTime * TYPING_SPEED - index * TYPING_LAG)
      dot.position.y = Math.max(wave, 0) * TYPING_RISE
    })
  })

  return (
    <group rotation={[0.1, -0.3, 0.05]} scale={0.95}>
      <mesh scale={[1, BODY_SQUASH, 0.7]}>
        <sphereGeometry args={[BODY_RADIUS, 40, 28]} />
        <GlassMaterial color={color} opacity={0.32} glow={0.45} />
      </mesh>
      <mesh position={[-0.36, -0.5, 0]} rotation={[0, 0, 2.5]}>
        <coneGeometry args={[0.15, 0.36, 24]} />
        <GlassMaterial color={color} opacity={0.32} glow={0.45} />
      </mesh>
      <group ref={dots}>
        {DOTS.map((slot) => (
          <mesh key={slot} position={[slot * DOT_GAP, 0, 0]}>
            <sphereGeometry args={[DOT_RADIUS, 18, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>
    </group>
  )
}
