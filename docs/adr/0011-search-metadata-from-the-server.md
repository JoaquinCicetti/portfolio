# 0011. Search metadata is rendered by the server

Status: accepted (2026-12-11)

## Context

The lab is a single-page app. Every address returned the same `index.html`, so search engines and link previews saw one title for every project, `/robots.txt` and unknown addresses answered with the app's HTML, and Cloudflare's managed robots.txt was prepended to that HTML.

## Decision

- The Hono server fills in the head of `index.html` per address: title, description, canonical URL, Open Graph tags and schema.org JSON-LD (`WebSite` and `ProfilePage` on `/`, a `CreativeWork` or `SoftwareSourceCode` per project room).
- A `<noscript>` block repeats the heading, text and links, for crawlers that do not run JavaScript.
- `/robots.txt` and `/sitemap.xml` are generated from the registry, so a project switched off in the admin leaves the sitemap at once.
- A disabled or unknown project, and any unknown address, answers 404 with `noindex`. `/admin` is `noindex` and disallowed in robots.txt.
- The origin comes from `shared/site.ts`, overridable with `SITE_ORIGIN`.
- One share image, `lab/public/og.png`, for every page.

## Consequences

- No prerendering step and no SSR framework: the React app still renders on the client, and Google renders it too.
- Titles do not change while a visitor moves between rooms in the app; only fresh loads get the per-page head.
