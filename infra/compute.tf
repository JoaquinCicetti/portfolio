data "oci_identity_availability_domains" "ads" {
  compartment_id = var.tenancy_ocid
}

locals {
  availability_domain = data.oci_identity_availability_domains.ads.availability_domains[var.availability_domain_index].name
}

data "oci_core_images" "ubuntu_arm" {
  compartment_id           = local.compartment
  operating_system         = "Canonical Ubuntu"
  operating_system_version = "24.04"
  shape                    = "VM.Standard.A1.Flex"
  sort_by                  = "TIMECREATED"
  sort_order               = "DESC"
}

resource "oci_core_instance" "lab" {
  compartment_id      = local.compartment
  availability_domain = local.availability_domain
  display_name        = "lab"
  shape               = "VM.Standard.A1.Flex"

  shape_config {
    ocpus         = var.ocpus
    memory_in_gbs = var.memory_gb
  }

  source_details {
    source_type             = "image"
    source_id               = data.oci_core_images.ubuntu_arm.images[0].id
    boot_volume_size_in_gbs = var.boot_volume_gb
  }

  create_vnic_details {
    subnet_id        = oci_core_subnet.public.id
    assign_public_ip = false
    hostname_label   = "lab"
  }

  metadata = {
    ssh_authorized_keys = file(pathexpand(var.ssh_public_key_path))
    user_data = base64encode(templatefile("${path.module}/cloud-init.yaml", {
      origin_cert    = cloudflare_origin_ca_certificate.lab.certificate
      origin_key     = tls_private_key.origin.private_key_pem
      origin_pull_ca = tls_self_signed_cert.origin_pull_ca.cert_pem
    }))
  }

  lifecycle {
    # ADR-0002: never recreate the VM implicitly
    ignore_changes = [source_details, metadata["user_data"]]
  }
}

data "oci_core_vnic_attachments" "lab" {
  compartment_id = local.compartment
  instance_id    = oci_core_instance.lab.id
}

data "oci_core_private_ips" "lab" {
  vnic_id = data.oci_core_vnic_attachments.lab.vnic_attachments[0].vnic_id
}

resource "oci_core_public_ip" "lab" {
  compartment_id = local.compartment
  display_name   = "lab"
  lifetime       = "RESERVED"
  private_ip_id  = data.oci_core_private_ips.lab.private_ips[0].id
}
