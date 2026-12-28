# 0027. CI waits for the deployment and fails with it

Status: proposed (2026-12-28). Extends 0008.

## Context

The deploy workflow only asked Coolify to start a deployment, so it was green even when the build failed. After the move to Node 26 two deployments of the lab failed that way, and nobody noticed because the previous version kept running.

## Alternatives

- Notifications from Coolify. They arrive outside GitHub, away from the commit that broke the build.
- Compare the commit the site serves with the one pushed. Each app would have to publish its commit, and a failure would only show as a timeout.

## Decision

- `GET /api/deploy/<app>/<deployment>` answers with the status of a deployment. It takes the same token as the deploy and never returns the log, because the workflow's output is public.
- `.github/scripts/deploy.sh` starts the deployment and asks every ten seconds. It fails when the deployment fails, is cancelled or takes more than twenty minutes.
- An unanswered question is asked again: the lab restarts while it deploys itself.
- Deployments queue per app, not per workflow. GitHub keeps only the newest waiting job of a group, so with one group a change to the static host could drop a waiting deployment of the lab.

## Consequences

- A red run means the new version is not live. The reason is in Coolify, behind the tunnel.
- A run lasts as long as the build, instead of half a minute.
- A deploy token can read the status of any deployment whose id it knows. The ids are random, and the status is all it gets.
- find-joaqui and real-time-chat deploy from their own repositories and still do not wait.
