import { Hono } from 'hono'
import type { Coolify } from '../coolify/index.ts'
import { requireDeployTokenFor } from '../deploy-auth.ts'
import { coolifyUuidFor } from '../deploy-targets.ts'

export function deployRoutes(coolify: Coolify) {
  const app = new Hono()
  app.use('/:id/*', requireDeployTokenFor('id'))

  app.post('/:id', async (c) => {
    const uuid = coolifyUuidFor(c.req.param('id'))
    if (!uuid) {
      return c.json({ error: 'nothing deployable with that name' }, 404)
    }
    const deployment = await coolify.deploy(uuid)
    return c.json({ deployment })
  })

  app.get('/:id/:deployment', async (c) => {
    const { status } = await coolify.deployment(c.req.param('deployment'))
    return c.json({ status })
  })

  return app
}
