import type { ProjectSource, ProjectView } from '../../../shared/types.ts'

export function sourceLinksOf(project: ProjectView): ProjectSource[] {
  if (project.sources?.length) {
    return project.sources
  }
  if (project.repo) {
    return [{ label: 'Source', url: project.repo }]
  }
  return []
}
