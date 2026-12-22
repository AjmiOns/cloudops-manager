# HTTPS sans nom de domaine : CloudFront présente un certificat *.cloudfront.net géré par AWS
# et relaie vers le frontend en HTTP. Responsable : voir var.owner.

variable "enabled" {
  type = bool
}

variable "project" {
  type = string
}

variable "owner" {
  type = string
}

variable "origin_domain_name" {
  description = "Nom DNS public du frontend (ec2-...amazonaws.com)."
  type        = string
}

variable "wait_for_deployment" {
  type = bool
}

locals {
  # Politiques gérées par AWS (identifiants publics et stables).
  cache_disabled    = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad" # Managed-CachingDisabled
  cache_optimized   = "658327ea-f89d-4fab-a63d-7e88639e58f6" # Managed-CachingOptimized
  origin_all_viewer = "216adef6-5c7f-47e4-b989-5492eafa07d3" # Managed-AllViewer
}

resource "aws_cloudfront_distribution" "this" {
  count = var.enabled ? 1 : 0

  enabled             = true
  comment             = "${var.project} : frontend en HTTPS"
  price_class         = "PriceClass_100"
  http_version        = "http2and3"
  is_ipv6_enabled     = true
  wait_for_deployment = var.wait_for_deployment
  tags                = { Module = "edge", Owner = var.owner }

  origin {
    origin_id   = "frontend"
    domain_name = var.origin_domain_name

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "http-only"
      origin_ssl_protocols   = ["TLSv1.2"]
      origin_read_timeout    = 60
    }
  }

  # Pages et Server Actions : rien n'est mis en cache. La politique AllViewer transmet l'en-tête Host
  # d'origine : Next.js la compare à l'en-tête Origin pour accepter les Server Actions (protection CSRF).
  default_cache_behavior {
    target_origin_id         = "frontend"
    viewer_protocol_policy   = "redirect-to-https"
    allowed_methods          = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods           = ["GET", "HEAD"]
    compress                 = true
    cache_policy_id          = local.cache_disabled
    origin_request_policy_id = local.origin_all_viewer
  }

  # Fichiers statiques de Next.js : noms hachés, donc cache longue durée sans risque.
  ordered_cache_behavior {
    path_pattern           = "/_next/static/*"
    target_origin_id       = "frontend"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]
    compress               = true
    cache_policy_id        = local.cache_optimized
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}

output "domain_name" {
  value = one(aws_cloudfront_distribution.this[*].domain_name)
}

output "url" {
  value = var.enabled ? "https://${aws_cloudfront_distribution.this[0].domain_name}" : null
}
