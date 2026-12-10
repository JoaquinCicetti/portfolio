#!/usr/bin/env bash
# Creates find-joaqui's Coolify app. Safe to re-run. See docs/bootstrap.md.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

REPO="https://github.com/JoaquinCicetti/find-joaqui"
BRANCH="${FIND_JOAQUI_BRANCH:-main}"
HOST="find.$DOMAIN"
DATA_DIR="/data/find-joaqui"

ensure_app() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_app find-joaqui)"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" \
    --arg repo "$REPO" --arg branch "$BRANCH" --arg domain "https://$HOST" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: "find-joaqui", git_repository: $repo, git_branch: $branch,
      build_pack: "dockerfile", ports_exposes: "8080", domains: $domain,
      health_check_enabled: true, health_check_path: "/api/health",
      is_auto_deploy_enabled: false
    }')"
  uuid="$(create_app "$body")"
  body="$(jq -n --arg fs "$DATA_DIR" \
    '{type: "file", is_directory: true, fs_path: $fs, mount_path: "/data"}')"
  api POST "/applications/$uuid/storages" "$body" > /dev/null
  echo "$uuid"
}

set_env() {
  local app="$1"
  local body
  body="$(jq -n '{data: [
      {key: "ADMIN_PASSWORD", value: env.FIND_JOAQUI_ADMIN_PASSWORD}
    ]}')"
  api PATCH "/applications/$app/envs/bulk" "$body" > /dev/null
}

main() {
  ensure_secret FIND_JOAQUI_ADMIN_PASSWORD
  read_env
  local project server app
  project="$(ensure_project)"
  server="$(find_server)"
  app="$(ensure_app "$project" "$server")"
  set_env "$app"
  echo "find-joaqui  $app  deployment $(deploy "$app")"
}

main "$@"
