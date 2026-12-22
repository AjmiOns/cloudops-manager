# PostgreSQL dans un conteneur, données sur un disque EBS séparé : elles survivent au remplacement
# de l'instance. Désactivé par défaut (enable_database). Responsable : voir var.owner.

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

variable "availability_zone" {
  type = string
}

variable "security_group_id" {
  type = string
}

variable "instance_profile_name" {
  type = string
}

variable "data_volume_gb" {
  type = number
}

variable "db_name" {
  type    = string
  default = "cloudops"
}

variable "db_user" {
  type    = string
  default = "cloudops"
}

locals {
  tags = { Module = "database", Owner = var.owner }
}

resource "random_password" "db" {
  count   = var.enabled ? 1 : 0
  length  = 32
  special = false
}

resource "aws_ebs_volume" "data" {
  count             = var.enabled ? 1 : 0
  availability_zone = var.availability_zone
  size              = var.data_volume_gb
  type              = "gp3"
  encrypted         = true
  tags              = merge(local.tags, { Name = "${var.project}-pgdata" })
}

resource "aws_instance" "this" {
  count                       = var.enabled ? 1 : 0
  ami                         = var.ami_id
  instance_type               = var.instance_type
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [var.security_group_id]
  iam_instance_profile        = var.instance_profile_name
  associate_public_ip_address = true # accès sortant pour télécharger l'image ; le groupe de sécurité bloque tout accès entrant public

  user_data = templatefile("${path.module}/user_data.sh.tftpl", {
    db_name     = var.db_name
    db_user     = var.db_user
    db_password = random_password.db[0].result
  })
  user_data_replace_on_change = true

  metadata_options {
    http_tokens = "required"
  }

  root_block_device {
    volume_size = 12
    volume_type = "gp3"
    encrypted   = true
  }

  tags = merge(local.tags, { Name = "${var.project}-database" })
}

resource "aws_volume_attachment" "data" {
  count       = var.enabled ? 1 : 0
  device_name = "/dev/sdf"
  volume_id   = aws_ebs_volume.data[0].id
  instance_id = aws_instance.this[0].id
}

output "private_ip" {
  value = one(aws_instance.this[*].private_ip)
}

output "db_name" {
  value = var.db_name
}

output "db_user" {
  value = var.db_user
}

output "db_password" {
  value     = one(random_password.db[*].result)
  sensitive = true
}
