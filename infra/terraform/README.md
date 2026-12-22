# Déploiement AWS avec Terraform (AWS Academy Learner Lab)

Un seul `terraform apply` déploie tout le projet. Chaque morceau est un **module** avec un **responsable** : le frontend et son HTTPS sont
déployés tout de suite, la base et le backend se déploient plus tard, quand leurs responsables passent leur interrupteur à `true`.

## Ce qui est déployé

```
Navigateur ──HTTPS──> CloudFront ──HTTP:80──> EC2 frontend (Docker : Next.js [+ API factice])
                      (certificat                       │ API_URL
                       *.cloudfront.net)                ▼
                                          EC2 backend (NestJS :3001)  ──>  EC2 database (PostgreSQL :5432 + disque EBS)
                                          (module désactivé par défaut)     (module désactivé par défaut)
```

| Module | Responsable (par défaut) | Rôle | Actif par défaut |
|---|---|---|---|
| `frontend` | dev1 | Instance EC2 + IP élastique : construit et lance l'image Next.js (et l'API factice si le backend n'existe pas encore) | oui |
| `edge` | dev1 | CloudFront : HTTPS sans nom de domaine, cache des fichiers statiques | oui |
| `network` | dev3 | Groupes de sécurité : Internet → frontend → backend → base | oui |
| `artifacts` | dev3 | Bucket S3 qui reçoit le code de chaque service | oui |
| `backend` | dev2 | Instance EC2 qui construit et lance l'API NestJS depuis `backend/` | non (`enable_backend`) |
| `database` | dev3 | Instance EC2 PostgreSQL, données sur un disque EBS qui survit aux remplacements | non (`enable_database`) |

### Comment le HTTPS fonctionne sans domaine

Le Learner Lab ne permet pas de créer un domaine ni un certificat personnalisé facilement. CloudFront répond en HTTPS avec son certificat
`*.cloudfront.net` géré par AWS (adresse du type `https://d1234abcd.cloudfront.net`) puis relaie vers le frontend en HTTP à l'intérieur d'AWS.
Le port 80 du frontend n'accepte que les adresses de CloudFront. Pour un vrai domaine, il faudrait Route 53 et ACM (voir `architecture/aws-architecture.md`).

## Prérequis

1. **Terraform** (version 1.5 ou plus). Dans PowerShell : `winget install --id Hashicorp.Terraform -e`, puis ferme et rouvre PowerShell et vérifie avec `terraform version`.
2. **Learner Lab démarré** (point vert à côté de « AWS »).
3. **Identifiants AWS de la session** : dans le Learner Lab, bouton **AWS Details**, puis **Show** à côté de « AWS CLI ». Copie les trois valeurs
   dans PowerShell (même fenêtre que Terraform) :

```powershell
$env:AWS_ACCESS_KEY_ID="ASIA..."
$env:AWS_SECRET_ACCESS_KEY="..."
$env:AWS_SESSION_TOKEN="..."
$env:AWS_DEFAULT_REGION="us-east-1"
```

Ces identifiants **expirent à la fin de la session du lab** (environ 4 heures) : refais cette étape à chaque nouvelle session. Ne les écris jamais dans un fichier du projet.

## Déployer

Depuis la racine du dépôt :

```powershell
cd infra\terraform
Copy-Item terraform.tfvars.example terraform.tfvars
terraform init
terraform plan
terraform apply
```

Tape `yes` quand Terraform le demande. L'`apply` dure 8 à 12 minutes, presque entièrement à cause du déploiement CloudFront. À la fin il affiche :

- `frontend_url` : l'adresse HTTPS du site ;
- `journal_de_demarrage` : la commande pour suivre le démarrage ;
- `mode_api` : « API factice embarquée » tant que le backend n'est pas déployé.

**Le site n'est pas prêt dès la fin de l'apply** : l'instance construit encore l'image Docker (3 à 6 minutes). Pour suivre : console AWS,
EC2, ton instance, **Connect**, onglet **Session Manager**, puis :

```bash
sudo tail -f /var/log/cloudops-init.log
```

Quand « Frontend démarré. » apparaît, ouvre `frontend_url`. Un 502 ou 504 de CloudFront juste après l'apply veut dire « attends encore une minute ».
Tant que le backend n'est pas déployé, connecte-toi avec `admin@cloudops.dev` / `Admin123!` (API factice).

## Un seul apply pour toute l'équipe : déployer le travail des autres plus tard

Chaque membre a son interrupteur dans `terraform.tfvars` :

```hcl
enable_database = true   # quand dev3 a fini la base
enable_backend  = true   # quand dev2 a fini l'API
```

Puis un seul `terraform apply`. Le frontend est alors remplacé automatiquement : il pointe vers l'API réelle (`http://<ip privée du backend>:3001`) et l'API factice disparaît.
Rien d'autre n'est à modifier. Le backend doit fournir :

- un dossier `backend/` avec un `Dockerfile` qui écoute sur le port **3001** ;
- les routes décrites dans `architecture/api-contract.md` (dont `POST /auth/signin` qui renvoie `access_token`) ;
- ses variables d'environnement : les noms utilisés sont dans `modules/backend/user_data.sh.tftpl`, à aligner avec `backend/.env.example`.

### Traçabilité par membre

- **Un module = un dossier = un responsable.** Chaque membre ne modifie que son dossier `modules/<nom>/`.
- **Tag `Owner` sur chaque ressource AWS** (visible dans la console), pris dans la variable `owners` de `terraform.tfvars`. Mets-y vos vrais prénoms.
- **`.github/CODEOWNERS`** : GitHub demande automatiquement la relecture du responsable quand quelqu'un touche à son module. Remplace les `@pseudo-devN`.
- **Historique Git** : `git log -- infra/terraform/modules/frontend` montre qui a fait quoi dans un module.
- `terraform output responsables_par_module` rappelle la répartition.

Chaque membre travaille sur une branche (`feature/frontend-https`, `feature/backend`…), ouvre une pull request ne touchant que son module, puis le câblage dans `main.tf` est relu par l'équipe.

## Mettre à jour le code déployé

Modifie le code, puis relance `terraform apply`. Terraform repère le changement (empreinte de l'archive), envoie le nouveau code dans S3 et **remplace l'instance** : l'IP élastique et l'adresse CloudFront ne changent pas. Compte quelques minutes de coupure.

## Fin de séance et crédit

- Pour tout supprimer : `terraform destroy`. Le prochain `apply` refera tout (CloudFront inclus, donc 10 minutes).
- Pour pauser sans tout détruire : console EC2, sélectionne l'instance, **Stop**. Au redémarrage les conteneurs se relancent seuls (`--restart unless-stopped`).
- Les identifiants expirent à chaque session : exporte-les à nouveau avant toute commande Terraform.
- Le fichier d'état `terraform.tfstate` est **local** : c'est le tien. Ne le commite jamais (il est dans `.gitignore`) et ne le partage pas. Chaque personne qui déploie dans son propre compte Learner Lab a son propre état.

## Limites et choix à connaître

- **VPC par défaut, sous-réseaux publics** : les instances ont une IP publique, mais leurs groupes de sécurité n'autorisent que la chaîne CloudFront, frontend, backend, base. Pas de NAT ni de sous-réseau privé : ils consommeraient le crédit du lab (voir `architecture/aws-architecture.md`).
- **Pas de clé SSH** : l'administration passe par Session Manager (`LabInstanceProfile`).
- **Les secrets** (`JWT_SECRET`, mot de passe PostgreSQL) sont générés par Terraform mais passent par `user_data` et l'état local. Acceptable pour un lab ; en production on utiliserait Secrets Manager.
- **CloudFront → frontend en HTTP** : le dernier saut reste dans AWS. Un chiffrement de bout en bout demanderait un domaine et un certificat.
- **Déploiement immuable** : chaque changement de code remplace l'instance au lieu de la modifier.
- Terraform n'a pas pu être exécuté à l'écriture de ce code : le premier `terraform validate` et `terraform plan` peuvent révéler un détail à corriger. Colle-moi l'erreur.

## Dépannage

| Message ou symptôme | Cause et solution |
|---|---|
| `ExpiredToken`, `InvalidClientTokenId`, `no valid credential sources` | Les identifiants du lab ont expiré ou ne sont pas définis dans cette fenêtre. Exporte à nouveau les trois variables `AWS_...` |
| `UnauthorizedOperation ... DescribeManagedPrefixLists` | Mets `restrict_to_cloudfront = false` dans `terraform.tfvars` : le port 80 sera ouvert à tout Internet |
| Erreur d'accès refusé sur `cloudfront:...` | CloudFront est bloqué dans ton lab. Mets `enable_cloudfront = false` : le site sera en HTTP sur `http://<dns de l'ip élastique>` (cookie non sécurisé automatiquement) |
| `Unsupported instance type` ou `InsufficientInstanceCapacity` | Change `availability_zone` (ex. `us-east-1b`) ou le type d'instance |
| `VcpuLimitExceeded` | Le lab limite à 32 vCPU : arrête ou détruis d'autres instances |
| CloudFront affiche 502 ou 504 | L'instance construit encore l'image. Suis `/var/log/cloudops-init.log` |
| `Invalid Server Actions request` | Le Host n'est pas transmis à Next.js. Garde la politique `Managed-AllViewer` dans `modules/edge` |
| Connexion réussie puis retour au login | Cookie `Secure` sur du HTTP. Le réglage est automatique : vérifie que tu utilises bien l'adresse `https://` de `frontend_url` |
| Le lab a été réinitialisé et Terraform voit des ressources manquantes | Relance `terraform apply` (il recrée ce qui manque). En dernier recours, supprime `terraform.tfstate` et recommence |
