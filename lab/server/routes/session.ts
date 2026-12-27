import { Hono } from 'hono'
import { checkLogin, endSession, isAdmin, startSession, twoFactor } from '../auth.ts'
import {
  clearLoginAttempts,
  clientKey,
  retryAfterSeconds,
  takeLoginAttempt,
} from '../login-limit.ts'

const FAILED_LOGIN_DELAY_MS = 600

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

interface LoginBody {
  password?: unknown
  code?: unknown
}

async function readLogin(body: Promise<unknown>): Promise<LoginBody> {
  const parsed = await body.catch(() => null)
  return typeof parsed === 'object' && parsed !== null ? parsed : {}
}

export function sessionRoutes() {
  const app = new Hono()

  app.get('/session', (c) => {
    return c.json({ admin: isAdmin(c), twoFactor: twoFactor.enabled })
  })

  app.post('/admin/login', async (c) => {
    const client = clientKey(c)
    if (!takeLoginAttempt(client)) {
      c.header('Retry-After', String(retryAfterSeconds(client)))
      return c.json({ error: 'too many attempts, try again later' }, 429)
    }

    const { password, code } = await readLogin(c.req.json())
    if (!checkLogin(password, code)) {
      await sleep(FAILED_LOGIN_DELAY_MS)
      const error = twoFactor.enabled ? 'wrong password or code' : 'wrong password'
      return c.json({ error }, 401)
    }
    clearLoginAttempts(client)
    startSession(c)
    return c.json({ ok: true })
  })

  app.post('/admin/logout', (c) => {
    endSession(c)
    return c.json({ ok: true })
  })

  return app
}
