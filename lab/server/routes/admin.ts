import { Hono } from 'hono'
import { requireAdmin } from '../auth.ts'
import type { Coolify } from '../coolify/index.ts'
import { getProject, listProjects, setEnabled } from '../registry.ts'
import { setSiteEnabled } from '../static-sites.ts'
import type { StatusService } from '../status.ts'
import type { Vitals } from '../vitals/index.ts'

export function adminRoutes(coolify: Coolify, status: StatusService, vitals: Vitals) {
  const app = new Hono()
  app.use('*', requireAdmin)

  app.get('/projects', async (c) => {
    const projects = await status.withStatus(listProjects(), true)
    return c.json({ projects, mockCoolify: coolify.mock })
  })

  app.get('/vitals', async (c) => {
    const view = await vitals.view()
    return c.json(view)
  })

  app.post('/projects/:id/enabled', async (c) => {
    const project = getProject(c.req.param('id'))
    if (!project) {
      return c.json({ error: 'not found' }, 404)
    }

    const { enabled } = await c.req.json<{ enabled: unknown }>()
    if (typeof enabled !== 'boolean') {
      return c.json({ error: 'enabled must be boolean' }, 400)
    }

    const uuid = project.coolifyUuid
    if (project.kind === 'app' && uuid) {
      if (enabled) {
        await coolify.start(uuid)
      } else {
        await coolify.stop(uuid)
      }
    }

    if (project.kind === 'static') {
      await setSiteEnabled(project.id, enabled)
    }

    await setEnabled(project.id, enabled)
    status.forget(project.id)
    return c.json({ ok: true })
  })

  app.post('/projects/:id/deploy', async (c) => {
    const project = getProject(c.req.param('id'))
    if (!project) {
      return c.json({ error: 'not found' }, 404)
    }

    const uuid = project.coolifyUuid
    if (project.kind !== 'app' || !uuid) {
      return c.json({ error: 'only Coolify apps can be deployed' }, 400)
    }

    const deployment = await coolify.deploy(uuid)
    status.forget(project.id)
    return c.json({ deployment })
  })

  app.get('/deployments/:uuid', async (c) => {
    const deployment = await coolify.deployment(c.req.param('uuid'))
    return c.json(deployment)
  })

  return app
}
