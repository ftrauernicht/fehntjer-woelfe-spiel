# 0037 — Die Klappbrücke ist gezeichnet und arbeitet wie eine echte

- **Status:** Angenommen
- **Datum:** 2026-12-19
- **Baut auf:** [0015](0015-schauplatz-fehn.md), [0030](0030-was-steht-steht-auf-etwas.md)
- **Betrifft:** `src/logik/bruecke.ts`, `kunst/bruecke.mjs`, `src/spiel/szene-probe.ts`, beide Level

## Anlass

Der Eigentümer möchte die weißen Klappbrücken der Gegend im Spiel, „achte darauf, wie sie
wirklich funktionieren“. Die bisherige war braun, ihr Gegengewicht stand als festes Bild
daneben und bewegte sich nie. Die Klappe lag fast eine Kachel über dem Ufer und hörte
mitten im Wasser auf.

## Entscheidung

1. **Ein Gelenkviereck wie beim Vorbild.** Die Klappe dreht am Ufer, der Waagebalken auf
   dem Portal, vorn verbindet sie eine Kette, hinten sinkt das Gegengewicht, wenn die
   Klappe steigt. `waageStellung()` rechnet den Balken aus der **festen Kettenlänge**.
   Einfach um denselben Winkel mitzudrehen hieße, dass sich die Kette dehnt.
2. **Nur die Klappe wirkt.** Takt, Winkel und Tragen bleiben, wie sie waren. Balken und
   Kette folgen ihr und rechnen nichts zurück, darum stehen sie auch nicht im Spielstand.
3. **Die Fahrbahn liegt bündig, und drüben liegt sie auf.** Eine feste Auffahrt trägt
   immer. Im Kanal von acht Kacheln führt sie ans Ufer, in breiten Kanälen ist sie ein
   Anleger auf Pfählen, von dem es über Tritte oder den Kahn weitergeht.
4. **Gezeichnet statt generiert.** Drehpunkte, Balken und Kette müssen auf den Pixel
   passen. `kunst/bruecke.mjs` zeichnet nach denselben Zahlen, mit denen das Spiel
   rechnet.
5. **Ein Eintrag in `KLAPPEN` ist die ganze Brücke.** Portal, Balken, Kette und Auffahrt
   baut die Szene dazu. Einen einzelnen Bock setzt man nicht mehr.

## Verworfen

- **Nur umfärben.** Die Farbe stimmte dann, die Arbeitsweise nicht.
- **Auffahrt als Schmuck ohne Körper.** Wer auf sie springt, fiele durch Holz.

## Folgen

- Steht die Klappe offen, sind es 5,6 Kacheln bis zur Auffahrt. Das ist ein Sprung mit
  vollem Anlauf: Man darf warten oder etwas wagen.
- Alle Wege über eine Brücke mussten neu gelernt werden.
- `AUFFAHRT`, Portal und Balken ändert man in `bruecke.ts`, danach
  `node kunst/bruecke.mjs` und `npm run kulisse`.
