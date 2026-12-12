#!/usr/bin/env bash
# Prints the deploy token of one target (ADR-0019). Usage: deploy-token.sh <project or app name>
set -euo pipefail
source "$(dirname "$0")/lib.sh"

TARGET="${1:?usage: deploy-token.sh <target>}"
read_env
DIGEST="$(printf '%s' "$TARGET" | openssl dgst -sha256 -hmac "$DEPLOY_TOKEN" -r)"
echo "${DIGEST%% *}"
