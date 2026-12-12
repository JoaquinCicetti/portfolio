locals {
  backup_scope = var.compartment_ocid != "" ? "compartment id ${var.compartment_ocid}" : "tenancy"
}

resource "oci_identity_user" "backup" {
  compartment_id = var.tenancy_ocid
  name           = "lab-backup"
  description    = "Writes the lab's backups and nothing else"
  email          = var.budget_alert_email
}

resource "oci_identity_group" "backup" {
  compartment_id = var.tenancy_ocid
  name           = "lab-backup"
  description    = "Can only use the backups bucket"
}

resource "oci_identity_user_group_membership" "backup" {
  user_id  = oci_identity_user.backup.id
  group_id = oci_identity_group.backup.id
}

resource "oci_identity_policy" "backup" {
  compartment_id = var.tenancy_ocid
  name           = "lab-backup"
  description    = "Limits the backup user to the backups bucket"
  statements = [
    "Allow group ${oci_identity_group.backup.name} to read buckets in ${local.backup_scope} where target.bucket.name='${oci_objectstorage_bucket.backups.name}'",
    "Allow group ${oci_identity_group.backup.name} to manage objects in ${local.backup_scope} where target.bucket.name='${oci_objectstorage_bucket.backups.name}'",
  ]
}
