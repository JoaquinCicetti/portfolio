import { useMemo } from 'react'
import { ExtrudeGeometry } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import {
  GROWCAST_MARK_HEIGHT,
  GROWCAST_MARK_PATH,
  GROWCAST_MARK_WIDTH,
} from './growcastMark.ts'

const EMBLEM_WIDTH = 1.3
const DEPTH = 9
const SCALE = EMBLEM_WIDTH / GROWCAST_MARK_WIDTH

function extrudeMark() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${GROWCAST_MARK_PATH}"/></svg>`
  const parsed = new SVGLoader().parse(svg)
  const shapes = parsed.paths.flatMap((path) => SVGLoader.createShapes(path))
  const geometry = new ExtrudeGeometry(shapes, { depth: DEPTH, bevelEnabled: false })
  geometry.translate(-GROWCAST_MARK_WIDTH / 2, -GROWCAST_MARK_HEIGHT / 2, -DEPTH / 2)
  return geometry
}

export function Growcast({ color }: { color: string }) {
  const mark = useMemo(extrudeMark, [])

  return (
    <group rotation={[0.1, -0.35, 0]} scale={[SCALE, -SCALE, SCALE]}>
      <mesh geometry={mark}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          roughness={0.5}
        />
      </mesh>
    </group>
  )
}
