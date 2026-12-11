import { useMemo } from 'react'
import { BoxGeometry, EdgesGeometry } from 'three'
import { GlassMaterial } from './GlassMaterial.tsx'

const WIDTH = 1.15
const HEIGHT = 0.85
const FLOOR_Y = -HEIGHT / 2
const QUARTER_TURN = Math.PI / 2
const PLANTS: [x: number, z: number][] = [
  [-0.3, -0.25],
  [0.05, -0.25],
  [0.4, -0.25],
  [-0.3, 0.2],
  [0.05, 0.2],
  [0.4, 0.2],
]

function Plant({ x, z, color }: { x: number; z: number; color: string }) {
  return (
    <group position={[x, FLOOR_Y, z]}>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.07, 0.055, 0.1, 12]} />
        <meshStandardMaterial color="#2a2f38" />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <coneGeometry args={[0.1, 0.3, 7]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} />
      </mesh>
    </group>
  )
}

export function Room({ color }: { color: string }) {
  const frame = useMemo(() => {
    const box = new BoxGeometry(WIDTH, HEIGHT, WIDTH)
    return new EdgesGeometry(box)
  }, [])

  return (
    <group rotation={[0.52, -0.78, 0]}>
      <lineSegments geometry={frame}>
        <lineBasicMaterial color={color} transparent opacity={0.8} />
      </lineSegments>
      <mesh position={[0, FLOOR_Y, 0]} rotation={[-QUARTER_TURN, 0, 0]}>
        <planeGeometry args={[WIDTH, WIDTH]} />
        <GlassMaterial color={color} opacity={0.3} glow={0.15} />
      </mesh>
      <mesh position={[0, 0, -WIDTH / 2]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <GlassMaterial color={color} opacity={0.12} glow={0.2} />
      </mesh>
      <mesh position={[-WIDTH / 2, 0, 0]} rotation={[0, QUARTER_TURN, 0]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <GlassMaterial color={color} opacity={0.12} glow={0.2} />
      </mesh>
      <mesh position={[0.05, HEIGHT / 2 - 0.08, 0]}>
        <boxGeometry args={[0.85, 0.03, 0.6]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
      </mesh>
      {PLANTS.map(([x, z]) => (
        <Plant key={`${x}:${z}`} x={x} z={z} color={color} />
      ))}
    </group>
  )
}
