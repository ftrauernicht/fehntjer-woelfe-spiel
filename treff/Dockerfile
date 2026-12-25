# syntax=docker/dockerfile:1
#
# DER TREFF ALS IMAGE (ADR 0058): vermittelt "Online zu zweit".
#
# Gebaut wird aus dem WURZELORDNER des Repos, weil der Treff das Protokoll aus
# src/logik/ mit dem Spiel teilt (dieselbe Pruefung der Nachrichten auf beiden Seiten):
#
#   docker build -f treff/Dockerfile -t fehntjer-woelfe-treff .
#
# Was in den Build-Kontext darf, steht in treff/Dockerfile.dockerignore: nur
# treff/ und src/logik/.
#
# Speichert nichts und schreibt nirgends hin (laeuft mit read_only: true). Im
# Betrieb kommen TREFF_HERKUNFT, TREFF_PFAD und TREFF_VERTRAUTER_PROXY aus der
# Umgebung des Containers (treff/treff.mjs).
#
# Node 26 entfernt die TypeScript-Typen selbst: src/logik/*.ts laeuft ohne Bau-Schritt.

FROM node:26-alpine AS abhaengigkeiten
WORKDIR /app/treff
COPY treff/package.json treff/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

FROM node:26-alpine
ENV NODE_ENV=production \
    TREFF_HOST=0.0.0.0 \
    TREFF_PORT=8797
WORKDIR /app
# "type": "module" fuer src/logik/*.ts - im Repo steht es in der package.json der Wurzel.
RUN printf '{ "private": true, "type": "module" }\n' > /app/package.json
COPY --from=abhaengigkeiten /app/treff/node_modules ./treff/node_modules
COPY treff/package.json treff/treff.mjs ./treff/
COPY src/logik ./src/logik
# Eigene UID statt "node" (1000): ein unprivilegierter Benutzer, der sonst niemandem gehoert.
USER 10001:10001
EXPOSE 8797
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:8797/gesund').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
# Direkt node (kein npm davor): So kommt SIGTERM beim Treff an, und er schliesst alle Raeume sauber.
CMD ["node", "treff/treff.mjs"]
