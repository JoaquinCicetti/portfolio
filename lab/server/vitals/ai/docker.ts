const TIMEOUT_MS = 8000

interface RawContainer {
  Id: string
  Names: string[]
}

interface RawCpuStats {
  cpu_usage: { total_usage: number }
  system_cpu_usage?: number
}

interface RawStats {
  cpu_stats: RawCpuStats
  precpu_stats: RawCpuStats
  memory_stats: { usage?: number; stats?: { inactive_file?: number } }
}

interface RawInfo {
  NCPU: number
  MemTotal: number
}

export interface ContainerUsage {
  name: string
  /** Share of the host's processor time, 0 to 1. */
  cpu: number
  memoryBytes: number
}

export interface DockerHost {
  cores: number
  memoryTotalBytes: number
  containers: ContainerUsage[]
}

async function get<T>(baseUrl: string, path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) {
    throw new Error(`docker ${path} → ${response.status}`)
  }
  return (await response.json()) as T
}

function cpuShare(stats: RawStats): number {
  const used =
    stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage
  const systemNow = stats.cpu_stats.system_cpu_usage ?? 0
  const systemBefore = stats.precpu_stats.system_cpu_usage ?? 0
  const available = systemNow - systemBefore
  if (available <= 0 || used <= 0) {
    return 0
  }
  return used / available
}

function memoryInUse(stats: RawStats): number {
  const usage = stats.memory_stats.usage ?? 0
  const cache = stats.memory_stats.stats?.inactive_file ?? 0
  return Math.max(0, usage - cache)
}

function nameOf(container: RawContainer): string {
  const first = container.Names[0] ?? container.Id
  return first.replace(/^\//, '')
}

export async function readDockerHost(baseUrl: string): Promise<DockerHost> {
  async function usageOf(container: RawContainer): Promise<ContainerUsage> {
    const stats = await get<RawStats>(
      baseUrl,
      `/containers/${container.Id}/stats?stream=false`,
    )
    return {
      name: nameOf(container),
      cpu: cpuShare(stats),
      memoryBytes: memoryInUse(stats),
    }
  }

  const info = await get<RawInfo>(baseUrl, '/info')
  const running = await get<RawContainer[]>(baseUrl, '/containers/json')
  const containers = await Promise.all(running.map(usageOf))
  return { cores: info.NCPU, memoryTotalBytes: info.MemTotal, containers }
}
