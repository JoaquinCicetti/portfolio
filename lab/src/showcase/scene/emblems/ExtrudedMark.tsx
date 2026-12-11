import { useMemo } from 'react'
import { ExtrudeGeometry } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'

const DEPTH_SHARE = 0.1

export interface MarkBox {
  x: number
  y: number
  width: number
  height: number
}

interface Props {
  svg: string
  box: MarkBox
  size: number
  /** One colour for the whole mark. Without it every part keeps its own fill. */
  tint?: string
}

function extrudeParts(svg: string, box: MarkBox, tint: string | undefined) {
  const depth = Math.max(box.width, box.height) * DEPTH_SHARE
  const centreX = box.x + box.width / 2
  const centreY = box.y + box.height / 2
  const parsed = new SVGLoader().parse(svg)

  return parsed.paths.map((path) => {
    const shapes = SVGLoader.createShapes(path)
    const geometry = new ExtrudeGeometry(shapes, { depth, bevelEnabled: false })
    geometry.translate(-centreX, -centreY, -depth / 2)
    const ownFill = `#${path.color.getHexString()}`
    return { geometry, color: tint ?? ownFill }
  })
}

export function ExtrudedMark({ svg, box, size, tint }: Props) {
  const parts = useMemo(() => extrudeParts(svg, box, tint), [svg, box, tint])
  const scale = size / Math.max(box.width, box.height)

  return (
    <group scale={[scale, -scale, scale]}>
      {parts.map((part, index) => (
        <mesh key={index} geometry={part.geometry}>
          <meshStandardMaterial
            color={part.color}
            emissive={part.color}
            emissiveIntensity={0.45}
            roughness={0.5}
          />
        </mesh>
      ))}
    </group>
  )
}
