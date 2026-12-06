FROM node:24-bookworm-slim AS compilacion

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Misma origen que la página: Caddy pasa /api/* al backend.
ARG VITE_API_URL=/api/v1
RUN npm run build

FROM caddy:2

COPY --from=compilacion /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
