# 0021. real-time-chat runs on the ai VM, behind the lab's proxy

Status: accepted (2026-12-14).

## Context

real-time-chat became a chat with a small model that remembers each visitor. Its server needs the model server and the pgvector Postgres, and both only answer inside the `ai` VM (ADR-0020). The `ai` VM has no public IP, so a browser cannot reach an app that runs there.

## Alternatives

- Run the app on the lab and open Postgres to the lab subnet. The database would leave Coolify's network, and visitors' conversations would cross the VCN in clear text.
- Give the `ai` VM a public IP and its own Cloudflare rules. A second public origin to firewall, certify and watch.

## Decision

- The app is a Coolify app on `ai-vm`, built from its Dockerfile (`infra/coolify/real-time-chat.sh`). It reaches Postgres by its container name and the model server as `ollama`, a network alias Coolify gives that app.
- The app's port is published on the `ai` VM as 8788, and the security list lets only the lab subnet reach it.
- The lab's Traefik has one dynamic file that sends `real-time-chat.<domain>` to that port. It wins over the static host's wildcard rule, which has the lowest priority (ADR-0004).
- The chat model is `qwen3.5:2b` and the embedding model is `embeddinggemma:300m`. The script pulls both.

## Consequences

- A container on the `ai` VM cannot reach the VM's own private IP: the host firewall refuses it. That is why the model server has an alias.
- TLS, the origin certificate and the Cloudflare-only rule stay on the lab; traffic between the two VMs is plain HTTP inside the VCN.
- The app sees the lab's proxy as its client. It reads the visitor's address from `CF-Connecting-IP` for its rate limit.
- The route file holds the `ai` VM's private IP. If the VM is recreated, run the script again.
- On the two cores, `qwen3.5:2b` writes about 11 tokens per second and an embedding takes about 0.7 s. The app answers one visitor at a time and lets four more wait.
- Measured on 2026-12-14 against `gemma3:1b`, `llama3.2:1b`, `qwen3:1.7b`, `qwen3.5:0.8b` and `llama3.2:3b`: the smaller ones were faster but got the remembered facts wrong in Spanish or English, and `llama3.2:3b` was right at 8 tokens per second.
- Conversations are personal data kept by browser fingerprint. They are in `ai-postgres`, which the nightly backup does not cover yet.
