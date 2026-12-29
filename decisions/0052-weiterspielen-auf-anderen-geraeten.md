# 0052 — Weiterspielen auf anderen Geräten: Abgleich-Dienst, Spielerkarte, Kurzcode

- **Status:** Angenommen für den lokalen Bau (Schritte 1 bis 3 des
  [Plans](../plaene/2026-12-24-fortschritt-auf-dem-server.md)) und als Container für den
  eigenen Server vorbereitet. Betrieb erst nach Freigabe des Betreibers und Klärung der Rechtsfragen
  (Plan, „Was vorher geklärt sein muss“). **Seit 25.12.2026 als Proof of Concept im Betrieb**,
  vor der Rechtsklärung, auf Entscheidung des Betreibers: [0064](0064-online-funktionen-als-poc-im-betrieb.md).
- **Datum:** 2026-12-24
- **Schalter geändert durch:** [0066](0066-ein-schalter-online.md) (eingeschaltet wird mit dem einen Schalter „Online“, zuerst aus)
- **Setzt um:** [Plan Fortschritt auf dem Server](../plaene/2026-12-24-fortschritt-auf-dem-server.md),
  dort „Entschieden am 24.12.2026“; [0047](0047-profile-auf-dem-geraet.md) Punkt 13
- **Ergänzt:** [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst, Backend später),
  [0047](0047-profile-auf-dem-geraet.md) (Profile auf dem Gerät)
- **Ergänzt durch:** [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) (Spiel und Dienst im eigenen Betrieb, zwei Hosts)
- **Betrifft:** `server/` (Dienst, Datenbank, Dockerfile), `vite.config.ts`, `src/logik/kopplung.ts`, `src/logik/qr.ts`, `src/spiel/abgleich-ablage.ts`,
  Hauptmenü, Einstellungen

## Kontext

Ein Kind spielt auf mehreren Geräten, zu Hause, beim Verein oder anderswo, und soll überall
seinen Stand haben. Der Name kann dafür nicht der Schlüssel
sein: Er ist weder eindeutig noch geheim. Das Spiel muss ohne Netz genauso laufen wie vorher
(0004), und solange die Rechtsfrage offen ist, darf ohne Zutun eines Erwachsenen nichts das Gerät
verlassen. Gebaut wird jetzt ohne Server und ohne echte Daten. Betrieben werden soll der Dienst
später auf dem eigenen Server des Betreibers in Deutschland als Docker-Container mit einem
eigenen Postgres-Container.

## Entscheidung

1. **Ein kleiner Node-Dienst im Repo** (`server/abgleich-dienst.mjs`, `npm run abgleich-dienst`)
   mit **Postgres** über den Treiber `pg`. Er hat ein eigenes `server/package.json`; seine
   Abhängigkeiten berühren das Spiel nicht. Er führt mit **derselben Funktion** zusammen wie das
   Spiel (`src/logik/abgleich.ts`) und prüft, was kommt, mit derselben Funktion wie das Spiel
   (`standPruefen` in `src/logik/kopplung.ts`). Das Schema legt er beim Start selbst an
   (`server/datenbank.mjs`: nummerierte Migrationen, jede einmal, unter einer Sperre).
   Gleichzeitige Abgleiche eines Profils warten über eine Zeilensperre (`FOR UPDATE`)
   aufeinander; ein Kurzcode wird mit `DELETE … RETURNING` gelesen und verbraucht in einem.
   Beim Start wartet er auf die Datenbank (Wartezeit wachsend bis 15 Sekunden), statt
   abzustürzen.
2. **Ein Profil ist beim Dienst nur ID + Geheimnis.** Das Geheimnis (128 Bit) erzeugt das Gerät
   beim ersten Abgleich; der Dienst speichert nur seinen SHA-256-Hash. Gespeichert werden je
   Profil: ID, Hash, der Stand (Name aus der Wortliste, Farbe, Bildcode, Fortschritt,
   Fanshop-Besitz) und der Zeitpunkt des letzten Abgleichs. Keine IP gespeichert (flüchtig nur für die
   Ratenbegrenzung, siehe Punkt 6), kein Gerät, kein Alter. Das
   Geheimnis liegt auf dem Gerät im Teil `abgleich` des Profils und reist nie mit (`LOKALE_TEILE`).
3. **Schnittstelle direkt unter dem Host des Dienstes** (im Betrieb
   `https://api.fehntjer-woelfe.de`, 0054): `POST /profil/abgleich` (Stand hin, zusammengeführt
   zurück; legt beim ersten Mal an), `POST /profil/kopplung` (Kurzcode), `POST /profil/koppeln`
   (Kurzcode einlösen), `POST /profil/erneuern` (neues Geheimnis, altes ungültig),
   `DELETE /profil`, `GET /gesund` (`SELECT 1`; 503, wenn die Datenbank nicht antwortet). Ein
   Präfix davor ist mit `ABGLEICH_PFAD` einstellbar, Voreinstellung leer: Ein eigener Host
   braucht keins. Mit Präfix gilt jeder Weg auch ohne (falls ein Proxy es abschneidet).
4. **Zwei Wege aufs neue Gerät:**
   - **Spielerkarte:** ein Link `…#koppeln=<id>.<geheimnis>` als QR-Code. Hinter `#`, damit das
     Geheimnis nie an einen Webserver geht; das Spiel nimmt es sofort aus der Adresszeile. Er gilt,
     bis die Karte erneuert wird. Druckbar über eine eigene HTML-Druckansicht.
   - **Kurzcode:** acht Bildzeichen aus sechzehn (32 Bit), vom Dienst vergeben, **10 Minuten**
     gültig, **einmal** einlösbar, je Profil gilt nur der jüngste. Der Dienst speichert nur den
     Hash des Codes; das Geheimnis liegt bis zum Einlösen mit einem Schlüssel aus dem Code
     verschlüsselt (AES-256-GCM).
5. **Der QR-Code ist selbst gebaut** (`src/logik/qr.ts`): nur Byte-Modus, nur Fehlerkorrektur M,
   Version 1 bis 6. Geprüft von einem eigenen Leser, der die Norm von der anderen Seite liest
   (`werkzeug/qr-pruefen.mjs`), dazu feste Werte aus der Literatur.
6. **Schutz:** höchstens 64 KB je Stand (größer: 413, ohne zu lesen), höchstens 32 Teile, Namen
   der Teile in fester Form; 120 Anfragen je IP und Minute; 10 Einlöseversuche je IP in
   10 Minuten, 200 Fehlversuche aller zusammen in 10 Minuten. IPs nur im Speicher und nur für ihr
   Zeitfenster. Profile ohne Abgleich seit
   18 Monaten werden gelöscht (Frist vor Inbetriebnahme rechtlich prüfen). Ein gelöschtes Profil hinterlässt
   nur den Hash seiner ID, damit ein zweites Gerät es nicht beim nächsten Abgleich wieder anlegt.
7. **Im Spiel drei Riegel:** Ohne Dienstadresse beim Bauen (`VITE_ABGLEICH_DIENST`) gibt es die
   Funktion nicht, nicht einmal ihre Knöpfe, und das Spiel fragt nie ein Netz. Mit `?level=` (alle
   Messwerkzeuge und Bots) gleicht es nie ab. Und der **Schalter „Weiterspielen“ liegt hinter der
   Elternschranke und steht zuerst auf Aus**; er gilt für das Gerät, nicht für ein Profil.
8. **Abgleich still im Hintergrund:** beim Öffnen des Menüs, nach jedem gemerkten Erfolg, beim
   Profilwechsel. Kein Ladebalken, keine Fehlermeldung fürs Kind – nur eine kleine **Wolke** am
   Profilschild, solange etwas noch nicht beim Dienst ist.
9. **Bedienung:** „Ich spiele schon“ steht bei „Wer spielt?“ und auf einem frischen Gerät auf der
   Namensseite. Ist der Schalter dort noch aus, führt der Weg über die Elternschranke direkt zum
   Schalter. Die Karte mit der Kamera lesen geht nur, wo der Browser QR-Codes selbst erkennt
   (`BarcodeDetector`); sonst tippt man die Bilder. Spielerkarte, „Karte erneuern“ (Nein
   vorgewählt) und Löschen beim Dienst liegen hinter der Elternschranke. Löschen eines Profils
   löscht es auch beim Dienst; andere Geräte behalten ihre Kopie, gleichen aber nicht mehr ab.

10. **Als Container** (`server/Dockerfile`): `node:26-alpine` (Node 26 LTS; Node 25 ist seit dem
    01.06.2026 ohne Sicherheitsversorgung), läuft als eigener unprivilegierter Benutzer, schreibt nirgends hin (läuft mit
    schreibgeschütztem Dateisystem), nur Produktionsabhängigkeiten (`pg`), startet `node` direkt
    (ohne `npm` davor), damit `SIGTERM` ankommt: Der Dienst nimmt dann nichts Neues mehr an, lässt laufende Anfragen zu Ende gehen
    (höchstens 10 Sekunden) und schließt die Datenbank. Gebaut wird aus dem **Wurzelordner** des
    Repos (`docker build -f server/Dockerfile .`), weil der Dienst `src/logik/` mit dem Spiel
    teilt; `server/Dockerfile.dockerignore` lässt nur `server/` und `src/logik/` in den
    Build-Kontext. Node 26 entfernt die TypeScript-Typen selbst, ein Bau-Schritt entfällt.
11. **Einstellungen nur über Umgebungsvariablen:** die Datenbank über `PGHOST`, `PGPORT`,
    `PGDATABASE`, `PGUSER` (liest der Treiber selbst) und das Passwort aus der Datei in
    `ABGLEICH_DB_PASSWORT_DATEI` (Docker-Secret), wahlweise `DATABASE_URL`; `ABGLEICH_PORT`
    (5290), `ABGLEICH_HOST`, `ABGLEICH_PFAD` (leer), `ABGLEICH_HERKUNFT`,
    `ABGLEICH_VERTRAUTER_PROXY`.
12. **CORS, weil Spiel und Dienst verschiedene Hosts haben:** `ABGLEICH_HERKUNFT` ist eine
    kommagetrennte Liste, im Betrieb `https://games.fehntjer-woelfe.de`. Das reicht auch, wenn die
    Vereinsseite das Spiel einbettet: Die Anfragen kommen aus dem iframe, dessen Herkunft ist
    games. `https://fehntjer-woelfe.de` gehört nur dazu, wenn die Vereinsseite selbst den Dienst
    fragt. Der `Origin`-Kopf wird genau verglichen, ohne Platzhalter; eine Herkunft aus der Liste
    bekommt sich selbst zurück, nie `*`. Die Vorabfrage (`OPTIONS`) erlaubt `GET`, `POST`,
    `DELETE` und `content-type` und gilt zwei Stunden (`Access-Control-Max-Age: 7200`).
    `Vary: Origin` steht in jeder Antwort, sobald es eine Liste gibt. Leer: keine CORS-Kopfzeilen.
13. **Echte Client-IP hinter dem Proxy:** `X-Forwarded-For` zählt nur, wenn die Verbindung von
    einer Adresse aus `ABGLEICH_VERTRAUTER_PROXY` kommt (im Betrieb der vorgeschaltete Proxy;
    auch eine Liste oder IPv4-Netze), und wird von rechts gelesen bis zur ersten Adresse, die kein
    vertrauter Proxy ist – bei einem Proxy also der letzte Eintrag. Ohne die Variable glaubt der Dienst niemandem: Sonst holte sich
    jeder mit einem erfundenen Kopf eine frische Ratenbegrenzung.
14. **Geprüft ohne installiertes Postgres** mit **PGlite** (`@electric-sql/pglite`, nur
    Entwicklungsabhängigkeit in `server/`): echtes Postgres, nach WebAssembly übersetzt, im selben
    Prozess. Ein zweiter Lauf geht über den Treiber `pg` und das Postgres-Protokoll gegen PGlite
    hinter einem Socket (`@electric-sql/pglite-socket`) – also den Weg, den der Container nimmt.
    Mit den `PG*`-Variablen (oder `DATABASE_URL`) läuft dieselbe Prüfung gegen ein echtes
    Postgres, in einem eigenen Schema, das sie danach löscht – in der CI gegen Postgres 18 (0054).

## Verworfene Alternativen

- **Name + Bildcode als Schlüssel:** weder eindeutig noch geheim, 729 Möglichkeiten.
- **Ein QR-Paket aus npm:** Für einen Link von gut 80 Zeichen genügt ein kleiner, prüfbarer
  Ausschnitt der Norm; jedes Paket wäre eine Abhängigkeit mehr in einem Kinderspiel.
- **Dauerhafter Code zum Abtippen:** 26 Zeichen Geheimnis tippt kein Kind. Darum ein kurzer Code,
  der durch Ablauf, Einmaligkeit und Sperre sicher ist, und der lange nur als QR.
- **`node:sqlite` (so gebaut bis zum 24.12.2026):** keine Abhängigkeit, aber eine Datei im
  Container, die man selbst sichern muss, und keine gemeinsame Datenbank für zwei Container. Im
  Betrieb soll ein eigener Postgres-Container die Daten halten.
- **`pg-mem` für die Prüfung:** eine Nachbildung von Postgres in JavaScript, nicht Postgres
  selbst. Was der Dienst braucht (`FOR UPDATE`, `ON CONFLICT`, `DELETE … RETURNING`,
  `pg_advisory_xact_lock`), müsste sie nachgebaut haben; jede Lücke prüfte etwas anderes als den
  Betrieb. PGlite ist der Postgres-Code selbst und spricht über den Socket auch den Draht.
- **Docker-Build aus `server/` mit einer Kopie von `src/logik/`:** Die Kopie veraltet; dass Gerät
  und Dienst garantiert gleich zusammenführen, hinge dann an einem Kopierschritt.
- **E-Mail-Wiederherstellung:** am 24.12.2026 verworfen, bis sie in der Praxis gebraucht wird.
- **Schalter je Profil:** Die Einwilligung gibt ein Erwachsener für ein Gerät; je Profil hätte jedes
  Kind sie geben können.
- **Löschen auf allen Geräten:** Ein Gerät löscht nichts auf einem anderen; es verliert nur die
  Verbindung. Lieber ein Stand zu viel als einer, den jemand anderes weggenommen hat.

## Konsequenzen

- Einmal `npm install` **in `server/`** (eigenes `server/node_modules`, nicht im Repo); dann
  startet `npm run abgleich-dienst` den Dienst auf `http://127.0.0.1:5290` – ohne Datenbank-
  Variablen mit PGlite in `server/daten/pglite`. Mit `VITE_ABGLEICH_DIENST=/api` vor `vite` kennt
  das Spiel ihn; der Entwicklungsserver reicht `/api/…` ohne das Präfix an Port 5290 weiter, so
  braucht es lokal kein CORS. Der gebaute Stand ohne diese Angabe enthält die Funktion nicht
  (Phase 1, 0054).
- Geprüft wird mit `npm run dienst:pruefen` (Dienst mit zwei simulierten Geräten, gegen PGlite und
  über den Draht; QR) und `werkzeug/weiterspielen-pruefen.mjs` (drei Browser als drei Geräte,
  über die Knöpfe). Gegen echtes Postgres:
  `PGHOST=… PGUSER=… PGDATABASE=… ABGLEICH_DB_PASSWORT_DATEI=… node werkzeug/dienst-pruefen.mjs`.
- PGlite kennt nur eine Verbindung. Dass zwei Abgleiche desselben Profils über die Zeilensperre
  wirklich aufeinander warten, zeigt darum erst der Lauf gegen echtes Postgres.
- Postgres überschreibt gelöschte Zeilen nicht sofort: Aus den Tabellen sind sie weg, in den
  Dateien liegen sie, bis `VACUUM` den Platz wieder vergibt, und im WAL und in Sicherungen bis zu
  deren Ablauf. Die Löschfristen von Sicherungen gehören darum in den Betrieb des Servers.
- Ein neuer Teil eines Profils, der nur wächst, gehört in `TEIL_ART` (`abgleich.ts`); sonst gilt
  der jüngere Stand. Was auf dem Gerät bleiben muss, gehört in `LOKALE_TEILE` (`kopplung.ts`).
- Die Ratenbegrenzung lebt im Speicher des einen Prozesses. Laufen einmal zwei Container
  nebeneinander, hat jeder seine eigene; dann gehört sie in die Datenbank oder an den Proxy.
- Offen vor dem Betrieb: Rechtsgrundlage und Texte (Plan, Schritt 4). Betrieb: 0054.

## Nachtrag 25.12.2026: als Proof of Concept im Betrieb

Der Betreiber hat entschieden, Weiterspielen vor der Rechtsklärung als Proof of Concept in
Betrieb zu nehmen ([0064](0064-online-funktionen-als-poc-im-betrieb.md)). Der Dienst läuft unter
`https://api.fehntjer-woelfe.de`, das ausgelieferte Spiel ist mit dieser Adresse gebaut. Der
Schalter hinter der Elternschranke steht weiter zuerst auf Aus. Rechtsgrundlage und Texte bleiben
offen; sie sind jetzt Bedingung für das Ende des PoC statt für dessen Beginn.
