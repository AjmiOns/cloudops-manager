# Infrastructure

Everything needed to run CloudOps Manager on a VM or VPS with Docker Compose.

```
infra/
├── docker/compose.frontend.yml   frontend + nginx services (merged with the root compose file)
├── nginx/default.conf            HTTP reverse proxy (default)
├── nginx/https.conf.example      HTTPS variant, used once a domain and certificate exist
└── README.md
```

Ownership: the frontend and Nginx parts are maintained by Dev 1. The backend and PostgreSQL services, the root
`docker-compose.yml` and the root `README.md` are maintained by Dev 3.

## Terraform (déploiement AWS en un seul `apply`)

Le dossier [`terraform/`](terraform/README.md) déploie le projet sur AWS, un module par responsable (frontend + HTTPS, backend, base de données, réseau). Il est conçu pour le Learner Lab.

## Topology

```
Internet ──80/443──> nginx ──> frontend (Next.js :3000) ──internal network──> backend (NestJS :3001) ──> postgres (:5432)
```

Only Nginx publishes a port. The API and the database are reachable inside the Docker network only.

## First deployment on a fresh VM (Ubuntu)

```bash
# 1. Docker (official convenience script) and the compose plugin
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER      # log out and back in afterwards

# 2. Firewall: SSH + web only
sudo ufw allow 22/tcp && sudo ufw allow 80/tcp && sudo ufw allow 443/tcp && sudo ufw enable

# 3. Code and configuration
git clone <repository-url> cloudops-manager && cd cloudops-manager
cp .env.example .env               # set strong POSTGRES_PASSWORD, JWT_SECRET (API) and FRONTEND_JWT_SECRET (session cookie)

# 4. Build and start
docker compose -f docker-compose.yml -f infra/docker/compose.frontend.yml up -d --build

# 5. Check
docker compose ps                  # every service healthy
curl -i http://localhost/api/health
```

Open `http://<vm-ip>/` and sign in.

## Enabling HTTPS

1. Point a DNS `A` record at the VM.
2. Create the folders `infra/certbot/www` and `infra/certbot/conf` and uncomment the matching `volumes` lines
   (and the `443` port) in `infra/docker/compose.frontend.yml`.
3. With the HTTP config running, request a certificate:
   ```bash
   docker run --rm -v "$PWD/infra/certbot/www:/var/www/certbot" -v "$PWD/infra/certbot/conf:/etc/letsencrypt" \
     certbot/certbot certonly --webroot -w /var/www/certbot -d example.com --agree-tos -m you@example.com
   ```
4. Copy `nginx/https.conf.example` over `nginx/default.conf` (replace `example.com`), then set `COOKIE_SECURE=true`
   in `.env` and run `docker compose ... up -d`.
5. Renew every ~60 days with the same `certbot` command using `renew`, then `docker compose exec nginx nginx -s reload`.

## Updating

```bash
git pull
docker compose -f docker-compose.yml -f infra/docker/compose.frontend.yml up -d --build
```

The PostgreSQL volume is untouched by a rebuild. Back it up with
`docker compose exec postgres pg_dump -U $POSTGRES_USER $POSTGRES_DB > backup.sql`.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Login succeeds, then you are sent back to `/login` | The site is served over plain HTTP but `COOKIE_SECURE=true`. Set it to `false` until HTTPS is on. |
| "The API is unreachable" on every page | `API_URL` is wrong or `backend` is down. It must be `http://backend:3001` inside Compose. Check `docker compose logs backend`. |
| Nginx returns 502 | The frontend container is not healthy yet. `docker compose logs frontend`. |
| Frontend image fails to build | The build downloads Google Fonts (`next/font`): the VM needs outbound internet during `docker compose build`. |
| Frontend container exits at start with `JWT_SECRET est obligatoire` | `FRONTEND_JWT_SECRET` is missing from `.env`. Use a long random string. |
| Pages answer 401 "Unauthorized" after some time | The session cookie (7 days) outlives the API token. Set `JWT_EXPIRES_IN=7d` on the API. |

## AWS Academy Learner Lab notes

Everything above works on a single EC2 instance. In the Learner Lab:

1. Use region `us-east-1` and launch an EC2 `t3.medium` (Amazon Linux 2023 or Ubuntu) with the IAM instance profile
   `LabInstanceProfile`. Allocate an Elastic IP and associate it, so the address survives restarts.
2. Security group: inbound 80 and 443 only. Open a shell with Systems Manager (EC2 console, Connect, Session Manager).
3. Install Docker: on Ubuntu use the script above. On Amazon Linux 2023 run `sudo dnf install -y docker`,
   `sudo systemctl enable --now docker`, then add the compose plugin
   (`sudo mkdir -p /usr/local/lib/docker/cli-plugins` and download the `docker-compose` binary there).
4. Clone the repository, create `.env`, set `COOKIE_SECURE=false` while using plain `http://<Elastic IP>`, then run the compose command.
5. At the end of the day, stop the instance to save credit. Take an EBS snapshot first if the data matters.

A pipeline from GitHub to AWS is not possible here (no role creation, temporary credentials), so deploy from the instance shell.
