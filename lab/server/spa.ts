import { serveStatic } from '@hono/node-server/serve-static'
import type { Hono } from 'hono'

const IMMUTABLE = 'public, max-age=31536000, immutable'

export function serveSpa(app: Hono) {
  app.use(
    '/assets/*',
    serveStatic({
      root: './dist',
      onFound: (_path, c) => c.header('Cache-Control', IMMUTABLE),
    }),
  )
  app.use('*', serveStatic({ root: './dist' }))
  app.get('*', serveStatic({ path: './dist/index.html' }))
}
