# Serveur du frontend Next.js : une instance EC2 qui construit l'image Docker depuis le code
# envoyé dans S3, puis la lance. Responsable : voir var.owner.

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
  description = "Dossier du frontend (contient package.json et Dockerfile)."
  type        = string
}

variable "api_url" {
  description = "URL de l'API vue par le serveur Next.js (API_URL)."
  type        = string
}

variable "use_mock_api" {
  description = "true : lance aussi l'API factice (scripts/mock-api.mjs) à côté du frontend."
  type        = bool
}

variable "cookie_secure" {
  description = "true quand le site est servi en HTTPS (CloudFront)."
  type        = bool
}

locals {
  tags = { Module = "frontend", Owner = var.owner }
}

# Clé qui signe le cookie de session (JWT_SECRET du frontend). Alphanumérique : sans danger dans un shell.
resource "random_password" "session" {
  length  = 48
  special = false
}

# ---------- Code source -> zip -> S3 ----------
data "archive_file" "code" {
  type        = "zip"
  source_dir  = var.source_dir
  output_path = "${path.root}/.terraform/${var.project}-frontend.zip"

  # Jamais de secrets ni de dépendances dans l'archive.
  excludes = [
    "node_modules",
    "node_modules/**",
    ".next",
    ".next/**",
    ".git",
    ".git/**",
    ".env",
    ".env.local",
    ".env.production",
  ]
}

resource "aws_s3_object" "code" {
  bucket = var.bucket_name
  key    = "frontend/${data.archive_file.code.output_md5}.zip"
  source = data.archive_file.code.output_path
  etag   = data.archive_file.code.output_md5
  tags   = local.tags
}

# ---------- Adresse stable ----------
# L'IP élastique survit au remplacement de l'instance : CloudFront garde la même origine.
resource "aws_eip" "this" {
  domain = "vpc"
  tags   = merge(local.tags, { Name = "${var.project}-frontend" })
}

locals {
  # Nom DNS public d'une IP élastique : ec2-1-2-3-4.compute-1.amazonaws.com (us-east-1)
  # ou ec2-1-2-3-4.<région>.compute.amazonaws.com (autres régions).
  public_dns = "ec2-${replace(aws_eip.this.public_ip, ".", "-")}.${var.region == "us-east-1" ? "compute-1" : "${var.region}.compute"}.amazonaws.com"
}

# ---------- Instance ----------
resource "aws_instance" "this" {
  ami                         = var.ami_id
  instance_type               = var.instance_type
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [var.security_group_id]
  iam_instance_profile        = var.instance_profile_name
  associate_public_ip_address = true

  user_data = templatefile("${path.module}/user_data.sh.tftpl", {
    bucket        = var.bucket_name
    key           = aws_s3_object.code.key
    region        = var.region
    api_url       = var.api_url
    jwt_secret    = random_password.session.result
    use_mock_api  = var.use_mock_api
    cookie_secure = var.cookie_secure ? "true" : "false"
  })
  # Une nouvelle version du code ou de la configuration remplace l'instance (déploiement immuable).
  user_data_replace_on_change = true

  metadata_options {
    http_tokens = "required" # IMDSv2 obligatoire
  }

  root_block_device {
    volume_size = 30
    volume_type = "gp3"
    encrypted   = true
  }

  tags = merge(local.tags, { Name = "${var.project}-frontend" })
}

resource "aws_eip_association" "this" {
  instance_id   = aws_instance.this.id
  allocation_id = aws_eip.this.id
}

output "public_dns" {
  description = "Nom DNS public (origine de CloudFront)."
  value       = local.public_dns
}

output "public_ip" {
  value = aws_eip.this.public_ip
}

output "instance_id" {
  value = aws_instance.this.id
}
