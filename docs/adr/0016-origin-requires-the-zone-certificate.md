# 0016. The origin requires this zone's client certificate

Status: accepted (2026-12-12)

## Context

The firewall lets only Cloudflare's addresses reach the origin (ADR-0003). Any Cloudflare account can point a zone at the origin's IP, so that rule proves the request came through Cloudflare, not through this zone. The lab trusts `CF-Connecting-IP` for its login limit and relies on the zone's own settings.

## Decision

- Zone-level Authenticated Origin Pulls with our own certificate. `infra/origin-pull.tf` creates a CA and a client certificate, uploads the client certificate to the zone and turns the setting on.
- Traefik requires a client certificate signed by that CA on every router, through its default TLS options (`/data/coolify/proxy/dynamic/origin-pull.yaml`).
- The running VM is changed over SSH with `infra/origin-pull/origin-pull.sh`. It first proves on a throwaway hostname that Cloudflare presents the certificate, then enforces, watches the lab and removes the file if the lab stops answering.
- cloud-init writes the same files, so a rebuilt VM enforces from first boot.

## Consequences

- A request that does not come through this zone fails the TLS handshake, including one from another Cloudflare account.
- Nothing can reach an app on 443 from the VM itself or from another host without the client certificate. Coolify stays behind SSH (ADR-0006).
- The client certificate lasts ten years. `tofu apply` replaces it when it nears expiry; Cloudflare then presents the new one, and the CA on the VM must be refreshed with `origin-pull.sh enforce`.
- Two more private keys live in the state: the CA's and the client certificate's. State must stay private (ADR-0002).
- `origin-pull.sh rollback` makes the origin accept any client again without touching Cloudflare.
