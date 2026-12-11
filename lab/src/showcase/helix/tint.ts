import { Color } from 'three'
import type { ProjectView } from '../../../shared/types.ts'

const from = new Color()
const to = new Color()

export function tintAt(projects: ProjectView[], progress: number, target: Color) {
  const lastIndex = projects.length - 1
  if (lastIndex < 0) {
    return target
  }
  const position = progress * lastIndex
  const lower = Math.floor(position)
  const upper = Math.min(lower + 1, lastIndex)
  from.set(projects[lower].color)
  to.set(projects[upper].color)
  return target.lerpColors(from, to, position - lower)
}
