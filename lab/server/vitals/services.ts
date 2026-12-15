import type { Project } from '../../shared/types.ts'
import type { ServiceKind, ServiceVital } from '../../shared/vitals.ts'
import type { Coolify, CoolifyApp } from '../coolify/index.ts'
import { probeUrl } from '../probe.ts'
import { listProjects } from '../registry.ts'

const TTL_MS = 10_000
const CONTROL_PLANE = { id: 'coolify', name: 'Coolify', kind: 'control' } as const

interface Cached {
  at: number
  services: ServiceVital[]
}

function managedService(kind: ServiceKind) {
  return (app: CoolifyApp): ServiceVital => ({
    id: app.uuid,
    name: app.name,
    kind,
    status: app.state,
    url: app.url,
  })
}

async function staticService(project: Project): Promise<ServiceVital> {
  const offline: ServiceVital = {
    id: project.id,
    name: project.name,
    kind: 'static',
    status: 'stopped',
    url: project.url,
  }
  if (!project.enabled) {
    return offline
  }
  try {
    const probe = await probeUrl(project.url)
    return { ...offline, ...probe }
  } catch {
    return { ...offline, status: 'degraded' }
  }
}

function staticSites(): Promise<ServiceVital[]> {
  const sites = listProjects().filter((project) => project.kind === 'static')
  return Promise.all(sites.map(staticService))
}

export function createServiceWatch(coolify: Coolify) {
  let cached: Cached | null = null

  async function serversAndDatabases(): Promise<ServiceVital[]> {
    try {
      const servers = await coolify.servers()
      const databases = await coolify.databases()
      return [
        ...servers.map(managedService('server')),
        ...databases.map(managedService('database')),
      ]
    } catch {
      return []
    }
  }

  async function controlPlaneAndManaged(): Promise<ServiceVital[]> {
    const startedAt = performance.now()
    let apps: CoolifyApp[]
    try {
      apps = await coolify.applications()
    } catch {
      return [{ ...CONTROL_PLANE, status: 'stopped' }]
    }
    const latencyMs = Math.round(performance.now() - startedAt)
    const controlPlane: ServiceVital = { ...CONTROL_PLANE, status: 'running', latencyMs }
    const infrastructure = await serversAndDatabases()
    return [controlPlane, ...infrastructure, ...apps.map(managedService('app'))]
  }

  async function list(): Promise<ServiceVital[]> {
    const isFresh = cached && Date.now() - cached.at < TTL_MS
    if (cached && isFresh) {
      return cached.services
    }
    const [managed, sites] = await Promise.all([controlPlaneAndManaged(), staticSites()])
    const services = [...managed, ...sites]
    cached = { at: Date.now(), services }
    return services
  }

  return { list }
}
