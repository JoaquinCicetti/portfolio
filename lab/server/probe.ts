import type { ProjectStatus } from '../shared/types.ts'

const PROBE_TIMEOUT_MS = 4000

export interface ProbeResult {
  status: ProjectStatus
  latencyMs: number
}

export async function probeUrl(url: string): Promise<ProbeResult> {
  const startedAt = performance.now()
  const response = await fetch(url, {
    method: 'HEAD',
    signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
  })
  const latencyMs = Math.round(performance.now() - startedAt)
  const status = response.ok ? 'running' : 'degraded'
  return { status, latencyMs }
}
