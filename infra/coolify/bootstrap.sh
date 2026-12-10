#!/usr/bin/env bash
# Creates the lab's Coolify project and apps. Safe to re-run. See docs/bootstrap.md.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$ROOT/.env.coolify"
API="${COOLIFY_API:-http://localhost:8000/api/v1}"
REPO="https://github.com/JoaquinCicetti/portfolio"
BRANCH="${LAB_BRANCH:-main}"
DOMAIN="joaquincicetti.com.ar"
SITES_DIR="/data/lab/sites"

ensure_trailing_newline() {
  if [ -s "$ENV_FILE" ] && [ "$(tail -c 1 "$ENV_FILE")" != "" ]; then
    echo >> "$ENV_FILE"
  fi
}

ensure_secret() {
  local name="$1"
  if ! grep -q "^$name=" "$ENV_FILE"; then
    ensure_trailing_newline
    echo "$name=$(openssl rand -hex 24)" >> "$ENV_FILE"
  fi
}

read_env() {
  local key value
  while IFS='=' read -r key value; do
    if [ -n "$key" ]; then
      export "$key=$value"
    fi
  done < "$ENV_FILE"
}

load_env() {
  ensure_secret ADMIN_PASSWORD
  ensure_secret DEPLOY_TOKEN
  read_env
}

api() {
  local method="$1"
  local path="$2"
  local body="${3:-}"
  curl -sS --fail-with-body -X "$method" "$API$path" \
    -H "Authorization: Bearer $COOLIFY_TOKEN" \
    -H "Content-Type: application/json" \
    ${body:+-d "$body"}
}

find_project() {
  api GET /projects | jq -r '.[] | select(.name == "lab") | .uuid'
}

ensure_project() {
  local uuid
  uuid="$(find_project)"
  if [ -z "$uuid" ]; then
    uuid="$(api POST /projects '{"name":"lab","description":"Portfolio lab"}' | jq -r .uuid)"
  fi
  echo "$uuid"
}

find_app() {
  local name="$1"
  api GET /applications | jq -r --arg name "$name" '.[] | select(.name == $name) | .uuid'
}

static_host_labels() {
  local host_regex="^[a-z0-9-]+\\.${DOMAIN//./\\.}\$"
  cat <<LABELS | base64
traefik.enable=true
traefik.http.routers.static-host.rule=HostRegexp(\`$host_regex\`)
traefik.http.routers.static-host.entrypoints=https
traefik.http.routers.static-host.tls=true
traefik.http.routers.static-host.priority=1
traefik.http.services.static-host.loadbalancer.server.port=80
LABELS
}

create_app() {
  local body="$1"
  api POST /applications/public "$body" | jq -r .uuid
}

mount_sites() {
  local app="$1"
  local mount_path="$2"
  local body
  body="$(jq -n --arg fs "$SITES_DIR" --arg mount "$mount_path" \
    '{type: "file", is_directory: true, fs_path: $fs, mount_path: $mount}')"
  api POST "/applications/$app/storages" "$body" > /dev/null
}

ensure_static_host() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_app static-host)"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" \
    --arg repo "$REPO" --arg branch "$BRANCH" --arg labels "$(static_host_labels)" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: "static-host", git_repository: $repo, git_branch: $branch,
      build_pack: "dockerfile", base_directory: "/static-host", ports_exposes: "80",
      custom_labels: $labels, is_container_label_readonly_enabled: false,
      is_auto_deploy_enabled: false
    }')"
  uuid="$(create_app "$body")"
  mount_sites "$uuid" /srv/sites
  echo "$uuid"
}

ensure_lab() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_app lab)"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" \
    --arg repo "$REPO" --arg branch "$BRANCH" --arg domain "https://$DOMAIN" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: "lab", git_repository: $repo, git_branch: $branch,
      build_pack: "dockerfile", base_directory: "/lab", ports_exposes: "8787",
      domains: $domain, connect_to_docker_network: true,
      health_check_enabled: true, health_check_path: "/api/health",
      is_auto_deploy_enabled: false
    }')"
  uuid="$(create_app "$body")"
  api POST "/applications/$uuid/storages" \
    '{"type":"persistent","name":"lab-data","mount_path":"/data"}' > /dev/null
  mount_sites "$uuid" /srv/sites
  echo "$uuid"
}

set_lab_env() {
  local app="$1"
  local static_host="$2"
  local body
  body="$(jq -n --arg infra "lab=$app,static-host=$static_host" '{data: [
      {key: "ADMIN_PASSWORD", value: env.ADMIN_PASSWORD},
      {key: "DEPLOY_TOKEN", value: env.DEPLOY_TOKEN},
      {key: "INFRA_APPS", value: $infra},
      {key: "COOLIFY_TOKEN", value: env.COOLIFY_TOKEN},
      {key: "COOLIFY_URL", value: "http://coolify:8080"},
      {key: "STATIC_ROOT", value: "/srv/sites"}
    ]}')"
  api PATCH "/applications/$app/envs/bulk" "$body" > /dev/null
}

deploy() {
  local app="$1"
  api POST "/deploy?uuid=$app&force=false" | jq -r '.deployments[0].deployment_uuid'
}

main() {
  load_env
  local server project static_host lab
  server="$(api GET /servers | jq -r '.[] | select(.name == "localhost") | .uuid')"
  project="$(ensure_project)"
  static_host="$(ensure_static_host "$project" "$server")"
  lab="$(ensure_lab "$project" "$server")"
  set_lab_env "$lab" "$static_host"

  echo "project      $project"
  echo "static-host  $static_host  deployment $(deploy "$static_host")"
  echo "lab          $lab  deployment $(deploy "$lab")"
}

main "$@"
