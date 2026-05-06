provider "aws" {
  region = "ap-south-1"
  default_tags {
    tags = {
      Project = "airspace-lakehouse"
    }
  }
}

# Source Lakehouse S3 Bucket
resource "aws_s3_bucket" "lakehouse" {
  bucket = "airspace-lakehouse-prdtx2026"
}

# KMS Key for Encryption
resource "aws_kms_key" "lakehouse_key" {
  description             = "KMS key for airspace lakehouse"
  deletion_window_in_days = 10
}

# Enable SSE-KMS Encryption
resource "aws_s3_bucket_server_side_encryption_configuration" "lakehouse_sse" {
  bucket = aws_s3_bucket.lakehouse.id
  rule {
    apply_server_side_encryption_by_default {
      kms_master_key_id = aws_kms_key.lakehouse_key.arn
      sse_algorithm     = "aws:kms"
    }
  }
}

# AWS Glue Catalog Database
resource "aws_glue_catalog_database" "airspace_lakehouse" {
  name = "airspace_lakehouse"
  description = "Iceberg Lakehouse for Airspace Telemetry"
}

# Budget Alert
resource "aws_budgets_budget" "lakehouse_cost" {
  name              = "airspace-lakehouse-budget"
  budget_type       = "COST"
  limit_amount      = "500"
  limit_unit        = "INR"
  time_unit         = "MONTHLY"
  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = ["yegneswar@azira.com"]
  }
}
