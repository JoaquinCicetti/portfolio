import { Hono } from 'hono'
import type { Coolify } from '../coolify/index.ts'
import { listProjects } from '../registry.ts'
import type { StatusService } from '../status.ts'

const CACHE_HEADER = 'public, max-age=0, s-maxage=15, stale-while-revalidate=60'

export function publicRoutes(coolify: Coolify, status: StatusService) {
  const app = new Hono()

  app.get('/health', (c) => {
    return c.json({ ok: true, mockCoolify: coolify.mock })
  })

  app.get('/projects', async (c) => {
    const visible = listProjects().filter((project) => project.enabled)
    const views = await status.withStatus(visible)
    const publicViews = views.map((view) => ({ ...view, coolifyUuid: undefined }))

    c.header('Cache-Control', CACHE_HEADER)
    return c.json({ projects: publicViews })
  })

  return app
}
