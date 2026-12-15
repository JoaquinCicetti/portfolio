output "public_ip" {
  value = oci_core_public_ip.lab.ip_address
}

output "ssh" {
  value = "ssh ubuntu@${oci_core_public_ip.lab.ip_address}"
}

output "lab_url" {
  value = "https://${local.lab_fqdn}"
}

output "coolify_tunnel" {
  value = "ssh -N -L 8000:localhost:8000 ubuntu@${oci_core_public_ip.lab.ip_address}"
}

output "objectstorage_s3_endpoint" {
  value = "https://${data.oci_objectstorage_namespace.ns.namespace}.compat.objectstorage.${var.region}.oraclecloud.com"
}

output "s3_access_key_id" {
  value = oci_identity_customer_secret_key.s3.id
}

output "s3_secret_access_key" {
  value     = oci_identity_customer_secret_key.s3.key
  sensitive = true
}

output "region" {
  value = var.region
}

output "ai_private_ip" {
  value = oci_core_instance.ai.private_ip
}

output "ai_ssh" {
  value = "ssh -J ubuntu@${oci_core_public_ip.lab.ip_address} ubuntu@${oci_core_instance.ai.private_ip}"
}

output "ai_chat_port" {
  value = var.ai_chat_port
}

output "ai_rag_port" {
  value = var.ai_rag_port
}

output "ai_stats_port" {
  value = var.ai_stats_port
}
