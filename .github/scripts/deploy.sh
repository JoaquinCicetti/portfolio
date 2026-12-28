#!/usr/bin/env bash
# Deploys one app through the lab and waits for the result (ADR-0027). Usage: deploy.sh <app>
set -euo pipefail

APP="${1:?usage: deploy.sh <app>}"
URL="${LAB_URL:-https://joaquincicetti.com.ar}/api/deploy/$APP"
INTERVAL_SECONDS="${INTERVAL_SECONDS:-10}"
TIMEOUT_SECONDS="${TIMEOUT_SECONDS:-1200}"

call() {
  curl -sS --fail-with-body --max-time 30 -H "Authorization: Bearer $DEPLOY_TOKEN" "$@"
}

# The lab restarts while it deploys itself, so a failed read only means "ask again".
read_status() {
  local body
  body="$(call "$URL/$DEPLOYMENT" 2>/dev/null)" || return 0
  jq -r '.status // empty' <<< "$body" 2>/dev/null || return 0
}

RESPONSE="$(call -X POST "$URL")" || {
  echo "::error::$APP: the deployment did not start: $RESPONSE"
  exit 1
}
DEPLOYMENT="$(jq -er .deployment <<< "$RESPONSE")"
echo "$APP: deployment $DEPLOYMENT started"

while [ "$SECONDS" -lt "$TIMEOUT_SECONDS" ]; do
  STATUS="$(read_status)"
  echo "$APP: ${STATUS:-no answer}"
  case "$STATUS" in
    finished)
      exit 0
      ;;
    failed | cancelled)
      echo "::error::$APP: deployment $DEPLOYMENT $STATUS, its log is in Coolify"
      exit 1
      ;;
  esac
  sleep "$INTERVAL_SECONDS"
done

echo "::error::$APP: no result after $TIMEOUT_SECONDS seconds"
exit 1
