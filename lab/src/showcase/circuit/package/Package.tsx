import { packageOf } from '../packages.ts'
import { Pads } from './Pads.tsx'
import { Silkscreen } from './Silkscreen.tsx'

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
      <Pads spec={spec} />
      <Silkscreen spec={spec} color={color} />
    </group>
  )
}
