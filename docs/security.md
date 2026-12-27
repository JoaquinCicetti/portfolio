# Security hardening

What the December 2026 security review changed, where each change lives and how to check it. The reasons are in ADR-0016 to ADR-0019.

## Admin panel

| #   | Change                         | Where                                  | Behaviour                                                                                |
| --- | ------------------------------ | -------------------------------------- | ---------------------------------------------------------------------------------------- |
| 1   | Login limit                    | `lab/server/login-limit.ts`            | Five attempts per client in fifteen minutes, then `429` with `Retry-After`.              |
| 2   | Sessions kept on the server    | `lab/server/auth.ts`                   | The cookie holds a random token. Logout and restart end the session. Sessions last 12 h. |
| 3   | Header required on admin calls | `lab/server/auth.ts`, `lab/src/api.ts` | `/api/admin/*` answers `403` without `X-Requested-With: lab`.                            |
| 4   | Generic error responses        | `lab/server/index.ts`                  | An unexpected error answers `something went wrong`; the detail is logged.                |
| 5   | Quieter health check           | `lab/server/routes/public.ts`          | `/api/health` answers `{ "ok": true }` and no longer says whether Coolify is mocked.     |

## Headers

| #   | Change                      | Where                   | Behaviour                                                                                  |
| --- | --------------------------- | ----------------------- | ------------------------------------------------------------------------------------------ |
| 6   | Security headers on the lab | `lab/server/index.ts`   | Content security policy limited to the lab's own origin, HSTS, `X-Frame-Options: DENY`. It may also send visits to `stats.<domain>` (ADR-0025). |
| 7   | Headers on hosted sites     | `static-host/Caddyfile` | HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, a referrer policy. |

## Infrastructure

| #   | Change                     | Where                                            | Behaviour                                                                              |
| --- | -------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------- |
| 8   | Dependency updates         | `.github/dependabot.yml`                         | Weekly npm pull requests for the lab; monthly for OpenTofu, GitHub Actions and Docker. |
| 9   | Authenticated origin pulls | `infra/origin-pull.tf`, `infra/origin-pull/`     | Traefik refuses a TLS handshake without this zone's client certificate.                |
| 10  | Encrypted state            | `infra/versions.tf`, `infra/state-passphrase.sh` | The state and plan files are unreadable without the passphrase.                        |

## Second review

| #   | Change                         | Where                                         | Behaviour                                                                        |
| --- | ------------------------------ | --------------------------------------------- | -------------------------------------------------------------------------------- |
| 11  | Backup key limited to a bucket | `infra/backup-user.tf`                        | The key on the VM belongs to `lab-backup` and only reaches the `backups` bucket. |
| 12  | Extracted archive budget       | `lab/server/static-sites.ts`                  | A site archive is refused above 500 MB or 20,000 entries once extracted.         |
| 13  | Token per deploy target        | `lab/server/deploy-auth.ts`, `infra/coolify/` | A token publishes or deploys one target only.                                    |
| 14  | Unprivileged server            | `lab/Dockerfile`, `lab/docker-entrypoint.sh`  | The lab's server runs as `node`, not root.                                       |
| 15  | TLS 1.2 minimum                | `infra/cloudflare.tf`                         | Cloudflare refuses older TLS versions.                                           |
| 16  | Pinned workflow actions        | `.github/workflows/deploy.yml`                | Actions are referenced by commit, with the tag in a comment.                     |
| 17  | Host-only admin cookie         | `lab/server/auth.ts`                          | The cookie is `__Host-lab_admin` in production, so a subdomain cannot set it.    |
| 18  | Generic publish error          | `lab/server/routes/static.ts`                 | A failed publish answers a fixed message; the detail is logged.                  |
| 19  | Encoded deployment id          | `lab/server/coolify/http.ts`                  | The id from the URL is encoded before it reaches Coolify.                        |

Two more changes live in the repository's GitHub settings, not in code: `main` only takes pull requests, and Dependabot security updates are on.

## Admin logins

| #   | Change                       | Where                                                             | Behaviour                                                                                         |
| --- | ---------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 20  | Limit on Umami's login       | `infra/coolify/umami-login-limit.sh`                              | Traefik answers `429` after five sign-ins from one address, then allows one every fifteen minutes. |
| 21  | Optional two-factor          | `lab/server/two-factor.ts`, `infra/coolify/two-factor.sh`         | Off by default. Once on, the login needs a code from an authenticator app too (ADR-0026).         |

## How to check

Against the running site, with `D=joaquincicetti.com.ar`:

```sh
curl -sI https://$D/ | grep -iE 'content-security|strict-transport|x-frame'
curl -s -o /dev/null -w '%{http_code}\n' https://$D/api/admin/projects
curl -s -o /dev/null -w '%{http_code}\n' -H 'X-Requested-With: lab' https://$D/api/admin/projects
curl -s https://$D/api/health
```

The second line prints `403` and the third `401`. Six wrong passwords in a row from one address end in `429`.

For origin pulls, from the VM:

```sh
curl -sk --resolve $D:443:127.0.0.1 https://$D/api/health
```

It fails during the handshake. `infra/origin-pull/origin-pull.sh probe` checks the Cloudflare side.

The content security policy was checked in a browser against the production build: the showcase, the scene and the admin load with no blocked request. Cloudflare Web Analytics was turned off on 2026-12-27, since Umami replaces it (ADR-0025); its beacon would be blocked by the lab's policy.

The analytics tracker is the lab's own script, so `script-src` stays `'self'`; only `connect-src` gained an entry (ADR-0025). A browser against production sends visits with no blocked request from the tracker, and `/admin` sends none.

## Still open

- The Origin CA key is also part of the instance user-data.
