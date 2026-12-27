import type { DeploymentView, ProjectView } from '../shared/types.ts'
import type { VitalsView } from '../shared/vitals.ts'

interface SessionView {
  admin: boolean
  twoFactor: boolean
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'lab',
      ...init?.headers,
    },
    credentials: 'same-origin',
  })
  const body = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`)
  return body
}

export const api = {
  projects: () => call<{ projects: ProjectView[] }>('/api/projects'),
  session: () => call<SessionView>('/api/session'),
  login: (password: string, code: string) =>
    call('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password, code }),
    }),
  logout: () => call('/api/admin/logout', { method: 'POST' }),
  adminProjects: () =>
    call<{ projects: ProjectView[]; mockCoolify: boolean }>('/api/admin/projects'),
  vitals: () => call<VitalsView>('/api/admin/vitals'),
  setEnabled: (id: string, enabled: boolean) =>
    call(`/api/admin/projects/${id}/enabled`, {
      method: 'POST',
      body: JSON.stringify({ enabled }),
    }),
  deploy: (id: string) =>
    call<{ deployment: string }>(`/api/admin/projects/${id}/deploy`, { method: 'POST' }),
  deployment: (uuid: string) => call<DeploymentView>(`/api/admin/deployments/${uuid}`),
}
