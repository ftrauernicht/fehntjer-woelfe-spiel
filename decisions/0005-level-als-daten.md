# 0005 — Level sind Daten, der Editor ist Tiled

- **Status:** Abgelöst durch [0094](0094-levelmaker-und-markt.md)
- **Datum:** 2026-12-13
- **Betrifft:** Level-Format, Inhaltspflege, Skalierung

## Kontext

Das Spiel soll mit 8 bis 10 Leveln starten und auf 30 bis 40 wachsen können, ohne dass
der Zuwachs schmerzt. Das ist zugleich der Bindungsmechanismus: Neue Level sind der
Grund wiederzukommen.

Vierzig Level von Hand als JSON zu tippen ist Folter. Einen eigenen Editor zu bauen ist
ein zweites Projekt neben dem eigentlichen.

## Entscheidung

**Level sind Daten, kein Code.** Eine Datei je Level, gegen ein Schema geprüft, bei
Bedarf nachgeladen. Ein neues Level ist ein Dateizugang plus ein Test — kein Eingriff in
die Spiellogik.

**Der Editor ist [Tiled](https://www.mapeditor.org/).** Kostenlos, ausgereift,
exportiert JSON, das Phaser nativ liest. Wir bauen keinen eigenen.

**Level kommen in Staffeln** („Saisons") von acht bis zehn, jede mit eigenem Schauplatz
und eigener Abschlussherausforderung. Das gibt dem Zuwachs eine Form: „Saison 4 ist da"
ist eine Ankündigung, „es gibt jetzt 34 Level" ist keine.

**Spielstände werden versioniert**, damit neue Level alte Fortschritte nicht entwerten.

## Begründung

Die Trennung von Logik und Inhalt ist der Unterschied zwischen einem Spiel, das wächst,
und einem, das nach Level 12 einfriert. Inhalt, der ohne Code-Änderung erscheinen kann,
ist Inhalt, der erscheint.

Tiled statt Eigenbau: Ein Editor ist ein Werkzeug, kein Produkt. Jede Stunde darin ist
eine Stunde, die nicht ins Spiel fließt.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Level im Code als Arrays | Nach zehn Leveln unpflegbar, und jede Änderung ist ein Deployment-Risiko |
| Eigener Editor im Browser | Ein zweites Projekt. Löst nichts, was Tiled nicht löst |
| Prozedural erzeugte Level | Widerspricht dem Vorhaben: Die Level sollen an realen Orten spielen — Fehnkanal, Sportplatz, Turnhalle. Das ist der Teil, den niemand kopieren kann |
| Level als Teil des Spiel-Bündels fest einkompiliert | Verhindert Nachladen und macht jedes neue Level zu einem vollständigen Release |

## Konsequenzen

**Positiv**

- Neue Level ohne Code-Änderung und ohne Release
- Das Schema macht kaputte Level beim Einchecken sichtbar, nicht beim Spielen

**Negativ**

- Tiled ist ein zusätzliches Werkzeug, das gelernt und installiert sein will
- Ein Schema muss gepflegt werden, sonst driftet es vom Spielcode weg

**Danach zu tun**

- Schema festlegen, sobald der vertikale Schnitt steht — nicht vorher. Welche
  Eigenschaften ein Level braucht, weiß man erst, wenn ein Level existiert

## Nachtrag 31.12.2026: abgelöst durch 0094

Level sind Daten geblieben: eine Datei aus Tabellen je Level (ADR 0033), geprüft von `level:pruefen`.
Tiled kam nie zum Einsatz. Gebaut wird künftig im Spiel, im Levelmaker, und ein Level aus dem
Levelmaker ist ein Bauplan mit denselben Tabellen ([0094](0094-levelmaker-und-markt.md)).
