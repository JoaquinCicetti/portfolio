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
  usage?: ServiceUsage
}

export interface ServiceUsage {
  /** Share of its host's processor time, 0 to 1. */
  cpu: number
  memoryBytes: number
}

export interface LoadedModel {
  name: string
  memoryBytes: number
}

export interface AiVitals {
  cores: number
  containers: number
  /** Share of processor time its containers use, 0 to 1. */
  cpu: number
  /** Memory its containers hold, out of the machine's total. */
  memory: Capacity
  models: LoadedModel[]
}

export type AiReading =
  { state: 'off' } | { state: 'down' } | { state: 'up'; vitals: AiVitals }

export interface VitalsView {
  instance: InstanceVitals
  history: VitalsSample[]
  services: ServiceVital[]
  ai: AiReading
  mockCoolify: boolean
}
