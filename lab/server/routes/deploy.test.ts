import { createHmac } from 'node:crypto'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { Coolify } from '../coolify/index.ts'

const KEY = 'test-key'
const DEPLOYMENT = 'deployment-1'

const coolify = {
  deploy: vi.fn(async () => DEPLOYMENT),
  deployment: vi.fn(async (uuid: string) => ({
    uuid,
    status: 'failed',
    logs: ['a private build log'],
  })),
}

/** The token and the apps are read when the server starts, so each test starts its own. */
async function startServer() {
  vi.resetModules()
  vi.stubEnv('DEPLOY_TOKEN', KEY)
  vi.stubEnv('INFRA_APPS', 'lab=app-1')
  const { deployRoutes } = await import('./deploy.ts')
  return deployRoutes(coolify as unknown as Coolify)
}

function authorization(target: string) {
  const token = createHmac('sha256', KEY).update(target).digest('hex')
  return { Authorization: `Bearer ${token}` }
}

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

test('a deploy answers with the id of the deployment', async () => {
  const server = await startServer()
  const headers = authorization('lab')
  const response = await server.request('/lab', { method: 'POST', headers })
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ deployment: DEPLOYMENT })
  expect(coolify.deploy).toHaveBeenCalledWith('app-1')
})

test('a deployment shows its status and never its log', async () => {
  const server = await startServer()
  const headers = authorization('lab')
  const response = await server.request(`/lab/${DEPLOYMENT}`, { headers })
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ status: 'failed' })
  expect(coolify.deployment).toHaveBeenCalledWith(DEPLOYMENT)
})

test('the token of another target opens nothing', async () => {
  const server = await startServer()
  const headers = authorization('static-host')
  const deploy = await server.request('/lab', { method: 'POST', headers })
  const status = await server.request(`/lab/${DEPLOYMENT}`, { headers })
  expect(deploy.status).toBe(401)
  expect(status.status).toBe(401)
  expect(coolify.deploy).not.toHaveBeenCalled()
  expect(coolify.deployment).not.toHaveBeenCalled()
})
