# Bootstrap

## 0. Accounts (once)
1. **OCI**: sign up, then upgrade to Pay-As-You-Go. Always Free shapes still cost $0, and idle free instances stop being reclaimed. Put a budget alert at $1 so a mistake can't run up a bill.
2. **OCI API key**: `oci setup config` (it creates `~/.oci/config` and the key pair). Upload the public key under Profile → API keys. The tenancy/user OCIDs, fingerprint and region it prints go into `infra/terraform.tfvars`.
3. **Cloudflare API token** (My Profile → API Tokens → Create custom):
   - Zone · DNS · Edit
   - Zone · Zone Settings · Edit
   - Zone · SSL and Certificates · Edit
   Scope it to the one zone. Copy the zone ID from the domain's overview page.

## 1. Infra
```sh
cd infra
cp terraform.tfvars.example terraform.tfvars   # fill in
. ./state-passphrase.sh
tofu init
tofu apply
```
The state is encrypted (ADR-0018). `state-passphrase.sh` reads the passphrase from the macOS Keychain; run it in every shell before `tofu`. On a new machine, store the passphrase first:
```sh
security add-generic-password -a "$USER" -s lab-tofu-state -w
```
`Out of host capacity` on the A1 instance is normal in busy regions. Bump `availability_domain_index`, or simply re-run `tofu apply` later.

Optional: move the state into the `tfstate` bucket. Add this to the `terraform {}` block in `versions.tf`:
```hcl
backend "s3" {
  bucket                      = "tfstate"
  key                         = "lab/terraform.tfstate"
  region                      = "<region>"
  endpoints                   = { s3 = "<objectstorage_s3_endpoint output>" }
  skip_region_validation      = true
  skip_credentials_validation = true
  skip_requesting_account_id  = true
  skip_metadata_api_check     = true
  skip_s3_checksum            = true
  use_path_style              = true
}
```
Then:
```sh
export AWS_ACCESS_KEY_ID=$(tofu output -raw s3_access_key_id)
export AWS_SECRET_ACCESS_KEY=$(tofu output -raw s3_secret_access_key)
tofu init -migrate-state
```
Note: the Origin CA private key is also part of the instance user-data.

## 2. Coolify (first login)
cloud-init installs Coolify in about 5 minutes after the VM boots (`ssh ubuntu@<ip> 'sudo tail -f /var/log/cloud-init-output.log'`).
1. Open a tunnel with `tofu output -raw coolify_tunnel`, then browse to http://localhost:8000 and create the root user.
2. Sources → GitHub App → connect (gives access to private repos).
3. Settings → Backup: S3 = the `objectstorage_s3_endpoint` output, bucket `backups`, plus the keys from `tofu output`. The keys belong to the `lab-backup` user, which can only use that bucket.
4. Keys & Tokens → API token for the lab (`COOLIFY_TOKEN`).

The Origin CA cert is already in place as Traefik's default certificate (`/data/coolify/proxy/dynamic/origin-cert.yaml`). Cloudflare is in Full (strict), so Let's Encrypt isn't needed.

## 3. Deploy the lab and the static host
With the tunnel open and `COOLIFY_TOKEN=…` in `.env.coolify` (git-ignored):
```sh
ssh ubuntu@<ip> 'sudo mkdir -p /data/lab/sites'
infra/coolify/bootstrap.sh
```
The script is idempotent. It creates the `lab` project, the `static-host` and `lab` apps, their volumes and the `/data/lab/sites` bind mount, and the lab's environment. It generates `ADMIN_PASSWORD` and `DEPLOY_TOKEN` into `.env.coolify` the first time, then deploys both apps.

After that, pushes to `main` deploy through `.github/workflows/deploy.yml`. The run waits for Coolify and fails if the deployment fails (ADR-0027); the build log is in Coolify. Each target has its own token (ADR-0019), and each repo that deploys stores the token of its target as a secret:
```sh
gh secret set LAB_DEPLOY_TOKEN -R <owner>/<repo> < <(infra/coolify/deploy-token.sh <name>)
```
`infra/coolify/deploy-secrets.sh` does that for every app and static project in `lab/projects.json`; run it after adding a project or rotating `DEPLOY_TOKEN`.

This repository deploys two targets, so it holds two secrets:
```sh
gh secret set LAB_DEPLOY_TOKEN < <(infra/coolify/deploy-token.sh lab)
gh secret set STATIC_HOST_DEPLOY_TOKEN < <(infra/coolify/deploy-token.sh static-host)
```

The static host has no domain. Its Traefik rule matches any `<name>.<domain>` with the lowest priority, so app domains always win (ADR-0004).

## 4. find-joaqui
```sh
infra/coolify/find-joaqui.sh
```
It creates the `find-joaqui` app at `find.<domain>` with `/data/find-joaqui` mounted at `/data`, and generates its `FIND_JOAQUI_ADMIN_PASSWORD`. Put the data there first: restore it from the backups (below), or copy a local data folder:
```sh
rsync -az --rsync-path="sudo rsync" .data/ ubuntu@<ip>:/data/find-joaqui/
```

## 5. Backups
```sh
cd infra && backup/install.sh
```
Installs `rclone` and a nightly timer on the VM (ADR-0009). Check it with `systemctl list-timers lab-backup.timer`. To restore find-joaqui on the VM:
```sh
sudo bash -c 'set -a; . /etc/lab-backup.env; set +a
  rclone copy oci:backups/mirror/find-joaqui/media /data/find-joaqui/media
  rclone copyto oci:backups/snapshots/<date>/find-joaqui/db.json /data/find-joaqui/db.json'
```
Then restart the app from Coolify.

## 6. Origin pulls
```sh
cd infra && origin-pull/origin-pull.sh enforce
```
Makes Traefik refuse any request that does not carry this zone's client certificate (ADR-0016). Run it after `tofu apply` on a VM that was running before the change; a new VM enforces from first boot. `probe` only checks that Cloudflare presents the certificate, and `rollback` lifts the requirement.

## 7. Adding a project
1. Hosted app: write a script like `infra/coolify/find-joaqui.sh` (helpers in `lib.sh`), run it, and put the app's UUID in `lab/projects.json`.
2. Add an entry to `lab/projects.json` (`kind`: `app` | `static` | `link`) and push. Coolify redeploys the lab. To count its visits, also add its host and a new UUID to `lab/shared/websites.json`, then run `infra/coolify/umami.sh` (section 12). An app adds the tracker's tag to its own HTML.
3. Turn it on or off and deploy it from `https://<domain>/admin`.

Static sites publish from CI:
```sh
tar -czf site.tgz -C dist .
curl --fail -X PUT --data-binary @site.tgz \
  -H "Authorization: Bearer $LAB_DEPLOY_TOKEN" \
  https://<domain>/api/static/<name>
```

## 8. Models
With the tunnel open:
```sh
infra/coolify/ai-server.sh
```
It adds the `ai` VM to Coolify as the `ai-vm` server and deploys Ollama on it (ADR-0020). The script is idempotent. The model server only answers inside the VCN, so pull and call models from the lab:
```sh
ssh ubuntu@<ip> 'curl -s http://<ai_private_ip>:11434/api/pull -d "{\"model\":\"llama3.2:3b\"}"'
```
`tofu output -raw ai_ssh` prints the command that reaches the `ai` VM through the lab.

Agents on the `ai` VM keep their state in a Postgres with pgvector:
```sh
infra/coolify/ai-postgres.sh
```
It is not public. Apps that Coolify runs on the `ai` VM reach it by the host the script prints; the password is in Coolify, under the database.

## 9. real-time-chat
After `tofu apply` (it opens the chat's port to the lab subnet) and with the tunnel open:
```sh
infra/coolify/real-time-chat.sh
```
It pulls the chat and embedding models, creates the `real-time-chat` app on the `ai` VM, points it at `ai-postgres` and the model server, and makes the lab's proxy send `real-time-chat.<domain>` to it (ADR-0021). Put the app's UUID in `lab/projects.json`.

## 10. rag app
After `tofu apply` (it opens the app's port to the lab subnet) and with the tunnel open:
```sh
infra/coolify/rag.sh
```
It pulls the chat model, creates a Qdrant and the `rag` app on the `ai` VM, and makes the lab's proxy send `rag.<domain>` to it, except `/docs`, which stays with the static host (ADR-0023). The script generates `RAG_ADMIN_PASSWORD` in `.env.coolify`; the app's admin panel asks for it before it ingests links. The app keeps its settings, such as the models offered to visitors, in a persistent volume at `/data`. The app embeds on OpenRouter's free NVIDIA model, so add `OPENROUTER_API_KEY=` to `.env.coolify` before running it; the script stops without it. The same key lets visitors ask free OpenRouter models, picked in the admin panel. To redeploy after the rag repository changes, with the tunnel open:
```sh
bash -c 'source infra/coolify/lib.sh; read_env; deploy "$(find_app rag)"'
```
Run `rag.sh` again only to change its settings, and check first that `RAG_ADMIN_PASSWORD` is in `.env.coolify`: if it is missing, the script generates a new one and replaces the live password.

## 11. ai server load

```bash
cd infra && tofu apply
infra/coolify/ai-stats.sh
```

`tofu apply` opens the proxy's port to the lab subnet. The script starts a read-only Docker proxy on the `ai` VM and tells the lab where it and the model server are, so ground control shows that machine's load (ADR-0024). It needs the tunnel.

## 12. Analytics

With the tunnel open:
```sh
infra/coolify/umami.sh
```
It creates Umami and its Postgres on the lab VM, replaces the password Umami ships with, registers every host in `lab/shared/websites.json` and only then gives it `stats.<domain>` (ADR-0025). Sign in as `admin` with `UMAMI_ADMIN_PASSWORD` from `.env.coolify`.

Then turn on two-factor in Umami, under Settings → Security, and keep the backup codes. Umami encrypts the two-factor secret with `UMAMI_TWO_FACTOR_KEY` from `.env.coolify`: if that line is lost, the script generates another key and the codes stop working. Once two-factor is on, the script asks for a code each time it runs.

The script also caps memory, at 1 GB for Umami and 512 MB for its Postgres, so a burst of visits cannot take the VM's memory from the other sites.

Run it before deploying the lab and the static host with the tracker; until then the tracker's requests fail quietly. Run it again after adding a host to the list or changing `TAG` to update Umami.

## 13. Admin logins
Every public admin login allows five attempts in fifteen minutes. Umami's limit lives in the lab's proxy. With the tunnel open:
```sh
infra/coolify/umami-login-limit.sh
```
The lab, rag and find-joaqui can also ask for a code from an authenticator app. It is optional and off by default (ADR-0026). Deploy the panel first, then:
```sh
infra/coolify/two-factor.sh lab      # or rag, or find-joaqui
```
It prints a key for the app, asks for the code the app shows, and only then turns it on. `brew install qrencode` makes it print a QR code too. It needs Node 22.18 or later.

Lost the phone? Run the same command to read the key into another one, or turn it off:
```sh
infra/coolify/two-factor.sh lab off
```
Umami's own two-factor is in its settings, and Coolify's is in **Profile**.
