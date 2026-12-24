# Abgleich-Dienst und QR-Code – was beim Bau gelernt wurde

**Stand:** 24.12.2026, Node 25.6.1, `pg` 8.23, PGlite 0.6.4, pglite-socket 0.3.5, Chrome 14x unter
Windows 11. Gehört zu [ADR 0052](../decisions/0052-weiterspielen-auf-anderen-geraeten.md).

## Postgres, PGlite und der Treiber pg

- **PGlite** (`@electric-sql/pglite`) ist Postgres selbst, nach WebAssembly übersetzt, und läuft im
  Node-Prozess, ohne Installation: `await PGlite.create(ordner)` (ohne Ordner nur im Speicher).
  Es kann alles, was der Dienst braucht – `ON CONFLICT`, `DELETE … RETURNING`, `FOR UPDATE`,
  `pg_advisory_xact_lock` – hier nachgeprüft mit `npm run dienst:pruefen`.
  Quelle: <https://pglite.dev/docs/>
- PGlite hat **nur eine Verbindung**. Zwei Transaktionen gleichzeitig darf man ihm nicht geben;
  `server/datenbank.mjs` stellt alle Anfragen hintereinander. Dass Zeilensperren zwischen zwei
  Verbindungen wirken, prüft darum nur ein echtes Postgres.
- PGlite antwortet mit `affectedRows`, `pg` mit `rowCount`. `datenbank.mjs` gleicht das an.
- **pglite-socket** (`@electric-sql/pglite-socket`): `new PGLiteSocketServer({ db, port, host })`
  spricht das Postgres-Protokoll; `getServerConn()` gibt `host:port`. So läuft der Treiber `pg`
  gegen PGlite – derselbe Weg wie im Container. Quelle: <https://pglite.dev/docs/pglite-socket>
- **`bigint` kommt aus `pg` als Text**, weil 64 Bit nicht in eine JavaScript-Zahl passen.
  `pg.types.setTypeParser(20, Number)` macht Zahlen daraus; für Millisekunden reicht das bis weit
  über jedes Spielende. In PGlite dasselbe über `parsers: { 20: … }`.
  Quelle: <https://node-postgres.com/features/types>
- Ein eigenes Schema je Prüflauf über `options: "-c search_path=…"` im Pool. **Ungeprüft** gegen
  ein echtes Postgres (hier keines da); die Prüfung mit `DATABASE_URL` zeigt es.
- **Postgres überschreibt Gelöschtes nicht sofort** (MVCC): Die Zeile ist für Abfragen weg, liegt
  aber in der Datei, bis `VACUUM` den Platz wieder vergibt, und steht im WAL. Ein
  `secure_delete` wie bei SQLite gibt es nicht. Quelle:
  <https://www.postgresql.org/docs/current/routine-vacuuming.html>

## Container

- **Build-Kontext außerhalb des Dockerfile-Ordners:** `docker build -f server/Dockerfile .` aus dem
  Wurzelordner. Mit BuildKit gilt eine `.dockerignore` **neben dem Dockerfile** mit dem Namen
  `<Dockerfile>.dockerignore` vor der im Kontext. Quelle:
  <https://docs.docker.com/build/concepts/context/#filename-and-location>. **Ungeprüft** hier: Docker
  läuft auf dieser Maschine nicht. Nachgestellt ist nur das fertige Abbild als Ordner (nur
  `npm ci --omit=dev`, Dienst gegen pglite-socket): Gesundheit und Abgleich antworten.
- **`npm` als erster Prozess reicht `SIGTERM` nicht weiter**; darum `CMD ["node", …]`.
  Das Abbild bringt den Benutzer `node` mit. Quelle:
  <https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md>
- Node beendet sauber mit `server.close()` (nimmt nichts Neues an, wartet auf laufende Anfragen);
  `closeIdleConnections()` löst wartende Keep-Alive-Verbindungen, `closeAllConnections()` nach
  einer Frist alle. Quelle: <https://nodejs.org/api/http.html#serverclosecallback>
- **X-Forwarded-For** hängt jeder Proxy rechts an; links steht, was der Client selbst schreiben
  kann. Darum von rechts lesen und nur vertrauten Proxys glauben. Quelle:
  <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For>
- Kommt eine IPv4-Verbindung auf einem Dual-Stack-Socket an, steht sie als `::ffff:1.2.3.4` in
  `remoteAddress`; vor dem Vergleich mit einer Liste die Hülle abnehmen.

- **Node 26 lokal prüfen, ohne es zu installieren:** das Windows-ZIP von nodejs.org entpacken
  (Prüfsumme aus `SHASUMS256.txt`) und `node.exe` direkt aufrufen. `npm run dienst:pruefen` lief so
  auf v26.15.1 grün; die `.ts`-Dateien aus `src/logik/` laufen dort ohne Schalter.
  Quelle: <https://nodejs.org/dist/>
- Bau-Image für das Spiel: Die Kulissen schreiben Schilder in „Arial, sans-serif“; ohne Schrift im
  schlanken Debian blieben sie leer. Darum `fonts-liberation`. **Ungeprüft**, bis die CI gebaut hat.

## Auslieferung: CSP, Einbettung, CORS (ADR 0054)

- **Caddy `{$NAME:vorgabe}`:** Die Vorgabe gilt nur, wenn die Variable **fehlt**; ist sie leer
  gesetzt, bleibt sie leer. Nachgeprüft mit `caddy adapt` (2.11.9). Quelle:
  <https://caddyserver.com/docs/caddyfile/concepts> („when the environment variable is not found“)
- **Ein leeres Fenster erbt die CSP** dessen, der es öffnet (`window.open("")` +
  `document.write`). Ein `onclick` in der Druckseite liefe unter `script-src 'self'` nicht;
  ein eingeschleustes `<script>` darin wird geblockt. Nachgeprüft in Chrome. Quelle:
  <https://www.w3.org/TR/CSP3/> (Policy Container)
- **Vollbild im iframe:** Ohne `allow="fullscreen"` am iframe ist `document.fullscreenEnabled`
  falsch – das Spiel lässt es dann still weg. Mit der Erlaubnis bringt der erste Fingertipp das
  eingebettete Spiel ins Vollbild. Nachgeprüft in Chrome (kopflos). Quelle:
  <https://developer.mozilla.org/en-US/docs/Web/API/Document/fullscreenEnabled>
- **`frame-ancestors`** ersetzt `X-Frame-Options` und kennt eine Liste; `X-Frame-Options` kennt keine
  und darf darum nicht gesetzt sein. Eine verweigerte Einbettung steht in der Konsole
  („frame-ancestors“).
- **`Access-Control-Max-Age`:** Chromium merkt sich eine Vorabfrage höchstens 7200 Sekunden; mehr
  bringt dort nichts. Quelle:
  <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Max-Age>
- **CORS aus dem iframe:** Fragt das eingebettete Spiel den Dienst, ist der `Origin` der des
  iframes (games), nicht der Vereinsseite.
- **Speicher eingebettet – ungeprüft:** Chrome trennt den Speicher von iframes nach der obersten
  *Site* (Schema + registrierbare Domain). `games.fehntjer-woelfe.de` direkt und eingebettet auf
  `fehntjer-woelfe.de` hätten dieselbe oberste Site, also wohl dieselbe Ablage. Nicht in echten
  Browsern ausprobiert; Safari und Firefox haben eigene Regeln. Quelle:
  <https://developer.chrome.com/docs/privacy-sandbox/storage-partitioning/>
- **Prüfen mit zwei Hosts auf einem Rechner:** `localhost` und `127.0.0.1` sind verschiedene Sites –
  so lässt sich eine „fremde“ Seite und CORS zwischen Hosts ohne DNS nachstellen.
- **CDP und iframes anderer Hosts:** Die laufen in eigenen Prozessen und sind eigene Ziele.
  `Target.setAutoAttach` mit `flatten: true` hängt sie an; ihre Adresse steht beim Anhängen oft
  noch nicht fest und kommt mit `Target.targetInfoChanged` (dafür `Target.setDiscoverTargets`).
  `Input.dispatchTouchEvent` erzeugt Zeiger mit `pointerType: "touch"` und zählt als Tippen
  (Vollbild geht). Quelle: <https://chromedevtools.github.io/devtools-protocol/tot/Target/>
- **Vite 8 erlaubt je Projektordner nur einen Entwicklungsserver** (Fehler aus `vite:command-lock`).
  Mit und ohne `VITE_ABGLEICH_DIENST` prüft man darum nacheinander, nicht nebeneinander.

## CI

- **Environments mit Pflicht-Prüfern** halten einen Job an, bis jemand freigibt; ohne Prüfer läuft
  er sofort. Der Pflicht-Prüfer wird in den Einstellungen des Repos eingetragen, nicht im Workflow.
  Quelle:
  <https://docs.github.com/en/actions/deployment/targeting-different-environments/using-environments-for-deployment>
- `schedule` läuft nur auf dem Standard-Branch.

## Git Bash: `/api` wird zum Windows-Pfad

- In Git Bash wird aus `VITE_ABGLEICH_DIENST=/api npx vite` der Wert `C:/Program Files/Git/api`:
  MSYS wandelt Argumente und Umgebungsvariablen, die wie Unix-Pfade aussehen, für
  Windows-Programme um. `MSYS_NO_PATHCONV=1` davor schaltet das ab. In PowerShell und unter
  Linux tritt es nicht auf. Quelle: <https://www.msys2.org/docs/filesystem-paths/>

## node:sqlite (so gebaut, bevor der Dienst auf Postgres ging)

- In Node 25 eingebaut (`import { DatabaseSync } from "node:sqlite"`), synchron, ohne Paket. Gibt
  beim ersten Laden eine `ExperimentalWarning` aus; `node --no-warnings=ExperimentalWarning`
  schweigt sie weg, ohne andere Warnungen zu verschlucken.
- Zeilen kommen als Objekte ohne Prototyp (`[Object: null prototype]`) – für `JSON.stringify` und
  Feldzugriff egal, für `assert.deepEqual` gegen ein normales Objekt nicht.
- Ein gelöschter Datensatz steht ohne weiteres noch in der Datei (freie Seiten).
  `PRAGMA secure_delete = ON` überschreibt ihn; `werkzeug/dienst-pruefen.mjs` prüft das, indem es den
  Namen vor und nach dem Löschen in den Rohbytes der Datei sucht.

## Node-HTTP: zu große Anfragen

- `req.destroy()` beim Überschreiten der Größe schließt den Socket, bevor eine Antwort rausgeht:
  `fetch` meldet dann nur „other side closed“ statt 413. Besser: sofort mit 413 antworten, den Rest
  des Körpers verwerfen und erst bei sehr viel mehr (16-fach) die Verbindung kappen.
- Node-Skripte können `src/logik/*.ts` direkt importieren (Typen werden gestrippt), solange die
  Logikdateien einander mit `.ts`-Endung importieren. So teilt der Dienst die Zusammenführung mit
  dem Spiel, ohne Bau-Schritt.

## Browser

- **`BarcodeDetector`** gibt es in Chrome unter Windows **nicht** (auch kopflos: `"BarcodeDetector"
  in window` ist `false`), wohl aber in Chrome auf Android und macOS; Safari nur hinter einem
  Schalter. Darum ist die Kamera im Spiel eine Zugabe, das Tippen der Weg. Wer die Karte mit der
  Kamera-App des Handys scannt, braucht ihn ohnehin nicht: Der QR-Code ist ein Link.
- **Ein Link mit `#…` auf dieselbe Seite lädt nicht neu**, wenn sie im Tab schon offen ist – auch
  nicht über CDP `Page.navigate`. Das Spiel hört darum zusätzlich auf `hashchange`.
- **Das Geheimnis hinter `#`:** Der Teil nach `#` geht nie an einen Webserver und steht in keinem
  Serverprotokoll. Das Spiel nimmt ihn mit `history.replaceState` sofort aus der Adresszeile.
- **Druckfenster:** `window.open` muss im Augenblick des Tippens laufen, sonst blockt der Browser.
  Ein Phaser-Knopf (Loslassen) reicht dafür. Der Inhalt kommt danach mit `document.write`, wenn
  `renderer.snapshotArea` das Bild geliefert hat (ein Bild später).
- `Content-Type: application/json` löst eine CORS-Vorabfrage (`OPTIONS`) aus; der Dienst muss sie
  beantworten, sonst kommt die eigentliche Anfrage nie an.

## QR-Code selbst bauen

Für einen Link von 60 bis 100 Zeichen genügt ein kleiner Ausschnitt von ISO/IEC 18004: Byte-Modus,
eine Fehlerkorrekturstufe, Version 1 bis 6. Ab Version 7 käme ein Versionsfeld dazu, ab Version 3
bei Stufe M ungleich lange Blöcke – beides fällt so weg.

| Version | Module | Datenbytes (M) | Blöcke × Korrektur | Nutzlast Byte-Modus |
|---|---|---|---|---|
| 1 | 21 | 16 | 1 × 10 | 14 |
| 2 | 25 | 28 | 1 × 16 | 26 |
| 3 | 29 | 44 | 1 × 26 | 42 |
| 4 | 33 | 64 | 2 × 18 | 62 |
| 5 | 37 | 86 | 2 × 24 | 84 |
| 6 | 41 | 108 | 4 × 16 | 106 |

Prüfwerte, gegen die sich der Kodierer testen lässt (beide in `werkzeug/qr-pruefen.mjs`):

- Korrekturbytes für „HELLO WORLD“, 1-M, Datenwörter `32 91 11 120 209 114 220 77 67 64 236 17 236 17 236 17`:
  `196 35 39 119 235 215 231 226 93 23` – <https://www.thonky.com/qr-code-tutorial/error-correction-coding>
- Formatbits Stufe M, Maske 0 bis 7: `101010000010010`, `101000100100101`, `101111001111100`,
  `101101101001011`, `100010111111001`, `100000011001110`, `100111110010111`, `100101010100000` –
  <https://www.thonky.com/qr-code-tutorial/format-version-tables>

Fallstricke:

- Die Masken der Norm rechnen mit **i = Zeile, j = Spalte**. Wer `(x, y)` schreibt, muss bei
  Maske 1 (`i mod 2`), 2 (`j mod 3`) und 4 (`⌊i/2⌋ + ⌊j/3⌋`) die Achsen tauschen.
- Die Formatbits stehen zweimal, und um die Zeitleiste (Spalte und Zeile 6) herum versetzt.
  Das dunkle Modul bei (8, Größe − 8) gehört dazu.
- Die Maske hat Strafregeln (lange Läufe, 2×2-Blöcke, finderähnliche Muster, Dunkelanteil). Sie
  machen den Code leichter lesbar, nicht richtiger – ein Fehler darin bleibt unbemerkt.
- Ein selbst geschriebener Leser prüft nur, was er selbst versteht. Er rechnet hier die
  Reed-Solomon-Syndrome nach (müssen alle null sein) und liest Formatbits gegen alle 32 gültigen
  Wörter; den letzten Beweis liefert eine echte Kamera (`node werkzeug/qr-pruefen.mjs --bild` legt
  `ausgabe/qr-probe.svg` ab). **Mit einer echten Handykamera noch nicht geprüft.**
