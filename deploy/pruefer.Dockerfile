# syntax=docker/dockerfile:1
#
# DER PRUEF-ARBEITER DER BESTENLISTE ALS IMAGE (ADR 0060, 0080).
#
#   docker build -f deploy/pruefer.Dockerfile -t fehntjer-woelfe-pruefer .     # aus dem Wurzelordner
#
# Holt eingereichte Laeufe aus derselben Datenbank wie der Abgleich-Dienst und
# spielt sie in kopflosem Chromium nach (server/pruefer/arbeiter.mjs). Er nimmt
# keine Verbindungen an; er braucht nur die Datenbank.
#
# Im Betrieb (Vorschlag):
#   - eigenes Netz nur zur Datenbank, kein Weg ins Internet;
#   - read_only: true, tmpfs fuer /tmp: Chromium legt dort sein Wegwerf-Profil an,
#     dazu HOME und XDG_* fuer sich selbst (server/pruefer/chromium.mjs, ADR 0080) -
#     ein HOME fuer den Container braucht es nicht; der Arbeiter schreibt dorthin
#     auch seine Gesundheitsauskunft (server/pruefer/gesund.mjs);
#   - Speicher begrenzen, etwa 1,5 GB je Browser (gemessen: JS-Heap der Seite um
#     55 MB, alle Chromium-Prozesse zusammen bis 1,3 GB, wissen/2026-12-25-bestenliste-nachspielen.md),
#     PRUEFER_PARALLEL entsprechend klein (1 bis 2);
#   - dieselben PG*-Variablen und ABGLEICH_DB_PASSWORT_DATEI wie der Dienst.
#
# Chromium laeuft hier mit --no-sandbox: Die Sandbox braucht Namensraeume, die
# ein unprivilegierter Container nicht hat. Abgeschottet ist der Container
# selbst; die Seite fuehrt nur den eigenen Spielcode aus, ein Lauf ist reine
# Daten (Zahlen und Base64), gelesen mit logik/lauf.ts.

# --- 1. Die Pruefseite bauen -----------------------------------------------
# Wie deploy/spiel.Dockerfile: dieselben Bilder, dieselbe Spielszene.
FROM node:26-trixie-slim AS bau
RUN apt-get update \
 && apt-get install -y --no-install-recommends fonts-liberation fontconfig \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /bau
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run kulisse && npm run atlas && npx vite build --mode pruefen

# --- 2. Abhaengigkeiten des Arbeiters (pg) ----------------------------------
FROM node:26-trixie-slim AS abhaengigkeiten
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

# --- 3. Arbeiter mit Chromium -------------------------------------------------
FROM node:26-trixie-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends chromium fonts-liberation \
 && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
    CHROMIUM_PFAD=/usr/bin/chromium \
    PRUEFER_SEITE=/app/ausgabe/pruefen \
    PRUEFER_PARALLEL=1 \
    PRUEFER_FRIST_MS=120000 \
    PRUEFER_CHROMIUM_SCHALTER="--no-sandbox --disable-dev-shm-usage --disable-gpu"
WORKDIR /app
RUN printf '{ "private": true, "type": "module" }\n' > /app/package.json
COPY --from=abhaengigkeiten /app/server/node_modules ./server/node_modules
COPY server/package.json server/datenbank.mjs server/levelmarkt-schema.mjs server/bestenliste.mjs server/levelmarkt.mjs ./server/
COPY server/pruefer ./server/pruefer
COPY src/logik ./src/logik
COPY --from=bau /bau/ausgabe/pruefen ./ausgabe/pruefen
USER 10003:10003
# Gesund, wenn der letzte Selbsttest oder das letzte Nachspielen geklappt hat und nicht
# laenger als 15 Minuten her ist (ohne Laeufe prueft er sich alle 5 Minuten). Kommt kein
# Browser hoch, ist der Container "unhealthy" - die Laeufe warten derweil (ADR 0080).
HEALTHCHECK --interval=60s --timeout=15s --start-period=180s --retries=3 \
  CMD ["node", "server/pruefer/gesund.mjs"]
# Direkt node: So kommt SIGTERM beim Arbeiter an; er rechnet den laufenden Lauf nicht zu Ende,
# sondern laesst ihn liegen - er geht nach der Frist zurueck in die Warteschlange.
CMD ["node", "server/pruefer/arbeiter.mjs"]
