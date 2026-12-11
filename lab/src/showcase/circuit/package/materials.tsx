export const GOLD = '#c9a45c'
export const BODY = '#151a22'
export const CERAMIC = '#2b303b'
export const STEEL = '#8b919e'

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
