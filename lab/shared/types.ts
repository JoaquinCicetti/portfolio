export type ProjectKind = 'app' | 'static' | 'link'

export type ProjectForm =
  | 'globe'
  | 'capsule'
  | 'room'
  | 'soft'
  | 'hub'
  | 'bulb'
  | 'growcast'
  | 'vull'
  | 'bubble'
  | 'cocktail'
  | 'gauge'
  | 'rack'
  | 'signal'
  | 'crystal'
  | 'pages'
  | 'drop'

export interface ProjectSource {
  label: string
  url: string
}

export interface Project {
  id: string
  name: string
  blurb: string
  /** A paragraph for the project room. */
  story: string
  highlights: string[]
  stack: string[]
  /** The project's own brand colour, as #rrggbb. */
  color: string
  /** The emblem that stands for the project on the helix. */
  form: ProjectForm
  kind: ProjectKind
  url: string
  /** Text of the main link in the project room. Defaults to "Open site". */
  urlLabel?: string
  repo?: string
  /** Extra source links for a project split across repositories. */
  sources?: ProjectSource[]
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
