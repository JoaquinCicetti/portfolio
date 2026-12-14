# 0020. A second VM runs models, managed by the same Coolify

Status: accepted (2026-12-13). Supersedes the "one VM" part of 0001.

## Context

The lab VM used 1.5 GB of its 12 GB and 9 GB of its 200 GB disk, and half of the Always Free A1 allowance sat unused. Model inference takes every core it gets and each model is several GB on disk, so it should not share a host with the sites.

## Decision

- The A1 allowance is split in two VMs: `lab` with 2 OCPU, 8 GB and a 150 GB disk, and `ai` with 2 OCPU, 16 GB and a 50 GB disk.
- `ai` lives in its own private subnet (`10.0.200.0/24`) with no public IP. It reaches the internet through a NAT gateway.
- Only the lab subnet reaches `ai`, on SSH and on the model port (11434).
- Coolify on the lab manages `ai` as a remote server over SSH. Ollama runs there as a Coolify app (`infra/coolify/ai-server.sh`).
- Docker on `ai` takes its networks from `10.200.0.0/16`, outside the VCN.
- Both VMs ignore changes to `source_details`, not only to the image.

## Consequences

- Admin SSH to `ai` goes through the lab (`tofu output -raw ai_ssh`).
- Ollama has no authentication. The security list is its only guard, so anything running on the lab can call it.
- Coolify does not install Docker on a server added through the API. cloud-init does it on `ai`.
- Docker on the lab hands out `10.0.N.0/24` networks in order. It already owns `10.0.2.0/24`, which is why the `ai` subnet sits at 200. A subnet added to the VCN must stay clear of those.
- The lab's disk was shrunk by copying it to a new boot volume and replacing the old one. Since then OCI reports the lab's source as a boot volume, and applying the image again would wipe it. That is why `source_details` is ignored.
- A 3B model answers at about 7 tokens per second on the two cores.
