# 0008 — Körperteile werden je Teil aus der besten Quelle geerntet

- **Status:** akzeptiert
- **Datum:** 2026-12-13
- **Betrifft:** Figurenaufbau, Umgang mit erzeugten Referenzbildern
- **Ergänzt:** [ADR 0007](0007-figur-vektorisieren-statt-nachbauen.md)

## Kontext

ADR 0007 entschied: nachzeichnen statt nachbauen. Offen blieb, **aus welchem Bild**.

Zwei Versuche haben die Lage geklärt.

**Erstens: Gliedmaßen lassen sich nicht aus einer Handlungspose schneiden.** Aus dem
Anstoß-Bild entstanden Kopf, Trikot und Schwanz brauchbar — die Gliedmaßen nicht. Sie
zerfielen beim Drehen. Der Grund ist strukturell: Ein Nachzeichnen liefert *Farbflächen*,
keine *Ebenen*. Wo der Arm den Rumpf überlappt, gibt es nichts, was dahinter läge. Die
Regel aus [wissen/](../wissen/2026-12-13-2d-figuren-animieren.md) — 2–5 px Überstand an
jedem Schnitt — setzt getrennt gezeichnete Ebenen voraus. Die hat ein flachgerechnetes
Bild nicht.

**Zweitens: Erzeugte Referenzposen liefern getrennte Gliedmaßen — driften aber beim
Kopf.** Drei Posen wurden erzeugt (Seite, Dreiviertel, Rücken). Alle drei zeigen Arme
mit deutlichem Abstand zum Rumpf, getrennte Beine, freie Hände und Füße, freien
Schwanz — genau das, was zum Schneiden fehlt.

Und alle drei driften beim Kopf in dieselbe Richtung: schmalerer Schädel, längere
vorstehende Schnauze, kleinerer Kopfanteil. Also exakt dorthin, wovor die Negativliste
des Steckbriefs warnt: *„a husky or fox face, a narrow head, a long forward-jutting
snout"*.

Bei Gliedmaßen, Pfoten, Schuhen und Schwanz ist die Drift gering. Das ist kein Zufall:
Ein grauer Arm mit cremefarbener Pfote hat wenig Spielraum. Ein Gesicht hat viel.

## Entscheidung

**Jedes Körperteil kommt aus der Quelle, die es am besten zeigt.** Nicht jede Figur aus
einem Bild.

| Teil | Quelle | Warum |
|---|---|---|
| Kopf, Ohren, Brustkrause | **nur kanonische Bilder** (`anstoss`, `willkommen`) | Der Kopf trägt den Charakter. Hier wird keine Drift geduldet |
| Ober-/Unterarm, Hand | erzeugte Referenzposen | dort vom Rumpf getrennt, geringe Drift |
| Ober-/Unterschenkel, Schuh | erzeugte Referenzposen | dort getrennt und beide sichtbar |
| Schwanz | erzeugte Referenzposen | dort vollständig frei |
| Trikot, Hose | kanonische Bilder | Markenfarben und Schnitt |

**Die Markenpalette gleicht Farbunterschiede zwischen den Quellen aus**
([ADR 0007](0007-figur-vektorisieren-statt-nachbauen.md)). Was bleibt, sind
Formunterschiede — und die sind bei Gliedmaßen klein.

**Erzeugte Bilder werden nie ungeprüft übernommen.** Jedes einzeln und in voller Größe
ansehen, und zwar gegen die Negativliste des Steckbriefs. Die drei vorhandenen sind so
geprüft; die Kopf-Drift ist dabei aufgefallen.

## Begründung

Die Alternative wäre, auf *ein* perfektes Bild zu warten, das alle Teile richtig zeigt.
Das ist die teuerste Option: Man würfelt weiter, prüft weiter, und das Gesicht bleibt die
Stelle, an der es scheitert — während die Gliedmaßen längst gut genug wären.

Teile aus verschiedenen Quellen zu nehmen ist in der Ausschneide-Animation ohnehin der
Normalfall. Niemand zeichnet eine Figur einmal und zerschneidet sie; man zeichnet die
Teile.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Nur kanonische Bilder benutzen | Dort sind die Gliedmaßen am Körper. Strukturell nicht schneidbar |
| Nur erzeugte Bilder benutzen | Der Kopf driftet. Er ist das Einzige, bei dem Drift nicht verhandelbar ist |
| Weiter würfeln bis ein Bild alles trifft | Teuer, und die Kopf-Drift ist systematisch, nicht zufällig |
| Gliedmaßen von Hand zeichnen | Möglich — der erste Versuch zeigte, dass gerade Gliedmaßen handwerklich am ehesten gelingen. Bleibt als Rückfallebene, falls das Ernten scheitert |

## Konsequenzen

**Positiv**

- Die Gliedmaßen kommen aus Bildern, in denen sie frei stehen. Überstand lässt sich
  erzeugen, weil nichts rekonstruiert werden muss
- Der Kopf bleibt der kanonische

**Negativ**

- **Die Figur wird eine Chimäre.** Teile aus verschiedenen Quellen passen nicht
  automatisch in Größe und Strichstärke zusammen. Das Zusammenstimmen ist Arbeit, und sie
  ist nicht umgangen, sondern verschoben
- Jede Quelle braucht eigene Schnittregeln und Drehpunkte
- Die erzeugten Bilder zeigen **bare Pfoten**, die kanonischen teils **Handschuhe**.
  Das ist zu entscheiden, nicht zu mischen

**Danach zu tun**

1. Entscheiden: Handschuhe oder bare Pfoten. Dann durchhalten
2. Teile ernten, auf gemeinsamen Maßstab bringen, Überstand anlegen
3. Erst dann wieder animieren
