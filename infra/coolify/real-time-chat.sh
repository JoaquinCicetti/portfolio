#!/usr/bin/env bash
# Creates real-time-chat's Coolify app on the ai VM and routes its domain to it. Safe to re-run.
# See ADR-0021.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

REPO="https://github.com/JoaquinCicetti/real-time-chat"
BRANCH="${REAL_TIME_CHAT_BRANCH:-master}"
HOST="real-time-chat.$DOMAIN"
APP_PORT="8080"
MODEL_PORT="11434"
MODEL_ALIAS="ollama"
MODELS="qwen3.5:2b embeddinggemma:300m"
ROUTE_ON_LAB="/data/coolify/proxy/dynamic/real-time-chat.yaml"

read_chat_port() {
  cd "$ROOT/infra"
  CHAT_PORT="$(tofu output -raw ai_chat_port)"
  cd "$ROOT"
}

pull_models() {
  local model body
  for model in $MODELS; do
    body="$(jq -n --arg model "$model" '{model: $model, stream: false}')"
    on_lab "curl -sS --fail-with-body http://$AI_IP:$MODEL_PORT/api/pull -d '$body'" > /dev/null
    echo "model     $model"
  done
}

ensure_app() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_app real-time-chat)"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" \
    --arg repo "$REPO" --arg branch "$BRANCH" \
    --arg port "$APP_PORT" --arg mapping "$CHAT_PORT:$APP_PORT" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: "real-time-chat", git_repository: $repo, git_branch: $branch,
      build_pack: "dockerfile", ports_exposes: $port, ports_mappings: $mapping,
      health_check_enabled: true, health_check_path: "/api/health",
      is_auto_deploy_enabled: false
    }')"
  create_app "$body"
}

set_env() {
  local app="$1"
  local database="$2"
  local database_url body
  database_url="$(api GET "/databases/$database" | jq -r .internal_db_url)"
  body="$(jq -n --arg database "$database_url" --arg model "http://$MODEL_ALIAS:$MODEL_PORT" '{data: [
      {key: "DATABASE_URL", value: $database},
      {key: "OLLAMA_URL", value: $model}
    ]}')"
  api PATCH "/applications/$app/envs/bulk" "$body" > /dev/null
}

route_config() {
  echo "http:"
  echo "  routers:"
  echo "    real-time-chat:"
  echo "      rule: Host(\`$HOST\`)"
  echo "      entryPoints: [https]"
  echo "      service: real-time-chat"
  echo "      tls: {}"
  echo "  services:"
  echo "    real-time-chat:"
  echo "      loadBalancer:"
  echo "        servers:"
  echo "          - url: http://$AI_IP:$CHAT_PORT"
}

main() {
  read_env
  read_hosts
  read_chat_port
  pull_models

  local project server database app
  project="$(ensure_project)"
  server="$(find_server ai-vm)"
  database="$(find_database ai-postgres)"
  app="$(ensure_app "$project" "$server")"
  set_env "$app" "$database"
  route_config | on_lab "sudo install -m 644 /dev/stdin $ROUTE_ON_LAB"

  echo "real-time-chat  $app  deployment $(deploy "$app")"
  echo "url       https://$HOST"
}

main "$@"
