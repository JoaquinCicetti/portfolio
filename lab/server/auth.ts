import { createHash, timingSafeEqual } from 'node:crypto'
import type { Context, Next } from 'hono'
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie'

const COOKIE = 'lab_admin'
const SESSION_MS = 7 * 24 * 3600 * 1000

const password = process.env.ADMIN_PASSWORD ?? ''
const sha256 = (value: string) => createHash('sha256').update(value).digest()

const secret = process.env.SESSION_SECRET ?? sha256(`lab:${password}`).toString('hex')

if (!password) {
  console.warn('[lab] ADMIN_PASSWORD not set, admin login is disabled')
}

export function checkPassword(candidate: unknown): boolean {
  if (!password) {
    return false
  }
  if (typeof candidate !== 'string' || candidate === '') {
    return false
  }
  return timingSafeEqual(sha256(candidate), sha256(password))
}

export async function startSession(c: Context): Promise<void> {
  const expires = Date.now() + SESSION_MS
  await setSignedCookie(c, COOKIE, String(expires), secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict',
    path: '/',
    maxAge: SESSION_MS / 1000,
  })
}

export function endSession(c: Context): void {
  deleteCookie(c, COOKIE, { path: '/' })
}

export async function isAdmin(c: Context): Promise<boolean> {
  const expires = await getSignedCookie(c, secret, COOKIE)
  if (typeof expires !== 'string') {
    return false
  }
  return Number(expires) > Date.now()
}

export async function requireAdmin(c: Context, next: Next) {
  const allowed = await isAdmin(c)
  if (!allowed) {
    return c.json({ error: 'unauthorized' }, 401)
  }
  await next()
}
