import type { DeploymentView } from '../../shared/types.ts'
import {
  parseApplication,
  parseAppState,
  parseDatabase,
  parseDeploymentLogs,
  parseDeploymentStatus,
  parseServer,
} from './parse.ts'
import type { RawApplication, RawDatabase, RawServer } from './parse.ts'
import type { Coolify } from './types.ts'

const TIMEOUT_MS = 10_000

export function createHttpCoolify(baseUrl: string, token: string): Coolify {
  const root = `${baseUrl.replace(/\/$/, '')}/api/v1`

  async function request<T>(method: 'GET' | 'POST', path: string): Promise<T> {
    const response = await fetch(`${root}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) {
      throw new Error(`coolify ${path} → ${response.status}`)
    }
    return (await response.json()) as T
  }

  const get = <T>(path: string) => request<T>('GET', path)
  const post = <T>(path: string) => request<T>('POST', path)

  async function applications() {
    const raw = await get<RawApplication[]>('/applications')
    return raw.map(parseApplication)
  }

  async function databases() {
    const raw = await get<RawDatabase[]>('/databases')
    return raw.map(parseDatabase)
  }

  async function servers() {
    const raw = await get<RawServer[]>('/servers')
    return raw.map(parseServer)
  }

  async function appState(uuid: string) {
    const app = await get<{ status?: string }>(`/applications/${uuid}`)
    return parseAppState(app.status)
  }

  async function start(uuid: string) {
    await post(`/applications/${uuid}/start`)
  }

  async function stop(uuid: string) {
    await post(`/applications/${uuid}/stop`)
  }

  async function deploy(uuid: string) {
    const query = encodeURIComponent(uuid)
    const result = await post<{ deployments: { deployment_uuid: string }[] }>(
      `/deploy?uuid=${query}`,
    )
    const deploymentUuid = result.deployments[0]?.deployment_uuid
    if (!deploymentUuid) {
      throw new Error('coolify returned no deployment')
    }
    return deploymentUuid
  }

  async function deployment(uuid: string): Promise<DeploymentView> {
    const path = `/deployments/${encodeURIComponent(uuid)}`
    const raw = await get<{ status: string; logs?: string }>(path)
    return {
      uuid,
      status: parseDeploymentStatus(raw.status),
      logs: parseDeploymentLogs(raw.logs),
    }
  }

  return {
    mock: false,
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
