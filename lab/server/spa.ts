import { readFileSync } from 'node:fs'
import { serveStatic } from '@hono/node-server/serve-static'
import type { Context, Hono } from 'hono'
import { robotsTxt, sitemapXml } from './seo/files.ts'
import { ANALYTICS_SCRIPT, renderPage } from './seo/html.ts'
import { pageFor } from './seo/pages.ts'

const IMMUTABLE = 'public, max-age=31536000, immutable'
const SHORT_CACHE = 'public, max-age=0, s-maxage=300'
const ANALYTICS_CACHE = 'public, max-age=3600'

/** Never answer a missing asset with index.html: caches would keep HTML under a .js URL. */
function missingAsset(c: Context) {
  c.header('Cache-Control', 'no-store')
  return c.notFound()
}

export function serveSpa(app: Hono) {
  const template = readFileSync('./dist/index.html', 'utf8')

  const servePage = (c: Context) => {
    const page = pageFor(c.req.path)
    const html = renderPage(template, page)
    return c.html(html, page.status)
  }

  app.get('/robots.txt', (c) => {
    c.header('Cache-Control', SHORT_CACHE)
    return c.text(robotsTxt())
  })
  app.get('/sitemap.xml', (c) => {
    c.header('Cache-Control', SHORT_CACHE)
    c.header('Content-Type', 'application/xml; charset=utf-8')
    return c.body(sitemapXml())
  })
  app.get('/', servePage)
  app.get('/index.html', (c) => c.redirect('/', 301))
  app.use(
    '/assets/*',
    serveStatic({
      root: './dist',
      onFound: (_path, c) => c.header('Cache-Control', IMMUTABLE),
    }),
  )
  app.get('/assets/*', missingAsset)
  app.use(
    ANALYTICS_SCRIPT,
    serveStatic({
      root: './dist',
      onFound: (_path, c) => {
        c.header('Access-Control-Allow-Origin', '*')
        c.header('Cache-Control', ANALYTICS_CACHE)
      },
    }),
  )
  app.use('*', serveStatic({ root: './dist' }))
  app.get('*', servePage)
}
