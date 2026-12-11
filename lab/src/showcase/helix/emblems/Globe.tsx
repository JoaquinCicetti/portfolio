import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'
import { graticule, pointOnSphere } from './graticule.ts'

const RADIUS = 0.78
const SPIN_SPEED = 0.15
const PIN_LATITUDE = 0.45
const PIN_LONGITUDE = 1.1
const AXIS_TILT = 0.4

export function Globe({ color }: { color: string }) {
  const planet = useRef<Group>(null)
  const lines = useMemo(() => graticule(RADIUS, 12, 5), [])
  const pin = useMemo(() => pointOnSphere(RADIUS, PIN_LATITUDE, PIN_LONGITUDE), [])

  useFrame((_, delta) => {
    if (planet.current && !REDUCED_MOTION) {
      planet.current.rotation.y += delta * SPIN_SPEED
    }
  })

  return (
    <group rotation={[0.2, 0, AXIS_TILT]}>
      <group ref={planet}>
        <mesh>
          <sphereGeometry args={[RADIUS * 0.98, 48, 32]} />
          <GlassMaterial color={color} opacity={0.16} />
        </mesh>
        <lineSegments geometry={lines}>
          <lineBasicMaterial color={color} transparent opacity={0.55} />
        </lineSegments>
        <mesh position={pin}>
          <sphereGeometry args={[0.07, 16, 12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[RADIUS * 1.32, 0.008, 8, 96]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} />
      </mesh>
    </group>
  )
}
