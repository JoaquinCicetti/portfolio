#!/usr/bin/env bash
# Creates the rag app on the ai VM: a Qdrant, the app, and the lab's route to it. Safe to re-run.
# See ADR-0023.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

REPO="https://github.com/JoaquinCicetti/rag"
BRANCH="${RAG_BRANCH:-main}"
HOST="rag.$DOMAIN"
DOCS_PATH="/docs"
APP_PORT="8080"
MODEL_PORT="11434"
MODEL_ALIAS="ollama"
CHAT_MODEL="qwen3.5:2b"
EMBED_PROVIDER="openrouter"
EMBED_MODEL="nvidia/nemotron-3.5-embed-1b:free"
EMBED_DIM="2048"
EMBED_BATCH_SIZE="64"
VECTORS_COLLECTION="documents-nemotron"
VECTORS_NAME="rag-qdrant"
VECTORS_IMAGE="qdrant/qdrant"
VECTORS_TAG="v1.19.0"
VECTORS_PORT="6333"
VECTORS_PATH="/qdrant/storage"
ROUTE_ON_LAB="/data/coolify/proxy/dynamic/rag.yaml"
DATA_PATH="/data"

read_rag_port() {
  cd "$ROOT/infra"
  RAG_PORT="$(tofu output -raw ai_rag_port)"
  cd "$ROOT"
}

require_openrouter_key() {
  if [ -z "${OPENROUTER_API_KEY:-}" ]; then
    echo "OPENROUTER_API_KEY is missing from .env.coolify: the rag app embeds on OpenRouter" >&2
    exit 1
  fi
}

pull_chat_model() {
  local body
  body="$(jq -n --arg model "$CHAT_MODEL" '{model: $model, stream: false}')"
  on_lab "curl -sS --fail-with-body http://$AI_IP:$MODEL_PORT/api/pull -d '$body'" > /dev/null
  echo "model     $CHAT_MODEL"
}

ensure_vectors() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_app "$VECTORS_NAME")"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" --arg name "$VECTORS_NAME" \
    --arg image "$VECTORS_IMAGE" --arg tag "$VECTORS_TAG" --arg port "$VECTORS_PORT" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: $name, docker_registry_image_name: $image, docker_registry_image_tag: $tag,
      ports_exposes: $port
    }')"
  uuid="$(api POST /applications/dockerimage "$body" | jq -r .uuid)"

  local storage
  storage="$(jq -n --arg path "$VECTORS_PATH" \
    '{type: "persistent", name: "rag-vectors", mount_path: $path}')"
  api POST "/applications/$uuid/storages" "$storage" > /dev/null
  echo "$uuid"
}

name_vectors() {
  local app="$1"
  local body
  body="$(jq -n --arg alias "$VECTORS_NAME" '{custom_network_aliases: $alias}')"
  api PATCH "/applications/$app" "$body" > /dev/null
}

ensure_app() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_app rag)"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" \
    --arg repo "$REPO" --arg branch "$BRANCH" \
    --arg port "$APP_PORT" --arg mapping "$RAG_PORT:$APP_PORT" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: "rag", git_repository: $repo, git_branch: $branch,
      build_pack: "dockerfile", ports_exposes: $port, ports_mappings: $mapping,
      health_check_enabled: true, health_check_path: "/health",
      is_auto_deploy_enabled: false
    }')"
  create_app "$body"
}

ensure_data_volume() {
  local app="$1"
  local mounted
  mounted="$(api GET "/applications/$app/storages" \
    | jq --arg path "$DATA_PATH" '[.. | objects | select(.mount_path? == $path)] | length')"
  if [ "$mounted" != "0" ]; then
    return
  fi

  local storage
  storage="$(jq -n --arg path "$DATA_PATH" \
    '{type: "persistent", name: "rag-data", mount_path: $path}')"
  api POST "/applications/$app/storages" "$storage" > /dev/null
}

set_env() {
  local app="$1"
  local body
  body="$(jq -n \
    --arg vectors "http://$VECTORS_NAME:$VECTORS_PORT" \
    --arg models "http://$MODEL_ALIAS:$MODEL_PORT" \
    --arg collection "$VECTORS_COLLECTION" --arg chat "$CHAT_MODEL" \
    --arg embedder "$EMBED_PROVIDER" --arg embed "$EMBED_MODEL" \
    --arg dim "$EMBED_DIM" --arg batch "$EMBED_BATCH_SIZE" '{data: [
      {key: "QDRANT_URL", value: $vectors},
      {key: "QDRANT_COLLECTION", value: $collection},
      {key: "OLLAMA_URL", value: $models},
      {key: "LLM_MODEL", value: $chat},
      {key: "EMBED_PROVIDER", value: $embedder},
      {key: "EMBED_MODEL", value: $embed},
      {key: "EMBED_DIM", value: $dim},
      {key: "EMBED_BATCH_SIZE", value: $batch},
      {key: "TRACES_ENABLED", value: "false"},
      {key: "ADMIN_PASSWORD", value: env.RAG_ADMIN_PASSWORD},
      {key: "OPENROUTER_API_KEY", value: env.OPENROUTER_API_KEY}
    ]}')"
  api PATCH "/applications/$app/envs/bulk" "$body" > /dev/null
}

route_config() {
  echo "http:"
  echo "  routers:"
  echo "    rag:"
  echo "      rule: Host(\`$HOST\`) && !PathPrefix(\`$DOCS_PATH\`)"
  echo "      entryPoints: [https]"
  echo "      service: rag"
  echo "      tls: {}"
  echo "  services:"
  echo "    rag:"
  echo "      loadBalancer:"
  echo "        servers:"
  echo "          - url: http://$AI_IP:$RAG_PORT"
}

main() {
  ensure_secret RAG_ADMIN_PASSWORD
  read_env
  require_openrouter_key
  read_hosts
  read_rag_port
  pull_chat_model

  local project server vectors app
  project="$(ensure_project)"
  server="$(find_server ai-vm)"
  vectors="$(ensure_vectors "$project" "$server")"
  name_vectors "$vectors"
  echo "qdrant    $vectors  deployment $(deploy "$vectors")"

  app="$(ensure_app "$project" "$server")"
  ensure_data_volume "$app"
  set_env "$app"
  route_config | on_lab "sudo install -m 644 /dev/stdin $ROUTE_ON_LAB"

  echo "rag       $app  deployment $(deploy "$app")"
  echo "url       https://$HOST (the notebook stays at https://$HOST$DOCS_PATH/)"
  echo "admin     the password is RAG_ADMIN_PASSWORD in .env.coolify"
}

main "$@"
