# 0006 — Phaser statt eigener Physik

- **Status:** akzeptiert, noch nicht umgesetzt
- **Datum:** 2026-12-13
- **Betrifft:** Spiel-Laufzeit, Abhängigkeiten

## Kontext

Ein Seitenscroller mit Rechteck-Kollision ist überschaubar — die Versuchung, ihn selbst
zu schreiben, ist entsprechend groß. Nur liegt die Schwierigkeit nicht in der
Kollision, sondern im **Spielgefühl**: Ein Sprung, der sich gut anfühlt, braucht
Coyote-Time, Sprungpuffer, variable Sprunghöhe, Beschleunigungskurven. Das ist
fummelig, gut dokumentiert und genau die Stelle, an der Hobbyprojekte versanden.

## Entscheidung

**Phaser 3**, TypeScript, nur auf der Spielseite nachgeladen.

**Die Spiellogik bleibt frameworkfrei.** Fortschritt, Freischaltungen, Level-Daten und
Regeln kennen Phaser nicht. Nur Darstellung, Physik und Eingabe liegen darin.

## Begründung

Phaser bringt Arcade-Physik, Tilemaps, Kamera, Eingabe, Ton, Szenenverwaltung und
Asset-Laden mit. Es ist MIT-lizenziert, ausgereift und liest Tiled-Karten nativ (siehe
[ADR 0005](0005-level-als-daten.md)).

Die Trennung der Spiellogik ist die Versicherung: Stellt sich Phaser als falsche Wahl
heraus, wird die Darstellung ausgetauscht, nicht das Spiel.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Eigene Canvas-Engine | Monate für etwas, das es fertig gibt. Das Projekt scheitert dann an Physik statt an Inhalt |
| Excalibur.js | TypeScript-nativ und sympathisch, aber kleineres Ökosystem und weniger erprobt |
| Unity oder Godot mit Web-Export | Bündelgrößen jenseits des Vertretbaren für eine Website, und ein Werkzeugbruch gegenüber dem übrigen TypeScript-Projekt |
| PixiJS | Nur Darstellung, keine Physik. Dann fehlt genau der Teil, um den es geht |

## Konsequenzen

**Positiv**

- Spielgefühl ist Einstellungssache statt Grundlagenarbeit
- Tiled-Karten laufen ohne Zwischenschicht

**Negativ**

- Eine große Abhängigkeit mit eigenem Paradigma neben React auf der Website
- Phaser arbeitet mit Texturen. Die Vektorfigur aus [ADR 0001](0001-vektorfigur-statt-generierter-sprites.md)
  muss zu Sprite-Atlanten gerendert werden — das Bauskript ist Pflicht, kein Komfort

**Danach zu tun**

- Vor der Einbindung in die Website prüfen, ob Phaser ohne `unsafe-eval` auskommt. Die
  Seite fährt eine Content-Security-Policy mit Nonce. Prüfen, nicht annehmen
