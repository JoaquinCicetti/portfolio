# 0003. Cloudflare in front; origin reachable only from Cloudflare

Status: accepted (2026-12-09)

## Context
The VM has no CDN and a public IP. The domain is already on Cloudflare.

## Decision
- All hostnames are proxied through Cloudflare (free CDN, DDoS protection, TLS).
- SSL mode is Full (strict) with a 15-year Cloudflare Origin CA certificate, installed as Traefik's default certificate. No Let's Encrypt.
- The OCI security list is the firewall: 80/443 only from Cloudflare's IPv4 ranges, 22 only from the admin IP.
- Oracle's Ubuntu image also rejects traffic in iptables; cloud-init opens 80/443 there so the host does not double-block.
- Cloudflare Access protects `coolify.<domain>`.

## Consequences
- Cloudflare's IP list is read at plan time; re-apply when it changes.
- Uploads are capped at 100 MB per request (Cloudflare free plan).
