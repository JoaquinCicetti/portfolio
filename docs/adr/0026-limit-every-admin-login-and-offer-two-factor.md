# 0026. Every public admin login limits attempts, and two-factor is optional

Status: proposed (2026-12-27).

## Context

Four admin panels have a public login: the lab, the rag app, find-joaqui and Umami. Coolify has none, it opens through SSH (ADR-0006). Only the lab's login and rag's sign-in form limited attempts (ADR-0017). find-joaqui took the password itself on every admin request, rag took it as a bearer token, and Umami's login has no limit. A leaked password opens any of them.

## Alternatives

- Cloudflare Access, with a code by email. Nothing to write, but signing up asks for a payment method even on the free plan.
- A Cloudflare rate limit for Umami. The free plan has one rule, with a ten-second window, and collecting visits needs it more.
- Two-factor always on. More than a portfolio needs, and a lost phone would lock every panel.
- One secret for every panel. One entry in the phone, but breaking into one app would give away the code of the others.

## Decision

- Every login allows five attempts per client in fifteen minutes. find-joaqui gets the lab's limit and hands out twelve-hour sessions, so the password travels only at login. rag counts wrong bearer tokens as attempts.
- Umami is limited by the lab's Traefik, with a route of its own for `/api/auth/login` (`infra/coolify/umami-login-limit.sh`): five sign-ins per address, then one every fifteen minutes.
- The lab, rag and find-joaqui accept a second factor, a code from an authenticator app (RFC 6238). It is off until `ADMIN_TOTP_SECRET` is set. A code works once.
- `infra/coolify/two-factor.sh` turns it on or off for one panel. It sends the secret to Coolify only after a code from the phone matches, so nobody is locked out by a key that was never read.
- Umami and Coolify have their own two-factor, also optional.

## Consequences

- With two-factor off, signing in is the same as before.
- Each panel is one entry in the authenticator app.
- The secrets live in `.env.coolify` and in Coolify. After losing the phone, the script shows the same key again or turns two-factor off. It needs SSH and that file, not the phone.
- With two-factor on, rag refuses the bearer token. A script signs in at `/admin/login` with a code and keeps the cookie.
- find-joaqui's admin is logged out by a deploy, like the lab's.
- Umami's limit counts every sign-in, right or wrong.
- An app created again from scratch starts with two-factor off: run the script again.
- The code check is copied in three repositories. It is forty lines and a fixed standard, less than a shared package would cost.
