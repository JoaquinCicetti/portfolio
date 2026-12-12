locals {
  origin_pull_years  = 10
  origin_pull_hours  = local.origin_pull_years * 8760
  renew_before_hours = 30 * 24
}

resource "tls_private_key" "origin_pull_ca" {
  algorithm   = "ECDSA"
  ecdsa_curve = "P256"
}

resource "tls_self_signed_cert" "origin_pull_ca" {
  private_key_pem       = tls_private_key.origin_pull_ca.private_key_pem
  is_ca_certificate     = true
  validity_period_hours = local.origin_pull_hours
  early_renewal_hours   = local.renew_before_hours
  allowed_uses          = ["cert_signing", "crl_signing"]
  subject {
    common_name = "${var.domain} origin pull CA"
  }
}

resource "tls_private_key" "origin_pull" {
  algorithm   = "ECDSA"
  ecdsa_curve = "P256"
}

resource "tls_cert_request" "origin_pull" {
  private_key_pem = tls_private_key.origin_pull.private_key_pem
  subject {
    common_name = "${var.domain} origin pull"
  }
}

resource "tls_locally_signed_cert" "origin_pull" {
  cert_request_pem      = tls_cert_request.origin_pull.cert_request_pem
  ca_private_key_pem    = tls_private_key.origin_pull_ca.private_key_pem
  ca_cert_pem           = tls_self_signed_cert.origin_pull_ca.cert_pem
  validity_period_hours = local.origin_pull_hours
  early_renewal_hours   = local.renew_before_hours
  allowed_uses          = ["digital_signature", "client_auth"]
}

resource "cloudflare_authenticated_origin_pulls_certificate" "lab" {
  zone_id     = var.cloudflare_zone_id
  certificate = tls_locally_signed_cert.origin_pull.cert_pem
  private_key = tls_private_key.origin_pull.private_key_pem
}

resource "cloudflare_authenticated_origin_pulls_settings" "lab" {
  zone_id    = var.cloudflare_zone_id
  enabled    = true
  depends_on = [cloudflare_authenticated_origin_pulls_certificate.lab]
}

output "origin_pull_ca" {
  value = tls_self_signed_cert.origin_pull_ca.cert_pem
}
