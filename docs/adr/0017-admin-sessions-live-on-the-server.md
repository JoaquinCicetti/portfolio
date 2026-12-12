# 0017. Admin sessions live on the server, behind a login limit and a strict policy

Status: accepted (2026-12-12)

## Context

A security review of the lab found that the admin panel trusted too much:

- The session was a signed cookie holding only an expiry. Logging out deleted the cookie in the browser, but a copied cookie stayed valid for seven days.
- Nothing limited password guesses beyond a short delay.
- Admin routes relied on the `SameSite` cookie alone against requests forged from another site.
- Responses carried no security headers, and an unexpected error returned its own message to the caller.

## Decision

- A session is a random token kept in the server's memory with its expiry. The cookie holds only the token. Sessions last twelve hours.
- Login allows five attempts per client in fifteen minutes. The client is `CF-Connecting-IP`, which only Cloudflare can set because only this zone reaches the origin (ADR-0003, ADR-0016).
- Every `/api/admin/*` request must carry `X-Requested-With: lab`. A page on another origin cannot add it without a preflight, and the lab grants none.
- The lab sends a content security policy that allows only its own scripts, connections and frames, plus HSTS and `X-Frame-Options: DENY`. The static host sends HSTS, `nosniff`, `SAMEORIGIN` and a referrer policy.
- Unexpected errors answer with a fixed message; the detail goes to the server log.

## Consequences

- Logging out ends the session everywhere. So does a restart of the lab, which happens on every deploy: the admin logs in again.
- `SESSION_SECRET` is no longer read.
- One lab process holds the sessions and the attempt counts. A second replica would need a shared store.
- Anything the page loads from another origin, including a script Cloudflare injects, must be added to the policy in `lab/server/index.ts` or the browser blocks it.
- Every hosted site sends HSTS for a year, so a site under this domain cannot go back to plain `http`.
