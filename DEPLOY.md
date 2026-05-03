# Deploy em produção — ImóvelPrime

Guia completo para subir o site numa VPS Linux (Ubuntu 22.04+ ou Debian 12+) com domínio próprio e HTTPS via Let's Encrypt.

## Arquitetura

```
[Internet :80/:443]
        │
        ▼
   ┌────────────┐
   │  proxy     │  nginx + TLS (Let's Encrypt)
   └─────┬──────┘
         │ http
         ▼
   ┌────────────┐
   │  frontend  │  nginx servindo dist/ + proxy /api e /uploads
   └─────┬──────┘
         │ http
         ▼
   ┌────────────┐    ┌──────────┐
   │  backend   │ ──▶│   db     │  postgres 16
   └────────────┘    └──────────┘
```

Todos os containers conversam pela rede interna `internal`. Apenas o `proxy` expõe portas (80, 443).

## Pré-requisitos

1. **VPS** com pelo menos 1 vCPU + 2GB RAM (Hetzner, DigitalOcean, AWS Lightsail, etc.)
2. **Docker + Docker Compose plugin** instalados:
   ```bash
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   # log out e log in de novo
   ```
3. **Domínio** apontando para o IP da VPS:
   - Registro `A` para `imovelprime.com.br` → IP da VPS
   - Registro `A` para `www.imovelprime.com.br` → mesmo IP
   - Aguarde a propagação (`dig imovelprime.com.br +short` deve retornar o IP)
4. **Portas 80 e 443 abertas** no firewall:
   ```bash
   sudo ufw allow 80,443/tcp
   ```

## Passo 1 — Clonar e configurar

```bash
git clone <seu-repo> imobiliaria
cd imobiliaria
cp .env.production.example .env
nano .env
```

Edite o `.env`:
- `DOMAIN=seu-dominio.com.br` — sem `https://`
- `ADMIN_EMAIL=...` — usado pelo Let's Encrypt
- `POSTGRES_PASSWORD=...` — gere uma senha forte: `openssl rand -base64 32`
- `JWT_SECRET=...` — gere um segredo de 64+ caracteres: `openssl rand -hex 64`
- Ajuste integrações opcionais (Cloudinary, SMTP, Google OAuth, Maps)

## Passo 2 — Bootstrap do certificado HTTPS

Como o `default.conf` em produção já espera os arquivos de certificado, precisamos emitir o cert *antes* de subir o stack completo. Use o template `bootstrap.conf` para isso:

```bash
# 1) Use o template bootstrap para subir só o nginx em HTTP
cp nginx/templates/bootstrap.conf.template /tmp/default.conf.template
mv nginx/templates/default.conf.template nginx/templates/default.conf.template.real
mv /tmp/default.conf.template nginx/templates/default.conf.template

# 2) Sobe só o que precisamos pra emitir o cert
docker compose -f docker-compose.prod.yml --env-file .env up -d proxy

# 3) Verifica que o domínio responde em HTTP
curl http://$DOMAIN/.well-known/acme-challenge/test || true

# 4) Emite o certificado
docker compose -f docker-compose.prod.yml --env-file .env run --rm certbot \
  certonly --webroot -w /var/www/certbot \
  -d $DOMAIN -d www.$DOMAIN \
  --email "$ADMIN_EMAIL" --agree-tos --no-eff-email

# 5) Restaura o template completo (com TLS)
mv nginx/templates/default.conf.template.real nginx/templates/default.conf.template
```

## Passo 3 — Subir o stack completo

```bash
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

A primeira build leva alguns minutos (instalação de deps + Vite build + Prisma generate). Acompanhe:
```bash
docker compose -f docker-compose.prod.yml logs -f
```

O backend roda `prisma migrate deploy` automaticamente no entrypoint. O Postgres começa vazio — para popular com os dados de exemplo:
```bash
docker compose -f docker-compose.prod.yml exec backend npx prisma db seed
```

## Passo 4 — Verificar

```bash
curl -I https://$DOMAIN/                  # 200
curl -I https://$DOMAIN/api/health        # 200 + JSON
curl https://$DOMAIN/sitemap.xml | head   # XML válido
curl -I https://www.$DOMAIN/              # 301 -> https://$DOMAIN
```

Abra `https://seu-dominio.com.br` no navegador. ✓

## Renovação automática do certificado

O container `certbot` já roda em loop, tentando renovar a cada 12h. Quando o cert é renovado, o nginx ainda usa o antigo até reload — agendamos um reload diário via cron na máquina host:

```bash
crontab -e
```
Adicione:
```
0 4 * * * cd /home/$USER/imobiliaria && docker compose -f docker-compose.prod.yml exec -T proxy nginx -s reload >/dev/null 2>&1
```

## Backup do banco

```bash
# Dump diário em ~/backups/
mkdir -p ~/backups
docker compose -f docker-compose.prod.yml exec -T db pg_dump -U $POSTGRES_USER $POSTGRES_DB \
  | gzip > ~/backups/imovelprime-$(date +%F).sql.gz
```

Agende com cron:
```
0 3 * * * cd /home/$USER/imobiliaria && docker compose -f docker-compose.prod.yml exec -T db pg_dump -U imovelprime imovelprime | gzip > ~/backups/imovelprime-$(date +\%F).sql.gz
```

Para restaurar:
```bash
gunzip -c ~/backups/imovelprime-2026-05-03.sql.gz \
  | docker compose -f docker-compose.prod.yml exec -T db psql -U $POSTGRES_USER $POSTGRES_DB
```

Backup também os volumes de uploads:
```bash
docker run --rm -v imobiliaria_uploads:/data -v ~/backups:/backup alpine \
  tar czf /backup/uploads-$(date +%F).tar.gz /data
```

## Atualizar para uma nova versão

```bash
git pull
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

A migração roda automaticamente; o Vite faz rebuild do frontend.

## Rollback

```bash
git checkout <tag-ou-commit-anterior>
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

Se a migração nova for incompatível, restaure o dump do Postgres antes de subir.

## Troubleshooting

| Sintoma | Causa provável | Solução |
|---|---|---|
| `nginx: SSL_CTX_use_PrivateKey_file ... fail` | Cert ainda não emitido | Refazer Passo 2 (bootstrap) |
| Backend reinicia em loop | `JWT_SECRET` ou `DATABASE_URL` faltando no .env | Conferir env vars |
| Frontend não chama API | `VITE_API_URL` errado no build | Rebuild com `--build` após editar `.env` |
| Upload de fotos falha | Volume `uploads` sem permissão ou body limit | Conferir `client_max_body_size` no nginx |
| Renovação do cert falha | Porta 80 bloqueada ou DNS errado | `dig $DOMAIN`, `ufw status` |
| HTTPS funciona mas API não | Headers do proxy faltando | Conferir `proxy_set_header X-Forwarded-Proto` |

Logs:
```bash
docker compose -f docker-compose.prod.yml logs proxy -f
docker compose -f docker-compose.prod.yml logs frontend -f
docker compose -f docker-compose.prod.yml logs backend -f
docker compose -f docker-compose.prod.yml logs db -f
```

## Hardening adicional (opcional mas recomendado)

- **Fail2ban** na VPS para bloquear scans/brute force SSH
- **UFW** apenas com 22, 80, 443 abertos
- **Renovar `JWT_SECRET`** invalida todas as sessões — útil em incidentes
- **Cloudflare na frente** para DDoS protection + cache + WAF gratuito
- **Monitoring**: UptimeRobot (gratuito, ping a cada 5min)
- **Sentry** para erros do backend/frontend (free tier generoso)
- **Logs estruturados**: substituir `morgan` por `pino` em produção
