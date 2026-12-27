#!/usr/bin/env bash
# Makes the lab's proxy limit sign-ins to Umami, which has no limit of its own. Safe to re-run.
# See ADR-0026.
set -euo pipefail
source "$(dirname "$0")/lib.sh"

HOST="stats.$DOMAIN"
LOGIN_PATH="/api/auth/login"
ROUTE_ON_LAB="/data/coolify/proxy/dynamic/umami-login.yaml"

# Five sign-ins at once, then one every fifteen minutes. An address that stays away that long gets its
# five back. Cloudflare sets the header itself, and only Cloudflare reaches the proxy.
route_config() {
  local app="$1"
  echo "http:"
  echo "  routers:"
  echo "    umami-login:"
  echo "      rule: Host(\`$HOST\`) && PathPrefix(\`$LOGIN_PATH\`)"
  echo "      entryPoints: [https]"
  echo "      middlewares: [umami-login-limit]"
  echo "      service: https-0-$app@docker"
  echo "      tls: {}"
  echo "  middlewares:"
  echo "    umami-login-limit:"
  echo "      rateLimit:"
  echo "        average: 1"
  echo "        period: 15m"
  echo "        burst: 5"
  echo "        sourceCriterion:"
  echo "          requestHeaderName: CF-Connecting-IP"
}

main() {
  read_env
  read_hosts
  local app
  app="$(find_app umami)"
  if [ -z "$app" ]; then
    echo "Coolify has no app called umami: run umami.sh first" >&2
    exit 1
  fi
  route_config "$app" | on_lab "sudo install -m 644 /dev/stdin $ROUTE_ON_LAB"
  echo "umami     five sign-ins per address, then one every fifteen minutes"
}

main "$@"
