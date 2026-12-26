import { NAME } from '../../shared/site.ts'
import type { Page } from './pages.ts'
import { absolute } from './origin.ts'

const OG_IMAGE = '/og.png'

export const ANALYTICS_SCRIPT = '/analytics.js'

export function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function jsonLd(data: object) {
  const json = JSON.stringify(data).replaceAll('<', '\\u003c')
  return `<script type="application/ld+json">${json}</script>`
}

function meta(attribute: 'name' | 'property', key: string, value: string) {
  return `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`
}

export function headTags(page: Page) {
  const url = absolute(page.path)
  const image = absolute(OG_IMAGE)
  const tags = [
    `<title>${escapeHtml(page.title)}</title>`,
    meta('name', 'description', page.description),
    page.indexable ? '' : meta('name', 'robots', 'noindex'),
    page.indexable ? `<link rel="canonical" href="${escapeHtml(url)}" />` : '',
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', NAME),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', image),
    meta('name', 'twitter:card', 'summary_large_image'),
    ...page.structuredData.map(jsonLd),
    page.tracked ? `<script type="module" async src="${ANALYTICS_SCRIPT}"></script>` : '',
  ]
  return tags.filter(Boolean).join('\n    ')
}

export function fallbackBody(page: Page) {
  const links = page.links
    .map(
      (link) =>
        `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`,
    )
    .join('')
  return `<noscript><h1>${escapeHtml(page.heading)}</h1><p>${escapeHtml(page.intro)}</p><ul>${links}</ul></noscript>`
}

export function renderPage(template: string, page: Page) {
  return template
    .replace(/<title>.*<\/title>/, headTags(page))
    .replace('<div id="root">', `${fallbackBody(page)}\n    <div id="root">`)
}
