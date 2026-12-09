# 0002. Infra as code with OpenTofu

Status: accepted (2026-12-09)

## Context
Free-tier VMs can be lost (reclaim, capacity, mistakes). Rebuilding by hand is slow and error-prone.

## Decision
- `infra/` describes network, VM, storage, DNS, certificates and Access in OpenTofu.
- First boot is configured with cloud-init.
- The VM ignores changes to its image and user-data, so `tofu apply` never recreates it implicitly. Recreating is a deliberate `tofu apply -replace`.
- A reserved public IP keeps DNS stable across replacements.

## Consequences
- cloud-init edits only apply to new VMs; running VMs are changed over SSH.
- The Origin CA private key lives in state and user-data, so state must stay private.
