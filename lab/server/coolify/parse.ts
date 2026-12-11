import type { DeploymentStatus } from '../../shared/types.ts'
import type { AppState, CoolifyApp } from './types.ts'

export function parseAppState(raw: string | undefined): AppState {
  const [state, health] = (raw ?? '').split(':')

  if (state === 'running') {
    return health === 'unhealthy' ? 'degraded' : 'running'
  }
  if (state === 'exited' || state === 'stopped') {
    return 'stopped'
  }
  if (state === 'starting' || state === 'restarting') {
    return 'deploying'
  }
  return 'unknown'
}

export interface RawApplication {
  uuid: string
  name: string
  status?: string
  fqdn?: string | null
}

export function parseApplication(raw: RawApplication): CoolifyApp {
  const firstDomain = raw.fqdn?.split(',')[0]?.trim()
  return {
    uuid: raw.uuid,
    name: raw.name,
    state: parseAppState(raw.status),
    url: firstDomain || undefined,
  }
}

interface LogLine {
  output: string
  hidden?: boolean
}

export function parseDeploymentLogs(raw: string | undefined): string[] {
  try {
    const lines = JSON.parse(raw ?? '[]') as LogLine[]
    const visible = lines.filter((line) => !line.hidden)
    return visible.map((line) => line.output)
  } catch {
    return []
  }
}

const KNOWN_DEPLOYMENT_STATUSES: DeploymentStatus[] = [
  'queued',
  'in_progress',
  'finished',
  'failed',
]

export function parseDeploymentStatus(raw: string): DeploymentStatus {
  const known = KNOWN_DEPLOYMENT_STATUSES.find((status) => status === raw)
  if (known) {
    return known
  }
  if (raw.startsWith('cancelled')) {
    return 'cancelled'
  }
  return 'failed'
}
