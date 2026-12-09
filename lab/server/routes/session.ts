import { Hono } from 'hono'
import { checkPassword, endSession, isAdmin, startSession } from '../auth.ts'

const FAILED_LOGIN_DELAY_MS = 600

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function readPassword(body: Promise<unknown>): Promise<unknown> {
  try {
    const parsed = (await body) as { password?: unknown }
    return parsed.password
  } catch {
    return undefined
  }
}

export function sessionRoutes() {
  const app = new Hono()

  app.get('/session', async (c) => {
    return c.json({ admin: await isAdmin(c) })
  })

  app.post('/admin/login', async (c) => {
    const password = await readPassword(c.req.json())
    if (!checkPassword(password)) {
      await sleep(FAILED_LOGIN_DELAY_MS)
      return c.json({ error: 'wrong password' }, 401)
    }
    await startSession(c)
    return c.json({ ok: true })
  })

  app.post('/admin/logout', (c) => {
    endSession(c)
    return c.json({ ok: true })
  })

  return app
}
