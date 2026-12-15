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

variable "admin_cidrs" {
  type        = list(string)
  description = "Your public IPs, each as a /32. The only sources allowed to SSH."
}

variable "ocpus" {
  type    = number
  default = 2 # Always Free gives A1 4 in total, shared with the ai VM
}

variable "memory_gb" {
  type    = number
  default = 8 # Always Free gives A1 24 in total, shared with the ai VM
}

variable "boot_volume_gb" {
  type    = number
  default = 150 # Always Free gives 200 for every volume combined, shared with the ai VM
}

variable "availability_domain_index" {
  type        = number
  default     = 0
  description = "Bump this if A1 says 'Out of host capacity' in the current AD."
}

# ---- AI VM ----
variable "ai_ocpus" {
  type    = number
  default = 2
}

variable "ai_memory_gb" {
  type    = number
  default = 16
}

variable "ai_boot_volume_gb" {
  type    = number
  default = 50 # The smallest boot volume OCI accepts
}

variable "ai_model_port" {
  type        = number
  default     = 11434
  description = "Where the model server listens. Only the lab subnet reaches it."
}

variable "ai_chat_port" {
  type        = number
  default     = 8788
  description = "Where real-time-chat listens on the ai VM. The lab's proxy forwards to it."
}

variable "ai_rag_port" {
  type        = number
  default     = 8789
  description = "Where the rag app listens on the ai VM. The lab's proxy forwards to it."
}

variable "ai_stats_port" {
  type        = number
  default     = 2375
  description = "Where the read-only Docker proxy listens on the ai VM. Ground control reads container load from it."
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
