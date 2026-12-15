import type { DeploymentView } from '../../shared/types.ts'
import type { AppState, Coolify, CoolifyApp } from './types.ts'

const STEP_MS = 1500
const STEPS = [
  'Pulling repository…',
  'Building image (linux/arm64)…',
  'Image built.',
  'Starting container…',
  'Health check passed.',
  'Deployment finished.',
]
const DURATION_MS = STEPS.length * STEP_MS
const APP_NAMES = ['lab', 'static-host', 'find-joaqui']

interface MockDeployment {
  app: string
  startedAt: number
}

async function databases(): Promise<CoolifyApp[]> {
  return [{ uuid: 'mock-postgres', name: 'postgres', state: 'running' }]
}

async function servers(): Promise<CoolifyApp[]> {
  return [{ uuid: 'mock-server', name: 'localhost', state: 'running' }]
}

export function createMockCoolify(): Coolify {
  const apps = new Map<string, AppState>()
  const deployments = new Map<string, MockDeployment>()

  function isDeploying(app: string) {
    const now = Date.now()
    for (const entry of deployments.values()) {
      const running = now - entry.startedAt < DURATION_MS
      if (entry.app === app && running) {
        return true
      }
    }
    return false
  }

  async function appState(uuid: string) {
    if (isDeploying(uuid)) {
      return 'deploying'
    }
    return apps.get(uuid) ?? 'running'
  }

  async function applications() {
    const listed: CoolifyApp[] = []
    for (const name of APP_NAMES) {
      const uuid = `mock-${name}`
      const state = await appState(uuid)
      listed.push({ uuid, name, state })
    }
    return listed
  }

  async function start(uuid: string) {
    apps.set(uuid, 'running')
  }

  async function stop(uuid: string) {
    apps.set(uuid, 'stopped')
  }

  async function deploy(uuid: string) {
    const id = crypto.randomUUID()
    deployments.set(id, { app: uuid, startedAt: Date.now() })
    apps.set(uuid, 'running')
    return id
  }

  async function deployment(uuid: string): Promise<DeploymentView> {
    const found = deployments.get(uuid)
    if (!found) {
      throw new Error('unknown deployment')
    }
    const elapsed = Date.now() - found.startedAt
    const shown = Math.min(STEPS.length, Math.floor(elapsed / STEP_MS) + 1)
    const done = shown >= STEPS.length
    return {
      uuid,
      status: done ? 'finished' : 'in_progress',
      logs: STEPS.slice(0, shown),
    }
  }

  return {
    mock: true,
    applications,
    databases,
    servers,
    appState,
    start,
    stop,
    deploy,
    deployment,
  }
}
