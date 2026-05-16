# Deployment Guide — facecard.click

## Prerequisites
- Docker & Docker Compose installed
- Domain pointed to server IP (for HTTPS)

## Quick Deploy

```bash
cd facecard-click

# 1. Copy and edit production env
cp .env.production .env
# Edit .env — change:
#   - POSTGRES_PASSWORD (and in DATABASE_URL)
#   - REPORT_TOKEN_SECRET (random 64 chars)
#   - ADMIN_SECRET
#   - APP_BASE_URL to your domain

# 2. Build and start all services
docker compose -f docker-compose.production.yml up -d --build

# 3. Run database migrations
docker compose -f docker-compose.production.yml exec app npx prisma db push

# 4. Check status
docker compose -f docker-compose.production.yml ps
```

## Verify

```bash
# Health check
curl http://localhost:3000/api/health

# Logs
docker compose -f docker-compose.production.yml logs -f app
docker compose -f docker-compose.production.yml logs -f worker
```

## HTTPS (Reverse Proxy)

Add Nginx or Caddy in front. Simplest with Caddy:

```bash
# Install Caddy on host, then:
caddy reverse-proxy --from facecard.click --to localhost:3000
```

Or add to Caddyfile:
```
facecard.click {
    reverse_proxy localhost:3000
}
```

## Xendit Webhook

Set webhook URL in Xendit dashboard:
```
https://facecard.click/api/webhooks/xendit
```

## Maintenance

```bash
# Restart
docker compose -f docker-compose.production.yml restart

# Update (rebuild)
docker compose -f docker-compose.production.yml up -d --build

# View worker logs
docker compose -f docker-compose.production.yml logs -f worker

# Database backup
docker compose -f docker-compose.production.yml exec postgres pg_dump -U postgres facecard > backup.sql
```
