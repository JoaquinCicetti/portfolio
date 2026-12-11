import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { REDUCED_MOTION } from '../motion.ts'
import { traceThrough } from './layout.ts'
import { pathOf } from './Traces.tsx'

const PULSE_SPEED = 0.012
const PULSE_RADIUS = 0.045
const LANE = 0

export function Pulses({ projectCount }: { projectCount: number }) {
  const pulses = useRef<Group>(null)
  const path = useMemo(() => pathOf(traceThrough(projectCount, LANE)), [projectCount])
  const count = Math.max(projectCount, 2)

  useFrame(({ clock }) => {
    const group = pulses.current
    if (!group) {
      return
    }
    const time = REDUCED_MOTION ? 0 : clock.elapsedTime * PULSE_SPEED
    group.children.forEach((pulse, index) => {
      const travelled = (time + index / count) % 1
      pulse.position.copy(path.getPointAt(travelled))
    })
  })

  return (
    <group ref={pulses}>
      {Array.from({ length: count }, (_, index) => (
        <mesh key={index}>
          <sphereGeometry args={[PULSE_RADIUS, 10, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  )
}
