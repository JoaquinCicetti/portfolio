# 0004. One shared container for every static site

Status: accepted (2026-12-09)

## Context
A container (or VM) per static site wastes memory and setup time.

## Decision
- One Caddy container serves `<name>.<domain>` from `/srv/sites/<name>`.
- Traefik routes the wildcard to it with the lowest priority, so real app hostnames win.
- A `.disabled` file in a site folder takes it offline; a missing folder returns 404.
- TLS ends at Cloudflare/Traefik; Caddy listens on plain :80.

## Consequences
- Static sites share one process; a bad site cannot run code, only serve files.
- Publishing a site means writing a folder to the volume (later: an upload endpoint in the lab).
