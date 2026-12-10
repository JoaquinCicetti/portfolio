# 0006. Coolify dashboard only through an SSH tunnel

Status: accepted (2026-12-10). Supersedes the Cloudflare Access part of 0003.

## Context
Protecting `coolify.<domain>` with Cloudflare Access needs a Zero Trust organization and an account-level token permission. The lab admin already covers daily operations.

## Decision
- No public hostname for Coolify.
- The dashboard is reached with `ssh -N -L 8000:localhost:8000 ubuntu@<ip>`.
- The lab calls Coolify over the internal `coolify` Docker network (`http://coolify:8080`).

## Consequences
- GitHub webhooks cannot reach Coolify: deploys are triggered from the lab admin.
- The Cloudflare token only needs zone permissions.
