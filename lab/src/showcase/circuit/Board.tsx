import { useMemo } from 'react'
import { BufferGeometry, Vector3 } from 'three'
import { chipY, LEAD } from './layout.ts'

const GRID_STEP = 0.4
const HALF_WIDTH = 6.4
const DOT_COLOR = '#4d6cae'

function gridDots(projectCount: number) {
  const top = LEAD + 2
  const bottom = chipY(projectCount - 1) - LEAD - 2
  const points: Vector3[] = []
  for (let y = top; y >= bottom; y -= GRID_STEP) {
    for (let x = -HALF_WIDTH; x <= HALF_WIDTH; x += GRID_STEP) {
      points.push(new Vector3(x, y, -0.02))
    }
  }
  return new BufferGeometry().setFromPoints(points)
}

export function Board({ projectCount }: { projectCount: number }) {
  const dots = useMemo(() => gridDots(projectCount), [projectCount])

  return (
    <points geometry={dots}>
      <pointsMaterial color={DOT_COLOR} size={0.045} transparent opacity={0.4} />
    </points>
  )
}
