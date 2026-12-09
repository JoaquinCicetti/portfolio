locals {
  lab_fqdn  = var.lab_hostname == "@" ? var.domain : "${var.lab_hostname}.${var.domain}"
  dns_names = toset(distinct([var.lab_hostname, "coolify", "*"]))
}

resource "cloudflare_dns_record" "lab" {
  for_each = local.dns_names
  zone_id  = var.cloudflare_zone_id
  name     = each.key == "@" ? var.domain : "${each.key}.${var.domain}"
  type     = "A"
  content  = oci_core_public_ip.lab.ip_address
  proxied  = true
  ttl      = 1
  comment  = "lab VM (managed by OpenTofu)"
}

resource "tls_private_key" "origin" {
  algorithm   = "ECDSA"
  ecdsa_curve = "P256"
}

resource "tls_cert_request" "origin" {
  private_key_pem = tls_private_key.origin.private_key_pem
  subject {
    common_name = var.domain
  }
}

resource "cloudflare_origin_ca_certificate" "lab" {
  csr                = tls_cert_request.origin.cert_request_pem
  hostnames          = [var.domain, "*.${var.domain}"]
  request_type       = "origin-ecc"
  requested_validity = 5475 # 15 years
}

resource "cloudflare_zone_setting" "ssl" {
  zone_id    = var.cloudflare_zone_id
  setting_id = "ssl"
  value      = "strict"
}

resource "cloudflare_zero_trust_access_policy" "admin" {
  account_id = var.cloudflare_account_id
  name       = "lab admin"
  decision   = "allow"
  include = [{
    email = { email = var.admin_email }
  }]
}

resource "cloudflare_zero_trust_access_application" "coolify" {
  account_id       = var.cloudflare_account_id
  name             = "Coolify"
  domain           = "coolify.${var.domain}"
  type             = "self_hosted"
  session_duration = "720h"
  policies = [{
    id         = cloudflare_zero_trust_access_policy.admin.id
    precedence = 1
  }]
}
