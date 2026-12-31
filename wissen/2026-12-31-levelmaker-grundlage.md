# Levelmaker: die Grundlage in Zahlen

Erhoben am 31.12.2026 beim Bau von Stufe 1 mit Chrome 159, Phaser 4.3 und Node 25.
Entscheidung: [ADR 0094](../decisions/0094-levelmaker-und-markt.md), Plan:
[Levelmaker und Markt](../plaene/2026-12-31-levelmaker.md).

## Ein Sprung hängt von der Phase ab

Die Formel aus `werte.ts` (Tempo mal Flugzeit) sagt, wie weit ein Sprung ungefähr reicht. Im Spiel
rechnet Arcade in festen Schritten von 1/60 s, und im vollen Lauf kommt der Wolf je Bild 7,17 Spielpixel
weiter. Wo er im letzten Bild auf der Kante steht, hängt davon ab, wo er losgelaufen ist. Gemessen mit
festen Tasten über eine Lücke auf gleicher Höhe:

| Startpunkt | linke Körperkante im letzten Bild auf der Kante | größte Lücke |
|---|---|---|
| x 3 | −6,11 px | 376 px (7,833 Kacheln) |
| x 3 + 2 px | −4,11 px | 378 px |
| x 3 + 4 px | −2,11 px | 380 px |
| x 3 + 6 px | −0,11 px | 382 px (7,958 Kacheln) |

Die Rechnung in `sprung-huelle.ts` trifft jede dieser Zahlen auf den Pixel. Die erste Fassung kannte
nur die günstigste Phase und lag für den Start bei x 3 um sechs Pixel zu hoch: Die Prüfung im Spiel
(`werkzeug/sprung-huelle-pruefen.mjs`) war rot, bevor die Phase in der Rechnung stand. Für den
Levelmaker zählt die Weite, die in jeder Phase gelingt; ein Kind wählt seine Phase nicht.

Ebenso gemessen: Aus dem Stand (Mitte an der Kante, rechts und Springen zugleich) 5,688 Kacheln auf
gleicher Höhe; Sprunghöhe mit und ohne Anlauf 3,083 Kacheln (148 px), 149 px gehen nicht mehr.

## Die Regeln im Browser schnell genug machen

Gemessen am dichtesten Level aus `werkzeug/bauplan-beispiele.mjs` (450 Kacheln, 161 Bälle, 38 Kisten,
153 Flächen, 257 platzierte Teile), Chrome mit `Emulation.setCPUThrottlingRate` 6:

| Stand | Median aus 15 | erster Aufruf |
|---|---|---|
| Regeln wie aus `level-pruefen.mjs` übernommen | über 400 ms (Node: 63 bis 114 ms) | – |
| `stueckeUnter` überspringt Flächen neben der Spanne | 47 ms | 167 ms |
| dazu einmal platzieren, freie Teile merken, Spalten gleich zusammenfassen | 36 ms | 169 ms |

Die Zeit steckte in `auflage.ts`: Für jedes Teil fragte `stueckeUnter` jede Fläche des Levels nach ihren
freien Teilen, und `freieTeile` ging dafür wieder alle Flächen durch. Ein Index nach x für die Flächen
brachte in Node nichts Messbares und wurde wieder entfernt. Dass die Änderungen am Ergebnis nichts
ändern, zeigt ein Vergleich mit der alten Datei: `levelPlatzieren` und `befundeLevel` für alle 13 Level,
beide Beispiele und je drei verschobene Fassungen (60 Fälle, 439 Verstöße samt Text) sind gleich.

Die Sprung-Hülle selbst ist zu langsam für den Browser: alle 631 Höhen zwischen −10 und +3 Kacheln
kosten in Node 388 ms. Darum liest `bauregeln.ts` aus einer erzeugten Tabelle (1109 Höhen je Fall,
12 KB Quelltext), und die CI rechnet sie nach.

## Stolpersteine

- **Geerbte Schlüssel.** `TABELLEN[t]` mit `t = "constructor"` findet die Funktion `Object`,
  `"__proto__"` findet `Object.prototype`. Der erste Leser nahm so `constructor` und `toString` als
  Tabellen still an. Nachschlagen nur noch über eigene Eigenschaften (`eigen()` in `bauplan.ts`).
- **Dateinamen `src/logik/level-*.ts`.** `kunst/kulisse-pakete.mjs` hält jede solche Datei mit
  `LEVEL_BREITE` im Text für ein Level. Eine Hilfsdatei `level-regeln.ts` wurde so zum „Level regeln“,
  zog `autoscooter` und `stadiontor` in ein eigenes Paket, und auf dem Gallimarkt fehlten sie: Der
  Bestweg starb bei x 259. Hilfsdateien heißen darum `bauregeln.ts` und `levelnamen.ts`.
- **Ein Lauf wird zweimal geprüft.** Die Prüfseite prüft den Lauf, und `laufAbspielen` in der Szene
  prüft ihn noch einmal. Beide müssen vom Bauplan wissen, sonst gilt ein Level aus dem Levelmaker (Name
  `bauplan`, in keiner Liste) an der zweiten Stelle nicht.
- **Narbe statt Linie.** Die Grasnarbe des Geländes trägt nicht überall gleich (`gelaendeNarbe` in
  `auflage.ts`). In einem Lauf aus acht Kacheln tragen Bälle auf den Abständen 0,6 bis 1,45, 1,75 bis
  4,55 und 4,85 bis 6,15 vom Laufanfang, dazwischen nicht. Der Levelmaker muss Teile auf tragende
  Stellen schieben.
