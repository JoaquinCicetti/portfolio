import type { ProjectView } from '../../../../shared/types.ts'
import { Mark } from '../mark/Mark.tsx'
import { packageOf } from '../packages.ts'
import { Body } from './Body.tsx'
import { Legs } from './Legs.tsx'

interface Props {
  project: ProjectView
  index: number
  x: number
  y: number
}

export function Package({ project, index, x, y }: Props) {
  const spec = packageOf(index)
  return (
    <group position={[x, y, 0]}>
      <Legs spec={spec} />
      <Body spec={spec} color={project.color} />
      <Mark project={project} index={index} />
    </group>
  )
}
