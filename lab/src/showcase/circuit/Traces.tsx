import { useMemo } from 'react'
import { CurvePath, LineCurve3, TubeGeometry } from 'three'
import type { Vector3 } from 'three'
import { LANES, segmentsFor } from './layout.ts'

const TRACE_RADIUS = 0.022
const TRACE_COLOR = '#4d6cae'

export function pathOf(points: Vector3[]) {
  const path = new CurvePath<Vector3>()
  points.slice(1).forEach((point, index) => {
    path.add(new LineCurve3(points[index], point))
  })
  return path
}

function segmentTube(points: Vector3[]) {
  const path = pathOf(points)
  return new TubeGeometry(path, points.length * 24, TRACE_RADIUS, 6)
}

export function Traces({ projectCount }: { projectCount: number }) {
  const tubes = useMemo(() => {
    const segments = LANES.flatMap((lane) => segmentsFor(projectCount, lane))
    return segments.map(segmentTube)
  }, [projectCount])

  return (
    <>
      {tubes.map((tube) => (
        <mesh key={tube.uuid} geometry={tube}>
          <meshStandardMaterial
            color={TRACE_COLOR}
            emissive={TRACE_COLOR}
            emissiveIntensity={0.6}
            roughness={0.4}
          />
        </mesh>
      ))}
    </>
  )
}
