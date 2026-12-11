import { GlassMaterial } from './GlassMaterial.tsx'

const BOWL_RADIUS = 0.62
const BOWL_HEIGHT = 0.5
const BOWL_Y = 0.3
const DRINK_FILL = 0.72
const STEM_HEIGHT = 0.62
const STEM_Y = -0.26
const BASE_Y = -0.58
const UPSIDE_DOWN = Math.PI

export function Cocktail({ color }: { color: string }) {
  const drinkHeight = BOWL_HEIGHT * DRINK_FILL
  const drinkY = BOWL_Y - (BOWL_HEIGHT - drinkHeight) / 2

  return (
    <group rotation={[0.25, 0, -0.14]} scale={0.95}>
      <mesh position={[0, BOWL_Y, 0]} rotation={[UPSIDE_DOWN, 0, 0]}>
        <coneGeometry args={[BOWL_RADIUS, BOWL_HEIGHT, 48, 1, true]} />
        <GlassMaterial color="#ffffff" opacity={0.22} glow={0.2} />
      </mesh>
      <mesh position={[0, drinkY, 0]} rotation={[UPSIDE_DOWN, 0, 0]}>
        <coneGeometry args={[BOWL_RADIUS * DRINK_FILL, drinkHeight, 48]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0, STEM_Y, 0]}>
        <cylinderGeometry args={[0.022, 0.022, STEM_HEIGHT, 12]} />
        <GlassMaterial color="#ffffff" opacity={0.5} glow={0.3} />
      </mesh>
      <mesh position={[0, BASE_Y, 0]}>
        <cylinderGeometry args={[0.3, 0.32, 0.03, 40]} />
        <GlassMaterial color="#ffffff" opacity={0.35} glow={0.25} />
      </mesh>
      <mesh position={[0.18, BOWL_Y + 0.2, 0.05]}>
        <sphereGeometry args={[0.08, 18, 12]} />
        <meshStandardMaterial
          color="#b8d66a"
          emissive="#b8d66a"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[0.26, BOWL_Y + 0.36, 0.05]} rotation={[0, 0, -0.45]}>
        <cylinderGeometry args={[0.01, 0.01, 0.6, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  )
}
