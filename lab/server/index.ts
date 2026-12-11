import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { createCoolify } from './coolify/index.ts'
import { loadRegistry } from './registry.ts'
import { adminRoutes } from './routes/admin.ts'
import { deployRoutes } from './routes/deploy.ts'
import { publicRoutes } from './routes/public.ts'
import { sessionRoutes } from './routes/session.ts'
import { staticRoutes } from './routes/static.ts'
import { serveSpa } from './spa.ts'
import { createStatusService } from './status.ts'
import { createVitals } from './vitals/index.ts'

const port = Number(process.env.PORT ?? 8787)
const isProduction = process.env.NODE_ENV === 'production'

await loadRegistry()
const coolify = createCoolify()
const status = createStatusService(coolify)
const vitals = createVitals(coolify)

const app = new Hono()
app.route('/api', publicRoutes(coolify, status))
app.route('/api', sessionRoutes())
app.route('/api/static', staticRoutes())
app.route('/api/deploy', deployRoutes(coolify))
app.route('/api/admin', adminRoutes(coolify, status, vitals))

app.onError((error, c) => {
  console.error('[lab]', error)
  return c.json({ error: error.message }, 502)
})

if (isProduction) {
  serveSpa(app)
}

serve({ fetch: app.fetch, port }, () => {
  console.log(`[lab] listening on :${port}`)
})
