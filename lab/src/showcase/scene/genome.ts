import type { ProjectForm, ProjectStatus, ProjectView } from '../../../shared/types.ts'

export interface Genome {
  form: ProjectForm
  color: string
  glow: number
  breathes: boolean
}

const GLOW_BY_STATUS: Record<ProjectStatus, number> = {
  running: 0.6,
  deploying: 0.75,
  degraded: 0.4,
  external: 0.4,
  unknown: 0.3,
  stopped: 0.1,
}

export function genomeOf(project: ProjectView): Genome {
  const isLive = project.status === 'running'
  const isDeploying = project.status === 'deploying'

  return {
    form: project.form,
    color: project.color,
    glow: GLOW_BY_STATUS[project.status],
    breathes: isLive || isDeploying,
  }
}
