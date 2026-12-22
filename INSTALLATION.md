# CloudOps Manager : installation et exécution

## Prérequis

- Git
- Docker Desktop (Windows, macOS) ou Docker Engine avec Docker Compose (Linux)
- Une connexion internet pour la première construction
- Le port 80 libre (ou un autre port défini avec `APP_PORT`)

## 1. Récupérer le projet

```bash
git clone https://github.com/AjmiOns/cloudops-manager.git
cd cloudops-manager
```

Si le code n'est pas encore fusionné dans la branche principale : `git switch feature/frontend`.

## 2. Configurer les variables d'environnement

Windows (PowerShell) :

```powershell
Copy-Item .env.example .env
notepad .env
```

Linux ou macOS :

```bash
cp .env.example .env
nano .env
```

| Variable | Rôle |
| --- | --- |
| `DB_USER`, `DB_NAME` | Utilisateur et nom de la base PostgreSQL |
| `DB_PASSWORD` | Mot de passe de la base (obligatoire) |
| `JWT_SECRET` | Secret des jetons de l'API (obligatoire) |
| `FRONTEND_JWT_SECRET` | Secret du cookie de session (obligatoire) |
| `COOKIE_SECURE` | `false` en HTTP, `true` en HTTPS |
| `APP_PORT` | Port public, 80 par défaut |
| `METRICS_INTERVAL_MS` | Intervalle des mesures simulées, 15000 par défaut |

Utilisez deux secrets longs, aléatoires et différents. Ne publiez jamais le fichier `.env`.

## 3. Démarrer

```bash
docker compose up -d --build
docker compose ps
```

Les services `db`, `backend`, `frontend` et `nginx` doivent être démarrés.
Ouvrez http://localhost (ou `http://localhost:APP_PORT`).

## 4. Créer le compte administrateur

Sur une base vide, **le premier compte inscrit devient administrateur**. Créez-le sur
http://localhost/inscription. Les comptes suivants sont en lecture seule jusqu'à ce que
l'administrateur change leur rôle.

## 5. Données de démonstration (facultatif)

Windows (PowerShell). Remplacez l'adresse par celle de votre administrateur ;
les deux mots de passe vous seront demandés (8 caractères minimum pour les comptes de test) :

```powershell
$admin = Read-Host "Mot de passe admin"
$demo = Read-Host "Mot de passe des comptes de test"
docker compose cp scripts/seed.mjs backend:/tmp/seed.mjs
docker compose exec -e EMAIL=admin@exemple.com -e "PASSWORD=$admin" -e "DEMO_PASSWORD=$demo" backend node /tmp/seed.mjs
```

Linux ou macOS :

```bash
read -rsp "Mot de passe admin : " ADMIN_PW; echo
read -rsp "Mot de passe des comptes de test : " DEMO_PW; echo
docker compose cp scripts/seed.mjs backend:/tmp/seed.mjs
docker compose exec -e EMAIL=admin@exemple.com -e "PASSWORD=$ADMIN_PW" -e "DEMO_PASSWORD=$DEMO_PW" backend node /tmp/seed.mjs
```

## Commandes courantes

| Action | Commande |
| --- | --- |
| Démarrer | `docker compose up -d` |
| Reconstruire après modification | `docker compose up -d --build` puis `docker compose restart nginx` |
| Arrêter | `docker compose stop` |
| Voir les journaux | `docker compose logs --tail 50 backend frontend nginx` |
| Supprimer les conteneurs (données conservées) | `docker compose down` |
| Tout effacer, **y compris la base** | `docker compose down -v` |

## Dépannage

- **Erreur 502** : lancez `docker compose restart nginx`.
- **`no such host` pendant la construction** : problème de réseau ou de DNS. Vérifiez la connexion et redémarrez Docker.
- **Port 80 occupé** : mettez par exemple `APP_PORT=8080` dans `.env`.
- **Variable manquante** : complétez le fichier `.env`.
- **Mot de passe de base modifié après le premier démarrage** : la base conserve l'ancien. Remettez-le dans `.env`.

## Déploiement sur une VM ou un VPS

1. Installez Git, Docker et Docker Compose sur la machine.
2. Suivez les étapes 1 à 3 avec de nouveaux mots de passe et secrets.
3. Ouvrez le port 80 dans le pare-feu, puis accédez à `http://ADRESSE_IP_DE_LA_VM`.
4. Créez aussitôt le compte administrateur.
5. Pour HTTPS, voir `infra/README.md`, puis mettez `COOKIE_SECURE=true`.
