# 0054 — Spiel und Abgleich im eigenen Betrieb statt Vercel: zwei Images, zwei Hosts, zwei Phasen

- **Status:** Angenommen (Images, Auslieferung und CI gebaut; Betrieb erst nach Freigabe des
  Betreibers, Phase 2 erst nach der Rechtsklärung aus 0052). Phase 1 läuft seit 24.12.2026;
  **Phase 2 läuft seit 25.12.2026 als Proof of Concept**, vor der Rechtsklärung:
  [0064](0064-online-funktionen-als-poc-im-betrieb.md).
- **Datum:** 2026-12-24
- **Ersetzt:** den Vercel-Teil von [0004](0004-offline-zuerst-backend-spaeter.md) („Das Spiel-Bündel
  selbst bleibt auf Vercel“). Offline zuerst, Daten auf dem eigenen Server und ein
  eigener Host `api.fehntjer-woelfe.de` bleiben.
- **Ergänzt:** [0052](0052-weiterspielen-auf-anderen-geraeten.md) (Abgleich-Dienst)
- **Teilweise ersetzt durch:** [0062](0062-betrieb-folgt-main.md) (`:betrieb` folgt main)
- **Ergänzt durch:** [0064](0064-online-funktionen-als-poc-im-betrieb.md) (Phase 2 als PoC, mit Treff und Prüfer)
- **Betrifft:** `deploy/`, `server/Dockerfile`, `.github/workflows/images.yml`,
  `src/spiel/karte-druck.ts`, `vite.config.ts`

## Kontext

Der Betreiber hat am 24.12.2026 entschieden: Das Spiel kommt **ebenfalls auf den eigenen Server
des Betreibers in Deutschland**, neben den Abgleich-Dienst; die Daten liegen in einem eigenen
Postgres-Container.
Dabei gilt:

- **Zwei Hosts:** das Spiel unter `https://games.fehntjer-woelfe.de`, der Dienst unter
  `https://api.fehntjer-woelfe.de`.
- **Einbettung:** Die Vereinsseite `https://fehntjer-woelfe.de` soll das Spiel später als iframe
  zeigen.
- **Zwei Phasen:** Phase 1 geht **vor** der Rechtsklärung online – ohne Dienstadresse, also ohne
  Weiterspielen auf anderen Geräten, ohne Knöpfe dafür, ohne eine einzige Anfrage ins Netz.
  Phase 2 schaltet den Abgleich ein, wenn Rechtsgrundlage und Texte stehen (0052).

Der Betrieb des Servers ist nicht Teil dieses Repos; das Spiel-Repo liefert die beiden Images
und muss in ihnen funktionieren. Vorgaben dafür: ein vorgeschalteter Reverse Proxy für TLS;
beide Container als eigene, unprivilegierte Benutzer mit schreibgeschütztem Dateisystem und nur
`/tmp` beschreibbar; Postgres 18; Images aus GHCR, im Betrieb mit dem Tag `:betrieb`.

## Entscheidung

1. **Zwei Images aus diesem Repo**, beide aus dem Wurzelordner gebaut, beide mit **Node 26 LTS**
   (Node 25 ist seit dem 01.06.2026 ohne Sicherheitsversorgung):
   - `ghcr.io/ftrauernicht/fehntjer-woelfe-abgleich` aus `server/Dockerfile` (0052, Punkt 10):
     `node:26-alpine`, nur `server/` und `src/logik/`, nur `pg`, als eigener unprivilegierter Benutzer.
   - `ghcr.io/ftrauernicht/fehntjer-woelfe-spiel` aus `deploy/spiel.Dockerfile`: gebaut in
     `node:26-trixie-slim` mit `npm ci` und `npm run spiel:bauen`; ausgeliefert von
     `caddy:2-alpine` auf `:8080` als eigener unprivilegierter Benutzer, ohne Admin-API, ohne gespeicherte Konfiguration
     (`deploy/Caddyfile`).
2. **Phase 1 und Phase 2 unterscheidet allein der Bau.** Das Spiel-Image nimmt
   `VITE_ABGLEICH_DIENST` als Build-Argument, Voreinstellung leer (Phase 1). Für Phase 2 setzt man
   in den Actions-Variablen des Repos `ABGLEICH_DIENST=https://api.fehntjer-woelfe.de`; der
   nächste Bau enthält dann den Abgleich. Ohne Adresse bleibt alles wie in 0052, Punkt 7: keine
   Knöpfe, kein Text dazu, keine Anfrage – auch wenn auf einem Gerät der Schalter schon an ist.
3. **Der Dienst hat einen eigenen Host** und seine Wege direkt darunter (`/profil/…`, `/gesund`);
   ein Präfix bleibt mit `ABGLEICH_PFAD` einstellbar, Voreinstellung leer. Weil das Spiel von einem
   anderen Host fragt, braucht der Dienst **CORS** (0052, Punkt 12):
   `ABGLEICH_HERKUNFT=https://games.fehntjer-woelfe.de` – auch eingebettet, denn dann fragt der
   iframe, und der kommt von games.
4. **Der Link auf der Spielerkarte zeigt auf das Spiel**, nicht auf den Dienst: Er wird aus
   `location.origin` des Spiels gebaut, auch eingebettet (dort ist es die Adresse des iframes).
5. **Zwischenspeicher:** Dateien mit Hash im Namen (`assets/`) ein Jahr `immutable`; alles andere
   (`index.html`, Manifest, Atlas-Bilder und -JSON ohne Hash) `no-cache` – jedes Mal nachfragen,
   dank ETag meist nur „304“. Ein kurzes `max-age` für den Atlas hätte Code und Atlas für einige
   Minuten auseinanderlaufen lassen können. Kompression `zstd`/`gzip`.
6. **Content-Security-Policy** im Spiel-Image:
   - `script-src 'self'`: Skripte nur aus Dateien, kein `eval`, nichts Eingebettetes;
   - `style-src` auch eingebettet (index.html, Druckseite, Phaser);
   - `img-src` auch `data:`/`blob:` (Phaser-Grundtexturen, Spielbild der Druckseite);
   - `media-src blob:` für das Kamerabild;
   - `connect-src 'self' https://api.fehntjer-woelfe.de`;
   - `frame-ancestors 'self' https://fehntjer-woelfe.de https://www.fehntjer-woelfe.de`.

   Dienst und Einbettende stellt der Betrieb beim Start des Containers ein: `SPIEL_DIENST`
   (`connect-src`; leer heißt nur `'self'`, Phase 1) und `SPIEL_EINBETTEN` (`frame-ancestors`
   neben `'self'`). Die Vorgaben im Caddyfile gelten nur, wenn eine Variable ganz fehlt. Der
   vorgeschaltete Proxy setzt **keine** CSP, sie würde die des Images ersetzen. Kein
   `X-Frame-Options`, es verböte die Einbettung. Dazu `Permissions-Policy: camera=(self)`.
7. **Eingebettet:** Die Vereinsseite setzt `allow="fullscreen; camera"` am iframe, wenn das Spiel
   dort Vollbild und das Lesen der Spielerkarte können soll. Ohne die Erlaubnis meldet der Browser
   `document.fullscreenEnabled = false`; das Spiel zeigt dann keinen Vollbild-Knopf und verzichtet
   beim ersten Fingertipp still (`src/spiel/vollbild.ts`, unverändert).
8. **Die Druckseite hat kein Skript in sich.** Ein leeres Fenster, das das Spiel öffnet und
   beschreibt, erbt dessen CSP; ein `onclick` darin liefe nicht. Den Knopf „Drucken“ verdrahtet
   darum `karteDrucken` von außen.
9. **CI** (`.github/workflows/images.yml`; die Test-Gates des Repos stehen getrennt in `ci.yml`):
   - jeder Push auf `main` oder einen Arbeitszweig: Prüfung des Dienstes (PGlite, über den Draht und
     gegen ein echtes **Postgres 18** als Service-Container), dann beide Images als `:<commit>`;
   - `:betrieb` setzt nur der Job `freigeben` im Environment `betrieb`, nur von `main`: bei jedem
     Push auf `main` ([0062](0062-betrieb-folgt-main.md)), von Hand („Run workflow“, ein Commit von
     `main`, zum Zurücksetzen) oder montags nach dem Neubau des freigegebenen
     Stands mit frischen Basis-Images (`:<commit>-<datum>`). Erst werden beide Quell-Tags geprüft,
     dann beide gesetzt. Von Arbeitszweigen gibt es nur `:<commit>`, nie `:betrieb`;
   - Actions per Commit-SHA gepinnt, `permissions` je Job so klein wie möglich, GHCR über
     `GITHUB_TOKEN`, keine Geheimnisse im Repo. Die Pakete sind öffentlich.
10. **Geprüft ohne Docker** mit `werkzeug/auslieferung-pruefen.mjs --phase 1|2`: der Bau hinter dem
    echten `deploy/Caddyfile` (lokales Caddy), der Dienst auf einem zweiten Host, eine
    Vereinsseite, die das Spiel zweimal einbettet (mit und ohne `allow="fullscreen"`), eine
    fremde Seite, die es nicht darf, ein kopfloser Chrome mit künstlicher Kamera. Dazu prüfen
    `menue-pruefen` und `profile-pruefen` gegen einen Entwicklungsserver ohne
    `VITE_ABGLEICH_DIENST`, dass Phase 1 keine Knöpfe dafür zeigt.

## Verworfene Alternativen

- **Spiel weiter auf Vercel (0004):** zweiter Anbieter in der Kette, und das Spiel holte seinen Code
  von woanders als seine Daten. Der Betreiber will beides auf eigenem Blech. Preview-Adressen je
  Push entfallen damit; zum Testen am Handy bleibt der Entwicklungsserver mit `--host`.
- **Ein Host mit `/api/` (so gebaut, bevor die Hosts feststanden):** spart CORS, aber die
  Vereinsseite bettet das Spiel ohnehin von einem anderen Host ein, und ein eigener Host für den
  Dienst lässt sich getrennt begrenzen, überwachen und abschalten.
- **CORS mit `*`:** Jede Seite im Netz könnte dann mit dem Browser eines Kindes den Dienst fragen.
  Ein Platzhalter für Subdomains ebenso wenig: Die Liste ist kurz und bekannt.
- **Spiel und Dienst in einem Image:** ein Prozess, der statische Dateien ausliefert und an der
  Datenbank hängt; ein Fehler im einen träfe das andere, und das Spiel-Image bräuchte Node.
- **Das Spiel direkt vom Reverse Proxy ausliefern:** Dann lägen gebaute Dateien auf dem Server statt
  in einem versionierten Image, und jeder Stand wäre ein Kopiervorgang statt eines Tags.
- **Phase 1 mit Dienstadresse und ausgeschaltetem Schalter:** Der Schalter liegt beim Gerät; ein
  Erwachsener könnte ihn einschalten, bevor die Rechtsfrage geklärt ist. Ohne Adresse im Bau
  gibt es den Weg gar nicht.
- **Alpine für den Bau des Spiels:** sharp und resvg brauchten dort eigene Binärdateien für musl;
  Debian slim nimmt die fertigen.
- **`:betrieb` bei jedem Push auf main:** Dann käme jede Änderung ohne Blick eines Menschen zu
  den Kindern. *Ersetzt durch [0062](0062-betrieb-folgt-main.md): Seit main nur per Pull Request
  mit allen Prüfungen geändert wird, liegt dieser Blick vor dem Merge.*
- **`'unsafe-inline'` für Skripte, um das `onclick` der Druckseite zu retten:** öffnet die ganze
  Seite für eingeschleuste Skripte – für einen einzigen Knopf.

## Konsequenzen

- Lokal: `VITE_ABGLEICH_DIENST=/api` vor `vite` (in Git Bash mit `MSYS_NO_PATHCONV=1`); Vite
  reicht `/api/…` ohne Präfix an den lokalen Dienst weiter, so braucht es lokal kein CORS.
- `docker build` läuft auf dem Entwicklungsrechner nicht (Docker Desktop aus); gebaut werden die
  Images in der CI. Die Bauschritte des Spiels (`kulisse`, `atlas`) laufen dort unter Linux;
  Schilder in den Kulissen brauchen eine Schrift (Liberation Sans im Bau-Image).
- Ein neues Skript, das das Spiel einbettet oder nachlädt, braucht eine Zeile in der CSP; ein
  neuer Weg zu einem fremden Host ebenso. `werkzeug/auslieferung-pruefen.mjs` meldet es.
- Einmalig in den Einstellungen des Repos (nicht im Code): das Environment `betrieb` anlegen, nur
  für geschützte Zweige (ohne Pflicht-Prüfer, [0062](0062-betrieb-folgt-main.md)); die beiden GHCR-Pakete
  nach dem ersten Lauf auf öffentlich stellen; für Phase 2 die Variable `ABGLEICH_DIENST`.
- Im Betrieb: `ABGLEICH_HERKUNFT=https://games.fehntjer-woelfe.de`, `ABGLEICH_PFAD` leer,
  Gesundheitsprüfung auf `/gesund`.
- Als Erstes braucht Phase 1 ein Spiel-Image ohne Dienstadresse: Der Push auf `main` baut es als
  `:<commit>` und setzt danach `:betrieb` ([0062](0062-betrieb-folgt-main.md)).
- **Offene Frage für später: Speicher eingebettet.** Browser trennen den Speicher eines iframes
  nach der obersten Seite. Dann hätte das Spiel auf der Vereinsseite womöglich eigene Profile,
  getrennt von denen bei direktem Aufruf von games. Nach den Regeln, wie sie hier gelesen wurden,
  zählt dabei die „Site“ (`fehntjer-woelfe.de`), und die ist in beiden Fällen dieselbe – dann
  wäre es *eine* Ablage. Ungeprüft. Zu klären in echten Browsern (Chrome, Safari, Firefox), bevor
  die Vereinsseite einbettet; im Zweifel hilft „Weiterspielen“ (Phase 2) über die Spielerkarte.
- Offen: Rechtsgrundlage und Texte (0052), DNS beim Betreiber.

## Nachtrag 25.12.2026: Phase 2 läuft

Phase 2 ist seit dem 25.12.2026 als Proof of Concept in Betrieb
([0064](0064-online-funktionen-als-poc-im-betrieb.md)). Gegenüber dem Plan oben gibt es mehr als
zwei Images: Zu Spiel und Abgleich kommen der Treff ([0058](0058-online-koop-eingabe-gleichlauf.md))
und der Prüfer ([0060](0060-weltweite-bestenliste.md)); die CI baut alle vier. Der Treff läuft
unter demselben Host wie der Dienst, als `wss://api.fehntjer-woelfe.de/treff`. Das Spiel ist mit
`VITE_ABGLEICH_DIENST`, `VITE_TREFF_DIENST` und `VITE_BESTENLISTE` aus den gleichnamigen
Repository-Variablen gebaut; `SPIEL_DIENST` erlaubt in der CSP `https` und `wss` zu `api`.
Rechtsgrundlage und Texte stehen noch aus.
