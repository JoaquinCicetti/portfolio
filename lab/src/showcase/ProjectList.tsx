import type { ProjectView } from '../../shared/types.ts'
import { ProjectRow } from './ProjectRow.tsx'

const SKELETON_ROWS = [0, 1]

function SkeletonRow() {
  return (
    <li className="py-8">
      <div className="h-7 w-48 animate-pulse rounded bg-panel" />
      <div className="mt-3 h-4 w-80 animate-pulse rounded bg-panel" />
    </li>
  )
}

interface Props {
  projects: ProjectView[] | null
  /** False when the list only backs up the circuit for screen readers. */
  tabbable?: boolean
}

export function ProjectList({ projects, tabbable = true }: Props) {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {projects === null
        ? SKELETON_ROWS.map((key) => <SkeletonRow key={key} />)
        : projects.map((project) => (
            <ProjectRow key={project.id} project={project} tabbable={tabbable} />
          ))}
    </ol>
  )
}
