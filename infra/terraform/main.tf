# =====================================================================
# CloudOps Manager : déploiement complet en UN SEUL `terraform apply`.
# Chaque module a un responsable (variable owners) : voir README.md.
# =====================================================================

provider "aws" {
  region = var.region

  default_tags {
    tags = {
      Project   = var.project
      ManagedBy = "terraform"
    }
  }
}

# ---------- Réseau existant : le VPC par défaut du compte ----------
data "aws_vpc" "default" {
  default = true
}

data "aws_subnet" "public" {
  vpc_id            = data.aws_vpc.default.id
  availability_zone = var.availability_zone
  default_for_az    = true
}

data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-x86_64"]
  }
  filter {
    name   = "architecture"
    values = ["x86_64"]
  }
}

locals {
  use_cloudfront = var.enable_cloudfront
  db_host        = var.enable_database ? module.database.private_ip : var.external_db_host
  db_password    = var.enable_database ? module.database.db_password : var.external_db_password

  # Sans backend, le frontend embarque l'API factice (scripts/mock-api.mjs) pour rester démontrable.
  use_mock_api = !var.enable_backend
  api_url      = var.enable_backend ? "http://${module.backend.private_ip}:3001" : "http://mock-api:3001"
}

# ---------- Garde-fous : erreurs claires avant de créer quoi que ce soit ----------
resource "terraform_data" "garde_fous" {
  lifecycle {
    precondition {
      condition     = !var.enable_backend || var.enable_database || var.external_db_host != ""
      error_message = "enable_backend = true exige enable_database = true (ou external_db_host renseigné)."
    }
    precondition {
      condition     = startswith(var.availability_zone, var.region)
      error_message = "availability_zone doit appartenir à la région (ex. us-east-1a pour us-east-1)."
    }
  }
}

# ---------- Modules ----------
module "network" {
  source = "./modules/network"

  project                = var.project
  owner                  = lookup(var.owners, "network", "inconnu")
  vpc_id                 = data.aws_vpc.default.id
  restrict_to_cloudfront = local.use_cloudfront && var.restrict_to_cloudfront
}

module "artifacts" {
  source = "./modules/artifacts"

  project = var.project
  owner   = lookup(var.owners, "artifacts", "inconnu")
}

module "database" {
  source = "./modules/database"

  enabled               = var.enable_database
  project               = var.project
  owner                 = lookup(var.owners, "database", "inconnu")
  ami_id                = data.aws_ami.al2023.id
  instance_type         = var.database_instance_type
  subnet_id             = data.aws_subnet.public.id
  availability_zone     = var.availability_zone
  security_group_id     = module.network.database_security_group_id
  instance_profile_name = var.instance_profile_name
  data_volume_gb        = var.database_volume_gb
}

module "backend" {
  source = "./modules/backend"

  enabled               = var.enable_backend
  project               = var.project
  owner                 = lookup(var.owners, "backend", "inconnu")
  ami_id                = data.aws_ami.al2023.id
  instance_type         = var.backend_instance_type
  subnet_id             = data.aws_subnet.public.id
  security_group_id     = module.network.backend_security_group_id
  instance_profile_name = var.instance_profile_name
  bucket_name           = module.artifacts.bucket_name
  region                = var.region
  source_dir            = var.backend_source_dir
  db_host               = local.db_host
  db_name               = module.database.db_name
  db_user               = module.database.db_user
  db_password           = local.db_password
}

module "frontend" {
  source = "./modules/frontend"

  project               = var.project
  owner                 = lookup(var.owners, "frontend", "inconnu")
  ami_id                = data.aws_ami.al2023.id
  instance_type         = var.frontend_instance_type
  subnet_id             = data.aws_subnet.public.id
  security_group_id     = module.network.frontend_security_group_id
  instance_profile_name = var.instance_profile_name
  bucket_name           = module.artifacts.bucket_name
  region                = var.region
  source_dir            = var.frontend_source_dir
  api_url               = local.api_url
  use_mock_api          = local.use_mock_api
  cookie_secure         = local.use_cloudfront
}

module "edge" {
  source = "./modules/edge"

  enabled             = local.use_cloudfront
  project             = var.project
  owner               = lookup(var.owners, "edge", "inconnu")
  origin_domain_name  = module.frontend.public_dns
  wait_for_deployment = var.wait_for_cloudfront
}
