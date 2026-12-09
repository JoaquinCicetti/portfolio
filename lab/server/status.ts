import type { Project, ProjectStatus, ProjectView } from '../shared/types.ts'
import type { Coolify } from './coolify/index.ts'

const TTL_MS = 15_000
const PROBE_TIMEOUT_MS = 4000

interface CacheEntry {
  at: number
  status: ProjectStatus
}

async function probeStatic(url: string): Promise<ProjectStatus> {
  const response = await fetch(url, {
    method: 'HEAD',
    signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
  })
  return response.ok ? 'running' : 'degraded'
}

export function createStatusService(coolify: Coolify) {
  const cache = new Map<string, CacheEntry>()

  async function probe(project: Project): Promise<ProjectStatus> {
    if (project.kind === 'link') {
      return 'external'
    }
    if (project.kind === 'static') {
      return probeStatic(project.url)
    }
    if (!project.coolifyUuid) {
      return 'unknown'
    }
    return coolify.appState(project.coolifyUuid)
  }

  async function statusOf(project: Project, fresh: boolean) {
    const cached = cache.get(project.id)
    const isValid = cached && Date.now() - cached.at < TTL_MS
    if (cached && isValid && !fresh) {
      return cached.status
    }

    let status: ProjectStatus
    try {
      status = await probe(project)
    } catch {
      status = 'unknown'
    }
    cache.set(project.id, { at: Date.now(), status })
    return status
  }

  async function withStatus(projects: Project[], fresh = false) {
    async function toView(project: Project): Promise<ProjectView> {
      const status = await statusOf(project, fresh)
      return { ...project, status }
    }
    return Promise.all(projects.map(toView))
  }

  function forget(id: string) {
    cache.delete(id)
  }

  return { withStatus, forget }
}

export type StatusService = ReturnType<typeof createStatusService>
