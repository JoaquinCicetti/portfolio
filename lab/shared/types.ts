export type ProjectKind = 'app' | 'static' | 'link'

export interface Project {
  id: string
  name: string
  blurb: string
  kind: ProjectKind
  url: string
  repo?: string
  coolifyUuid?: string
  tags: string[]
  /** First commit, YYYY-MM-DD. The showcase lists newest first. */
  created: string
  enabled: boolean
}

export type ProjectStatus =
  'running' | 'stopped' | 'deploying' | 'degraded' | 'external' | 'unknown'

export interface ProjectView extends Project {
  status: ProjectStatus
}

export type DeploymentStatus =
  'queued' | 'in_progress' | 'finished' | 'failed' | 'cancelled'

export interface DeploymentView {
  uuid: string
  status: DeploymentStatus
  logs: string[]
}
