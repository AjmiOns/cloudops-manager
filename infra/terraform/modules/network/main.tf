# Groupes de sécurité de tout le projet. Responsable : voir var.owner.
# Chaîne autorisée : Internet/CloudFront -> frontend:80 -> backend:3001 -> database:5432.

variable "project" {
  type = string
}

variable "owner" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "restrict_to_cloudfront" {
  description = "true : le frontend n'accepte que les adresses de CloudFront (liste gérée par AWS)."
  type        = bool
}

locals {
  tags = { Module = "network", Owner = var.owner }
}

data "aws_ec2_managed_prefix_list" "cloudfront" {
  count = var.restrict_to_cloudfront ? 1 : 0
  name  = "com.amazonaws.global.cloudfront.origin-facing"
}

# ---------- frontend ----------
resource "aws_security_group" "frontend" {
  name_prefix = "${var.project}-frontend-"
  description = "Frontend Next.js : port 80 depuis CloudFront"
  vpc_id      = var.vpc_id
  tags        = merge(local.tags, { Name = "${var.project}-frontend" })

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_vpc_security_group_ingress_rule" "frontend_depuis_cloudfront" {
  count             = var.restrict_to_cloudfront ? 1 : 0
  security_group_id = aws_security_group.frontend.id
  description       = "HTTP depuis CloudFront uniquement"
  ip_protocol       = "tcp"
  from_port         = 80
  to_port           = 80
  prefix_list_id    = data.aws_ec2_managed_prefix_list.cloudfront[0].id
}

resource "aws_vpc_security_group_ingress_rule" "frontend_depuis_internet" {
  count             = var.restrict_to_cloudfront ? 0 : 1
  security_group_id = aws_security_group.frontend.id
  description       = "HTTP depuis Internet"
  ip_protocol       = "tcp"
  from_port         = 80
  to_port           = 80
  cidr_ipv4         = "0.0.0.0/0"
}

resource "aws_vpc_security_group_egress_rule" "frontend_sortie" {
  security_group_id = aws_security_group.frontend.id
  ip_protocol       = "-1"
  cidr_ipv4         = "0.0.0.0/0"
}

# ---------- backend ----------
resource "aws_security_group" "backend" {
  name_prefix = "${var.project}-backend-"
  description = "API NestJS : port 3001 depuis le frontend"
  vpc_id      = var.vpc_id
  tags        = merge(local.tags, { Name = "${var.project}-backend" })

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_vpc_security_group_ingress_rule" "backend_depuis_frontend" {
  security_group_id            = aws_security_group.backend.id
  description                  = "API depuis le frontend"
  ip_protocol                  = "tcp"
  from_port                    = 3001
  to_port                      = 3001
  referenced_security_group_id = aws_security_group.frontend.id
}

resource "aws_vpc_security_group_egress_rule" "backend_sortie" {
  security_group_id = aws_security_group.backend.id
  ip_protocol       = "-1"
  cidr_ipv4         = "0.0.0.0/0"
}

# ---------- database ----------
resource "aws_security_group" "database" {
  name_prefix = "${var.project}-database-"
  description = "PostgreSQL : port 5432 depuis le backend"
  vpc_id      = var.vpc_id
  tags        = merge(local.tags, { Name = "${var.project}-database" })

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_vpc_security_group_ingress_rule" "database_depuis_backend" {
  security_group_id            = aws_security_group.database.id
  description                  = "PostgreSQL depuis le backend"
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
  referenced_security_group_id = aws_security_group.backend.id
}

resource "aws_vpc_security_group_egress_rule" "database_sortie" {
  security_group_id = aws_security_group.database.id
  ip_protocol       = "-1"
  cidr_ipv4         = "0.0.0.0/0"
}

output "frontend_security_group_id" {
  value = aws_security_group.frontend.id
}

output "backend_security_group_id" {
  value = aws_security_group.backend.id
}

output "database_security_group_id" {
  value = aws_security_group.database.id
}
