# Security hardening

What the December 2026 security review changed, where each change lives and how to check it. The reasons are in ADR-0016, ADR-0017 and ADR-0018.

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
| 6   | Security headers on the lab | `lab/server/index.ts`   | Content security policy limited to the lab's own origin, HSTS, `X-Frame-Options: DENY`.    |
| 7   | Headers on hosted sites     | `static-host/Caddyfile` | HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, a referrer policy. |

## Infrastructure

| #   | Change                     | Where                                            | Behaviour                                                                              |
| --- | -------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------- |
| 8   | Dependency updates         | `.github/dependabot.yml`                         | Weekly npm pull requests for the lab; monthly for OpenTofu, GitHub Actions and Docker. |
| 9   | Authenticated origin pulls | `infra/origin-pull.tf`, `infra/origin-pull/`     | Traefik refuses a TLS handshake without this zone's client certificate.                |
| 10  | Encrypted state            | `infra/versions.tf`, `infra/state-passphrase.sh` | The state and plan files are unreadable without the passphrase.                        |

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

The content security policy was checked in a browser against the production build: the showcase, the scene and the admin load with no blocked request. Cloudflare injects no script into the pages today; turning on Web Analytics or Rocket Loader would need a new entry in the policy.

## Still open

- State files written before the encryption (`infra/terraform.tfstate.backup` and the timestamped backups) still hold the keys in plain text until they are deleted.
- The Origin CA key is also part of the instance user-data.
