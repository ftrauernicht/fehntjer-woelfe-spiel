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
# Vorgabe: ohne Adressen - kein Abgleich, kein Online zu zweit, keine Bestenliste,
# keine einzige Anfrage ins Netz. Im Betrieb setzt die CI (images.yml, Repository-Variablen):
#   --build-arg VITE_ABGLEICH_DIENST=https://api.fehntjer-woelfe.de        (ADR 0054)
#   --build-arg VITE_TREFF_DIENST=wss://api.fehntjer-woelfe.de/treff       (ADR 0058)
#   --build-arg VITE_BESTENLISTE=an                                         (ADR 0060)
#   --build-arg VITE_MARKT=an                                               (ADR 0099)
#   --build-arg VITE_BETREIBER_SCHLUESSEL='{"1":{"x":…,"y":…}}'           (ADR 0103)
#                 oeffentlicher Schluessel des Leitstands: Namen vom Betreiber nur mit gueltiger
#                 Signatur; ohne: ungeprueft wie bisher
#
# Fuer Eltern (ADR 0070), ebenfalls aus Repository-Variablen, leer heisst "nicht da":
#   --build-arg SPIEL_BETREIBER='{"name":…,"anschrift":[…],"email":…}'    Impressum/Datenschutz;
#                 ohne: gelten die Angaben aus deploy/betreiber.json (dort Platzhalter -> keine Seiten)
#   --build-arg VITE_SPENDE_ENTWICKLUNG=https://…  --build-arg VITE_SPENDE_VEREIN=https://…
#                 ohne beide: kein Knopf "Spenden"
ARG VITE_ABGLEICH_DIENST=""
ARG VITE_TREFF_DIENST=""
ARG VITE_BESTENLISTE=""
ARG VITE_MARKT=""
ARG VITE_BETREIBER_SCHLUESSEL=""
ARG SPIEL_BETREIBER=""
ARG VITE_SPENDE_ENTWICKLUNG=""
ARG VITE_SPENDE_VEREIN=""
RUN VITE_ABGLEICH_DIENST="$VITE_ABGLEICH_DIENST" VITE_TREFF_DIENST="$VITE_TREFF_DIENST" \
    VITE_BESTENLISTE="$VITE_BESTENLISTE" VITE_MARKT="$VITE_MARKT" SPIEL_BETREIBER="$SPIEL_BETREIBER" \
    VITE_BETREIBER_SCHLUESSEL="$VITE_BETREIBER_SCHLUESSEL" \
    VITE_SPENDE_ENTWICKLUNG="$VITE_SPENDE_ENTWICKLUNG" VITE_SPENDE_VEREIN="$VITE_SPENDE_VEREIN" \
    npm run spiel:bauen

# --- Quellkarten (ADR 0088) ----------------------------------------------------
# Nicht im Image: Der Bau legt sie neben ausgabe/spiel (werkzeug/quellkarten-vite.mjs).
# images.yml baut diesen Abschnitt mit --target quellkarten aus DEMSELBEN Bau (gleiche
# Schichten aus dem Zwischenspeicher) und veroeffentlicht ihn als eigenes Image
# fehntjer-woelfe-quellkarten:<tag> (nur /assets/*.js.map, nie gestartet; der Server packt
# es fuer den Leitstand aus, ADR 0108), dazu als Artefakt. Steht vor dem letzten
# Abschnitt, damit das ausgelieferte Image weiter der Vorgabe-Abschnitt ist.
FROM scratch AS quellkarten
COPY --from=bau /bau/ausgabe/quellkarten /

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
