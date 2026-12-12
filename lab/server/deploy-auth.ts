import { createHmac } from 'node:crypto'
import type { Context, Next } from 'hono'
import { matchesSecret } from './secrets.ts'

const deployToken = process.env.DEPLOY_TOKEN ?? ''

function bearerToken(header: string | undefined) {
  if (!header?.startsWith('Bearer ')) {
    return undefined
  }
  return header.slice('Bearer '.length)
}

function tokenFor(target: string) {
  if (!deployToken) {
    return ''
  }
  return createHmac('sha256', deployToken).update(target).digest('hex')
}

export function requireDeployTokenFor(targetParam: string) {
  return async (c: Context, next: Next) => {
    const target = c.req.param(targetParam) ?? ''
    const token = bearerToken(c.req.header('Authorization'))
    if (!matchesSecret(token, tokenFor(target))) {
      return c.json({ error: 'unauthorized' }, 401)
    }
    await next()
  }
}
