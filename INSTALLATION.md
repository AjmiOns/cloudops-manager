# CloudOps Manager : installation

Prérequis : Docker et Docker Compose.

```bash
cp .env.example .env    # remplir les mots de passe et secrets (openssl rand -hex 32)
docker compose up -d --build
```

Ouvrir http://IP_DE_LA_VM. **Le premier compte inscrit devient Admin**, les suivants sont Viewer ; l'Admin change les rôles dans « Utilisateurs ». Créez ce compte dès la mise en ligne.

Logs : `docker compose logs -f backend`. Arrêt : `docker compose down` (les données restent dans le volume).
