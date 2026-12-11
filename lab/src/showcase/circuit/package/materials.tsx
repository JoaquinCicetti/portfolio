export const GOLD = '#c9a45c'

export function Gold() {
  return (
    <meshStandardMaterial
      color={GOLD}
      emissive={GOLD}
      emissiveIntensity={0.35}
      metalness={0.5}
      roughness={0.3}
    />
  )
}
