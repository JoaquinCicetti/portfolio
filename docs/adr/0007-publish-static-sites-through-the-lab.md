# 0007. Publish static sites through the lab

Status: accepted (2026-12-10)

## Context
Static sites live in the shared static host (0004). Their repos build in GitHub Actions and need a way to deliver files to the VM without SSH keys in CI.

## Decision
- `PUT /api/static/<name>` on the lab takes a `.tar.gz` of the built site.
- Auth is a bearer token (`STATIC_DEPLOY_TOKEN`), stored as a secret in each repo.
- Only names registered as `static` in `projects.json` are accepted.
- Archives are extracted into a temporary folder, checked for `index.html`, then swapped in with a rename. Links and paths outside the folder are refused.
- The lab and the static host mount the same host folder (`/data/lab/sites`).

## Consequences
- Adding a static site: register it, add the secret, add one CI step.
- One token publishes every site. Per-site tokens can come later if more people deploy.
- Archives are capped at 95 MB (Cloudflare's limit is 100 MB per request).
