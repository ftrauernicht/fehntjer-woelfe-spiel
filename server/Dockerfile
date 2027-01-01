# syntax=docker/dockerfile:1
#
# DER ABGLEICH-DIENST ALS IMAGE (ADR 0052, 0054).
#
# Gebaut wird aus dem WURZELORDNER des Repos, weil der Dienst src/logik/ mit dem
# Spiel teilt (dieselbe Zusammenfuehrung auf Geraet und Dienst):
#
#   docker build -f server/Dockerfile -t fehntjer-woelfe-abgleich .
#
# Was in den Build-Kontext darf, steht in server/Dockerfile.dockerignore
# (BuildKit nimmt die Datei neben dem Dockerfile): nur server/ und src/logik/.
#
# Im Betrieb laeuft es neben einem Postgres-Container: PGHOST, PGPORT, PGDATABASE,
# PGUSER, ABGLEICH_DB_PASSWORT_DATEI und ABGLEICH_VERTRAUTER_PROXY kommen aus der
# Umgebung des Containers. Die Wege der Bestenliste (ADR 0060) gibt es nur mit
# ABGLEICH_BESTENLISTE=an; nachgespielt wird im eigenen Container (deploy/pruefer.Dockerfile).
#
# Node 26 entfernt die TypeScript-Typen selbst: src/logik/*.ts laeuft ohne Bau-Schritt.
# Schreibt nirgends hin (laeuft mit read_only: true); nur /tmp waere beschreibbar.

FROM node:26-alpine AS abhaengigkeiten
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
# Nur Produktion: pg. PGlite und pglite-socket sind Pruefwerkzeug und bleiben draussen.
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

FROM node:26-alpine
ENV NODE_ENV=production \
    ABGLEICH_HOST=0.0.0.0 \
    ABGLEICH_PORT=5290
WORKDIR /app
# "type": "module" fuer src/logik/*.ts - im Repo steht es in der package.json der Wurzel.
RUN printf '{ "private": true, "type": "module" }\n' > /app/package.json
COPY --from=abhaengigkeiten /app/server/node_modules ./server/node_modules
COPY server/package.json server/abgleich-dienst.mjs server/abgleich-einrichten.mjs server/datenbank.mjs server/netz.mjs server/bestenliste.mjs server/levelmarkt.mjs server/levelmarkt-schema.mjs server/fehlerberichte.mjs server/betreiber-teil.mjs server/statistik.mjs ./server/
COPY src/logik ./src/logik
# Eigene UID statt "node" (1000): ein unprivilegierter Benutzer, der sonst niemandem gehoert.
USER 10001:10001
EXPOSE 5290
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:5290/gesund').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
# Direkt node (kein npm davor): So kommt SIGTERM beim Dienst an, und er beendet sauber.
CMD ["node", "server/abgleich-dienst.mjs"]
