import { visibleProjects, roomPath } from './pages.ts'
import { absolute } from './origin.ts'

export function robotsTxt() {
  return [
    'User-agent: *',
    'Disallow: /admin',
    '',
    `Sitemap: ${absolute('/sitemap.xml')}`,
    '',
  ].join('\n')
}

function urlEntry(path: string) {
  return `  <url><loc>${absolute(path)}</loc></url>`
}

export function sitemapXml() {
  const paths = ['/', ...visibleProjects().map(roomPath)]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map(urlEntry),
    '</urlset>',
    '',
  ].join('\n')
}
