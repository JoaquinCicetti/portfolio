import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, EdgesGeometry } from 'three'
import type { Group, Mesh, MeshBasicMaterial } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'

const CASE_SIZE: [width: number, height: number, depth: number] = [0.78, 1.2, 0.62]
const UNIT_SIZE: [width: number, height: number, depth: number] = [0.64, 0.2, 0.5]
const UNIT_HEIGHTS = [0.36, 0.08, -0.2]
const LED_SPACING = 0.08
const LED_COUNT = 3
const LED_FRONT = UNIT_SIZE[2] / 2 + 0.01
const BLINK_SPEED = 0.9
const BLINK_FLOOR = 0.25

function ledOffset(index: number) {
  return UNIT_SIZE[0] / 2 - 0.1 - index * LED_SPACING
}

function blink(time: number, seed: number) {
  const wave = Math.sin(time * BLINK_SPEED + seed * 2.3) * 0.5 + 0.5
  return BLINK_FLOOR + wave * (1 - BLINK_FLOOR)
}

export function Rack({ color }: { color: string }) {
  const leds = useRef<Group>(null)
  const caseEdges = useMemo(() => new EdgesGeometry(new BoxGeometry(...CASE_SIZE)), [])
  const ledSlots = UNIT_HEIGHTS.flatMap((height) =>
    Array.from({ length: LED_COUNT }, (_, index) => [ledOffset(index), height]),
  )

  useFrame(({ clock }) => {
    const group = leds.current
    if (!group || REDUCED_MOTION) {
      return
    }
    group.children.forEach((child, index) => {
      const material = (child as Mesh).material as MeshBasicMaterial
      material.opacity = blink(clock.elapsedTime, index)
    })
  })

  return (
    <group rotation={[0.2, -0.55, 0]} scale={0.95}>
      <mesh>
        <boxGeometry args={CASE_SIZE} />
        <GlassMaterial color={color} opacity={0.14} glow={0.3} />
      </mesh>
      <lineSegments geometry={caseEdges}>
        <lineBasicMaterial color={color} />
      </lineSegments>
      {UNIT_HEIGHTS.map((height) => (
        <mesh key={height} position={[0, height, 0]}>
          <boxGeometry args={UNIT_SIZE} />
          <GlassMaterial color={color} opacity={0.6} glow={0.45} />
        </mesh>
      ))}
      <group ref={leds}>
        {ledSlots.map(([x, y]) => (
          <mesh key={`${x}:${y}`} position={[x, y, LED_FRONT]}>
            <sphereGeometry args={[0.022, 10, 8]} />
            <meshBasicMaterial color="#ffffff" transparent />
          </mesh>
        ))}
      </group>
    </group>
  )
}
