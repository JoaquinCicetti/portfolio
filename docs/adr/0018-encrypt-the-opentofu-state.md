# 0018. The OpenTofu state is encrypted with a passphrase

Status: accepted (2026-12-12)

## Context

The state holds three private keys in readable form: the Origin CA key (ADR-0003) and the client key and CA key for origin pulls (ADR-0016). It is a plain file next to the code. A copied laptop folder, a synced backup or a mistaken commit would hand over keys that let a request reach the origin without Cloudflare.

## Decision

- OpenTofu encrypts the state and plan files with AES-GCM. The key is derived from a passphrase (`encryption` block in `infra/versions.tf`).
- The passphrase is the `state_passphrase` variable and is only ever set through `TF_VAR_state_passphrase`. It lives in the macOS Keychain as `lab-tofu-state`, with a copy in a password manager.
- `infra/state-passphrase.sh` loads it from the Keychain. The infra scripts source it.

## Consequences

- Every `tofu` command needs the passphrase. Without it OpenTofu stops before reading the state.
- Losing the passphrase loses the state. The resources would have to be imported again one by one.
- State files written before this change are still readable and must be deleted by hand.
- The instance user-data still carries the Origin CA key (ADR-0002). This decision does not change that.
