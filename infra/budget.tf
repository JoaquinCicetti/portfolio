resource "oci_budget_budget" "free_tier_guard" {
  compartment_id = var.tenancy_ocid
  target_type    = "COMPARTMENT"
  targets        = [var.tenancy_ocid]
  amount         = 1
  reset_period   = "MONTHLY"
  display_name   = "free-tier-guard"
  description    = "Anything above zero means something left the Always Free tier"
}

resource "oci_budget_alert_rule" "any_spend" {
  count          = var.budget_alert_email == "" ? 0 : 1
  budget_id      = oci_budget_budget.free_tier_guard.id
  type           = "ACTUAL"
  threshold      = 1
  threshold_type = "PERCENTAGE"
  display_name   = "any-actual-spend"
  recipients     = var.budget_alert_email
  message        = "OCI spent money this month. Check Cost Analysis."
}

resource "oci_budget_alert_rule" "forecast" {
  count          = var.budget_alert_email == "" ? 0 : 1
  budget_id      = oci_budget_budget.free_tier_guard.id
  type           = "FORECAST"
  threshold      = 50
  threshold_type = "PERCENTAGE"
  display_name   = "forecast-spend"
  recipients     = var.budget_alert_email
  message        = "OCI forecasts spend this month. Check Cost Analysis."
}
