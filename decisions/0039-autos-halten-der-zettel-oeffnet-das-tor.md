# 0039 — Im Dorf halten die Autos, und der Einkaufszettel öffnet das Tor

- **Status:** Angenommen
- **Datum:** 2026-12-20
- **Baut auf:** [0032](0032-das-tor-verlangt-baelle.md), [0033](0033-level-sind-austauschbar.md), [0036](0036-laenge-ist-eine-regel.md)
- **Betrifft:** `src/logik/dorf.ts`, `src/logik/level-dorf.ts`, `src/spiel/dorf.ts`, `src/logik/fortschritt.ts`, `kunst/dorf.mjs`, `kunst/dorf-kulisse.mjs`

## Anlass

Level 3 spielt im Dorf, mit Straße, Autos und Supermarkt. Autos sollen Verkehr sein und
keine Gegner. Das Spiel ist für Kinder: Niemand soll lernen, dass man über Autos springt.

## Entscheidung

1. **Autos kommen aus der Tiefe des Bildes** und queren den Laufweg. Sie fahren nicht
   von der Seite heran. So gibt es nichts zu überspringen: Ein Auto ist 3,3 Kacheln hoch,
   der Sprung trägt 3.
2. **Wer am Zebrastreifen stehen bleibt, für den wird gehalten,** und zwar so lange, bis
   er drüben ist, auch im Kriechgang.
   **Wer vor ein Auto läuft, sieht sofort Rot:** Platzverweis, zurück an die letzte Fahne.
   Das Auto macht eine Notbremsung, überfahren wird niemand. Hupe und Karte gelten auf
   derselben Fläche, der ganzen Fahrbahn, und die Hupe warnt nur einen Augenblick. In der
   ersten Fassung hupte es fast zwei Sekunden, ohne dass etwas folgte. Das lehrte nur, die
   Hupe zu überhören. Und wer wartet, wird so lange von keinem Fuchs beschossen: Das Spiel
   darf nicht bestrafen, was es verlangt. `werkzeug/dorf-pruefen.mjs` probiert das über den ganzen Takt durch.
3. **Das Tor verlangt Tee, Sahne und Kluntje** statt einer Mindestzahl Bälle. Bronze
   bleibt Pflicht. Ein Level hat entweder `torBaelle` oder `ZETTEL`, nie beides;
   `npm run level:pruefen` achtet darauf. Der Zettel steht links im Bild, und wer etwas
   liegen lässt, bekommt kurz dahinter einen Hinweis.
4. **Die Tabellen des Dorfs sind freiwillig** (`QUERUNGEN`, `KUGELN`, `ANHAENGER`, `WAGEN`,
   `EINWEG`, `HAEUSER`, `ZETTEL`). Jedes weitere Level darf sie benutzen. Wer sie weglässt,
   bekommt Bild für Bild dasselbe Spiel wie vorher.
5. **Auf der Fahrbahn liegt und steht nichts,** weder Ball noch Gegner noch Fahne.
6. **Keine echten Läden.** Der Supermarkt heißt „Fehn-Markt“ ([0003](0003-keine-werbung-sondern-spenden.md)).

7. **Die geschlossene Schranke ist so hoch wie das Tor,** in jedem Level. Mit vier Kacheln
   kam man vom Kopf eines Keilers aus hinüber, ohne Pokal und ohne Tee.

## Folgen

- Der Zustand von Autos, Wagen und Zettel gehört in den Spielstand (`DorfStand`).
  Kugeln und Heuwagen hängen allein an der Spieluhr und brauchen keinen.
- Für den Lerner zählt ein Ding vom Zettel wie ein Pokal. Sonst gäbe er vor dem
  Tor lauter Wege mit vollem Pokal und ohne Tee.
- Häuser, Regale und Pflaster zeichnet `kunst/dorf-kulisse.mjs` aus den Leveltabellen,
  in Weltkoordinaten. Verschiebt sich ein Dach im Level, zieht das Bild mit. Schwarzer
  Strich und weißer Saum bleiben dem vorbehalten, worauf man stehen kann
  ([0038](0038-eine-landschaft-hinter-dem-level.md)); Wände und Ware haben beides nicht.
