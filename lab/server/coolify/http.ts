import type { DeploymentView } from '../../shared/types.ts'
import { parseAppState, parseDeploymentLogs } from './parse.ts'
import type { Coolify } from './types.ts'

const TIMEOUT_MS = 10_000

export function createHttpCoolify(baseUrl: string, token: string): Coolify {
  const root = `${baseUrl.replace(/\/$/, '')}/api/v1`

  async function get<T>(path: string): Promise<T> {
    const response = await fetch(`${root}${path}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) {
      throw new Error(`coolify ${path} → ${response.status}`)
    }
    return (await response.json()) as T
  }

  async function appState(uuid: string) {
    const app = await get<{ status?: string }>(`/applications/${uuid}`)
    return parseAppState(app.status)
  }

  async function start(uuid: string) {
    await get(`/applications/${uuid}/start`)
  }

  async function stop(uuid: string) {
    await get(`/applications/${uuid}/stop`)
  }

  async function deploy(uuid: string) {
    const query = encodeURIComponent(uuid)
    const result = await get<{ deployments: { deployment_uuid: string }[] }>(
      `/deploy?uuid=${query}`,
    )
    const deploymentUuid = result.deployments[0]?.deployment_uuid
    if (!deploymentUuid) {
      throw new Error('coolify returned no deployment')
    }
    return deploymentUuid
  }

  async function deployment(uuid: string): Promise<DeploymentView> {
    const raw = await get<{ status: DeploymentView['status']; logs?: string }>(
      `/deployments/${uuid}`,
    )
    return { uuid, status: raw.status, logs: parseDeploymentLogs(raw.logs) }
  }

  return { mock: false, appState, start, stop, deploy, deployment }
}
