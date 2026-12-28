# Shared helpers for the Coolify scripts. Source it, do not run it.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ENV_FILE="$ROOT/.env.coolify"
API="${COOLIFY_API:-http://localhost:8000/api/v1}"
DOMAIN="joaquincicetti.com.ar"

ensure_trailing_newline() {
  if [ -s "$ENV_FILE" ] && [ "$(tail -c 1 "$ENV_FILE")" != "" ]; then
    echo >> "$ENV_FILE"
  fi
}

ensure_secret() {
  local name="$1"
  local bytes="${2:-24}"
  if ! grep -q "^$name=" "$ENV_FILE"; then
    ensure_trailing_newline
    echo "$name=$(openssl rand -hex "$bytes")" >> "$ENV_FILE"
  fi
}

read_env() {
  local key value
  while IFS='=' read -r key value || [ -n "$key" ]; do
    if [ -n "$key" ]; then
      export "$key=$value"
    fi
  done < "$ENV_FILE"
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

find_database() {
  local name="$1"
  api GET /databases | jq -r --arg name "$name" '.[] | select(.name == $name) | .uuid'
}

create_app() {
  local body="$1"
  api POST /applications/public "$body" | jq -r .uuid
}

find_server() {
  local name="${1:-localhost}"
  api GET /servers | jq -r --arg name "$name" '.[] | select(.name == $name) | .uuid'
}

deploy() {
  local app="$1"
  api POST "/deploy?uuid=$app&force=false" | jq -r '.deployments[0].deployment_uuid'
}

read_hosts() {
  cd "$ROOT/infra"
  . ./state-passphrase.sh
  LAB_HOST="ubuntu@$(tofu output -raw public_ip)"
  AI_IP="$(tofu output -raw ai_private_ip)"
  cd "$ROOT"
}

on_lab() {
  ssh "$LAB_HOST" "$@"
}
