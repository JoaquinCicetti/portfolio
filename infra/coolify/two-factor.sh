#!/usr/bin/env bash
# Turns the optional authenticator code of an admin panel on or off. See ADR-0026.
#   infra/coolify/two-factor.sh <lab|rag|find-joaqui>       turn it on, or read the same key into another phone
#   infra/coolify/two-factor.sh <lab|rag|find-joaqui> off   go back to the password alone
set -euo pipefail
source "$(dirname "$0")/lib.sh"

SECRET_LENGTH="32"

usage() {
  sed -n '2,4s/^# \{0,1\}//p' "$0" >&2
  exit 1
}

require_app() {
  local name="$1"
  local uuid
  uuid="$(find_app "$name")"
  if [ -z "$uuid" ]; then
    echo "Coolify has no app called $name" >&2
    exit 1
  fi
  echo "$uuid"
}

new_secret() {
  local letters
  letters="$(openssl rand 4096 | LC_ALL=C tr -dc 'A-Z2-7')"
  echo "${letters:0:$SECRET_LENGTH}"
}

show_key() {
  local name="$1"
  local secret="$2"
  local address="otpauth://totp/$name:admin?secret=$secret&issuer=$name"
  if command -v qrencode > /dev/null; then
    printf '%s' "$address" | qrencode -t ansiutf8
  fi
  echo "Scan it, or type this key into your authenticator app: $secret"
}

# Asks the lab's own code, so a key it accepts here also works in the panel.
code_matches() {
  local secret="$1"
  local code="$2"
  SECRET="$secret" CODE="$code" node --input-type=module -e '
    const { createTwoFactor } = await import(process.argv[1])
    process.exit(createTwoFactor(process.env.SECRET).accepts(process.env.CODE) ? 0 : 1)
  ' "$ROOT/lab/server/two-factor.ts"
}

forget_secret() {
  local variable="$1"
  local kept
  kept="$(grep -v "^$variable=" "$ENV_FILE")"
  printf '%s\n' "$kept" > "$ENV_FILE"
}

# The panel reads the secret when it starts, so a deploy has to follow.
set_secret() {
  local app="$1"
  local secret="$2"
  local body
  body="$(SECRET="$secret" jq -n '{data: [{key: "ADMIN_TOTP_SECRET", value: env.SECRET}]}')"
  api PATCH "/applications/$app/envs/bulk" "$body" > /dev/null
}

turn_on() {
  local name="$1"
  local variable="$2"
  local app="$3"
  local secret code deployment
  secret="${!variable:-}"
  if [ -z "$secret" ]; then
    secret="$(new_secret)"
  fi

  show_key "$name" "$secret"
  read -r -p "Code the app shows now: " code
  if ! code_matches "$secret" "$code"; then
    echo "That code does not match, so nothing changed. Run the script again." >&2
    exit 1
  fi

  if [ -z "${!variable:-}" ]; then
    ensure_trailing_newline
    echo "$variable=$secret" >> "$ENV_FILE"
  fi
  set_secret "$app" "$secret"
  deployment="$(deploy "$app")"
  echo "$name  two-factor on, deployment $deployment"
}

turn_off() {
  local name="$1"
  local variable="$2"
  local app="$3"
  local deployment
  set_secret "$app" ""
  forget_secret "$variable"
  deployment="$(deploy "$app")"
  echo "$name  two-factor off, deployment $deployment"
}

main() {
  local name="${1:-}"
  local action="${2:-on}"
  local variable
  case "$name" in
    lab) variable="LAB_TOTP_SECRET" ;;
    rag) variable="RAG_TOTP_SECRET" ;;
    find-joaqui) variable="FIND_JOAQUI_TOTP_SECRET" ;;
    *) usage ;;
  esac

  read_env
  local app
  app="$(require_app "$name")"
  case "$action" in
    on) turn_on "$name" "$variable" "$app" ;;
    off) turn_off "$name" "$variable" "$app" ;;
    *) usage ;;
  esac
}

main "$@"
