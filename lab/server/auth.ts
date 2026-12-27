import { randomBytes } from 'node:crypto'
import type { Context, Next } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { matchesSecret } from './secrets.ts'
import { createTwoFactor } from './two-factor.ts'

const isProduction = process.env.NODE_ENV === 'production'
const COOKIE = isProduction ? '__Host-lab_admin' : 'lab_admin'
const SESSION_MS = 12 * 3600 * 1000
/** Admin routes only answer requests that carry this header: a page on another origin cannot send it without a CORS preflight, which nothing here grants. */
const APP_HEADER = 'X-Requested-With'
const APP_HEADER_VALUE = 'lab'

const password = process.env.ADMIN_PASSWORD ?? ''

/** Off until ADMIN_TOTP_SECRET is set (ADR-0026). */
export const twoFactor = createTwoFactor(process.env.ADMIN_TOTP_SECRET ?? '')

/** Live sessions by token, held in memory: logging out or restarting the server ends them. */
const sessions = new Map<string, number>()

if (!password) {
  console.warn('[lab] ADMIN_PASSWORD not set, admin login is disabled')
}

function dropExpiredSessions() {
  const now = Date.now()
  for (const [token, expires] of sessions) {
    if (expires <= now) {
      sessions.delete(token)
    }
  }
}

/** The code is only looked at after the right password, so a guess cannot use one up. */
export function checkLogin(candidate: unknown, code: unknown): boolean {
  return matchesSecret(candidate, password) && twoFactor.accepts(code)
}

export function startSession(c: Context): void {
  dropExpiredSessions()
  const token = randomBytes(32).toString('hex')
  sessions.set(token, Date.now() + SESSION_MS)
  setCookie(c, COOKIE, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'Strict',
    path: '/',
    maxAge: SESSION_MS / 1000,
  })
}

export function endSession(c: Context): void {
  const token = getCookie(c, COOKIE)
  if (token) {
    sessions.delete(token)
  }
  deleteCookie(c, COOKIE, { path: '/', secure: isProduction })
}

export function isAdmin(c: Context): boolean {
  const token = getCookie(c, COOKIE)
  if (!token) {
    return false
  }
  const expires = sessions.get(token)
  return expires !== undefined && expires > Date.now()
}

export async function requireAppHeader(c: Context, next: Next) {
  if (c.req.header(APP_HEADER) !== APP_HEADER_VALUE) {
    return c.json({ error: 'forbidden' }, 403)
  }
  await next()
}

export async function requireAdmin(c: Context, next: Next) {
  if (!isAdmin(c)) {
    return c.json({ error: 'unauthorized' }, 401)
  }
  await next()
}
