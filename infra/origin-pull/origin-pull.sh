#!/usr/bin/env bash
# Makes the origin require Cloudflare's client certificate for this zone (ADR-0016).
# Usage, from infra/, after `tofu apply`: origin-pull.sh probe | enforce | rollback
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE/.."
. ./state-passphrase.sh

HOST="ubuntu@$(tofu output -raw public_ip)"
LAB_URL="$(tofu output -raw lab_url)"
DOMAIN="${LAB_URL#https://}"
PROBE_HOST="origin-pull-probe.$DOMAIN"
CA_ON_HOST=/data/coolify/proxy/certs/origin-pull-ca.pem
DYNAMIC=/data/coolify/proxy/dynamic
RELOAD_SECONDS=5
WATCH_ROUNDS=12

client_auth() {
  echo "      clientAuth:"
  echo "        caFiles:"
  echo "          - /traefik/certs/origin-pull-ca.pem"
  echo "        clientAuthType: RequireAndVerifyClientCert"
}

probe_config() {
  echo "tls:"
  echo "  options:"
  echo "    originpull:"
  client_auth
  echo "http:"
  echo "  routers:"
  echo "    origin-pull-probe:"
  echo "      rule: Host(\`$PROBE_HOST\`)"
  echo "      entryPoints: [https]"
  echo "      service: noop@internal"
  echo "      tls:"
  echo "        options: originpull"
}

enforce_config() {
  echo "tls:"
  echo "  options:"
  echo "    default:"
  client_auth
}

install_on_host() {
  local target="$1"
  ssh "$HOST" "sudo install -m 644 /dev/stdin $target"
}

remove_from_host() {
  local name="$1"
  ssh "$HOST" "sudo rm -f $DYNAMIC/$name"
}

status_through_cloudflare() {
  local url="$1"
  curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$url" || true
}

probe() {
  tofu output -raw origin_pull_ca | install_on_host "$CA_ON_HOST"
  probe_config | install_on_host "$DYNAMIC/origin-pull-probe.yaml"
  sleep "$RELOAD_SECONDS"
  local status
  status="$(status_through_cloudflare "https://$PROBE_HOST/")"
  remove_from_host origin-pull-probe.yaml
  if [ "$status" -ge 500 ] || [ "$status" = "000" ]; then
    echo "probe failed with $status: Cloudflare is not presenting the zone certificate yet"
    exit 1
  fi
  echo "probe answered $status: Cloudflare presents the zone certificate"
}

origin_refuses_anonymous() {
  local resolve="$DOMAIN:443:127.0.0.1"
  ! ssh "$HOST" "curl -sk -o /dev/null --max-time 5 --resolve $resolve $LAB_URL/api/health"
}

rollback() {
  remove_from_host origin-pull.yaml
  echo "origin accepts any client again"
}

enforce() {
  probe
  enforce_config | install_on_host "$DYNAMIC/origin-pull.yaml"
  sleep "$RELOAD_SECONDS"
  local round status
  for round in $(seq "$WATCH_ROUNDS"); do
    status="$(status_through_cloudflare "$LAB_URL/api/health")"
    if [ "$status" != "200" ]; then
      echo "round $round: lab answered $status, rolling back"
      rollback
      exit 1
    fi
    sleep "$RELOAD_SECONDS"
  done
  if ! origin_refuses_anonymous; then
    echo "the origin still answers without a client certificate"
    exit 1
  fi
  echo "enforced: the origin only answers Cloudflare with this zone's certificate"
}

case "${1:-}" in
  probe) probe ;;
  enforce) enforce ;;
  rollback) rollback ;;
  *) echo "usage: $0 probe | enforce | rollback" && exit 2 ;;
esac
