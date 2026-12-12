#!/bin/sh
# Hands the data folders to the unprivileged user, then runs the server as that user.
set -eu

chown -R node:node "$DATA_DIR" "${STATIC_ROOT:-$DATA_DIR}"
exec su-exec node "$@"
