import { ExtrudedMark } from './ExtrudedMark.tsx'
import type { MarkBox } from './ExtrudedMark.tsx'
import vullMark from './vullMark.svg?raw'

const BOX: MarkBox = { x: 142, y: 63, width: 301, height: 407 }

export function Vull() {
  return (
    <group rotation={[0.08, -0.35, 0]}>
      <ExtrudedMark svg={vullMark} box={BOX} size={1.7} />
    </group>
  )
}
