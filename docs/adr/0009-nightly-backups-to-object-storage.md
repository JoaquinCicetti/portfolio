# 0009. Nightly backups to object storage

Status: accepted (2026-12-10)

## Context
App data lives on the VM: find-joaqui's `db.json` and images, the lab's registry
overrides and the static sites. Coolify's own backups only cover databases. The
free tier gives 20 GB of object storage.

## Decision
A systemd timer on the VM runs `rclone` every night (`infra/backup`):
- Images and static sites are **mirrored** to `backups/mirror/`. Files that change
  or disappear move to that night's snapshot instead of being lost.
- Small files (`db.json`, the lab volume) are **copied** to `backups/snapshots/<date>/`.
- The bucket's lifecycle rule expires only `snapshots/` after 30 days.

## Consequences
- Storage stays near the size of the data (about 0.7 GB), well inside the free tier.
- A restore is `rclone copy` back from `mirror/` plus one day's `db.json`.
- The S3 key sits on the VM in `/etc/lab-backup.env` (root, 600).
