# Sicherheit

## Eine Lücke melden

Bitte **nicht als öffentliches Issue.** Nutzen Sie bei GitHub die private
Meldung: *Security → Report a vulnerability*. Was Sie dort schreiben, sieht nur
der Betreuer dieses Repositorys.

Das Spiel ist ein privates Fanprojekt für eine Kinderfußballmannschaft, kein
Produkt mit Bereitschaftsdienst. Eine Antwort kann ein paar Tage dauern. Ein
Dankeschön gibt es trotzdem.

## Welche Stände gepflegt werden

Nur `main`. Ausgeliefert wird immer der aktuelle Stand daraus; ältere Stände
bekommen keine Korrekturen.

## Angriffsfläche

Die Spieler sind Kinder. Darum ist die Angriffsfläche mit Absicht klein:

- **Kein Konto, keine Anmeldung.** Das Spiel läuft vollständig im Browser und
  offline ([ADR 0004](decisions/0004-offline-zuerst-backend-spaeter.md)).
- **Der Abgleich-Dienst ist freiwillig und klein** (`server/`,
  [ADR 0052](decisions/0052-weiterspielen-auf-anderen-geraeten.md)): Ein Bau ohne
  Dienstadresse fragt ihn nie an. Ein Profil ist dort nur ID und der SHA-256-Hash
  eines 128-Bit-Geheimnisses, dazu der Spielstand; keine gespeicherte IP (nur flüchtig
  im Speicher für die Ratenbegrenzung), kein Gerät, kein Alter.
  Er läuft als Container gegen Postgres und wird in `images.yml` gegen ein echtes
  Postgres geprüft.
- **Der Treff für „Online zu zweit“ ist freiwillig und speichert nichts** (`treff/`,
  [ADR 0058](decisions/0058-online-koop-eingabe-gleichlauf.md)): Ein Bau ohne Treff-Adresse
  öffnet nie eine Verbindung. Er hält Räume nur im Speicher (höchstens zwei Stunden, [ADR 0076](decisions/0076-raum-bleibt-und-zustimmung-zu-zweit.md)), höchstens
  zwei Plätze je Raum, und reicht zwischen den beiden Geräten nur Nachrichten bekannter Art und
  Größe weiter: Tasten je Bild, Prüfsummen, bei Bedarf den Spielstand, den Namen als Nummer in
  der Wortliste und drei feste Emotes; beim Bauen zu zweit ([ADR 0102](decisions/0102-zu-zweit-bauen.md))
  dazu Befehle (Werkzeug, Stelle, Teilname in fester Form), den Zeiger, den Bau als Bauplan (vom
  Halter, auf dem anderen Gerät durch den strengen Leser) und eine Zusage-Kennung. Kein Chat, kein freier Text; das Spiel zeigt nie Text an,
  der über das Netz kam. Die Geräte sehen einander nicht, nur den Treff. IP-Adressen kennt er nur
  flüchtig im Speicher für die Ratenbegrenzung und schreibt sie nirgends hin. Je Verbindung
  höchstens 200 Nachrichten je Sekunde (Vorrat 400), 1 KB je Steuernachricht, 256 KB je Stand,
  10 falsche Raumcodes je IP in 10 Minuten.
- **Der Markt glaubt dem Gerät ebenfalls nichts** (`server/levelmarkt.mjs`, `server/levelmarkt-schema.mjs`,
  [ADR 0099](decisions/0099-levelmarkt.md)): nur in einem Bau mit `VITE_MARKT=an` und im Dienst mit
  `ABGLEICH_MARKT=an`. Der Bauplan geht durch denselben strengen Leser wie im Spiel (höchstens 512 KB,
  Größe 250, 350 oder 450 Kacheln), Name und Merkmale sind Nummern aus Wortlisten, freien Text gibt es
  nicht. Sichtbar wird ein Level erst, wenn der Prüf-Arbeiter den mitgeschickten Lauf des Erbauers
  bitgleich bis ins Ziel nachgespielt und die Regeln für den Markt geprüft hat. Grenzen: drei
  Einreichungen je Profil und Tag, 20 Level je Profil im Markt, 50 Favoriten, Melden und Bewerten je
  Profil und je IP begrenzt; drei Meldungen von verschiedenen Profilen blenden ein Level aus. Einen
  zweiten Erbauer trägt der Dienst nur mit einer Zusage ein, die dessen Profil selbst geholt hat
  (zufällig, einmal, 30 Tage, nur für diese Prüfsumme, höchstens 20 je Profil und Stunde). Die
  Tabellen gehören der Besitzerrolle, die Laufzeitrolle darf nur lesen und schreiben.
- **Die weltweite Bestenliste ist freiwillig und glaubt dem Gerät nichts** (`server/bestenliste.mjs`,
  `server/pruefer/`, [ADR 0060](decisions/0060-weltweite-bestenliste.md)): Sie gibt es nur in einem
  Bau mit `VITE_BESTENLISTE=an` und im Dienst nur mit `ABGLEICH_BESTENLISTE=an`; eingereicht wird
  erst nach dem Schalter hinter der Elternschranke. Ein Lauf sind Zahlen und Base64 (Startwert,
  Tasten, Bildlängen), höchstens 2 MiB, streng geprüft, unbekannte Felder fallen weg. Pokal, Bälle
  und Zeit kommen aus dem Nachspielen in kopflosem Chromium in einem eigenen Arbeiter ohne
  eingehende Verbindungen (Frist je Lauf, ein Browser, frischer Browser nach 50 Läufen), nie vom
  Gerät. In der Liste stehen nur Namen aus den Wortlisten und eine Nummer aus der Profil-ID, nie
  die ID. Gespeichert werden Profil-ID, Level, Status, nachgespielte Werte und der Lauf, solange er
  gebraucht wird; keine IP (nur flüchtig für die Ratenbegrenzung, 30 je Stunde), kein Gerät. Je
  Profil höchstens 40 Einreichungen am Tag und 3 offene; ein gelöschtes Profil nimmt seine Läufe mit.
- **Keine Werbung, keine Analyse, keine Anfrage an einen fremden Server**
  ([ADR 0003](decisions/0003-keine-werbung-sondern-spenden.md)).
- **Keine freien Texteingaben.** Profilnamen werden aus festen Wortlisten
  zusammengesetzt, ein Profil schützt höchstens ein Bildcode
  ([ADR 0047](decisions/0047-profile-auf-dem-geraet.md)). Gespeichert wird nur
  im `localStorage` des Geräts.
- **Das Debug-Menü gibt es nur im Entwicklungsserver.** Im Produktions-Build
  fehlt es samt seinen Endpunkten; im Entwicklungsserver nehmen die Endpunkte
  nur Anfragen von `127.0.0.1` an, POST nur vom eigenen Origin und nur als JSON
  (`werkzeug/debug-schnittstelle.mjs`).

Bleiben: der Abgleich-Dienst mit der Bestenliste, der Prüf-Arbeiter, der Treff, die ausgelieferten Abhängigkeiten Phaser und `ws`, die Build-Kette und die
Werkzeuge unter `werkzeug/`, die lokal und in der CI laufen. Die Werkzeuge
lesen nur Dateien aus diesem Repository.

## Was dafür getan ist

| Maßnahme | Wo |
|---|---|
| Typen, Level-Regeln, Build und Prüfungen im Browser bei jedem Push und Pull Request | `.github/workflows/ci.yml` |
| `npm audit`: ausgeliefert ab `moderate` als Prüftor, Werkzeugkette als Hinweis | `.github/workflows/ci.yml` |
| Statische Analyse (CodeQL, `security-extended`), wöchentlich und bei jedem Pull Request | `.github/workflows/codeql.yml` |
| Workflows mit kleinsten Rechten (`contents: read`; schreiben dürfen nur CodeQL in den Sicherheitsbereich, `images.yml` nach GHCR und die beiden Dependabot-Workflows an dessen Pull Requests), Actions auf Commit-SHA gepinnt | `.github/workflows/` |
| Abgleich-Dienst gegen PGlite und Postgres 18 geprüft, `:betrieb` nur von `main`, das sich nur per Pull Request mit allen Prüfungen ändert | `.github/workflows/images.yml` |
| Treff ohne Browser geprüft (Räume, Fristen, Grenzen, Herkunft, keine IP in der Ausgabe), dazu der Gleichlauf über eine gestörte Leitung | `.github/workflows/ci.yml`, `werkzeug/treff-pruefen.mjs`, `werkzeug/fern-logik-pruefen.mjs` |
| Abhängigkeiten: Dependabot wöchentlich (npm), monatlich (Actions, Basis-Images), Sicherheits-Updates sofort; nach grüner CI automatisch nur Patch und Werkzeuge | `.github/dependabot.yml`, `.github/workflows/dependabot-*.yml` |
| Secret Scanning, Push Protection und private Meldung | Repository-Einstellungen |
