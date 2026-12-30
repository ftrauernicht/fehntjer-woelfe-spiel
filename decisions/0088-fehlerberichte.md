# 0088 — Fehlerberichte: das Spiel meldet unbehandelte Fehler selbst, an den eigenen Dienst

- **Status:** Angenommen; der Datenschutz-Teil ist vom Datenschutz-Prüfer noch zu bestätigen
- **Datum:** 2026-12-30
- **Betrifft:** `src/logik/fehlerbericht.ts`, `src/spiel/fehlerbericht.ts`, `server/fehlerberichte.mjs`,
  `werkzeug/quellkarten-vite.mjs`, `werkzeug/fehler-aufloesen.mjs`, `werkzeug/fehlerbericht-pruefen.mjs`
  (alle neu), `src/spiel/start-wache.ts`, `src/spiel/ladeanzeige.ts`, `src/spiel/szene-probe.ts`,
  `src/spiel/szene-menue.ts`, `src/logik/einstellungen.ts` (`fehlerberichte`), `server/abgleich-dienst.mjs`,
  `server/datenbank.mjs` (Migration 5), `server/Dockerfile`, `deploy/spiel.Dockerfile`, `vite.config.ts`,
  `src/datenschutz.html`, `src/impressum.html`, `werkzeug/dienst-pruefen.mjs`, `.github/workflows/ci.yml`,
  `.github/workflows/images.yml`
- **Ändert:** aus [0056](0056-laden-in-paketen-webp-fingerabdruck.md), Nachtrag vom 30.12.2026, die
  verworfene Alternative „Den Fehlercode an einen Server schicken“; aus
  [0066](0066-ein-schalter-online.md) die Aussage, dass mit „Online“ aus nichts ins Internet geht
  (gilt jetzt für alles außer Fehlerberichten, die einen eigenen Schalter haben)
- **Hält fest an:** [0003](0003-keine-werbung-sondern-spenden.md) (kein Analytics, kein fremdes SDK),
  [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst: ohne Netz geht nichts raus, nichts
  wartet), [0052](0052-weiterspielen-auf-anderen-geraeten.md) und
  [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) (ein eigener Dienst, eigener Betrieb),
  der Elternschranke aus [0065](0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md)

## Kontext

Am 30.12.2026 blieb das Spiel auf einem Kinder-Tablet bei „100 %“ stehen. Die Ursache trat nur im
gebauten Spiel auf und nur bei Profilen mit eigenem Look: Das Vorausholen im Menü rief an einem
Mitschreiber, der kein echter Phaser-Lader ist, `addFile` auf. Im Entwicklungsserver lief derselbe
Code durch. Gefunden wurde der Fehler nur, weil der Fehlercode der neuen Startwache (0056, Nachtrag)
abfotografiert und weitergegeben wurde. Im Bau vor der Korrektur nachgestellt, lautet die Stelle
`index-….js:4001:7854`; mit der Quellkarte dieses Baus zeigt sie auf `karteLaden` in
`src/spiel/wolf-look.ts`.

Solche Fehler sollen künftig von selbst ankommen. Die Nutzer sind Kinder, also datensparsam und
ohne fremden Dienst. Der Betreiber hat entschieden:

- ein eigener Endpunkt, kein Sentry oder anderer Dritter;
- keine Personendaten;
- Aufbewahrung 90 Tage, damit sich Fehler gesammelt abarbeiten lassen;
- ein Schalter im Elternbereich, zuerst **an**.

## Entscheidung

1. **Was gemeldet wird.** Die Startwache meldet jeden unbehandelten Fehler aus dem eigenen Code,
   nicht nur beim Start: `error`-Ereignisse (auch Fehler in Szenen, sie laufen durch die
   Spielschleife), abgelehnte Promises mit eigener Stelle im Stapel, einen WebGL-Kontext, der nicht
   binnen 3 s zurückkommt, und die Zeitgrenzen der Ladeanzeige (ein Start, der still hängt, wirft
   oft nichts). Fehler fremder Skripte, etwa von Erweiterungen, bleiben auf dem Gerät.

2. **Was ein Bericht enthält** (`src/logik/fehlerbericht.ts`, Fassung 1), sonst nichts:
   Art, Fehlertext (erste Zeile, höchstens 160 Zeichen, ohne Adressen, Pfade, Abfragen, E-Mail-
   Adressen, den Inhalt von Anführungszeichen, Kennungen aus Buchstaben und Ziffern und ohne die
   Namen der Profile auf dem Gerät), Datei:Zeile:Spalte im gebauten Code, die obersten fünf
   Stellen des Stapels (je nur Dateiname und Stelle), Szene und Zustand (`data-spiel`), Levelname
   und Spielart (allein, zu zweit, online), Stand und Baukennung, Zeichenweg mit
   `MAX_TEXTURE_SIZE`, die Speicherstufe aus `navigator.deviceMemory`, Browserfamilie mit
   Hauptversion und ob es eine Android-WebView ist. **Nie** Profil-ID, Name, Spielstand, eine
   Geräte-ID, Cookies oder die Adresse der Seite.

3. **Wann gesendet wird.** Nur in einem Bau mit `VITE_ABGLEICH_DIENST` (dieselbe Adresse wie
   Weiterspielen und Bestenliste), nicht in der Prüfseite der Bestenliste (`--mode pruefen`),
   nicht im Entwicklungsserver und nicht beim Direktstart mit `?level=`, den alle Messwerkzeuge
   und Bots benutzen. `?fehlerberichte=senden` hebt nur diese beiden letzten Riegel auf, für
   Prüfungen. Dazu muss der Schalter an und der Browser online sein. Derselbe Fehler geht je
   Seitenaufruf einmal raus, von einem Gerät höchstens fünf Berichte am Tag. Der Zähler liegt im
   localStorage unter `fehntjer-woelfe:fehlerberichte`, nur Tag und Zahl, nicht im Profil. Lässt
   sich nichts merken, geht nichts raus. Offline wird nichts gemerkt und nichts nachgeschickt.

4. **Wie gesendet wird.** `fetch` mit `keepalive`, `no-cors`, ohne Cookies, ohne Referrer, als
   `text/plain`: Dann braucht der Dienst auf dem anderen Host keine CORS-Vorabfrage, und die CSP
   (`connect-src` mit dem Dienst, `deploy/Caddyfile`) lässt es schon zu. Ohne `fetch` der Beacon.
   Ein Fehler beim Senden wird geschluckt.

5. **Der Schalter.** Zahnrad → Für Erwachsene → **Fehlerberichte**: „Fehlerberichte senden“ mit
   „✓ An“ und „Aus“, darunter ein Satz für Eltern, ohne Fachwörter. Zuerst an
   (`einstellungen.fehlerberichte`, ein Feld mehr ohne neue Version; fehlt es, gilt an). Nur in
   einem Bau, der senden kann. „Für Erwachsene“ hat damit bis zu fünf Zeilen und rückt dafür enger.

6. **Der Dienst** (`server/fehlerberichte.mjs`):
   - `POST /fehler`: höchstens 4 KB, geprüft mit derselben Funktion wie im Spiel
     (`berichtPruefen`), unbekannte Felder fallen weg, der Text wird noch einmal gesäubert.
     Gebremst je Verbindung (10 in 10 Minuten) und gesamt (300 je Minute). Die Verbindung kennt
     der Dienst dafür nur als HMAC der Adresse mit einem Salz, das im Speicher liegt und täglich
     wechselt; die allgemeine Bremse je IP gilt für diese Wege nicht. Nichts davon wird geloggt.
   - Gespeichert wird **zusammengefasst** (Migration 5, Tabelle `fehler_bericht`): Schlüssel ist
     SHA-256 aus dem Fehlertext (klein, Zahlen gleich gemacht), Datei:Stelle und Stand; dazu
     Anzahl, erstes und letztes Auftreten, die geprüften Felder des ersten Berichts und Zähler je
     Browser mit Hauptversion und je Zeichenweg (höchstens 24 Schlüssel, dann „andere“). Höchstens
     5000 Einträge; ein neuer Fehler darüber wird nicht angelegt, ein bekannter weiter gezählt.
   - Gelöscht wird 90 Tage nach dem letzten Auftreten: beim Start, stündlich mit dem Dienst und
     höchstens stündlich beim Schreiben.
   - `GET /fehler/uebersicht`: nur mit `Authorization: Bearer <FEHLER_LESEN_TOKEN>` (oder
     `FEHLER_LESEN_TOKEN_DATEI`), mindestens 24 Zeichen; fehlt die Variable, gibt es den Weg nicht.
     Falsche Token sind je Verbindung begrenzt. Liefert die Liste nach letztem Auftreten mit „neu“
     (zuerst nach `?seit=`, Vorgabe 24 h), `?stand=` für Baue ab einem Stand und mit
     `?nur=zaehlung` nur die Zählung (Einträge, neu, letzte 24 h, neu in 24 h, Meldungen) für einen
     Überwachungs-Check. Der Token steht nie im Code, in einer Antwort oder im Log.

7. **Lesbare Stellen.** Vite baut Quellkarten `hidden` (ohne `sourceMappingURL`).
   `werkzeug/quellkarten-vite.mjs` legt sie nach dem Bau neben ihn (`ausgabe/quellkarten`), nicht
   hinein: nicht im Image, nicht hinter Caddy, nicht in der Liste des Service Workers.
   `images.yml` holt sie mit `--target quellkarten` aus demselben Docker-Bau, prüft, dass zu jeder
   Code-Datei im Image ihre Karte da ist, und lädt sie als Artefakt `quellkarten-<tag>` hoch,
   90 Tage. `werkzeug/fehler-aufloesen.mjs` nimmt einen Fehlercode oder Stellen und gibt
   Quelldatei, Zeile und die umgebende Funktion aus, ohne Abhängigkeiten (`node:module`).

8. **Datenschutz.** `src/datenschutz.html` bekommt einen Abschnitt „Fehlerberichte“: welche
   Felder, Zweck Fehlerbehebung, Rechtsgrundlage berechtigtes Interesse (Art. 6 Abs. 1 lit. f
   DSGVO), 90 Tage, abschaltbar im Elternbereich, keine Weitergabe. **Vom Datenschutz-Prüfer noch
   zu bestätigen**, wie die übrigen offenen Punkte der Seite (0070).

## Begründung

- **Eigener Dienst statt Dritter.** Ein Fehlerdienst eines Anbieters bringt ein SDK ins Spiel,
  schickt an einen fremden Host und sammelt mehr, als hier gebraucht wird. Der Abgleich-Dienst
  läuft schon, hat eine Datenbank, eine CSP-Freigabe und eine Prüfung gegen echtes Postgres.
- **Zusammengefasst statt jeder Bericht.** Für die Fehlersuche zählt, welcher Fehler wie oft auf
  welchen Browsern auftritt. Einzelne Berichte mit Zeitpunkt wären über die Zeit ein Muster je
  Gerät; ein Eintrag je Fehler ist es nicht.
- **Zuerst an.** Ein Schalter, der zuerst aus steht, wird selten eingeschaltet; die Fehler, um die
  es geht, treten auf den Geräten auf, die niemand dafür einrichtet. Weil kein Personenbezug
  entsteht, trägt das berechtigte Interesse (vorbehaltlich der Prüfung).
- **Eigener Schalter statt „Online“.** „Online“ ist zuerst aus (0066), und auf vielen Geräten
  bleibt es dabei. Hinge der Bericht daran, kämen gerade die Fehler auf solchen Geräten nicht an.
- **text/plain und `no-cors`.** Der Dienst liegt auf einem anderen Host. Mit JSON als Inhaltstyp
  bräuchte jeder Bericht eine Vorabfrage; ein Bericht mit Antwort, die niemand liest, braucht sie nicht.
- **HMAC mit Tagessalz für die Bremse.** Ohne irgendeine Unterscheidung der Verbindungen könnte
  ein einzelner Anschluss die Tabelle füllen. Mit dem Salz im Speicher lässt sich nach einem Tag
  nicht einmal mehr sagen, ob zwei Berichte vom selben Anschluss kamen.
- **Quellkarten als Artefakt.** Die Karten enthalten den ganzen Quelltext und sind größer als das
  Spiel. Ausgeliefert würden sie bei jedem Öffnen der Entwicklerwerkzeuge geladen; im Artefakt
  liegen sie genau so lange wie die Berichte, zu denen sie passen.

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| Sentry, Bugsnag oder ein anderer Dienst | Entscheidung des Betreibers: kein Dritter; dazu ein fremdes SDK im Spiel |
| Jeden Bericht einzeln speichern | Mehr Daten als nötig; Zeitpunkte je Bericht ergäben Muster je Gerät |
| Berichte an „Online“ hängen | Online ist zuerst aus; gerade die Geräte mit dem Fehler melden dann nichts |
| Offline sammeln und später schicken | Mehr Speicher auf dem Gerät, alte Berichte zu alten Ständen; der nächste Fehler kommt ohnehin |
| Die ganze Meldung und den ganzen Stapel schicken | Pfade, Adressen und womöglich Namen darin; Dateiname und Stelle reichen mit der Quellkarte |
| Quellkarten ausliefern (`sourcemap: true`) | Jeder Browser mit offenen Entwicklerwerkzeugen lädt sie; größer als das Spiel |
| Quellkarten aus dem CI-Bau in `ci.yml` | Anderer Bau (ohne Adressen, anderer Tag): Dateinamen und Stellen passen nicht zum Betrieb |
| Lese-Token als `?token=` | Landet in Zugriffsprotokollen von Proxys; nur als Kopfzeile |
| IP-Adresse als Schlüssel der Bremse | Steht dann im Speicher; das gehasht gesalzene reicht für den Zweck |

## Konsequenzen

- Ein Fehler wie der vom 30.12.2026 steht künftig in `GET /fehler/uebersicht`, mit Stelle, Browser
  und Stand, ohne dass jemand ein Foto schickt. Auflösen: Artefakt `quellkarten-<tag>` laden,
  `node werkzeug/fehler-aufloesen.mjs "<stelle>" --karten <ordner>`.
- Im Betrieb nötig: `FEHLER_LESEN_TOKEN` (oder die Datei) für den Abgleich-Dienst, und dass der
  vorgeschaltete Proxy `/fehler` an den Dienst durchreicht. Die Zugriffsprotokolle des Proxys
  enthalten IP-Adressen; sie sind nicht Teil dieses Repos (Datenschutzerklärung, offener Punkt).
- Neue Prüfungen: `werkzeug/dienst-pruefen.mjs` Teil 8, `werkzeug/fehlerbericht-pruefen.mjs`
  (gebauter Stand mit Dienstadresse, in der CI). `dienst-pruefen` läuft jetzt auch in `ci.yml`.
- Die Startwache bleibt ohne Phaser; sie zieht jetzt `spiel/einstellungen.ts` und
  `logik/fehlerbericht.ts` mit, beide ohne Phaser.
- Offen: ein Icinga-Check auf `?nur=zaehlung`; die Bestätigung des Datenschutz-Teils.
