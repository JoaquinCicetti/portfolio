#!/usr/bin/env bash
# Stores each project's deploy token in its GitHub repository (ADR-0019). Safe to re-run.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

SECRET="LAB_DEPLOY_TOKEN"
OWNER_URL="https://github.com/JoaquinCicetti/"

deployable_projects() {
  jq -r --arg owner "$OWNER_URL" '
    .[]
    | select(.kind == "app" or .kind == "static")
    | select((.repo // "") | startswith($owner))
    | "\(.id) \(.repo | ltrimstr("https://github.com/"))"
  ' "$ROOT/lab/projects.json"
}

set_secret() {
  local target="$1"
  local repo="$2"
  "$ROOT/infra/coolify/deploy-token.sh" "$target" | gh secret set "$SECRET" -R "$repo"
  echo "$repo  $SECRET for $target"
}

while read -r target repo; do
  set_secret "$target" "$repo"
done < <(deployable_projects)
