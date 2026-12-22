# API NestJS : instance EC2 qui construit l'image Docker du dossier backend/ puis la lance.
# Désactivé par défaut (enable_backend) : il se déploie quand le travail du backend est prêt.
# Responsable : voir var.owner.
#
# Contrat attendu du backend : backend/Dockerfile, écoute sur le port 3001, GET /health, et lit
# ses réglages dans les variables d'environnement de user_data.sh.tftpl (à aligner sur backend/.env.example).

variable "enabled" {
  type = bool
}

variable "project" {
  type = string
}

variable "owner" {
  type = string
}

variable "ami_id" {
  type = string
}

variable "instance_type" {
  type = string
}

variable "subnet_id" {
  type = string
}

variable "security_group_id" {
  type = string
}

variable "instance_profile_name" {
  type = string
}

variable "bucket_name" {
  type = string
}

variable "region" {
  type = string
}

variable "source_dir" {
  type = string
}

variable "db_host" {
  type    = string
  default = ""
}

variable "db_name" {
  type    = string
  default = "cloudops"
}

variable "db_user" {
  type    = string
  default = "cloudops"
}

variable "db_password" {
  type      = string
  default   = ""
  sensitive = true
  nullable  = true
}

variable "metrics_interval_seconds" {
  description = "Période du simulateur de métriques."
  type        = number
  default     = 10
}

locals {
  tags = { Module = "backend", Owner = var.owner }
}

# Secret de signature des jetons de l'API (JWT_SECRET du backend, distinct de celui du frontend).
resource "random_password" "jwt" {
  count   = var.enabled ? 1 : 0
  length  = 48
  special = false
}

data "archive_file" "code" {
  count       = var.enabled ? 1 : 0
  type        = "zip"
  source_dir  = var.source_dir
  output_path = "${path.root}/.terraform/${var.project}-backend.zip"

  excludes = [
    "node_modules",
    "node_modules/**",
    "dist",
    "dist/**",
    ".git",
    ".git/**",
    ".env",
    ".env.local",
    ".env.production",
  ]
}

resource "aws_s3_object" "code" {
  count  = var.enabled ? 1 : 0
  bucket = var.bucket_name
  key    = "backend/${data.archive_file.code[0].output_md5}.zip"
  source = data.archive_file.code[0].output_path
  etag   = data.archive_file.code[0].output_md5
  tags   = local.tags
}

resource "aws_instance" "this" {
  count                       = var.enabled ? 1 : 0
  ami                         = var.ami_id
  instance_type               = var.instance_type
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [var.security_group_id]
  iam_instance_profile        = var.instance_profile_name
  associate_public_ip_address = true # accès sortant seulement ; le groupe de sécurité n'autorise que le frontend

  user_data = templatefile("${path.module}/user_data.sh.tftpl", {
    bucket           = var.bucket_name
    key              = aws_s3_object.code[0].key
    region           = var.region
    db_host          = var.db_host
    db_name          = var.db_name
    db_user          = var.db_user
    db_password      = var.db_password == null ? "" : var.db_password
    jwt_secret       = random_password.jwt[0].result
    metrics_interval = var.metrics_interval_seconds
  })
  user_data_replace_on_change = true

  metadata_options {
    http_tokens = "required"
  }

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
    encrypted   = true
  }

  tags = merge(local.tags, { Name = "${var.project}-backend" })
}

output "private_ip" {
  description = "Adresse privée de l'API (vue par le frontend)."
  value       = one(aws_instance.this[*].private_ip)
}
