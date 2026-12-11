# Lab

My portfolio and the small cloud it runs on.

- `infra/`: OpenTofu for an Oracle Always Free Ampere A1 VM (4 OCPU / 24 GB) behind Cloudflare: network, firewall restricted to Cloudflare IPs, an Origin CA cert, Access on the admin surfaces, and Object Storage for state and backups.
- `lab/`: the public showcase (`/`) and a private control room (`/admin`) that watches the instance and every service (ground control), turns projects on or off and deploys them through the Coolify API.
- `static-host/`: a single Caddy container that serves every static site by subdomain.
- `docs/bootstrap.md`: how to go from zero to running.

```sh
cd lab && pnpm install && ADMIN_PASSWORD=dev pnpm dev   # mock Coolify, http://localhost:5173
```
