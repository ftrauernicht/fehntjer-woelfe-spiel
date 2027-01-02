# syntax=docker/dockerfile:1
#
# DER LEITSTAND ALS IMAGE (ADR 0096) - der Verwaltungsbereich des Betreibers unter
# https://leitstand.fehntjer-woelfe.de. Ein eigener Dienst neben dem Abgleich, mit eigener
# Datenbankrolle; das Spiel weiss nichts von ihm.
#
#   docker build -f deploy/leitstand.Dockerfile -t fehntjer-woelfe-leitstand .
#
# Aus dem Wurzelordner gebaut (wie der Abgleich), weil der Leitstand Punkte und Medaillen
# mit src/logik/ rechnet - genau wie das Spiel. Was in den Kontext darf, steht in
# deploy/leitstand.Dockerfile.dockerignore.
#
# Zwei Aufrufe desselben Images im Betrieb:
#   node server/leitstand/einrichten.mjs migrieren   als Besitzer des Schemas, einmal je Start
#   node server/leitstand-dienst.mjs                 der Dienst, mit der schwaecheren Rolle
# Dazu von Hand: node server/leitstand/einrichten.mjs code | sperren --alle | status | schluessel
#
# Schreibt nirgends hin (laeuft mit read_only: true). Liest, wenn eingehaengt, die Quellkarten
# der Spielbaue (LEITSTAND_QUELLKARTEN, ausgepackt aus fehntjer-woelfe-quellkarten, ADR 0108)
# und den Schluessel fuer Namen (LEITSTAND_SIGNATUR_DATEI).

FROM node:26-alpine AS abhaengigkeiten
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

FROM node:26-alpine
ENV NODE_ENV=production \
    LEITSTAND_HOST=0.0.0.0 \
    LEITSTAND_PORT=5295
WORKDIR /app
RUN printf '{ "private": true, "type": "module" }\n' > /app/package.json
COPY --from=abhaengigkeiten /app/server/node_modules ./server/node_modules
COPY server/package.json server/leitstand-dienst.mjs server/datenbank.mjs server/levelmarkt-schema.mjs server/netz.mjs server/quellkarten.mjs ./server/
COPY server/leitstand ./server/leitstand
COPY src/logik ./src/logik
USER 10001:10001
EXPOSE 5295
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:5295/gesund').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "server/leitstand-dienst.mjs"]
