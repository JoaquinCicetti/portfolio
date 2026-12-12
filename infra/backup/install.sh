#!/usr/bin/env bash
# Installs the nightly backup on the VM. Safe to re-run. Run from infra/.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE/.."
. ./state-passphrase.sh
HOST="ubuntu@$(tofu output -raw public_ip)"

rclone_env() {
  echo "RCLONE_CONFIG_OCI_TYPE=s3"
  echo "RCLONE_CONFIG_OCI_PROVIDER=Other"
  echo "RCLONE_CONFIG_OCI_REGION=$(tofu output -raw region)"
  echo "RCLONE_CONFIG_OCI_ENDPOINT=$(tofu output -raw objectstorage_s3_endpoint)"
  echo "RCLONE_CONFIG_OCI_ACCESS_KEY_ID=$(tofu output -raw s3_access_key_id)"
  echo "RCLONE_CONFIG_OCI_SECRET_ACCESS_KEY=$(tofu output -raw s3_secret_access_key)"
  echo "RCLONE_CONFIG_OCI_NO_CHECK_BUCKET=true"
}

rclone_env | ssh "$HOST" 'sudo install -m 600 /dev/stdin /etc/lab-backup.env'
scp -q "$HERE/backup.sh" "$HERE/lab-backup.service" "$HERE/lab-backup.timer" "$HOST:/tmp/"
ssh "$HOST" '
  command -v rclone > /dev/null || sudo apt-get install -y -qq rclone
  sudo install -m 755 /tmp/backup.sh /usr/local/bin/lab-backup
  sudo install -m 644 /tmp/lab-backup.service /tmp/lab-backup.timer /etc/systemd/system/
  sudo systemctl daemon-reload
  sudo systemctl enable --now lab-backup.timer
'
echo "installed on $HOST"
