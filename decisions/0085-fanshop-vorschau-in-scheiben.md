# 0085 — Die Vorschau im Fanshop wird in Scheiben gebaut

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/spiel/look-probe.ts` (neu), `src/spiel/szene-fanshop.ts`, `src/spiel/wolf-look.ts`,
  `src/logik/umfaerben.ts` (`faerbenKompakt`, `bereicheKurz`, `rotKurz`), `werkzeug/fanshop-tempo.mjs` (neu),
  `werkzeug/fanshop-laden-pruefen.mjs`, `werkzeug/fanshop-pruefen.mjs`, `werkzeug/fanshop-messen.mjs`
- **Ändert:** [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md), Abschnitt „Der Laden“: „jedes zweite
  Ruhebild … Gerechnet werden nur diese 54 Bilder“. Was umgefärbt wird und wie, bleibt wie in 0048 und
  [0071](0071-augenfarben-im-fanshop.md).

## Kontext

Auf einem echten Tablet war der Fanshop träge: Beim Antippen eines Artikels reagierte kaum etwas, und
bis der Wolf links den neuen Look zeigte, vergingen einige Sekunden.

Gemessen mit `werkzeug/fanshop-tempo.mjs` (Chrome mit Tablet-Maßen 1180 x 820, Pixeldichte 2, Touch,
CPU vierfach gebremst) lag das an zwei Stellen:

1. **Jedes Antippen baute die ganze Seite neu.** Rund 25 Texte, jeder eine eigene kleine Leinwand, die
   neu gezeichnet und auf die Grafikkarte geladen wird. Die Markierung kam nach 130 bis 320 ms.
2. **Die Vorschau wurde in einem Stück gerechnet:** 90 ms nach dem Tipp 54 Bilder, 160 ms später noch
   einmal alle 90, jedes mit vier Zugriffen `drawImage` + `getImageData` auf Atlas und Karten, danach
   eine Textur von 2048 x 4096 in einem Rutsch. Ein Profil zeigte: Fast die ganze Zeit ging in die
   Zugriffe auf die Bildpunkte (ein Ausschnitt aus einem großen `HTMLImageElement` kostet je Aufruf rund
   2 ms), das Umfärben selbst ist klein. Je Tipp gab es lange Aufgaben bis 1,5 s, und so lange nahm die
   Seite keinen Finger an.

Dazu beim Öffnen: Bereichs-, Augen- und beide Musterkarten (je gut 4000 x 1900) wurden als Phaser-
Texturen geladen, also entpackt und hochgeladen, obwohl sie nie gezeichnet, nur gelesen werden.

## Entscheidung

**Erst die Markierung, dann die Bildarbeit.**

- Antippen ändert nur, was sich ändert: den Rahmen der alten und der neuen Karte und die Beschriftung
  des großen Knopfs. Die Seite wird nicht neu gebaut.
- Jede Reiterseite wird einmal gebaut und danach nur gezeigt oder verborgen. Die Seiten der anderen
  Reiter baut der Laden im Hintergrund, eine Karte je Bild. Neu gebaut wird eine Seite nur, wenn sich
  auf ihren Karten etwas geändert hat (gekauft, angezogen, „neu“ gesehen).

**Die Vorschau entsteht in Scheiben** (`spiel/look-probe.ts`):

- **Vorrat:** Die Bildpunkte der 90 Vorschau-Bilder (Ruhe und Jubel) werden je Ladenbesuch einmal
  gelesen, in Streifen von bis zu acht Bildern: der Atlas als RGBA, die Karten in Kurzform mit einem
  Byte je Bildpunkt (rund 30 MB zusammen statt 75 MB). Das läuft im Hintergrund, sobald der Laden steht.
- **Bau:** Ein Look wird Bild für Bild gebaut, jedes auf eine eigene kleine Leinwand, jede eine eigene
  Quelle derselben Textur. Die Szene gibt dafür in jedem Bild höchstens 6 ms (`BAU_MS`).
- **Reihenfolge:** Zuerst das Bild der Ruhe, bei dem der Wolf gerade steht. Es erscheint als Standbild
  im neuen Look, sobald es fertig ist. Dann der Rest der Ruhe; ist sie ganz da, läuft der Wolf von der
  Stelle des Standbilds an weiter, mit allen Bildern (das Ruckeln mit jedem zweiten Bild aus der
  Rückmeldung vom 28.12.2026 kommt nicht zurück). Der Jubel wird zuletzt gebaut; er wird erst nach
  einem Kauf gebraucht.
- Gebaut wird erst, nachdem das Bild mit der neuen Markierung gezeichnet ist.
- Wer weitertippt, bricht einen unfertigen Bau ab. Fertige Looks bleiben liegen, die letzten vier,
  auf Geräten mit höchstens 2 GB Arbeitsspeicher (`navigator.deviceMemory`) nur der gezeigte und der
  davor. Wer zurückgeht, sieht sie sofort. Jeder kostet gut 15 MB als Leinwand und noch einmal als
  Textur. Bisher blieb jede Probe bis zum Verlassen liegen, je 48 MB.
- Gerechnet wird mit `faerbenKompakt`: Zeile für Zeile die Rechnung von `faerben`, nur mit den Karten in
  Kurzform. `faerben` selbst bleibt unverändert (der Wolf im Level wird damit gefärbt und soll nicht
  langsamer werden).

**Die Karten liegen nicht mehr auf der Grafikkarte.** Ein eigener Phaser-Lader legt sie als Bild in den
Cache „wolf-karten“ (`messhaken.cache.custom`), entpackt wird mit `decode()` neben dem Spiel. Das gilt
auch für den Wolf im Level; die Bildpunkte sind dieselben.

**Dieselben Bilder wie im Level.** `fanshop-laden-pruefen.mjs` baut einen Look mit Fell, Muster,
Augen, Trikot und Schuhen und einen mit Mütze über beide Wege, `look-probe.ts` und `lookTextur` (wie
für das Level), und vergleicht drei Bilder Bildpunkt für Bildpunkt: gleich. `fanshop-pruefen.mjs`
vergleicht `faerbenKompakt` mit `faerben` auf Zufallsdaten rund um die Schwelle, für alle 64 Mischungen.

**Eine Zeitgrenze in der CI:** Bei vierfach gebremster CPU muss die Markierung im Median aus fünf Tipps
nach unter 100 ms gezeichnet sein (`fanshop-laden-pruefen.mjs`, Schritt 2b).

## Gemessen

`werkzeug/fanshop-tempo.mjs`, Tablet-Maße, CPU vierfach gebremst, vorher und nachher direkt
nacheinander auf demselben Rechner. Mittel über acht Artikel bzw. vier Reiter; der Rechner war dabei
voll ausgelastet, einzelne Läufe streuen um den Faktor zwei.

| | vorher | nachher |
|---|---|---|
| Artikel: Markierung | 134 ms (höchstens 243) | 39 ms (höchstens 59) |
| Artikel: erstes Vorschaubild | 778 ms (höchstens 1500) | 56 ms (höchstens 92) |
| Artikel: Ruhe läuft im neuen Look | 1452 ms (höchstens 2284) | 410 ms (höchstens 558) |
| Artikel: längste Aufgabe je Tipp | 96 bis 1350 ms | höchstens 54 ms |
| Reiter: Markierung | 280 ms (höchstens 565) | 98 ms (höchstens 169) |
| Laden öffnen: Knöpfe da | 2073 ms | 1289 ms |

Mit den Maßen des Tablets, auf dem der Befund entstand (Galaxy Tab A 10.1 von 2016: 1280 x 800,
Pixeldichte 1,5, 2 GB Arbeitsspeicher), CPU sechsfach gebremst:

| | vorher | nachher |
|---|---|---|
| Artikel: Markierung | 219 ms (höchstens 309) | 63 ms (höchstens 95) |
| Artikel: erstes Vorschaubild | 1051 ms (höchstens 2171) | 87 ms (höchstens 125) |
| Artikel: Ruhe läuft im neuen Look | 1971 ms (höchstens 3484) | 652 ms (höchstens 1203) |
| Artikel: längste Aufgabe je Tipp | 109 bis 1820 ms | höchstens 110 ms |
| Reiter: Markierung | 309 ms (höchstens 374) | 67 ms (höchstens 113) |
| Laden öffnen: Knöpfe da | 3812 ms | 1779 ms |
| nach 17 Tipps: JS-Speicher | 482 MB | 78 MB |
| nach 17 Tipps: Bildpunkte der Proben | 19 Texturen, 432 MB | 3 Texturen, 29 MB |

Gebremst wird nur die CPU; Grafikkarte und Speicher bleiben die des Messrechners. Auf dem Tablet
selbst ist nicht gemessen.

Ungebremst: Markierung 30 → 22 ms, erstes Vorschaubild 246 → 37 ms, Ruhe läuft 476 → 141 ms, lange
Aufgaben je Tipp 135 bis 226 ms → keine.

## Verworfene Alternativen

- **Ein Worker mit OffscreenCanvas.** Das Lesen der Bildpunkte bliebe im Hauptthread oder bräuchte
  `createImageBitmap` je Karte (je 30 MB entpackt, zusätzlich), Safari kann OffscreenCanvas erst seit
  16.4. Die Zugriffe einmal je Besuch statt je Tipp und das Bauen in Scheiben reichten in der Messung.
- **Mit wenigen Bildern zuerst** (wie bisher jedes zweite Bild der Ruhe): Das Ruckeln war schon einmal
  da. Ein Standbild ist ehrlicher, und die volle Ruhe folgt in einer halben Sekunde.
- **Die Looks aller Artikel eines Reiters vorab bauen:** acht Looks sind über 120 MB Grafikspeicher.

## Konsequenzen

- Auf dem Tablet sieht ein Kind sofort, dass sein Tipp angekommen ist, und der Wolf steht im neuen
  Look, bevor es hinschaut. Knöpfe reagieren, während die Vorschau entsteht.
- Kurz nach dem Antippen steht der Wolf still, bis die Ruhe ganz da ist (gebremst eine halbe Sekunde,
  am Rechner eine Zehntelsekunde).
- Der Laden hält rund 30 MB Bildpunkte im Arbeitsspeicher, solange er offen ist.
- Offen bleibt die längste Aufgabe beim Öffnen: Der ganze Atlas „wolf“ (4025 x 1888) wird entpackt und
  hochgeladen, gebremst gut eine halbe bis eine Sekunde. Ein eigener, kleinerer Atlas mit nur Ruhe und
  Jubel für den Laden würde das halbieren; das braucht eine Änderung an `npm run atlas`.
