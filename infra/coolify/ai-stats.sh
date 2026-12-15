#!/usr/bin/env bash
# Runs a read-only Docker proxy on the ai VM and points the lab at it. Safe to re-run.
# See ADR-0024.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

PROXY_NAME="docker-stats"
PROXY_IMAGE="tecnativa/docker-socket-proxy:0.3.0"
PROXY_PORT="2375"
MODEL_PORT="11434"

on_ai() {
  ssh -J "$LAB_HOST" "ubuntu@$AI_IP" "$@"
}

read_stats_port() {
  cd "$ROOT/infra"
  STATS_PORT="$(tofu output -raw ai_stats_port)"
  cd "$ROOT"
}

run_proxy() {
  on_ai "sudo docker rm -f $PROXY_NAME > /dev/null 2>&1 || true"
  on_ai "sudo docker run -d --name $PROXY_NAME --restart unless-stopped \
    -e CONTAINERS=1 -e INFO=1 -e POST=0 \
    -v /var/run/docker.sock:/var/run/docker.sock:ro \
    -p $AI_IP:$STATS_PORT:$PROXY_PORT $PROXY_IMAGE" > /dev/null
}

check_proxy() {
  on_lab "curl -sS --fail --max-time 10 http://$AI_IP:$STATS_PORT/info" | jq -r '"cores     \(.NCPU)"'
}

point_lab() {
  local app="$1"
  local body
  body="$(jq -n --arg docker "http://$AI_IP:$STATS_PORT" --arg models "http://$AI_IP:$MODEL_PORT" '{data: [
      {key: "AI_DOCKER_URL", value: $docker},
      {key: "AI_MODELS_URL", value: $models}
    ]}')"
  api PATCH "/applications/$app/envs/bulk" "$body" > /dev/null
}

main() {
  read_env
  read_hosts
  read_stats_port
  run_proxy
  sleep 3
  check_proxy

  local lab
  lab="$(find_app lab)"
  point_lab "$lab"
  echo "proxy     http://$AI_IP:$STATS_PORT (read-only, from the lab subnet)"
  echo "lab       $lab  deployment $(deploy "$lab")"
}

main "$@"
