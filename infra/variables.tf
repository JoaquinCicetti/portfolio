# ---- OCI auth (from `oci setup config`, see docs/bootstrap.md) ----
variable "tenancy_ocid" { type = string }
variable "user_ocid" { type = string }
variable "fingerprint" { type = string }
variable "private_key_path" { type = string }
variable "region" { type = string }

variable "compartment_ocid" {
  type        = string
  default     = ""
  description = "Where to create everything. Empty = the tenancy root."
}

# ---- VM ----
variable "ssh_public_key_path" {
  type    = string
  default = "~/.ssh/id_ed25519.pub"
}

variable "admin_cidr" {
  type        = string
  description = "Your public IP as a /32 — the only source allowed to SSH."
}

variable "ocpus" {
  type    = number
  default = 4 # Always Free ceiling for A1
}

variable "memory_gb" {
  type    = number
  default = 24 # Always Free ceiling for A1
}

variable "boot_volume_gb" {
  type    = number
  default = 200 # Always Free ceiling for block storage (all volumes combined)
}

variable "availability_domain_index" {
  type        = number
  default     = 0
  description = "Bump this if A1 says 'Out of host capacity' in the current AD."
}

# ---- Cloudflare ----
variable "cloudflare_api_token" {
  type      = string
  sensitive = true
}

variable "cloudflare_zone_id" { type = string }

variable "domain" {
  type        = string
  description = "The zone apex, e.g. example.com"
}

variable "lab_hostname" {
  type        = string
  default     = "@"
  description = "Where the lab (showcase + admin) lives: '@' for the apex or a label like 'lab'."
}

variable "budget_alert_email" {
  type        = string
  default     = ""
  description = "Who gets an email when the free-tier budget sees any spend."
}

variable "state_passphrase" {
  type        = string
  sensitive   = true
  description = "Encrypts the state and plan files (ADR-0018). Set it through TF_VAR_state_passphrase, never in terraform.tfvars."
}
