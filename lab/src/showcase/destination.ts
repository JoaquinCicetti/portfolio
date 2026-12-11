import type { ProjectView } from '../../shared/types.ts'

export function destinationOf(project: ProjectView) {
  const isOffline = project.status === 'stopped'
  if (isOffline && project.repo) {
    return project.repo
  }
  return project.url
}
