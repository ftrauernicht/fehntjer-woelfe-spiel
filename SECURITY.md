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

- **Kein Konto, keine Anmeldung, kein Server.** Das Spiel läuft vollständig im
  Browser und offline ([ADR 0004](decisions/0004-offline-zuerst-backend-spaeter.md)).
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

Bleiben: die ausgelieferte Abhängigkeit Phaser, die Build-Kette und die
Werkzeuge unter `werkzeug/`, die lokal und in der CI laufen. Die Werkzeuge
lesen nur Dateien aus diesem Repository.

## Was dafür getan ist

| Maßnahme | Wo |
|---|---|
| Typen, Level-Regeln, Build und Prüfungen im Browser bei jedem Push und Pull Request | `.github/workflows/ci.yml` |
| `npm audit`: ausgeliefert ab `moderate` als Prüftor, Werkzeugkette als Hinweis | `.github/workflows/ci.yml` |
| Statische Analyse (CodeQL, `security-extended`), wöchentlich und bei jedem Pull Request | `.github/workflows/codeql.yml` |
| Workflows mit `contents: read`, Actions auf Commit-SHA gepinnt, nur CodeQL darf schreiben | `.github/workflows/` |
| Abhängigkeiten: Renovate wöchentlich, Actions monatlich, Sicherheitsmeldungen sofort | `renovate.json` |
| Secret Scanning, Push Protection und private Meldung | Repository-Einstellungen |
