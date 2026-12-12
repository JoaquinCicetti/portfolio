# Loads the state passphrase from the macOS Keychain (ADR-0018). Source it, do not run it.

if [ -z "${TF_VAR_state_passphrase:-}" ]; then
  TF_VAR_state_passphrase="$(security find-generic-password -s lab-tofu-state -w)"
  export TF_VAR_state_passphrase
fi
