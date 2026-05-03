# ImóvelPrime — Negócios Imobiliários

Stack completa para uma imobiliária (frontend + backend + Postgres).

- **Frontend**: React 18 + TypeScript + Vite + Tailwind + Zustand + Axios + React Router
- **Backend**: Node.js + Express + TypeScript + Prisma
- **Banco**: PostgreSQL (via Docker)
- **Auth**: JWT + bcrypt

## Estrutura

```
imobiliaria/
├── docker-compose.yml      # Postgres
├── backend/                # API Express + Prisma
└── frontend/               # SPA React + Vite
```

## Pré-requisitos

- Node.js 20+
- npm 9+
- Docker (para o Postgres)

## Rodando localmente

```bash
# 1) Subir o Postgres
docker-compose up -d

# 2) Backend
cd backend
cp .env.example .env       # já vem pré-preenchido
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev                # http://localhost:4000

# 3) Frontend (em outro terminal)
cd ../frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

## URLs

- **Site**: http://localhost:5173
- **API**: http://localhost:4000/api
- **Health**: http://localhost:4000/api/health

## Credenciais de demonstração

| Perfil  | Email                          | Senha       |
|---------|--------------------------------|-------------|
| Admin   | admin@imovelprime.com.br       | Admin@123   |
| Cliente | cliente@imovelprime.com.br     | Cliente@123 |

## Páginas

- `/` Home com hero, busca, destaques, contadores, categorias, depoimentos, mapa
- `/imoveis` Listagem com filtros avançados, ordenação, paginação
- `/imoveis/:id` Detalhe com galeria, mapa, similares, agendamento e WhatsApp
- `/blog` e `/blog/:slug` Blog com categorias e busca
- `/login`, `/cadastro` Autenticação
- `/cliente` Área do cliente: favoritos, visitas, simulador
- `/admin` Painel: dashboard, CRUD de imóveis, leads, visitas, corretores
- `/contato` Formulário e mapa

## Endpoints da API

```
POST   /api/auth/register       Criar conta
POST   /api/auth/login          Login
GET    /api/auth/me             Usuário logado
GET    /api/properties          Listagem pública (filtros, paginação)
GET    /api/properties/:id      Detalhe + similares
GET    /api/properties/admin/all (admin) lista completa
POST   /api/properties          (admin) criar
PUT    /api/properties/:id      (admin) atualizar
DELETE /api/properties/:id      (admin) excluir
PATCH  /api/properties/:id/toggle (admin) publicar/despublicar
POST   /api/leads               Criar lead público
GET    /api/leads               (admin) listar
PATCH  /api/leads/:id/status    (admin) mudar status
POST   /api/visits              Solicitar visita
GET    /api/visits              (admin) listar
GET    /api/visits/me           Minhas visitas
POST   /api/favorites/:id/toggle Favoritar/desfavoritar
GET    /api/favorites           Meus favoritos
GET    /api/agents              Corretores ativos
GET    /api/agents/dashboard    (admin) dashboard
POST   /api/upload/images       (admin) upload (multipart)
GET    /api/blog                Listagem de posts
GET    /api/blog/:slug          Post + relacionados
POST   /api/newsletter          Inscrever email
```

## Docker

Postgres roda na porta `5544` para não conflitar com Postgres local.

## Integrações opcionais (Fase 2)

Todas têm **fallback automático** — funcionam sem credenciais em dev.

### Google Maps
Adicione no `frontend/.env`:
```
VITE_GOOGLE_MAPS_API_KEY=sua-chave-do-google-cloud
VITE_GOOGLE_MAPS_MAP_ID=opcional
```
Sem chave, o site usa o iframe gratuito do Google Maps.

### Cloudinary
Adicione no `backend/.env`:
```
CLOUDINARY_CLOUD_NAME=seu-cloud
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```
Sem credenciais, uploads ficam salvos em `backend/uploads/` e servidos por `/uploads/...`.

### Nodemailer (SMTP)
Adicione no `backend/.env`:
```
SMTP_HOST=smtp.seu-provider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=...
SMTP_PASS=...
MAIL_FROM="ImóvelPrime <contato@imovelprime.com.br>"
MAIL_TO_ADMIN=contato@imovelprime.com.br
```
Sem SMTP, emails são logados no console (dev). Triggers automáticos:
- Novo lead → notifica admin
- Visita solicitada → notifica admin
- Cadastro na newsletter → email de boas-vindas

### PWA
Já configurado. Build com `npm run build` na pasta frontend gera service worker + manifest.
Em produção, o site pode ser instalado como app no Android/iOS.

### Dark mode
Toggle no header (sol/lua). Persiste em `localStorage`.

### Animações
Framer Motion: hero, transições de página, stagger nos cards, modais.

## Fase 3 — OAuth, gráficos e relatórios

### Google OAuth
Adicione no `backend/.env` e `frontend/.env`:
```
GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
VITE_GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
```
1. No [Google Cloud Console](https://console.cloud.google.com/) crie um OAuth 2.0 Client ID
2. Em "Authorized JavaScript origins" adicione `http://localhost:5173`
3. Cole o Client ID nas duas envs (frontend e backend usam o mesmo)

Sem chave, o botão "Continuar com Google" fica oculto automaticamente.

### Gráficos (Recharts)
Dashboard admin com:
- AreaChart de leads vs visitas dos últimos 6 meses
- BarChart de imóveis por tipo
- PieChart de leads por status

### Relatórios
- `GET /api/reports/leads.pdf` e `.xlsx`
- `GET /api/reports/visits.pdf` e `.xlsx`
- Botões "Exportar PDF/Excel" no painel admin
- PDFs com header da marca, paginação automática
- Excel com cabeçalhos formatados

### Simulador de financiamento
- Tabela Price (parcela, total pago, total de juros)
- Gráfico de amortização ano a ano (principal vs juros)
- Pré-preenche o preço quando vindo da página de um imóvel: `/cliente?price=...`

## Fase 4 — SEO, performance e acessibilidade

### SEO
- **Meta dinâmicas** via `react-helmet-async`: title, description, keywords únicos por página
- **Open Graph + Twitter Cards** completos (compartilhamento WhatsApp/Facebook/Twitter)
- **Canonical URL** em todas as páginas
- **Sitemap.xml dinâmico**: `GET /sitemap.xml` (gerado pelo backend, inclui todos os imóveis ativos e posts publicados)
- **robots.txt**: `GET /robots.txt` (também servido pelo frontend em `/public`)
- **JSON-LD schema.org**:
  - `Organization` / `RealEstateAgent` na home
  - `RealEstateListing` em cada imóvel
  - `Article` em cada post do blog
  - `BreadcrumbList` em listagem, detalhe e blog
- `noindex` em rotas privadas (login, cadastro, área do cliente)

### Performance
- **gzip** via `compression` middleware no backend
- **Code splitting** por rota (`React.lazy` + `Suspense`)
- **Cache headers** em `/uploads` (`max-age=30d, immutable`)
- **Preload + dns-prefetch** para fonts e API no `index.html`
- **font-display: swap** (Inter via Google Fonts)
- **fetchPriority="high"** na foto principal do imóvel (LCP)
- **loading="lazy"** + **decoding="async"** em todas as outras imagens
- Skeleton loading consistente (Home, Listagem, Detalhe, transição entre páginas)

### Acessibilidade (WCAG 2.1)
- `:focus-visible` global com ring contrastante
- Skip link "Pular para o conteúdo"
- `role="dialog"` + `aria-modal` + `aria-labelledby` em modais (visita, drawer de filtros)
- `aria-expanded` / `aria-controls` no menu mobile
- `aria-label` em todos os botões com apenas ícones
- `aria-busy` em containers carregando
- Alt text em todas as imagens
- Landmarks: `<header role="banner">`, `<main role="main">`, `<footer role="contentinfo">`, `<nav aria-label="...">`

## Fase 5 — Deploy em produção

Stack containerizada com Docker, HTTPS via Let's Encrypt, nginx como proxy reverso.

```
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

**Arquivos criados:**
- `backend/Dockerfile` — multi-stage, Prisma generate, runtime mínimo, healthcheck, tini como PID 1
- `frontend/Dockerfile` — Vite build + nginx alpine, build args para `VITE_*`
- `frontend/nginx.conf` — SPA fallback, gzip, cache, proxy interno para `/api` e `/uploads`
- `nginx/templates/default.conf.template` — proxy TLS com HTTP→HTTPS, www→root, HSTS, OCSP stapling
- `nginx/templates/bootstrap.conf.template` — config sem TLS para emitir o cert pela 1ª vez
- `docker-compose.prod.yml` — db + backend + frontend + proxy + certbot
- `.env.production.example` — todas as variáveis comentadas
- **`DEPLOY.md`** — guia passo a passo (DNS, bootstrap do cert, renovação automática, backup, rollback, troubleshooting)

Veja [DEPLOY.md](./DEPLOY.md) para o passo a passo completo.

## Próximos passos sugeridos

- SSR/SSG (Next.js ou Vite SSR) para previews de link e Core Web Vitals melhores
- Testes (Vitest/Playwright)
- Multi-idioma (i18n)
- Observabilidade (Sentry, Prometheus, Grafana)
