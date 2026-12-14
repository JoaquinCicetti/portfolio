locals {
  compartment     = var.compartment_ocid != "" ? var.compartment_ocid : var.tenancy_ocid
  cloudflare_ipv4 = split("\n", trimspace(data.http.cloudflare_ipv4.response_body))
}

data "http" "cloudflare_ipv4" {
  url = "https://www.cloudflare.com/ips-v4"
}

resource "oci_core_vcn" "lab" {
  compartment_id = local.compartment
  display_name   = "lab"
  cidr_blocks    = ["10.0.0.0/16"]
  dns_label      = "lab"
}

resource "oci_core_internet_gateway" "lab" {
  compartment_id = local.compartment
  vcn_id         = oci_core_vcn.lab.id
  display_name   = "lab-igw"
}

resource "oci_core_route_table" "lab" {
  compartment_id = local.compartment
  vcn_id         = oci_core_vcn.lab.id
  display_name   = "lab-public"
  route_rules {
    destination       = "0.0.0.0/0"
    network_entity_id = oci_core_internet_gateway.lab.id
  }
}

resource "oci_core_security_list" "lab" {
  compartment_id = local.compartment
  vcn_id         = oci_core_vcn.lab.id
  display_name   = "lab-public"

  egress_security_rules {
    destination = "0.0.0.0/0"
    protocol    = "all"
  }

  dynamic "ingress_security_rules" {
    for_each = toset(var.admin_cidrs)
    content {
      description = "SSH from admin"
      source      = ingress_security_rules.value
      protocol    = "6"
      tcp_options {
        min = 22
        max = 22
      }
    }
  }

  dynamic "ingress_security_rules" {
    for_each = { for pair in setproduct(local.cloudflare_ipv4, [80, 443]) : "${pair[0]}:${pair[1]}" => pair }
    content {
      description = "Cloudflare edge"
      source      = ingress_security_rules.value[0]
      protocol    = "6"
      tcp_options {
        min = ingress_security_rules.value[1]
        max = ingress_security_rules.value[1]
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

resource "oci_core_subnet" "public" {
  compartment_id    = local.compartment
  vcn_id            = oci_core_vcn.lab.id
  display_name      = "lab-public"
  cidr_block        = "10.0.1.0/24"
  dns_label         = "pub"
  route_table_id    = oci_core_route_table.lab.id
  security_list_ids = [oci_core_security_list.lab.id]
}
