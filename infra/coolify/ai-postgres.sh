#!/usr/bin/env bash
# Creates the Postgres that agents on the ai VM keep their state in. Safe to re-run. See ADR-0020.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

NAME="ai-postgres"
IMAGE="pgvector/pgvector:pg17"
DATABASE="agents"

ensure_database() {
  local project="$1"
  local server="$2"
  local uuid
  uuid="$(find_database "$NAME")"
  if [ -n "$uuid" ]; then
    echo "$uuid"
    return
  fi

  local body
  body="$(jq -n --arg project "$project" --arg server "$server" \
    --arg name "$NAME" --arg image "$IMAGE" --arg database "$DATABASE" '{
      project_uuid: $project, server_uuid: $server, environment_name: "production",
      name: $name, description: "Agent state and vectors", image: $image,
      postgres_user: $database, postgres_db: $database,
      is_public: false, instant_deploy: true
    }')"
  api POST /databases/postgresql "$body" | jq -r .uuid
}

main() {
  read_env
  local project server database
  project="$(ensure_project)"
  server="$(find_server ai-vm)"
  database="$(ensure_database "$project" "$server")"

  echo "postgres  $database"
  echo "host      $database:5432 (inside Coolify's network on the ai VM)"
  echo "database  $DATABASE"
}

main "$@"
