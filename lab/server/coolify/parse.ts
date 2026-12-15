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

export interface RawDatabase {
  uuid: string
  name: string
  status?: string
}

export function parseDatabase(raw: RawDatabase): CoolifyApp {
  return { uuid: raw.uuid, name: raw.name, state: parseAppState(raw.status) }
}

interface RawServerHealth {
  is_reachable?: boolean
  is_usable?: boolean
}

export interface RawServer extends RawServerHealth {
  uuid: string
  name: string
  settings?: RawServerHealth
}

function serverState(raw: RawServer): AppState {
  const reachable = raw.is_reachable ?? raw.settings?.is_reachable
  const usable = raw.is_usable ?? raw.settings?.is_usable
  if (reachable === undefined) {
    return 'unknown'
  }
  if (!reachable) {
    return 'stopped'
  }
  return usable === false ? 'degraded' : 'running'
}

export function parseServer(raw: RawServer): CoolifyApp {
  return { uuid: raw.uuid, name: raw.name, state: serverState(raw) }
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
