# syntax=docker/dockerfile:1
#
# DAS SPIEL ALS IMAGE (ADR 0054): gebaut mit Node, ausgeliefert von Caddy.
#
#   docker build -f deploy/spiel.Dockerfile -t fehntjer-woelfe-spiel .     # aus dem Wurzelordner
#
# Der Build-Kontext ist der Wurzelordner; was hineindarf, steht in
# deploy/spiel.Dockerfile.dockerignore.

# --- 1. Bauen ----------------------------------------------------------------
# Debian statt Alpine: sharp, resvg und der Vektorisierer bringen fertige
# Binaerdateien fuer glibc mit.
FROM node:26-trixie-slim AS bau
# Die Kulissen schreiben Schilder mit "Arial, sans-serif" (kunst/*-kulisse.mjs);
# ohne Schriften blieben sie leer. Liberation Sans hat die Masse von Arial.
RUN apt-get update \
 && apt-get install -y --no-install-recommends fonts-liberation fontconfig \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /bau
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Phase 1 (Vorgabe): ohne Dienstadresse - kein Abgleich, keine Knoepfe dafuer,
# keine einzige Anfrage ins Netz. Phase 2, nach der Rechtsklaerung:
#   --build-arg VITE_ABGLEICH_DIENST=https://api.fehntjer-woelfe.de   (ADR 0054)
ARG VITE_ABGLEICH_DIENST=""
RUN VITE_ABGLEICH_DIENST="$VITE_ABGLEICH_DIENST" npm run spiel:bauen

# --- 2. Ausliefern -----------------------------------------------------------
FROM caddy:2-alpine
ENV XDG_CONFIG_HOME=/tmp/caddy-config \
    XDG_DATA_HOME=/tmp/caddy-data
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=bau /bau/ausgabe/spiel /srv
USER 10002:10002
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
