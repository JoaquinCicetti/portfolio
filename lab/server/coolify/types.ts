import type { DeploymentView } from '../../shared/types.ts'

export type AppState = 'running' | 'stopped' | 'deploying' | 'degraded' | 'unknown'

export interface Coolify {
  readonly mock: boolean
  appState(uuid: string): Promise<AppState>
  start(uuid: string): Promise<void>
  stop(uuid: string): Promise<void>
  deploy(uuid: string): Promise<string>
  deployment(uuid: string): Promise<DeploymentView>
}
