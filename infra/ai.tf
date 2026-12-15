locals {
  ai_ports_from_lab = [22, var.ai_model_port, var.ai_chat_port, var.ai_rag_port, var.ai_stats_port]
}

resource "oci_core_nat_gateway" "ai" {
  compartment_id = local.compartment
  vcn_id         = oci_core_vcn.lab.id
  display_name   = "ai-nat"
}

resource "oci_core_route_table" "ai" {
  compartment_id = local.compartment
  vcn_id         = oci_core_vcn.lab.id
  display_name   = "ai-private"
  route_rules {
    destination       = "0.0.0.0/0"
    network_entity_id = oci_core_nat_gateway.ai.id
  }
}

resource "oci_core_security_list" "ai" {
  compartment_id = local.compartment
  vcn_id         = oci_core_vcn.lab.id
  display_name   = "ai-private"

  egress_security_rules {
    destination = "0.0.0.0/0"
    protocol    = "all"
  }

  dynamic "ingress_security_rules" {
    for_each = toset(local.ai_ports_from_lab)
    content {
      description = "From the lab subnet"
      source      = oci_core_subnet.public.cidr_block
      protocol    = "6"
      tcp_options {
        min = ingress_security_rules.value
        max = ingress_security_rules.value
      }
    }
  }

  # Path MTU discovery
  ingress_security_rules {
    source   = "0.0.0.0/0"
    protocol = "1"
    icmp_options {
      type = 3
      code = 4
    }
  }
}

resource "oci_core_subnet" "ai" {
  compartment_id             = local.compartment
  vcn_id                     = oci_core_vcn.lab.id
  display_name               = "ai-private"
  cidr_block                 = "10.0.200.0/24"
  dns_label                  = "ai"
  prohibit_public_ip_on_vnic = true
  route_table_id             = oci_core_route_table.ai.id
  security_list_ids          = [oci_core_security_list.ai.id]
}

resource "oci_core_instance" "ai" {
  compartment_id      = local.compartment
  availability_domain = local.availability_domain
  display_name        = "ai"
  shape               = "VM.Standard.A1.Flex"

  shape_config {
    ocpus         = var.ai_ocpus
    memory_in_gbs = var.ai_memory_gb
  }

  source_details {
    source_type             = "image"
    source_id               = data.oci_core_images.ubuntu_arm.images[0].id
    boot_volume_size_in_gbs = var.ai_boot_volume_gb
  }

  create_vnic_details {
    subnet_id        = oci_core_subnet.ai.id
    assign_public_ip = false
    hostname_label   = "ai"
  }

  metadata = {
    ssh_authorized_keys = file(pathexpand(var.ssh_public_key_path))
    user_data           = base64encode(file("${path.module}/cloud-init-ai.yaml"))
  }

  lifecycle {
    # ADR-0002: never recreate the VM implicitly
    ignore_changes = [source_details, metadata["user_data"]]
  }
}
