import type { AppState } from './types.ts'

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
