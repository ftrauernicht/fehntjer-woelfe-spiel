# 0098 — Bausteine im Levelmaker so, wie das Spiel sie malt

- **Status:** Angenommen
- **Datum:** 2026-12-31
- **Ergänzt:** [0097](0097-alle-elemente-im-levelmaker.md) (alle Elemente im Levelmaker)
- **Betrifft:** neu `src/spiel/levelmaker-spielbild.ts`; geändert `src/spiel/szene-levelmaker.ts`, `docs/level-bauen.md`

## Kontext

Seit 0097 lässt sich jedes Element der eingebauten Level im Levelmaker setzen. In der Bauansicht
standen viele davon aber nur als farbiger Kasten: die Fischbude, der Turm, die Räuberleiter, die
Schleusenkammer, der Kutter an Land, das Bootshaus, die Geisterbahn, die Mauer, die Straße, der feste
Steg und die Bauten am Weg. Beim Probieren sahen dieselben Bausteine richtig aus, denn dort malen sie
die Klassen des Spiels (`dorf.ts`, `markt.ts`, `hafen.ts`, `meer.ts`, `bosseln.ts`, `moor.ts`,
`koop-stellen.ts`, `koop-bauten.ts`). Die Kästen kamen aus `bilderVon` in `levelmaker-teile.ts`, einer
zweiten, groben Zeichnung derselben Dinge. Auch in der Bauleiste trugen Glatteis, Mauer, Räuberleiter,
Kutter an Land und Bootshaus nur einen Kasten, Haus und Bollerwagen eine grobe Skizze, und die Bauten am
Weg nur ein Wort.

## Entscheidung

1. **Die Bauansicht stellt dieselben Klassen auf wie die Probe-Szene.** `levelmaker-spielbild.ts`
   baut für das gerade bearbeitete Level Dorf, Markt, Hafen, Meer, Bosseln, Moor und die Stellen zu
   zweit (sonst `bautenMalen`) mit denselben Bedingungen und in derselben Reihenfolge wie
   `szene-probe.ts`. Die Physik der Levelmaker-Szene steht still; Körper und Kollisionen, die dabei
   entstehen, räumt `weg()` beim nächsten Zeichnen wieder ab. So gibt es keine zweite Zeichnung, die
   mit dem Spiel auseinanderlaufen kann: Größe, Lage und Kulisse sind dieselben, weil es derselbe Code
   ist.
2. **`bilderVon` bleibt unverändert.** Die Kästen dort sind auch die Fläche zum Radieren und zum
   erneuten Antippen und werden in `levelmaker-alle-pruefen.mjs` geprüft. Die Bauansicht malt von den
   Tabellen, die eine Spielklasse schon gemalt hat, nur noch die Wegpfeile.
3. **Feste Stege** (`NIEDRIG`) malt der Levelmaker mit `stegBauen` und den Pfosten aus der Auflage,
   wie die Probe-Szene. Bei Mühlen entfällt der Kasten der Galerie: Sie gehört zum Bild der Mühle.
4. **Symbole der Bauleiste aus dem Spiel.** Wo der Atlas kein eigenes Bild hat (Glatteis, Mauer,
   Räuberleiter, Kutter an Land, Bootshaus, Haus, die neun Bauten am Weg), setzt der Levelmaker den
   Baustein einmal auf ein kleines Stück Land, lässt ihn von denselben Klassen malen und hält das
   Ergebnis als Textur fest (`DynamicTexture`), je Baustein und Stufe einmal. Neue Grafiken entstehen
   dabei nicht.
5. **Der ganze Wolf wird in Leveln zu zweit nachgeladen.** Die Schilder vor den Stellen zu zweit
   zeigen zwei Wölfe aus dem Atlas `wolf`. Der Levelmaker lädt ihn wie die Kulissenpakete erst, wenn
   ein Level zu zweit offen ist.
6. **Die Reiter tragen das Bild über dem Wort.** Auf einem Handy quer (844×390) waren die Wörter neben dem
   Bild auf etwa 9 Bildpunkte geschrumpft („Am Wasser“, „Zu zweit“, „Radierer“). Mit dem Bild oben hat das
   Wort die ganze Breite des Reiters und bleibt bei rund 13 Bildpunkten. Die Wörter der Bausteine sind
   etwas größer geworden.

## Konsequenzen

- Was im Editor steht, sieht aus wie beim Probieren. Eine neue Spielklasse erscheint im Levelmaker,
  sobald sie in `SPIEL_TABELLEN` (`levelmaker-spielbild.ts`) und in der Probe-Szene steht.
- Bauplan, Prüfsummen und Physik ändern sich nicht; die Änderung liegt nur im Levelmaker-Teil, der
  erst beim Öffnen geladen wird. Die Spielklassen liegen ohnehin im Hauptteil des Spiels.
- Jedes Neuzeichnen der Bauansicht stellt die Klassen neu auf. Gemessen am Rechner mit je einem Level
  pro Reiter (450 Kacheln, alle Bausteine des Reiters): 7 bis 13 ms statt 5 bis 8 ms je Antippen.
- Was sich im Spiel bewegt, steht im Editor in seiner Lage zu Beginn (die Zeit steht still). Rufe wie
  „Kugel kommt!“ gehören zum Ablauf und bleiben im Editor verborgen.
- Die **Fischbude** besteht im Spiel nur aus dem Brötchen über der Theke; die Bude selbst gehört zur gemalten
  Kulisse eingebauter Level, und `bauplan-zier.ts` zeichnet für Level aus dem Levelmaker keine. Der
  Editor zeigt deshalb jetzt auch nur das Brötchen. Ob das Spiel eine Bude zeichnen soll, ist eine eigene
  Frage.
- Der **Bollerwagen** hat im Spiel kein eigenes Bild (er gehört zur gemalten Kulisse eingebauter
  Level) und bleibt im Levelmaker die Zeichnung des Levelmakers.
- Ein **Bretterboden** oder eine **Wand** ohne weitere Stelle zu zweit erscheint auch im Spiel nicht
  (`hatKoopStellen` zählt beide nicht). Im Editor bleibt dafür der Kasten aus `bilderVon` stehen; das
  Verhalten im Spiel ist eine eigene Frage.
