import type { AiReading, LoadedModel, ServiceVital } from '../../../shared/vitals.ts'
import { readDockerHost } from './docker.ts'
import type { ContainerUsage, DockerHost } from './docker.ts'
import { readLoadedModels } from './models.ts'

const TTL_MS = 10_000
const OFF: AiReading = { state: 'off' }
const DOWN: AiReading = { state: 'down' }

interface AiSnapshot {
  reading: AiReading
  containers: ContainerUsage[]
}

interface Cached {
  at: number
  snapshot: AiSnapshot
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

function toSnapshot(host: DockerHost, models: LoadedModel[]): AiSnapshot {
  const { containers } = host
  return {
    containers,
    reading: {
      state: 'up',
      vitals: {
        cores: host.cores,
        containers: containers.length,
        cpu: sum(containers.map((container) => container.cpu)),
        memory: {
          usedBytes: sum(containers.map((container) => container.memoryBytes)),
          totalBytes: host.memoryTotalBytes,
        },
        models,
      },
    },
  }
}

async function loadedModels(modelsUrl: string | undefined): Promise<LoadedModel[]> {
  if (!modelsUrl) {
    return []
  }
  try {
    return await readLoadedModels(modelsUrl)
  } catch {
    return []
  }
}

/** Coolify names a container after its resource: `<uuid>` or `<uuid>-<deployment>`. */
function runsAs(service: ServiceVital) {
  const isManaged = service.kind === 'app' || service.kind === 'database'
  return (container: ContainerUsage): boolean => {
    const isNamedAfterIt =
      container.name === service.id || container.name.startsWith(`${service.id}-`)
    return isManaged && isNamedAfterIt
  }
}

export function withUsage(services: ServiceVital[], containers: ContainerUsage[]) {
  return services.map((service) => {
    const container = containers.find(runsAs(service))
    if (!container) {
      return service
    }
    const usage = { cpu: container.cpu, memoryBytes: container.memoryBytes }
    return { ...service, usage }
  })
}

export function createAiWatch() {
  const dockerUrl = process.env.AI_DOCKER_URL
  const modelsUrl = process.env.AI_MODELS_URL
  let cached: Cached | null = null

  async function fresh(url: string): Promise<AiSnapshot> {
    try {
      const host = await readDockerHost(url)
      const models = await loadedModels(modelsUrl)
      return toSnapshot(host, models)
    } catch (error) {
      console.error('[lab] ai server stats failed', error)
      return { reading: DOWN, containers: [] }
    }
  }

  async function read(): Promise<AiSnapshot> {
    if (!dockerUrl) {
      return { reading: OFF, containers: [] }
    }
    const isFresh = cached && Date.now() - cached.at < TTL_MS
    if (cached && isFresh) {
      return cached.snapshot
    }
    const snapshot = await fresh(dockerUrl)
    cached = { at: Date.now(), snapshot }
    return snapshot
  }

  return { read }
}
