# Debian y no alpine: bcrypt es un módulo nativo y sus binarios precompilados son para glibc.
FROM node:24-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY openapi.yaml ./
COPY db ./db
COPY scripts ./scripts
COPY src ./src

USER node
EXPOSE 3000

# Sano solo con 200: /salud responde 503 si MySQL o MongoDB no responden. La imagen no trae curl.
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://localhost:3000/api/v1/salud').then((r) => process.exit(r.status === 200 ? 0 : 1)).catch(() => process.exit(1))"]

# Las variables las pone docker compose (env_file), no --env-file=.env como en npm start.
CMD ["node", "src/server.js"]
