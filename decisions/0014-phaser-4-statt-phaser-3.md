# 0014 — Phaser 4 statt Phaser 3

- **Status:** akzeptiert
- **Datum:** 2026-12-14
- **Betrifft:** Spiel-Laufzeit
- **Ergänzt:** [ADR 0006](0006-phaser-statt-eigenbau.md)

## Kontext

[ADR 0006](0006-phaser-statt-eigenbau.md) entschied „Phaser 3" — zu dem Zeitpunkt die
aktuelle Hauptversion. Beim Anlegen des Gerüsts war Phaser **4.3.0** die Version unter
`latest`; Phaser 3 ist nicht mehr die laufende Linie.

Phaser 4 ist in erster Linie ein neu geschriebener Renderer. Geprüft wurde, ob das
trägt, was ADR 0006 begründet:

| Was ADR 0006 verlangt | in Phaser 4.3 |
|---|---|
| Arcade-Physik | vorhanden, eigenes Bündel `phaser-arcade-physics.js` |
| Tilemaps, Kamera, Eingabe, Szenen, Asset-Laden | vorhanden |
| Tiled-Karten nativ | vorhanden |
| MIT-Lizenz | unverändert |
| Die benutzten Aufrufe (`physics.add.sprite`, `anims.create`, `load.atlas`, `setCollideWorldBounds`, `staticGroup`, `setOrigin`) | alle in den Typdefinitionen, alle im laufenden Spiel benutzt |

## Entscheidung

**Phaser 4.** Der vertikale Schnitt ist damit gebaut und läuft.

## Begründung

Ein neues Projekt auf der vorigen Hauptversion zu beginnen heißt, die Migration schon
eingeplant zu haben, bevor die erste Zeile steht. Die Gründe aus ADR 0006 — ausgereift,
Arcade-Physik, Tiled, MIT — gelten für 4 unverändert; was sich geändert hat, ist die
Nummer, nicht die Eignung.

Der Einwand gegen 4 ist real und soll hier stehen: **Fast jede Anleitung im Netz
beschreibt Phaser 3.** Wer etwas nachschlägt, findet Beispiele, die nicht eins zu eins
passen. Das ist der Preis, und er ist niedriger als eine spätere Migration eines
gewachsenen Spiels.

## Konsequenzen

**Positiv**

- Keine eingeplante Migration
- Der neue Renderer ist schneller, was auf Schul- und Familienrechnern zählt

**Negativ**

- Anleitungen und Forenantworten beziehen sich überwiegend auf Phaser 3. Wo etwas nicht
  passt, gilt: **erst in `node_modules/phaser/types/phaser.d.ts` nachsehen, dann raten**
- Weniger erprobt als eine Linie, die seit Jahren läuft

**Danach zu tun**

- Der Punkt aus ADR 0006 bleibt offen: Vor der Einbindung in die Website prüfen, ob
  Phaser ohne `unsafe-eval` auskommt. Die Seite fährt eine Content-Security-Policy mit
  Nonce. Prüfen, nicht annehmen
