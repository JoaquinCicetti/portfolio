import { ExtrudedMark } from './ExtrudedMark.tsx'
import type { MarkBox } from './ExtrudedMark.tsx'
import {
  GROWCAST_MARK_HEIGHT,
  GROWCAST_MARK_PATH,
  GROWCAST_MARK_WIDTH,
} from './growcastMark.ts'

const SVG = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${GROWCAST_MARK_PATH}"/></svg>`
const BOX: MarkBox = {
  x: 0,
  y: 0,
  width: GROWCAST_MARK_WIDTH,
  height: GROWCAST_MARK_HEIGHT,
}

export function Growcast({ color }: { color: string }) {
  return (
    <group rotation={[0.1, -0.35, 0]}>
      <ExtrudedMark svg={SVG} box={BOX} size={1.3} tint={color} />
    </group>
  )
}
