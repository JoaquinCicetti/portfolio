# Showcase audit: UX, accessibility, performance, good practice

Audit of the lab home page (the helix showcase) as of 2026-12-10, version 0.3.0, measured at
commit `5b5c409` on `feat/helix-showcase`. Findings fixed since then are marked **Fixed** in
their row and listed under [Fixed since the audit](#fixed-since-the-audit). The scores below
are from before those fixes; the performance numbers were taken again on 2026-12-11, see
[Performance, measured again](#performance-measured-again).

## How it was measured

- Production build (`pnpm build`, `pnpm start`) served locally, no Cloudflare in front.
- Lighthouse 13 in headless Chromium: mobile preset on `/`, desktop preset on `/` and on `/p/lotech`.
- Scripted keyboard walk-through (Tab order, focus on open and close, Escape) at 1440×900.
- Reading the code for things tools do not catch.

Two limits on the numbers. Headless Chromium draws WebGL on the CPU, so blocking time is
worse here than on a real GPU; treat it as an upper bound, not a measurement of a phone. And
the live site sits behind Cloudflare, which adds compression and may add headers; anything
marked "check on the live site" was not verified there.

## Scores

| Run | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| `/` mobile | 67 | 100 | 100 | 82 |
| `/` desktop | 63 | 100 | 100 | 82 |
| `/p/lotech` desktop | 62 | 100 | 100 | 82 |

| Metric | `/` mobile | `/` desktop | `/p/lotech` desktop | Good is |
| --- | --- | --- | --- | --- |
| First contentful paint | 0.9 s | 0.2 s | 0.2 s | under 1.8 s |
| Largest contentful paint | 0.9 s | 0.2 s | 1.5 s | under 2.5 s |
| Total blocking time | 2,790 ms | 1,290 ms | 1,430 ms | under 200 ms |
| Cumulative layout shift | 0.088 | 0.164 | 0.001 | under 0.1 |
| Time to interactive | 10.6 s | 2.2 s | 2.5 s | under 3.8 s |
| Page weight | 1,286 KiB uncompressed | same | same | |

Text paints fast. What fails is main-thread time (the 3D chunk) and, on desktop, layout shift.
The automatic accessibility score of 100 is misleading: the real accessibility problems below
are ones Lighthouse cannot see.

## Performance, measured again

Taken on 2026-12-11, after the helix became the circuit board. Lighthouse 13, performance
only, median of three runs.

| Run | Live site before | Local build after |
| --- | --- | --- |
| `/` mobile | 68 | 99 |
| `/` desktop | 97 | 100 |
| `/p/lotech` desktop | not run | 98 |

| Metric, `/` mobile | Live site before | Local build after | Good is |
| --- | --- | --- | --- |
| First contentful paint | 1.2 s | 0.8 s | under 1.8 s |
| Largest contentful paint | 4.1 s | 2.3 s | under 2.5 s |
| Total blocking time | 740 ms | 0 ms | under 200 ms |
| Cumulative layout shift | 0 | 0 | under 0.1 |

The two columns are not the same machine: "before" is the deployed site behind Cloudflare,
"after" is `pnpm start` on a laptop behind a gzip proxy, so transfer sizes match but latency
does not. Measure the live site again after the next deploy.

What changed, in `2329e85` and `a8ad2ba`:

- The 3D chunk is no longer requested while the header is loading. It starts about 1.2 s
  after the page mounts, at once on the first scroll, and at once on a room address
  (finding 1, and the opposite of what finding 5 suggested).
- The scene draws only while it is watched: not at the top of the page, where it sits under
  the fade, and not behind an open room (findings 3 and 4). See
  [ADR-0012](adr/0012-draw-the-scene-only-while-watched.md).

What the score does not show:

- Lighthouse stops recording on `/` before the scene starts, so the 0 ms leaves out the cost
  of mounting it: two tasks of about 110 ms and 60 ms on a laptop, more on a phone. They now
  happen after the text is readable instead of before. The room run includes them (83 ms).
- The chunk is still 985 KB (266 KB gzipped). Registering only the three.js classes the
  scene uses was tried and saved 16%, at the price of a hand-kept class list that breaks the
  scene when an emblem needs a class that is not on it. Not kept.
- Layout shift on the title (finding 2) no longer shows up in any run; the font work it
  asked for was not needed.
- The live site already compresses through Cloudflare (finding 7), so the origin was left
  alone.

## Findings

Priority: **P1** breaks a metric or blocks a user, **P2** noticeable, **P3** polish.

### Performance and loading

| # | P | Finding | Evidence | Suggested fix |
| --- | --- | --- | --- | --- |
| 1 | P1 | The 3D chunk is 935 KB (248 KB gzipped) and costs 1.3 s of script time on desktop, 5.7 s on throttled mobile. Lighthouse estimates 557 KiB of it is unused. | `HelixScene-*.js`; bootup-time and unused-javascript audits | Start it later: load the scene when the section nears the viewport or when the browser is idle, not as soon as projects arrive. Check whether three.js tree-shakes better without the react-three-fiber catalogue (`extend` only the classes used). |
| 2 | P1 | Layout shift of 0.164 on desktop, on the page title. | layout-shifts audit points at the `h1` | The title is drawn in a fallback font and then re-laid out when Dashford arrives. Preload the two display fonts and give the fallback matching metrics (`size-adjust`, `ascent-override`), or use `font-display: optional`. |
| 3 | P1 | The render loop never stops. It keeps drawing at full rate while the helix is scrolled out of view, and while a room covers it with a blur. | No `frameloop` control on the `Canvas` | Pause when the section is off screen (IntersectionObserver) and slow or pause once a room is fully open. This is battery and heat on phones more than a Lighthouse number. |
| 4 | P2 | `backdrop-filter: blur` over a canvas that redraws every frame is one of the most expensive things a browser can composite. | `.room` in `lab/src/styles.css` | Solved by pausing the canvas inside a room (finding 3), or drop the blur. |
| 5 | P2 | The helix waits on a chain: HTML → JS → `/api/projects` → 3D chunk. | Network order in the trace | Start the chunk download in parallel with the API call (`modulepreload` or call the import early); consider embedding the project list in the HTML. |
| 6 | P2 | The display fonts ship as `.otf`, about twice the size of `.woff2`, and are not preloaded. | 30 KB and 34 KB | Convert to WOFF2. Beachday's licence allows format conversion; Dashford Demo's read-me does not say, so check before converting it. |
| 7 | P2 | The origin sends no compression and no `Cache-Control` on `index.html`. | Response headers | Check on the live site that Cloudflare compresses JS and CSS and that HTML is revalidated. If not, add compression in Hono. |
| 8 | P3 | **Fixed.** Fraunces is gone and only the Latin subsets ship; the stylesheet went from 32 KB to 24 KB (9.4 KB to 5.8 KB gzipped). Fraunces is still bundled only as a per-glyph fallback, and every font ships all language subsets (they are not downloaded, only built). 13 KiB of CSS is unused. | Build output | Drop Fraunces if the fallback glyphs never appear; low value otherwise. |
| 9 | P3 | Device pixel ratio is capped at 2 for every device, and the backdrop shader runs 8 noise lookups per pixel. | `HelixScene.tsx`, `backdropShader.ts` | Cap at 1.5 on small or slow devices. Measure on a real mid-range phone before deciding. |

### Accessibility

| # | P | Finding | Evidence | Suggested fix |
| --- | --- | --- | --- | --- |
| 10 | P1 | **Fixed.** Keyboard focus disappears. The hidden project list (kept for screen readers) is focusable, so four Tab stops show nothing on screen. | Tab walk: stops 6 to 9 are 1 px wide links inside `.sr-only` | Either make the list visible when focused, or take it out of the Tab order and rely on the visible controls. |
| 11 | P1 | **Fixed.** An open room does not hold focus. After its last link, Tab moves to the hidden list behind it. | Tab walk inside the dialog | Make the rest of the page `inert` while a room is open, or use a native `<dialog>` with `showModal()`. |
| 12 | P1 | **Fixed.** Focus is not returned on close. After Escape it was left on a hidden link. | `focusAfterClose` in the walk-through | Remember the element that opened the room and focus it again when the room closes. |
| 13 | P2 | Moving content cannot be paused. The sway, dust and mist run forever; WCAG 2.2.2 asks for a pause control for motion that lasts over five seconds. | `Helix.tsx`, `Dust.tsx`, `Backdrop.tsx` | Add a small "pause motion" toggle. `prefers-reduced-motion` is already honoured, which helps but does not replace the control. |
| 14 | P2 | Opening a room changes the URL but not the page title, and nothing announces the change to a screen reader. | Title stays "Joaquín Cicetti — Lab" on `/p/lotech` | Set `document.title` to the project name while inside; the dialog's label already gives the announcement once focus handling is fixed. |
| 15 | P2 | The canvas is unlabelled. A screen reader meets an anonymous graphic. | `canvas` has no `role`, `aria-label` or `aria-hidden` | Mark it `aria-hidden="true"`; every action it offers has a DOM equivalent. |
| 16 | P2 | Rail targets are 17 px tall; WCAG 2.5.8 asks for 24 px. Their labels only show on hover. | Measured 81–210 × 17 px | Pad the buttons to 24 px and consider showing the focused project's label permanently. |
| 17 | P2 | Text sits on a background whose colour changes. Small muted text (11–12 px, `ink-muted`) passes on the plain page colour but was not measured over the tinted mist or inside a room. | `FocusLabel.tsx`, `ProjectRoom.tsx` | Measure contrast at the brightest mist for each project colour; if any falls under 4.5:1, darken the area behind the label. |
| 18 | P3 | **Open**, but less noisy now that the hidden list is out of the Tab order. Project headings repeat: the focused name, the room's name and the hidden list are all `h2`. | Heading dump | Fixing finding 10 removes most of the repetition. |
| 19 | P3 | The page is `lang="en"` while one project name is Spanish. | `index.html` | Add `lang="es"` on that name. |

### UX

| # | P | Finding | Suggested fix |
| --- | --- | --- | --- |
| 20 | P1 | **Fixed.** A placeholder shows while the scene loads and a failed scene falls back to the plain list. No loading or failure state for the 3D scene. The `Suspense` fallback is empty, so on a slow connection the label floats over nothing, and if the chunk fails or the GPU context is lost the area stays blank. | Show the plain list (or a quiet placeholder) until the scene is ready, and add an error boundary that falls back to the list. |
| 21 | P2 | **Fixed.** The address is replaced with `/` and a dismissible notice says the project is not on show. An unknown room address such as `/p/does-not-exist` shows the home page with no message and keeps the wrong URL. | Replace the URL with `/` and, ideally, say the project was not found. |
| 22 | P2 | On phones the sticky stage is `100vh`, which is taller than the visible area while the browser's address bar shows, so the bottom of the label can be cut off. | Use `100svh` or `100dvh` for the stage and the travel calculation. |
| 23 | P2 | Scroll lock uses `overflow: hidden` on `body`, which iOS Safari does not fully respect; the page behind a room may still scroll. Untested on a real device. | Test on an iPhone; if it leaks, make the page `inert` and fix the body in place. |
| 24 | P2 | Tapping any emblem enters it, including neighbours at the edge of the screen. Easy to trigger by accident on touch while scrolling; untested on a real device. | Let a tap on a neighbour scroll to it, and only enter on a tap of the focused emblem. |
| 25 | P3 | Inside a room the 3D view is only a blurred tint; the emblem you flew into is not visible. | Design work, not a defect. |
| 26 | P3 | The strand crosses in front of the focused emblem at some scroll positions. | Offset the emblem further or fade the strand near it. |

### Good practice and SEO

| # | P | Finding | Evidence | Suggested fix |
| --- | --- | --- | --- | --- |
| 27 | P1 | Every unknown path returns the app with status 200: `/robots.txt`, `/favicon.ico`, `/sitemap.xml`, `/anything.png`. Crawlers read HTML as robots rules (14 errors) and missing files look like they exist. | `curl` on the production server; Lighthouse robots-txt audit | Serve a real `robots.txt` and favicon, and return 404 for paths that look like files, as `/assets/*` already does. |
| 28 | P2 | No meta description, no Open Graph or Twitter tags, no favicon, no `theme-color`. Shared links have no preview. | `lab/index.html`; meta-description audit | Add them. Per-project previews for `/p/<id>` need the server to write the tags, since crawlers do not run the app. |
| 29 | P2 | Project rooms are invisible to search engines that do not run JavaScript; the content lives only in the API response. | Page source | Same server-side step as finding 28, or accept it for a personal lab. |
| 30 | P3 | No source map for the large chunk. | valid-source-maps audit | Optional; publish maps only if you want readable stack traces. |
| 31 | P3 | No security headers from the origin (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`). | Response headers | Check on the live site what Cloudflare adds; set the rest in Hono. |

## Fixed since the audit

A code review of the same working tree found ten defects. All ten are fixed, one commit each, followed by five commits that finish what they left half done,
and checked in a browser at 1440×900 (keyboard walk-through, Back, repeated Escape, bad addresses).

| Commit | What changed | Audit finding |
| --- | --- | --- |
| `02ede5a` | If the 3D chunk fails to load or the scene throws, the page shows the plain project list instead of going blank. | 20 (failure half) |
| `a44233e` | A room address with a broken percent-escape no longer crashes the page. | new |
| `7362d5e` | With no enabled projects the page shows "Nothing on show right now." instead of an empty helix over the footer. | new |
| `092df94` | Leaving a room keeps the helix on the project you were in, also after entering through a neighbour's emblem. The page now manages scroll restoration itself, so a reload starts at the top. | new |
| `bb7e040` | Holding Escape or double-clicking "Back out" leaves the room once and cannot navigate off the site. | new |
| `c854266` | Every room opens scrolled to the top. | new |
| `2d2a507` | An address for an unknown or disabled project is replaced with `/`, in the helix and in the plain-list fallback. | 21 |
| `d28be95` | The hidden list is out of the Tab order, Tab cycles inside an open room, and closing returns focus to "Step inside". | 10, 11, 12 |
| `cb2771e` | Glyphs that Dashford Demo lacks (hyphen, apostrophe, `&`, `/`) now fall back to Manrope instead of the Fraunces serif, and Fraunces is no longer shipped. | 8 (in part) |
| `ef68689` | "Scroll the strand ↓" only shows when there is a helix to scroll. | new |
| `12aceed` | A "Growing the strand…" placeholder shows while the 3D chunk loads. | 20 (loading half) |
| `1b309bf` | A malformed room address is replaced with `/` on load. | new |
| `514a8f6` | Only the Latin subsets of Manrope and IBM Plex Mono are built and shipped. | 8 (the rest) |
| `dc49dc2` | A dismissible notice says when the requested project is not on show. | 21 (the message) |
| `250f342` | The scroll hint disappears if the scene fails after it has started. | new |

Nothing from the code review is still open. Audit findings 8, 10, 11, 12, 20 and 21 are closed;
the other 25 stand.

## Suggested order

1. Label the canvas (15); the focus handling it was grouped with is done.
2. Defer the 3D chunk (1, 5); its loading and failure states are done.
3. Pause the render loop off screen and inside a room (3, 4).
4. Font preload and metrics to remove the layout shift (2, 6).
5. Real `robots.txt`, favicon, 404 for missing files, and meta tags (27, 28).
6. Pause control, title per room, rail targets, `svh` (13, 14, 16, 22).
7. Test on a real phone before touching 9, 17, 23 and 24.

Re-run Lighthouse after steps 2 to 4; those are the ones that move the performance score.
