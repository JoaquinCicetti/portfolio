#!/usr/bin/env bash
# Adds the ai VM to Coolify and runs the model server on it. Safe to re-run. See ADR-0020.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

MODEL_IMAGE="ollama/ollama"
MODEL_PORT="11434"
MODELS_PATH="/root/.ollama"
SERVER_NAME="ai-vm"
MODEL_ALIAS="ollama"

on_ai() {
  ssh -J "$LAB_HOST" "ubuntu@$AI_IP" "$@"
}

authorize_coolify() {
  local key
  key="$(on_lab 'sudo grep coolify /root/.ssh/authorized_keys')"
  on_ai "sudo grep -qF '$key' /root/.ssh/authorized_keys || echo '$key' | sudo tee -a /root/.ssh/authorized_keys > /dev/null"
}

find_key() {
  api GET /security/keys | jq -r '.[] | select(.id == 0) | .uuid'
}

ensure_server() {
  local uuid
  uuid="$(find_server "$SERVER_NAME")"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg name "$SERVER_NAME" --arg ip "$AI_IP" --arg key "$(find_key)" '{
      name: $name, description: "Model server", ip: $ip, port: 22, user: "root",
      private_key_uuid: $key, instant_validate: false
    }')"
  api POST /servers "$body" | jq -r .uuid
}

is_usable() {
  local server="$1"
  api GET "/servers/$server" | jq -e '.settings.is_usable' > /dev/null
}

validate_server() {
  local server="$1"
  api POST "/servers/$server/validate" > /dev/null
  until is_usable "$server"; do
    sleep 10
  done
}

ensure_model_server() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_app ollama)"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" \
    --arg image "$MODEL_IMAGE" --arg port "$MODEL_PORT" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: "ollama", docker_registry_image_name: $image, docker_registry_image_tag: "latest",
      ports_exposes: $port, ports_mappings: "\($port):\($port)"
    }')"
  uuid="$(api POST /applications/dockerimage "$body" | jq -r .uuid)"

  local storage
  storage="$(jq -n --arg path "$MODELS_PATH" \
    '{type: "persistent", name: "ollama-models", mount_path: $path}')"
  api POST "/applications/$uuid/storages" "$storage" > /dev/null
  echo "$uuid"
}

name_model_server() {
  local app="$1"
  local body
  body="$(jq -n --arg alias "$MODEL_ALIAS" '{custom_network_aliases: $alias}')"
  api PATCH "/applications/$app" "$body" > /dev/null
}

main() {
  read_env
  read_hosts
  authorize_coolify

  local server project app
  server="$(ensure_server)"
  validate_server "$server"
  project="$(ensure_project)"
  app="$(ensure_model_server "$project" "$server")"
  name_model_server "$app"

  echo "server  $server"
  echo "ollama  $app  deployment $(deploy "$app")"
  echo "models  http://$AI_IP:$MODEL_PORT from the lab, http://$MODEL_ALIAS:$MODEL_PORT from apps on the ai VM"
}

main "$@"
