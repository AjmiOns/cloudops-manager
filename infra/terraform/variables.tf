variable "project" {
  description = "Préfixe de tous les noms de ressources (minuscules, chiffres, tirets)."
  type        = string
  default     = "cloudops"
}

variable "region" {
  description = "Le Learner Lab n'autorise que us-east-1 et us-west-2."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = contains(["us-east-1", "us-west-2"], var.region)
    error_message = "Le Learner Lab n'autorise que us-east-1 et us-west-2."
  }
}

variable "availability_zone" {
  description = "Zone de disponibilité des instances (une lettre après la région)."
  type        = string
  default     = "us-east-1a"
}

variable "instance_profile_name" {
  description = "Profil d'instance pré-créé par le Learner Lab (on ne peut pas créer de rôle IAM)."
  type        = string
  default     = "LabInstanceProfile"
}

# ---------- Qui est responsable de quoi (traçabilité) ----------
variable "owners" {
  description = "Responsable de chaque module. Écrit dans le tag Owner de chaque ressource AWS. Mets vos vrais prénoms ou pseudos GitHub."
  type        = map(string)
  default = {
    network   = "dev3"
    artifacts = "dev3"
    database  = "dev3"
    backend   = "dev2"
    frontend  = "dev1"
    edge      = "dev1"
  }
}

# ---------- Interrupteurs : chaque membre active son module quand son travail est prêt ----------
variable "enable_database" {
  description = "Déploie PostgreSQL (module database, responsable : voir owners)."
  type        = bool
  default     = false
}

variable "enable_backend" {
  description = "Déploie l'API NestJS (module backend). Le frontend pointe alors vers elle au lieu de l'API factice."
  type        = bool
  default     = false
}

variable "external_db_host" {
  description = "Hôte PostgreSQL existant, si le backend est activé sans le module database."
  type        = string
  default     = ""
}

variable "external_db_password" {
  description = "Mot de passe de la base externe (utilisé seulement si enable_database = false)."
  type        = string
  default     = ""
  sensitive   = true
}

# ---------- HTTPS ----------
variable "enable_cloudfront" {
  description = "true : HTTPS via CloudFront (certificat *.cloudfront.net, sans domaine). false : HTTP direct sur l'IP élastique."
  type        = bool
  default     = true
}

variable "restrict_to_cloudfront" {
  description = "Le port 80 du frontend n'accepte que CloudFront. Mettre false si l'erreur DescribeManagedPrefixLists apparaît."
  type        = bool
  default     = true
}

variable "wait_for_cloudfront" {
  description = "Attendre la fin du déploiement CloudFront (5 à 10 minutes) avant de terminer l'apply."
  type        = bool
  default     = true
}

# ---------- Tailles ----------
variable "frontend_instance_type" {
  description = "t3.medium : 4 Go de RAM, nécessaires pour compiler Next.js sur l'instance."
  type        = string
  default     = "t3.medium"
}

variable "backend_instance_type" {
  type    = string
  default = "t3.small"
}

variable "database_instance_type" {
  type    = string
  default = "t3.small"
}

variable "database_volume_gb" {
  description = "Taille du disque PostgreSQL (le Learner Lab limite les volumes EBS à 100 Go)."
  type        = number
  default     = 20
}

# ---------- Code source déployé ----------
variable "frontend_source_dir" {
  description = "Dossier du frontend à déployer (relatif au dossier terraform)."
  type        = string
  default     = "../../frontend"
}

variable "backend_source_dir" {
  description = "Dossier du backend NestJS à déployer (doit contenir un Dockerfile qui écoute sur 3001)."
  type        = string
  default     = "../../backend"
}
