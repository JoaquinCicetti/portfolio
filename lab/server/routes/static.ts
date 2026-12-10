import { Hono } from 'hono'
import { getProject } from '../registry.ts'
import { matchesSecret } from '../secrets.ts'
import { publishSite } from '../static-sites.ts'
import { limitBytes } from '../streams.ts'

const MAX_ARCHIVE_BYTES = 95 * 1024 * 1024
const deployToken = process.env.STATIC_DEPLOY_TOKEN ?? ''

function bearerToken(header: string | undefined) {
  if (!header?.startsWith('Bearer ')) {
    return undefined
  }
  return header.slice('Bearer '.length)
}

export function staticRoutes() {
  const app = new Hono()

  app.put('/static/:name', async (c) => {
    const token = bearerToken(c.req.header('Authorization'))
    if (!matchesSecret(token, deployToken)) {
      return c.json({ error: 'unauthorized' }, 401)
    }

    const project = getProject(c.req.param('name'))
    if (project?.kind !== 'static') {
      return c.json({ error: 'no static project with that name' }, 404)
    }

    const body = c.req.raw.body
    if (!body) {
      return c.json({ error: 'empty body' }, 400)
    }

    try {
      await publishSite(project.id, limitBytes(body, MAX_ARCHIVE_BYTES))
    } catch (error) {
      return c.json({ error: (error as Error).message }, 400)
    }
    return c.json({ ok: true, site: project.url })
  })

  return app
}
