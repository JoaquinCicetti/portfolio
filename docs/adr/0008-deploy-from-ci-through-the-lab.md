# 0008. Deploy from CI through the lab

Status: accepted (2026-12-10). Renames the token from 0007.

## Context
Coolify's API is private (0006), so GitHub Actions cannot call it. The lab is public and already guards static uploads with a token.

## Decision
- `POST /api/deploy/<id>` asks Coolify to redeploy an app. It accepts infra apps (`INFRA_APPS`, set by the bootstrap script) and registry projects of kind `app`.
- One bearer token, `DEPLOY_TOKEN`, guards both deploys and static uploads. Repos store it as the `LAB_DEPLOY_TOKEN` secret.
- The portfolio repo deploys `lab` and `static-host` on pushes to `main` that touch them.

## Consequences
- A leaked token can trigger redeploys and replace static sites, but cannot read secrets or reach Coolify directly.
- The bootstrap script stays manual: it needs the tunnel and runs only when apps are added.
