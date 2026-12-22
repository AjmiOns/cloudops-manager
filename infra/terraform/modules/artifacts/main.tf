# Bucket S3 qui reçoit le code de chaque service (une archive zip par module).
# Les instances le téléchargent au démarrage grâce au LabInstanceProfile : aucun jeton Git n'est nécessaire.

variable "project" {
  type = string
}

variable "owner" {
  type = string
}

resource "random_id" "suffix" {
  byte_length = 4
}

resource "aws_s3_bucket" "this" {
  bucket        = "${var.project}-artifacts-${random_id.suffix.hex}"
  force_destroy = true # permet à `terraform destroy` de vider le bucket
  tags          = { Module = "artifacts", Owner = var.owner }
}

resource "aws_s3_bucket_public_access_block" "this" {
  bucket                  = aws_s3_bucket.this.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

output "bucket_name" {
  value = aws_s3_bucket.this.bucket
}
