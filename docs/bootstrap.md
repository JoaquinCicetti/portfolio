# Bootstrap

## 0. Accounts (once)
1. **OCI**: sign up, then upgrade to Pay-As-You-Go. Always Free shapes still cost $0, and idle free instances stop being reclaimed. Put a budget alert at $1 so a mistake can't run up a bill.
2. **OCI API key**: `oci setup config` (it creates `~/.oci/config` and the key pair). Upload the public key under Profile → API keys. The tenancy/user OCIDs, fingerprint and region it prints go into `infra/terraform.tfvars`.
3. **Cloudflare API token** (My Profile → API Tokens → Create custom):
   - Zone · DNS · Edit
   - Zone · Zone Settings · Edit
   - Zone · SSL and Certificates · Edit
   - Account · Access: Apps and Policies · Edit
   Scope it to the one zone. Copy the zone ID and account ID from the domain's overview page.

## 1. Infra
```sh
cd infra
cp terraform.tfvars.example terraform.tfvars   # fill in
tofu init
tofu apply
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
Note: the Origin CA private key is part of the state and the instance user-data. Keep the state private.

## 2. Coolify (first login)
cloud-init installs Coolify in about 5 minutes after the VM boots (`ssh ubuntu@<ip> 'sudo tail -f /var/log/cloud-init-output.log'`).
1. Open `https://coolify.<domain>`. Cloudflare Access emails you a PIN. Create the root user right away, because the first visitor to reach the page becomes admin.
2. Settings → Instance domain = `https://coolify.<domain>`.
3. Sources → GitHub App → connect (gives access to private repos).
4. Settings → Backup: S3 = the `objectstorage_s3_endpoint` output, bucket `backups`, plus the keys from `tofu output`.
5. Keys & Tokens → API token for the lab (`COOLIFY_TOKEN`).

The Origin CA cert is already in place as Traefik's default certificate (`/data/coolify/proxy/dynamic/origin-cert.yaml`). Cloudflare is in Full (strict), so Let's Encrypt isn't needed.

## 3. Deploy the lab
New resource → Public/Private repo → this repo, base directory `/lab`, build pack Dockerfile.
- Domain: `https://<domain>`
- Env: `ADMIN_PASSWORD`, `COOLIFY_URL`, `COOLIFY_TOKEN`
- Persistent storage: volume mounted at `/data` (the registry overrides live there)

## 4. Static host (one container for all static sites)
New resource → this repo, base directory `/static-host`, Dockerfile. No domain; add these as custom Traefik labels instead:
```
traefik.enable=true
traefik.http.routers.static.rule=HostRegexp(`^[a-z0-9-]+\.<domain-escaped>$`)
traefik.http.routers.static.entrypoints=https
traefik.http.routers.static.tls=true
traefik.http.routers.static.priority=1
traefik.http.services.static.loadbalancer.server.port=80
```
Persistent storage: volume at `/srv/sites`. A site is a folder: `/srv/sites/<name>/index.html`. Touching `.disabled` in that folder takes the site offline.

## 5. Adding a project
1. Hosted app: create it in Coolify and copy its UUID from the URL.
2. Add an entry to `lab/projects.json` (`kind`: `app` | `static` | `link`) and push. Coolify redeploys the lab.
3. Turn it on or off and deploy it from `https://<domain>/admin`.
