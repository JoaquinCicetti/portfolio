# 0019. Deploy tokens and the backup key are scoped to one job

Status: accepted (2026-12-12)

## Context

A second security review found two credentials that could do far more than their job:

- One deploy token was stored as a secret in every repository that publishes a site. Any of them could overwrite every other site and redeploy every app (ADR-0007, ADR-0008).
- The storage key on the VM belonged to the tenancy's main user, so the VM could read and delete every bucket, including the one that holds the state.

The same review found the lab's server running as root inside its container.

## Decision

- The deploy token of a target is the HMAC-SHA256 of the target's name, keyed with `DEPLOY_TOKEN`. The lab accepts only that token on `/api/static/<name>` and `/api/deploy/<name>`. `DEPLOY_TOKEN` itself is no longer a valid token and never leaves `.env.coolify` and the lab's environment. `infra/coolify/deploy-token.sh <name>` prints a target's token.
- A `lab-backup` user owns the storage key. Its policy allows reading the `backups` bucket and managing the objects in it, nothing else (`infra/backup-user.tf`).
- The lab's container starts as root only to hand its data folders to the `node` user, then runs the server as `node` (`lab/docker-entrypoint.sh`).

## Consequences

- A leaked repository secret exposes one site, not all of them. Rotating `DEPLOY_TOKEN` rotates every target's token at once.
- Each repository's secret must hold its own target's token. This repository uses two: `LAB_DEPLOY_TOKEN` and `STATIC_HOST_DEPLOY_TOKEN`.
- Coolify's own backup settings must use the `lab-backup` key; the previous key no longer exists.
- Files in the lab's data folders are owned by uid 1000 on the host.
