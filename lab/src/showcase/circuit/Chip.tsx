import { useMemo } from 'react'
import { BoxGeometry, EdgesGeometry } from 'three'
import { GlassMaterial } from '../helix/emblems/GlassMaterial.tsx'
import {
  BUBBLE_LIFT,
  BUBBLE_RADIUS,
  CHIP_HALF,
  CHIP_HEIGHT,
  PIN_LENGTH,
  PIN_PITCH,
  PIN_SLOTS,
} from './layout.ts'

const BODY_COLOR = '#151a22'
const PIN_COLOR = '#c9a45c'
const PIN_SIZE: [number, number, number] = [0.08, PIN_LENGTH, 0.03]
const QUARTER_TURN = Math.PI / 2
const SIDES = [0, 1, 2, 3]
const SEAL_RADIUS = Math.sqrt(BUBBLE_RADIUS ** 2 - (BUBBLE_LIFT - CHIP_HEIGHT) ** 2)

function Pins() {
  const reach = CHIP_HALF + PIN_LENGTH / 2
  return (
    <>
      {SIDES.map((side) => (
        <group key={side} rotation={[0, 0, side * QUARTER_TURN]}>
          {PIN_SLOTS.map((slot) => (
            <mesh key={slot} position={[slot * PIN_PITCH, reach, 0.02]}>
              <boxGeometry args={PIN_SIZE} />
              <meshStandardMaterial
                color={PIN_COLOR}
                emissive={PIN_COLOR}
                emissiveIntensity={0.35}
                metalness={0.5}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
      ))}
    </>
  )
}

export function Chip({ x, y, color }: { x: number; y: number; color: string }) {
  const size = CHIP_HALF * 2
  const edges = useMemo(
    () => new EdgesGeometry(new BoxGeometry(size, size, CHIP_HEIGHT)),
    [size],
  )

  return (
    <group position={[x, y, 0]}>
      <group position={[0, 0, CHIP_HEIGHT / 2]}>
        <mesh>
          <boxGeometry args={[size, size, CHIP_HEIGHT]} />
          <meshStandardMaterial color={BODY_COLOR} roughness={0.6} />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={color} transparent opacity={0.7} />
        </lineSegments>
      </group>
      <Pins />
      <mesh position={[-CHIP_HALF + 0.16, CHIP_HALF - 0.16, CHIP_HEIGHT + 0.001]}>
        <circleGeometry args={[0.045, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, CHIP_HEIGHT + 0.002]}>
        <torusGeometry args={[SEAL_RADIUS, 0.02, 8, 48]} />
        <meshStandardMaterial
          color={PIN_COLOR}
          emissive={PIN_COLOR}
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[0, 0, BUBBLE_LIFT]} rotation={[QUARTER_TURN, 0, 0]}>
        <sphereGeometry
          args={[BUBBLE_RADIUS, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.79]}
        />
        <GlassMaterial color={color} opacity={0.12} glow={0.2} />
      </mesh>
    </group>
  )
}
