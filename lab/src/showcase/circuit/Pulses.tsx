import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { REDUCED_MOTION } from '../motion.ts'
import type { Net } from './net.ts'
import { filleted } from './paths.ts'

const PULSE_SPEED = 0.3
const PULSE_RADIUS = 0.055

export function Pulses({ nets }: { nets: Net[] }) {
  const pulses = useRef<Group>(null)
  const paths = useMemo(() => {
    return nets
      .filter((trace) => trace.carriesPulse)
      .map((trace) => {
        const path = filleted(trace.points, trace.radius)
        return { path, length: path.getLength() }
      })
  }, [nets])

  useFrame(({ clock }) => {
    const group = pulses.current
    if (!group) {
      return
    }
    group.children.forEach((pulse, index) => {
      const { path, length } = paths[index]
      const time = REDUCED_MOTION ? 0.5 : clock.elapsedTime * PULSE_SPEED
      const travelled = (time / length + index * 0.37) % 1
      pulse.position.copy(path.getPointAt(travelled))
    })
  })

  return (
    <group ref={pulses}>
      {paths.map((_, index) => (
        <mesh key={index}>
          <sphereGeometry args={[PULSE_RADIUS, 10, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  )
}
