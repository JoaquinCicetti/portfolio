import type { ProjectStatus } from './types.ts'

export const SAMPLE_MS = 5000
export const HISTORY_SIZE = 180

export interface Capacity {
  usedBytes: number
  totalBytes: number
}

export interface VitalsSample {
  at: number
  /** Share of processor time in use since the previous sample, 0 to 1. */
  cpu: number
  /** Share of memory in use, 0 to 1. */
  memory: number
}

export interface InstanceVitals {
  arch: string
  cores: number
  uptimeSeconds: number
  /** Load averages over 1, 5 and 15 minutes. */
  load: number[]
  cpu: number
  memory: Capacity
  disk: Capacity
}

export type ServiceKind = 'control' | 'server' | 'database' | 'app' | 'static'

export interface ServiceVital {
  id: string
  name: string
  kind: ServiceKind
  status: ProjectStatus
  url?: string
  latencyMs?: number
}

export interface VitalsView {
  instance: InstanceVitals
  history: VitalsSample[]
  services: ServiceVital[]
  mockCoolify: boolean
}
