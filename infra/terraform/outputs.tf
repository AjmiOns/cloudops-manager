output "frontend_url" {
  description = "Adresse du site. Disponible environ 10 minutes après la fin de l'apply (build de l'image et déploiement CloudFront)."
  value       = local.use_cloudfront ? module.edge.url : "http://${module.frontend.public_dns}"
}

output "frontend_instance_id" {
  description = "Pour ouvrir un shell : console EC2, Connect, Session Manager."
  value       = module.frontend.instance_id
}

output "journal_de_demarrage" {
  description = "Commande à lancer dans le shell Session Manager pour suivre le build."
  value       = "sudo tail -f /var/log/cloudops-init.log"
}

output "mode_api" {
  value = var.enable_backend ? "API réelle (module backend)" : "API factice embarquée (mock-api)"
}

output "responsables_par_module" {
  description = "Traçabilité : qui est responsable de quel module (aussi dans le tag Owner AWS)."
  value       = var.owners
}
