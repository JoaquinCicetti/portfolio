import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { REDUCED_MOTION } from '../../motion.ts'
import { GlassMaterial } from './GlassMaterial.tsx'

const SHEET_WIDTH = 0.86
const SHEET_HEIGHT = 1.12
const SHEET_DEPTH = 0.03
const SHEET_GAP = 0.2
const SHEET_SHIFT = 0.09
const SHEETS = [-1, 0, 1]
const FRONT_Z = SHEET_GAP + SHEET_DEPTH
const LINE_WIDTH = 0.6
const LINE_HEIGHT = 0.07
const LINE_ROWS = [0.36, 0.12, -0.12, -0.36]
const FOUND_ROW = 1
const FOUND_REACH = 0.1
const FOUND_SPEED = 0.9

export function Pages({ color }: { color: string }) {
  const found = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    const line = found.current
    if (!line || REDUCED_MOTION) {
      return
    }
    const pull = (Math.sin(clock.elapsedTime * FOUND_SPEED) + 1) / 2
    line.position.z = FRONT_Z + pull * FOUND_REACH
  })

  return (
    <group rotation={[0.18, -0.5, 0.04]} scale={0.95}>
      {SHEETS.map((slot) => (
        <mesh
          key={slot}
          position={[slot * SHEET_SHIFT, slot * SHEET_SHIFT, slot * SHEET_GAP]}
        >
          <boxGeometry args={[SHEET_WIDTH, SHEET_HEIGHT, SHEET_DEPTH]} />
          <GlassMaterial color={color} opacity={0.3} glow={0.4} />
        </mesh>
      ))}
      {LINE_ROWS.map((row, index) => {
        const isFound = index === FOUND_ROW
        return (
          <mesh
            key={row}
            ref={isFound ? found : undefined}
            position={[SHEET_SHIFT, SHEET_SHIFT + row, FRONT_Z]}
          >
            <boxGeometry args={[LINE_WIDTH, LINE_HEIGHT, 0.02]} />
            {isFound ? (
              <meshBasicMaterial color="#ffffff" />
            ) : (
              <GlassMaterial color={color} opacity={0.7} glow={0.7} />
            )}
          </mesh>
        )
      })}
    </group>
  )
}
