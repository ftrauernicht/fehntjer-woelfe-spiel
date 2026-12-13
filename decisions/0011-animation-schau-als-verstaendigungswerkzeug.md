# 0011 — Die Animations-Schau ist das Verständigungswerkzeug

- **Status:** akzeptiert
- **Datum:** 2026-12-13
- **Betrifft:** Zusammenarbeit, Prüfung von Bewegung

## Kontext

Bewegung lässt sich nicht an Standbildern beurteilen. Das hat sich an einem Tag dreimal
gezeigt, jedes Mal teuer:

- Die Idle-Animation **blieb zweimal je Zyklus stehen**. Im Streifen unsichtbar; in den
  Zahlen erst, nachdem jemand hinsah. Der Betreiber sah es sofort, als es lief.
- Die **Augen blieben stehen**, wenn der Kopf sich neigte. Keines meiner Prüfbilder
  zeigte eine Kopfneigung — er sah es in der laufenden Seite.
- Die **Pfoten lesen sich als Handschuhe**. In der kleinen Vorschau nicht zu erkennen,
  in voller Größe schon.

Der Betreiber ist Entwickler, aber Animation ist für ihn neu. Er hat
`ausgabe/animation-schau.html` ausdrücklich zum gemeinsamen Werkzeug erklärt: *„das
hilft mir enorm animationen zu lernen, sehen und bewerten — inklusive verbesserungen &
Co."*

## Entscheidung

Die Animations-Schau ist **kein Nebenprodukt, sondern ein erstklassiges Werkzeug** und
wird entsprechend gepflegt.

1. **Nach jeder Änderung an Animationen oder Rig neu bauen** und sagen, was dort neu zu
   sehen ist
2. **Neue Fähigkeiten bekommen ein Bedienelement**, kein Einzelbild. Wer eine Bewegung
   nur als PNG zeigt, verschiebt die Prüfung auf später
3. **Streitfragen zur Bewegung werden dort gezeigt, nicht beschrieben**
4. Prüfungen, die stille Fehler finden (`rig-pruefen.mjs`), laufen beim Bauen mit

## Begründung

**Eine Animation hat eine Eigenschaft, die ein Bild nicht hat: Zeit.** Stillstand,
Nachhinken, falscher Takt und Teile, die beim Drehen zurückbleiben, sind *zeitliche*
Fehler. Ein Streifen aus Standbildern kann stimmig aussehen und trotzdem zappeln — das
steht seit dem ersten Tag im README und galt für die handgeschriebene Figur genauso.

**Und es ist Lehrmittel.** Der Betreiber lernt daran, was eine Bewegung gut macht. Das
ist kein Nebeneffekt, sondern der halbe Zweck: Wer beurteilen können soll, muss sehen
dürfen.

## Konsequenzen

**Positiv**

- Fehler werden gefunden, solange sie billig sind
- Die Rückmeldungen werden konkreter, weil sie sich auf Gesehenes beziehen
- Dieselbe Seite benutzt denselben Zeichencode wie das spätere Spiel

**Negativ**

- Jede Änderung kostet einen Bauschritt mehr
- Die Seite braucht einen lokalen Server; `file:` ist im Browser-Werkzeug gesperrt

```bash
node werkzeug/animation-schau.mjs
python -m http.server 8787 --bind 127.0.0.1
# http://127.0.0.1:8787/ausgabe/animation-schau.html
```
