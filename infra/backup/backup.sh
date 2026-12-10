#!/usr/bin/env bash
# Nightly copy of the lab's data to the OCI "backups" bucket. See ADR-0009.
set -euo pipefail

TODAY="$(date -u +%F)"
MIRROR="oci:backups/mirror"
SNAPSHOT="oci:backups/snapshots/$TODAY"
LAB_VOLUME="/var/lib/docker/volumes/tugmq1nn5r48ftgxwfc4k9k5-lab-data/_data"

mirror() {
  local source="$1"
  local name="$2"
  rclone sync "$source" "$MIRROR/$name" --backup-dir "$SNAPSHOT/replaced/$name"
}

mirror /data/find-joaqui/media find-joaqui/media
mirror /data/lab/sites lab/sites
rclone copyto /data/find-joaqui/db.json "$SNAPSHOT/find-joaqui/db.json"
rclone copy "$LAB_VOLUME" "$SNAPSHOT/lab/data"
echo "backup $TODAY done"
