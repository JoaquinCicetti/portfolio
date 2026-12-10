import { serveStatic } from '@hono/node-server/serve-static'
import type { Context, Hono } from 'hono'

const IMMUTABLE = 'public, max-age=31536000, immutable'

/** Never answer a missing asset with index.html: caches would keep HTML under a .js URL. */
function missingAsset(c: Context) {
  c.header('Cache-Control', 'no-store')
  return c.notFound()
}

export function serveSpa(app: Hono) {
  app.use(
    '/assets/*',
    serveStatic({
      root: './dist',
      onFound: (_path, c) => c.header('Cache-Control', IMMUTABLE),
    }),
  )
  app.get('/assets/*', missingAsset)
  app.use('*', serveStatic({ root: './dist' }))
  app.get('*', serveStatic({ path: './dist/index.html' }))
}
