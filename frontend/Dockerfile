# ---------- Stage 1: builder ----------
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

# VITE_* are inlined into the bundle at build time. Pass them as --build-arg.
ARG VITE_API_URL=/api
ARG VITE_COMPANY_NAME="ImóvelPrime Negócios Imobiliários"
ARG VITE_COMPANY_PHONE="(00) 00000-0000"
ARG VITE_COMPANY_WHATSAPP="5500000000000"
ARG VITE_COMPANY_EMAIL="contato@imovelprime.com.br"
ARG VITE_GOOGLE_MAPS_API_KEY=""
ARG VITE_GOOGLE_MAPS_MAP_ID=""
ARG VITE_GOOGLE_CLIENT_ID=""

ENV VITE_API_URL=$VITE_API_URL \
    VITE_COMPANY_NAME=$VITE_COMPANY_NAME \
    VITE_COMPANY_PHONE=$VITE_COMPANY_PHONE \
    VITE_COMPANY_WHATSAPP=$VITE_COMPANY_WHATSAPP \
    VITE_COMPANY_EMAIL=$VITE_COMPANY_EMAIL \
    VITE_GOOGLE_MAPS_API_KEY=$VITE_GOOGLE_MAPS_API_KEY \
    VITE_GOOGLE_MAPS_MAP_ID=$VITE_GOOGLE_MAPS_MAP_ID \
    VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID

COPY . .
RUN npm run build

# ---------- Stage 2: runtime ----------
FROM nginx:1.27-alpine AS runtime

RUN apk add --no-cache wget

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ -O /dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
