import { Hono } from 'hono'
import { requireDeployTokenFor } from '../deploy-auth.ts'
import { getProject } from '../registry.ts'
import { publishSite } from '../static-sites.ts'
import { limitBytes } from '../streams.ts'

const MAX_ARCHIVE_BYTES = 95 * 1024 * 1024

export function staticRoutes() {
  const app = new Hono()
  app.use('/:name', requireDeployTokenFor('name'))

  app.put('/:name', async (c) => {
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
      console.error('[lab] publish failed', project.id, error)
      return c.json({ error: 'the archive could not be published' }, 400)
    }
    return c.json({ ok: true, site: project.url })
  })

  return app
}
