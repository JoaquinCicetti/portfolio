import type { Context, Next } from 'hono'
import { matchesSecret } from './secrets.ts'

const deployToken = process.env.DEPLOY_TOKEN ?? ''

function bearerToken(header: string | undefined) {
  if (!header?.startsWith('Bearer ')) {
    return undefined
  }
  return header.slice('Bearer '.length)
}

export async function requireDeployToken(c: Context, next: Next) {
  const token = bearerToken(c.req.header('Authorization'))
  if (!matchesSecret(token, deployToken)) {
    return c.json({ error: 'unauthorized' }, 401)
  }
  await next()
}
