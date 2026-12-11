import { DoubleSide } from 'three'

interface Props {
  color: string
  opacity?: number
  glow?: number
}

export function GlassMaterial({ color, opacity = 0.2, glow = 0.35 }: Props) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={glow}
      transparent
      opacity={opacity}
      side={DoubleSide}
      depthWrite={false}
      roughness={0.35}
    />
  )
}
