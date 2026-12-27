#!/usr/bin/env bash
# Runs Umami, the analytics every site reports to, and registers the sites. Safe to re-run.
# See ADR-0025.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

NAME="umami"
IMAGE="ghcr.io/umami-software/umami"
TAG="3.5.1"
PORT="3000"
HOST="stats.$DOMAIN"
DATABASE_NAME="umami-postgres"
DATABASE_IMAGE="postgres:17-alpine"
WEBSITES="$ROOT/lab/shared/websites.json"
ADMIN="admin"
FACTORY_PASSWORD="umami"
START_ATTEMPTS="60"
APP_MEMORY="1g"
DATABASE_MEMORY="512m"
TWO_FACTOR_KEY_BYTES="32"

ensure_database() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_database "$DATABASE_NAME")"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" \
    --arg name "$DATABASE_NAME" --arg image "$DATABASE_IMAGE" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: $name, description: "Umami visits", image: $image,
      postgres_user: "umami", postgres_db: "umami",
      is_public: false, instant_deploy: true
    }')"
  api POST /databases/postgresql "$body" | jq -r .uuid
}

# Created without a domain: Umami starts with a password everyone knows.
ensure_app() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_app "$NAME")"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" --arg name "$NAME" \
    --arg image "$IMAGE" --arg tag "$TAG" --arg port "$PORT" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: $name, docker_registry_image_name: $image, docker_registry_image_tag: $tag,
      ports_exposes: $port, health_check_enabled: true, health_check_path: "/api/heartbeat",
      autogenerate_domain: false
    }')"
  api POST /applications/dockerimage "$body" | jq -r .uuid
}

set_env() {
  local app="$1"
  local database="$2"
  local database_url body
  database_url="$(api GET "/databases/$database" | jq -r .internal_db_url)"
  body="$(jq -n --arg database "$database_url" '{data: [
      {key: "DATABASE_URL", value: $database},
      {key: "APP_SECRET", value: env.UMAMI_APP_SECRET},
      {key: "TWO_FACTOR_ENCRYPTION_KEY", value: env.UMAMI_TWO_FACTOR_KEY},
      {key: "DISABLE_TELEMETRY", value: "1"}
    ]}')"
  api PATCH "/applications/$app/envs/bulk" "$body" > /dev/null
}

memory_limits() {
  local memory="$1"
  jq -n --arg memory "$memory" '{limits_memory: $memory, limits_memory_swap: $memory}'
}

# Coolify applies it on the next deploy.
limit_app() {
  local app="$1"
  api PATCH "/applications/$app" "$(memory_limits "$APP_MEMORY")" > /dev/null
}

# Coolify only applies it when the database restarts, so the running container gets it here.
limit_database() {
  local database="$1"
  api PATCH "/databases/$database" "$(memory_limits "$DATABASE_MEMORY")" > /dev/null
  on_lab "sudo docker update --memory $DATABASE_MEMORY --memory-swap $DATABASE_MEMORY $database" < /dev/null > /dev/null
}

# Calls Umami from inside its own container, so it works before the domain exists.
umami() {
  local method="$1"
  local path="$2"
  local body="${3:-}"
  local curl="curl -sS --fail-with-body -X $method 'http://localhost:$PORT/api$path'"
  curl="$curl -H 'Content-Type: application/json' -H 'Authorization: Bearer ${UMAMI_TOKEN:-}'"
  if [ -n "$body" ]; then
    curl="$curl -d @-"
  fi
  on_lab "sudo docker exec -i \$(sudo docker ps -qf name=$APP | head -n 1) $curl" <<< "$body"
}

wait_until_up() {
  local attempt
  for attempt in $(seq "$START_ATTEMPTS"); do
    if umami GET /heartbeat > /dev/null 2>&1; then
      return
    fi
    sleep 5
  done
  echo "umami did not start; read its log in Coolify" >&2
  exit 1
}

login() {
  local password="$1"
  local body
  body="$(jq -n --arg user "$ADMIN" --arg password "$password" '{username: $user, password: $password}')"
  umami POST /auth/login "$body" 2> /dev/null
}

token_in() {
  local answer="$1"
  jq -r '.token // empty' <<< "$answer"
}

# With two-factor on, the password only earns a token that is good for sending the code.
send_code() {
  local answer="$1"
  local code
  UMAMI_TOKEN="$(jq -r .partialToken <<< "$answer")"
  read -r -p "Two-factor code for $ADMIN: " code
  if ! answer="$(umami POST /2fa/verify "$(jq -n --arg code "$code" '{token: $code}')" 2> /dev/null)"; then
    echo "umami refused the code; run the script again with a new one" >&2
    exit 1
  fi
  UMAMI_TOKEN="$(token_in "$answer")"
}

sign_in() {
  local answer
  if answer="$(login "$UMAMI_ADMIN_PASSWORD")"; then
    UMAMI_TOKEN="$(token_in "$answer")"
    if [ -z "$UMAMI_TOKEN" ]; then
      send_code "$answer"
    fi
    return
  fi
  answer="$(login "$FACTORY_PASSWORD")"
  UMAMI_TOKEN="$(token_in "$answer")"
  local body
  body="$(jq -n --arg current "$FACTORY_PASSWORD" \
    '{currentPassword: $current, newPassword: env.UMAMI_ADMIN_PASSWORD}')"
  umami POST /me/password "$body" > /dev/null
  answer="$(login "$UMAMI_ADMIN_PASSWORD")"
  UMAMI_TOKEN="$(token_in "$answer")"
}

register_websites() {
  local known host id body
  known="$(umami GET '/websites?pageSize=200' | jq -r '.data[].id')"
  while read -r host id; do
    if grep -qx "$id" <<< "$known"; then
      continue
    fi
    body="$(jq -n --arg id "$id" --arg host "$host" '{id: $id, name: $host, domain: $host}')"
    umami POST /websites "$body" > /dev/null
    echo "website   $host"
  done < <(jq -r 'to_entries[] | "\(.key) \(.value)"' "$WEBSITES")
}

# Sets the version too, so running the script again after changing TAG updates Umami.
publish() {
  local app="$1"
  local body
  body="$(jq -n --arg domain "https://$HOST" --arg tag "$TAG" \
    '{domains: $domain, docker_registry_image_tag: $tag}')"
  api PATCH "/applications/$app" "$body" > /dev/null
}

main() {
  ensure_secret UMAMI_APP_SECRET
  ensure_secret UMAMI_ADMIN_PASSWORD
  ensure_secret UMAMI_TWO_FACTOR_KEY "$TWO_FACTOR_KEY_BYTES"
  read_env
  read_hosts

  local project server database
  project="$(ensure_project)"
  server="$(find_server)"
  database="$(ensure_database "$project" "$server")"
  APP="$(ensure_app "$project" "$server")"
  set_env "$APP" "$database"
  limit_app "$APP"
  deploy "$APP" > /dev/null
  wait_until_up
  limit_database "$database"
  sign_in
  register_websites
  publish "$APP"

  echo "umami     $APP  deployment $(deploy "$APP")"
  echo "url       https://$HOST"
  echo "login     $ADMIN, the password is UMAMI_ADMIN_PASSWORD in .env.coolify"
}

main "$@"
