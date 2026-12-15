import type { DeploymentView } from '../../shared/types.ts'

export type AppState = 'running' | 'stopped' | 'deploying' | 'degraded' | 'unknown'

export interface CoolifyApp {
  uuid: string
  name: string
  state: AppState
  url?: string
}

export interface Coolify {
  readonly mock: boolean
  applications(): Promise<CoolifyApp[]>
  databases(): Promise<CoolifyApp[]>
  servers(): Promise<CoolifyApp[]>
  appState(uuid: string): Promise<AppState>
  start(uuid: string): Promise<void>
  stop(uuid: string): Promise<void>
  deploy(uuid: string): Promise<string>
  deployment(uuid: string): Promise<DeploymentView>
}
