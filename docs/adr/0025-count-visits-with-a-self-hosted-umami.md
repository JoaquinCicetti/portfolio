# 0025. Visits are counted by a self-hosted Umami, through one tracker

Status: accepted (2026-12-27).

## Context

Nothing counted visits: not on the lab, not on the projects, not on find-joaqui's game. The showcase opens every link with no referrer, so a project could not tell a visit that came from here either. The sites are served in three ways: static sites by one Caddy container (ADR-0004), apps from their own containers, and esphome-lab from GitHub Pages. Two of them, the lab and find-joaqui, have an admin panel on the same origin as their public pages.

## Alternatives

- Cloudflare Web Analytics. Free and nothing to run, but it does not log query strings and has no custom events, so neither the link tag nor a finished game would show.
- Plausible Community Edition. Has both, but needs ClickHouse next to Postgres and recommends 2 GB of memory for the two; this VM has 8 GB for everything.
- GoatCounter. The lightest, one binary and SQLite, with campaigns. Each site needs its own subdomain and its own dashboard, and events carry no values, so a score could not be recorded.
- Umami's own `script.js` on every page. It would run on the lab's origin, next to the admin session. Whoever broke into Umami could then use the admin panel through it.
- A line in every static site's repository. Eight repositories to change, publish again and remember for the next project.

## Decision

- Umami runs on the lab VM at `stats.<domain>`, with its own Postgres, both created by `infra/coolify/umami.sh`. The app gets its domain only after the script has replaced the password Umami ships with.
- The lab builds and serves the tracker at `/analytics.js` (`lab/src/analytics/tracker.ts`). It sends page views, address changes and events to Umami's collection API. Umami only receives data; no page runs code from it.
- `lab/shared/websites.json` lists the hosts and their Umami ids. The tracker does nothing on any other host, and the script registers the same list.
- Caddy adds the tracker's tag to every HTML page of the static sites as it serves them, with the `replace-response` module. The files on disk stay as they were published. The apps and esphome-lab carry the same tag in their own HTML.
- The showcase adds `utm_source=portfolio` and `utm_medium=referral` to every link except the ones to GitHub, which would ignore it. It also reports which project or source link was opened, which covers GitHub and the sites that are not tracked here.
- The content security policy gains one entry, `connect-src https://stats.<domain>`. `script-src` stays `'self'`.
- Growcast and VULL belong to other businesses. Their links are tagged; their sites are not tracked.

## Consequences

- One more app and database to keep running and up to date. Just after starting, Umami used about 195 MB on the VM and its Postgres about 60 MB. Measure it again under traffic.
- No cookies. Umami tells visitors apart by a hash of address and browser that changes every month.
- Admin pages are not counted: the lab's `/admin` and the rag app's have no tag, and find-joaqui does not load the tracker in admin mode.
- The lotech simulator is not counted. It brings its own content security policy, and changing it means merging into `app/`, which publishes a Windows release. The rest of the lotech site is.
- The static host's image now compiles Caddy, so its deploys take longer.
- A returning visitor may keep a cached page without the tag until that site is published again: the page's `ETag` comes from the file, which did not change.
- Since 2026-12-27 esphome-lab is one of the static sites, so Caddy adds its tag too. Its old GitHub Pages address redirects.
- The tracker must stay a single file. If it shared a module with the app, the bundler would split it and other sites could not load the piece.
- Visits are not covered by the nightly backup (ADR-0009).
- The statistics have a public login page, protected by a generated password and, once turned on in Umami, two-factor. The key that encrypts its secret is `UMAMI_TWO_FACTOR_KEY` in `.env.coolify`.
- Umami may use up to 1 GB of memory and its Postgres up to 512 MB. Past that, the container is killed and started again, and the other sites keep their memory.
