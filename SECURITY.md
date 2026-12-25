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

Bleiben: der Abgleich-Dienst, die ausgelieferte Abhängigkeit Phaser, die Build-Kette und die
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
| Abhängigkeiten: Dependabot wöchentlich (npm), monatlich (Actions, Basis-Images), Sicherheits-Updates sofort; nach grüner CI automatisch nur Patch und Werkzeuge | `.github/dependabot.yml`, `.github/workflows/dependabot-*.yml` |
| Secret Scanning, Push Protection und private Meldung | Repository-Einstellungen |
