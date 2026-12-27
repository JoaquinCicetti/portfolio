import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const PASSWORD = 'test-password'
const SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'
const NOW = '2005-03-18T01:58:29Z'
const CODE = '081804'
const WINDOW_MS = 15 * 60 * 1000

interface Login {
  password?: string
  code?: string
}

/** The password and the secret are read when the server starts, so each test starts its own. */
async function startServer(secret: string) {
  vi.resetModules()
  vi.stubEnv('ADMIN_PASSWORD', PASSWORD)
  vi.stubEnv('ADMIN_TOTP_SECRET', secret)
  const { sessionRoutes } = await import('./session.ts')
  return sessionRoutes()
}

type Server = Awaited<ReturnType<typeof startServer>>

async function login(server: Server, body: Login) {
  const response = server.request('/admin/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  await vi.runAllTimersAsync()
  return response
}

async function sessionOf(server: Server, response: Response) {
  const cookie = response.headers.get('set-cookie')?.split(';')[0] ?? ''
  const session = await server.request('/session', { headers: { cookie } })
  return session.json()
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(NOW))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe('with two-factor off', () => {
  test('the password alone opens a session', async () => {
    const server = await startServer('')
    const response = await login(server, { password: PASSWORD })
    expect(response.status).toBe(200)
    expect(await sessionOf(server, response)).toEqual({ admin: true, twoFactor: false })
  })

  test('a wrong password opens nothing', async () => {
    const server = await startServer('')
    const response = await login(server, { password: 'wrong' })
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: 'wrong password' })
    expect(await sessionOf(server, response)).toEqual({ admin: false, twoFactor: false })
  })
})

describe('with two-factor on', () => {
  test('the password and the code open a session', async () => {
    const server = await startServer(SECRET)
    const response = await login(server, { password: PASSWORD, code: CODE })
    expect(response.status).toBe(200)
    expect(await sessionOf(server, response)).toEqual({ admin: true, twoFactor: true })
  })

  test('the password alone opens nothing', async () => {
    const server = await startServer(SECRET)
    const response = await login(server, { password: PASSWORD })
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: 'wrong password or code' })
    expect(response.headers.get('set-cookie')).toBeNull()
  })

  test('a wrong password does not use up the code', async () => {
    const server = await startServer(SECRET)
    await login(server, { password: 'wrong', code: CODE })
    const response = await login(server, { password: PASSWORD, code: CODE })
    expect(response.status).toBe(200)
  })

  test('wrong codes count towards the limit, which lifts after fifteen minutes', async () => {
    const server = await startServer(SECRET)
    for (let attempt = 0; attempt < 5; attempt++) {
      await login(server, { password: PASSWORD, code: '000000' })
    }
    const refused = await login(server, { password: PASSWORD, code: CODE })
    expect(refused.status).toBe(429)

    vi.advanceTimersByTime(WINDOW_MS)
    const allowed = await login(server, { password: 'wrong' })
    expect(allowed.status).toBe(401)
  })
})

test('a body that is not an object opens nothing', async () => {
  const server = await startServer('')
  const response = server.request('/admin/login', { method: 'POST', body: 'null' })
  await vi.runAllTimersAsync()
  expect((await response).status).toBe(401)
})
