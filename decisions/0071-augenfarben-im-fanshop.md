# 0071 — Augenfarben im Fanshop: eigene Augenkarte, zweite Reihe im Reiter „Kopf“

- **Status:** Angenommen
- **Datum:** 2026-12-28
- **Ändert:** [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md) Punkt 1 („Die Augen bleiben blau,
  in jedem Aussehen“) und die Konsequenz „ein vierter Bereich hieße eine zweite Karte“, die
  hiermit eingelöst ist
- **Erweitert:** die Ausnahme aus [0044](0044-profile-koop-level-und-fell-im-fanshop.md) Punkt 3
  (Fell im Fanshop frei) um die Augenfarbe
- **Betrifft:** `src/logik/fanshop.ts`, `src/logik/fanshop-katalog.ts`, `src/logik/umfaerben.ts`,
  `src/spiel/wolf-look.ts`, `src/spiel/szene-fanshop.ts`, `kunst/ausstattung.mjs`,
  `kunst/figur-bau.mjs`, `werkzeug/fanshop-atlas.mjs`, `werkzeug/fanshop-pruefen.mjs`,
  `werkzeug/fanshop-laden-pruefen.mjs`, `werkzeug/fanshop-film.mjs`, `werkzeug/dienst-pruefen.mjs`

## Kontext

Der Betreiber wünscht im Fanshop andere Augenfarben für den Wolf. Bisher waren die Augen in
keinem Bereich der Bereichskarte: Augenteile galten als „sonst“, und 0048 hielt fest, dass sie
in jedem Aussehen blau bleiben. Die drei Kanäle der Bereichskarte sind mit Fell, Trikot und
Schuh belegt.

Die Iris ist in beiden Augenteilen des Rigs ein flaches Blau ohne Schatten (#4295CD, #4A96CA,
#3D97D3, #4895CA). Sie steht in jeder Animation, die den Kopf dreht, den Blick wandern lässt
(Pupille in der Iris, `PUPILLEN` in `regeln-rig.mjs`) oder das Auge zusammenzieht (`lid` in
„autsch“). Ein eigenes Blinzeln im Atlas gibt es nicht; das Augenteil wird nur in „autsch“
gestaucht.

## Entscheidung

1. **Blau bleibt die Grundausstattung.** Der ausgelieferte Wolf und jeder Wolf außerhalb des
   Spiels hat blaue Augen. Andere Augen wählt ein Kind im Fanshop selbst, wie Fellfarbe und
   Muster (0044).
2. **Ein neuer Platz „augen“ im Reiter „Kopf“, zweite Reihe.** Oben stehen „Ohne“, Mütze und
   Kappe, darunter vier Augenfarben: **Blau** (gratis), **Braun** 20, **Grün** 20,
   **Gold** 25 (im Code `augen-bernstein`). Kopf-Artikel und Augen sind zwei Plätze wie Fellfarbe und Muster im
   Reiter „Fell“: eine Kappe und grüne Augen zugleich. Augen zieht man nicht aus, man wechselt
   sie (wie das Fell).
3. **Die Iris bekommt eine eigene Karte** (`wolf-augen.png`), gebaut aus dem Rig wie die
   Musterkarten: Iris rot, alles andere schwarz, ohne Sticker-Rand, gelesen über den Rotwert.
   Welcher Pfad Iris ist, entscheidet `bereichVon` in `kunst/ausstattung.mjs`: im Augenteil
   das kräftige Blau (Blau mindestens 60 über Rot, Grün mindestens 40 über Rot). Pupille,
   Ring, Lederhaut und Glanzlicht bleiben, wie sie sind.
4. **Ein Augenartikel hat eine Farbe, keinen Verlauf.** Die Iris ist flach; andere Töne
   liegen in den Bildpunkten nur an ihren Kanten, gemischt mit Pupille, Ring, Lederhaut und
   deren grauem Schatten.
5. **Die Iris wird herausgerechnet, nicht über die Helligkeit gefärbt.** Die Augenkarte sagt
   je Bildpunkt, welcher Anteil Iris ist. Genau dieser Anteil Blau (`IRIS`, #4295CD) wird gegen
   die neue Farbe getauscht, der Rest des Punktes bleibt. Das gilt ab der kleinsten Stufe der
   Karte. Zwei Wege davor sind am Bild gescheitert: Über die Helligkeit (wie beim Fell) wurde
   ein grauer Randpunkt mit wenig Iris satt dunkelgrün, und der Rand der Iris sah gepunktet
   aus; mit der Schwelle der Bereichskarte blieben fast weiße Randpunkte mit einem Hauch Blau
   stehen, als hellblaue Pünktchen um eine braune Iris.
6. **Was mit dem Blick wandert, entscheidet die Farbe der Vorlage.** `teileUmfaerben` lässt
   die alte Füllfarbe am Pfad stehen (`data-vorlage`), und `figurSvg` liest sie für
   `PUPILLEN.aus`. Sonst wanderten in der Karte Irisstücke mit, die im Atlas stillstehen.
7. **Das Kartenbild zeigt die Augen aus der Nähe**, in einem Oval mit dunklem Ring, wie unter
   der Lupe. Am ganzen Kopf wäre die Iris auf der Karte keine zehn Punkte groß.

## Gemessen

| | Wert |
|---|---|
| Atlas `wolf.png`, Bereichskarte, beide Musterkarten nach dem Bau | Byte für Byte wie vorher |
| Augenkarte | 30 KB PNG, 21 KB WebP (ausgeliefert); geladen nur, wenn ein Look andere Augen trägt |
| Ladenbilder | 69 KB → 90 KB WebP (vier Augenbilder mehr) |
| Bau zusätzlich | ein Prozess mehr, gleichzeitig mit den anderen Karten (alle Fanshop-Karten 85 bis 105 s) |
| Augen über die Karte gegen direkt aus dem umgefärbten Rig gezeichnet | unter 0,005 % der sichtbaren Bildpunkte weichen um mehr als 48 ab (Stand, Rennen, Sprung, Hocke, Autsch; mit Fell zugleich 1,3–1,4 %, so viel wie Fell allein) |
| Iris im Bild `idle-00`, im Laden zur Probe und im Level (`fanshop-laden-pruefen.mjs`) | 95 von 95 Iris-Punkten grün, keiner blau |

## Begründung

- **Eine eigene Karte statt einer Mischfarbe in der Bereichskarte:** Magenta (Rot und Blau)
  oder Gelb als vierter Bereich wäre an jeder weichen Kante zwischen Fell und Schuh oder
  Fell und Trikot nicht von der Iris zu unterscheiden; ein Bein bekäme braune Säume. Die
  eigene Karte ist eindeutig, klein, und die Bereichskarte bleibt unverändert – bestehende
  Looks sehen genau aus wie vorher.
- **Nicht über das Blau im Atlas erkennen:** Ging für die Vorlage, aber an Kanten wird das
  Blau dunkel oder hell und ließe sich nicht sauber von Schatten trennen. Die Karte kommt aus
  dem Rig wie alle anderen (0048).
- **Zweite Reihe im Reiter „Kopf“ statt eines fünften Reiters:** Vier Reiter füllen die Tafel
  mit je 170 Punkten Breite. Ein fünfter hätte alle schmaler gemacht. Im Reiter „Kopf“ war
  die zweite Reihe frei, und Augen gehören zum Kopf.
- **Vier Farben, nicht fünf:** Eine Reihe hat vier Plätze. Grau fiel weg, weil graue Augen in
  grauem Fell kaum zu sehen sind. Die gelbe Farbe ist die Augenfarbe echter Wölfe; sie heißt im Laden „Gold“, weil Kinder das Wort kennen (ursprünglich „Bernstein“).
- **Preise wie Schuhe und Kappe:** Augen sind ein kleines Stück Wolf. Der billigste Artikel
  bleibt die Mütze (15).

## Konsequenzen

- Gespeichert wird wie bisher (`hat:augen-gruen:20`, `trage:augen:<zeit>:augen-gruen`). Ein
  alter Speicherstand ohne diese Einträge gilt unverändert: blaue Augen. `VERSION` bleibt 1.
- Der Abgleich-Dienst prüft Teile nur auf Form und Größe (`standPruefen`), nicht einzelne
  Einträge; die neuen Einträge gehen durch. Eine ältere Fassung des Spiels übergeht
  `trage:augen` beim Lesen, der Dienst behält ihn in der Menge.
- Looks ohne Augenfarbe behalten ihren Schlüssel und Texturnamen (`lookSchluessel`).
- Das Menü zeigt weiter den ausgelieferten Wolf (nur die Fanshop-Kachel trägt die Kappe).
- Neue Augenfarben sind ein Eintrag im Katalog mit einer Farbe (`#RRGGBB`).
