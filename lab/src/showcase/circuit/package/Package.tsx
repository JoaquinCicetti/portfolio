import { packageOf } from '../packages.ts'
import { Body } from './Body.tsx'
import { Housing } from './Housing.tsx'
import { Legs } from './Legs.tsx'

interface Props {
  index: number
  x: number
  y: number
  color: string
}

export function Package({ index, x, y, color }: Props) {
  const spec = packageOf(index)
  return (
    <group position={[x, y, 0]}>
      <Legs spec={spec} />
      <Body spec={spec} color={color} />
      <Housing spec={spec} color={color} />
    </group>
  )
}
