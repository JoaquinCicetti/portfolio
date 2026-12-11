import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, EdgesGeometry, IcosahedronGeometry, Vector3 } from 'three'
import type { Group } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'

const CORE_RADIUS = 0.34
const DEVICE_RADIUS = 0.085
const SIGNAL_RADIUS = 0.04
const SIGNAL_SPEED = 0.35
const CENTRE = new Vector3(0, 0, 0)
const DEVICES = [
  new Vector3(0.78, 0.3, 0.2),
  new Vector3(-0.7, 0.42, 0.25),
  new Vector3(0.1, -0.82, 0.3),
  new Vector3(-0.5, -0.45, -0.5),
  new Vector3(0.38, 0.62, -0.5),
]

function thereAndBack(phase: number) {
  const cycle = phase % 1
  return cycle < 0.5 ? cycle * 2 : 2 - cycle * 2
}

export function Hub({ color }: { color: string }) {
  const signals = useRef<Group>(null)
  const core = useMemo(() => new IcosahedronGeometry(CORE_RADIUS), [])
  const coreEdges = useMemo(() => new EdgesGeometry(core), [core])
  const wires = useMemo(() => {
    const points = DEVICES.flatMap((device) => [CENTRE, device])
    return new BufferGeometry().setFromPoints(points)
  }, [])

  useFrame(({ clock }) => {
    const group = signals.current
    if (!group) {
      return
    }
    const time = REDUCED_MOTION ? 0.25 : clock.elapsedTime * SIGNAL_SPEED
    group.children.forEach((signal, index) => {
      const travelled = thereAndBack(time + index * 0.23)
      signal.position.lerpVectors(CENTRE, DEVICES[index], travelled)
    })
  })

  return (
    <group rotation={[0.15, -0.3, 0]}>
      <mesh geometry={core}>
        <GlassMaterial color={color} opacity={0.5} glow={0.5} />
      </mesh>
      <lineSegments geometry={coreEdges}>
        <lineBasicMaterial color={color} />
      </lineSegments>
      <lineSegments geometry={wires}>
        <lineBasicMaterial color={color} transparent opacity={0.6} />
      </lineSegments>
      {DEVICES.map((device) => (
        <mesh key={device.toArray().join()} position={device}>
          <sphereGeometry args={[DEVICE_RADIUS, 16, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
        </mesh>
      ))}
      <group ref={signals}>
        {DEVICES.map((device) => (
          <mesh key={device.toArray().join()}>
            <sphereGeometry args={[SIGNAL_RADIUS, 10, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>
    </group>
  )
}
