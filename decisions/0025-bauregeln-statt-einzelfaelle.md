# ADR 0025 - Bauregeln statt Einzelfaelle

**Stand:** angenommen, 16.12.2026

## Lage

Das Gelaende und die Bohlenstege wurden Stueck fuer Stueck in der
Levelszene zusammengesetzt, mit von Hand gesetzten Zahlen fuer jede
Fuge, jede Breite und jede Pfostenlaenge. Das hat sich drei Mal
gerraecht - eine klaffende Fuge, eine sichtbare Ueberlappung, ein
ueberstehendes Brett, Pfosten in der Luft.

Der Anlass, es anders zu machen, kam vom Spieler selbst: *"beruecksichtige
dabei, das wir auch andere level bauen werden - das hier ist nicht das
einzige. Die learnings muessen wieder anwendbar sein und nicht immer
individuell"*.

## Entscheidung

Das **Wie** steht in `src/spiel/kulisse-bauen.ts`, das **Wo** in den
Leveldaten.

* `flaecheKacheln` baut eine durchgehende Flaeche: Abschluesse zuerst,
  darueber ein `TileSprite` fuer die Mitte. Keine Fuge, weil es keine
  zwei Objekte gibt - bei jeder Breite, ohne eine Zahl von Hand.
* `stegBauen` zieht ein Bohlenbild auf seine Spanne und verlaengert die
  Pfosten bis auf den Boden darunter. Die Spanne kommt aus den
  Leveldaten, die lichte Hoehe aus der Mechanik; das Bild kennt beides
  nicht.

Beide Funktionen tragen die Begruendung im Kommentar, mitsamt den
Messungen, aus denen ihre Zahlen stammen.

## Folgen

* Ein weiteres Level erbt die Loesungen, statt die Fehler zu
  wiederholen.
* Neue Kulissenteile muessen eine Bedingung erfuellen und sie **nachweisen**:
  Ein kachelbares Mittelstueck darf an den Seitenkanten keinen weissen
  Stickerrand haben. Fuer `moor-mitte` ist das gemessen.
* Wer eine Bauregel aendert, aendert sie fuer alle Level. Das ist der
  Zweck - und der Grund, warum jede Aenderung dort gemessen gehoert.

Siehe [`wissen/2026-12-14-spielgrafik-erzeugen.md`](../wissen/2026-12-14-spielgrafik-erzeugen.md)
fuer die drei Anlaeufe, die dazu gefuehrt haben.
