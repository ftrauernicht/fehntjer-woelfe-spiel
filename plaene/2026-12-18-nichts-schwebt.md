# Plan: Was steht, steht auf etwas

*Arbeitsplan vom 18.12.2026. Wenn umgesetzt, wird die Regel ADR 0029 und dieser
Plan wird gelöscht. Baut auf [ADR 0025 — Bauregeln statt Einzelfälle](../decisions/0025-bauregeln-statt-einzelfaelle.md) auf.*

## 1. Durchdacht: Warum etwas schwebt

„Schweben" heißt im Bild: **Die unterste deckende Pixelreihe eines Teils berührt
nicht die sichtbare Oberfläche dessen, worauf es stehen soll.** Das hat bei uns
nicht eine Ursache, sondern fünf — und eine Regel, die nur eine davon abdeckt,
lässt die anderen vier durch:

| # | Ursache | Beispiel / Stand im Code |
|---|---|---|
| U1 | **Von Hand getippte Standzeile** passt nicht zum Gelände, oder das Gelände wurde später geändert | `SCHMUCK` und `DINGE` in `szene-probe.ts` tragen je eine Zeile, die vom Gelände nichts weiß |
| U2 | **Überhang an einer Kante**: Die Zeile stimmt, aber der Fuß reicht über das Ende des Bodens hinaus | Verdacht (nicht geprüft): `wollgras` bei 55,9 auf Boden bis 56; `schilfkolben` bei 94,8 auf der Kante bis 95 |
| U3 | **Durchsichtiger Rand unter dem Fuß** im Bild: Das Teil sitzt mit der Bildunterkante richtig, der sichtbare Fuß aber höher | `wollgras` ist 48 px hoch, gemessen deckend bis 46 px; Schmuck wird mit `setOrigin(0, 1)` an die Bildunterkante gesetzt |
| U4 | **Sichtbare Oberfläche ≠ Kollisionsoberfläche**: Grasspitzen, Narbe, Wasserspiegel | Für Böden schon einmal passiert und gelöst (`festeOberkante` in `kulisse-bauen.mjs`: „Torfstapel, Birken und Heide standen alle ein Stück zu hoch"). Für Wasser: Schmuck im Kanal wird **nicht** abgesenkt, `DINGE` schon (`tiefer()`) |
| U5 | **Bewegliche Unterlagen**: Was auf Kahn, Klappe oder Schranke steht, muss mitfahren | Heute steht nichts darauf; die Regel muss es trotzdem verbieten oder abdecken, sonst ist es der nächste Fehler |

Dass das Thema schon einmal aufkam (U4, Pfosten in der Luft vor ADR 0025), zeigt:
**Einzelkorrekturen halten nicht.** Es braucht eine Regel, die die Zahl gar nicht
erst von Hand entstehen lässt, und eine Prüfung, die jeden Bau anhält.

## 2. Was andere machen (Recherche)

- **Snap to floor / ground** ist in jeder großen Engine ein Werkzeugbefehl
  (Godot: „Snap Object to Floor", CryEngine: „Snap to Terrain", Unity-Toolkits:
  `SnapToGround`). Bekannte Falle dort: Gemessen wird vom Ursprungspunkt statt vom
  sichtbaren Fuß → halb eingesunken oder schwebend. Genau unsere U3.
- **Prüfwerkzeuge gegen Schwebendes** gibt es als Level-Validatoren: BeamNG
  „Level Validator" (findet *floating objects*, mit Fehlalarmen), Arma Reforger
  „Floaters Finder" (vergleicht Eckpunkte der Hülle mit der Bodenhöhe, eigens für
  Vegetation).
- **Regelbasierte Deko** in Tile-Editoren: LDtk-Auto-Layer dürfen Bewuchs nur auf
  eine Gruppe „feste Wand" setzen, nicht auf Wasser; Tiled-Automapping legt Ausgabe
  nur, wo die Eingabeschicht passt. Gedanke: **Wo etwas stehen darf, ergibt sich
  aus dem Untergrund**, nicht aus einer Koordinate.

Quellen:
https://documentation.beamng.com/world_editor/windows/level_validator ·
https://community.bistudio.com/wiki/Arma_Reforger:Floaters_Finder_Plugin ·
https://ldtk.io/docs/general/auto-layers/auto-layer-rules ·
https://doc.mapeditor.org/en/latest/manual/automapping/ ·
https://forum.godotengine.org/t/how-to-make-3d-object-snap-to-surface-of-another-3d-object-when-placing-in-scene/46075

## 3. Die Regel

**R1 — Jedes Teil hat eine Auflage-Art**, festgelegt in
`kunst/vorlage/regeln-kulisse.mjs` neben der Rolle:

| Auflage | heißt | Beispiele |
|---|---|---|
| `steht` | Fuß liegt auf festem Boden oder einer Plattform | birke, heide, wollgras, heuballen, baumstumpf, eckfahne |
| `schwimmt` | Fuß liegt auf dem Wasserspiegel | seerose, kahn |
| `steckt` | taucht um eine festgelegte Tiefe in Wasser bzw. Boden ein | pfahl, dalben, bülte, torfsode im Kanal |
| `haengt` | hängt an etwas darüber | (heute keins) |
| `frei` | darf frei im Raum sein — **muss im Regelwerk begründet sein** | Pokale (entschieden 18.12.: „die dürfen schweben, damit man vielleicht auch mal einen schwierigen Sprung wagen muss“) |

Ohne Eintrag gilt `steht`. Damit kann nichts aus Versehen `frei` sein.

**R2 — Der Fuß wird gemessen, nicht getippt.** `kulisse-bauen.mjs` misst aus dem
Alphakanal je Teil: `fussUnten` (durchsichtige Reihen unter der untersten
deckenden Reihe) und `fussVon`/`fussBis` (deckende Spalten in den untersten
Reihen). Das gehört neben `oberkante` und `tragend`, die dort schon gemessen
werden. Von Hand überschreibbar wie diese, mit Begründung.

**R3 — Die Höhe wird gerechnet, nicht getippt.** In den Leveldaten stehen für
`steht` und `schwimmt` nur noch **x** und — wo es zwei Ebenen gibt — `"oben"`
oder `"unten"`. Die Höhe ergibt sich aus einer framework-freien Funktion
`auflage()` in `src/logik/auflage.ts`:

```text
auflage(teil, x, gelaende, dinge, stege, kanaele, wahl)
  → { y, getragenAnteil, unterlage }   oder   Fehler
```

Sie sucht unter der Fußspanne die höchste (bzw. gewählte) Oberfläche — sichtbare
Oberkante, nicht Grasspitze — und meldet, welcher Anteil der Fußspanne aufliegt.

**R4 — Mindestauflage.** Ein `steht`-Teil muss mit **mindestens 80 %** seiner
Fußspanne aufliegen (entschieden 18.12.) und darf höchstens **2 Spielpixel** Luft haben.

**R5 — Laut scheitern, nicht still.** Verstößt ein Teil gegen R4, bricht der
Szenenaufbau im Entwicklungsbau mit einer Meldung ab, die Teil, x und Anteil
nennt: *„wollgras bei 55,9: nur 12 % des Fußes haben Boden (Boden endet bei
56,0)"*. Ein schwebender Halm soll nicht im Spiel auftauchen, sondern den Bau
anhalten.

**R6 — Bewegliche Unterlagen.** Was auf Kahn, Klappe oder Schranke stehen soll,
wird deren Kind und bewegt sich mit — oder es ist verboten. Bis es gebraucht wird:
verboten, und die Prüfung kennt die beweglichen Flächen.

*Für Bälle gebaut am 18.12. (Strang s8b, `src/logik/mitfahren.ts`):* Ein liegender
Ball merkt sich seinen Platz am Deck (u), nicht seine Weltlage; wer mitfährt, wird
beim Start aus der Lage erkannt (Fuß zwischen Körperoberkante und sichtbarer
Oberfläche, ±2 px). Er liegt auf der **sichtbaren** Oberfläche — dafür misst
`kulisse-bauen.mjs` je Plattform `oberflaeche` (oberste deckende Reihe je Spalte).
Neigt sich das Deck, rollt er (a = 3/5 · g · sin α, Hohlkugel) zum **gelagerten**
Ende und bleibt dort liegen. Ausprobiert und verworfen: frei über das Scharnier
abrollen lassen. Der Ball fiel aufs Ufer, prallte an der Bülte ab und lag 7,5 s nach
Levelstart im Kanal — in jedem Lauf, bevor ein Spieler da sein kann (die Klappe geht
nach 4 s zum ersten Mal auf). Das Level baute sich selbst ab, Platin war immer weg.
Offen: Dinge (Schmuck, Pokale) auf beweglichen Flächen sind weiterhin nur verboten,
nicht geprüft; geweckte Bälle, die auf dem Kahn zur Ruhe kommen, fahren nicht mit
(Arcade, Schwerkraft an — sie schweben nicht, sie fallen).

*Leiste statt Scharnier, 18.12. (Eigner: „eine Leiste am Deck, an der er festhängen
bleibt“):* Das gelagerte Ende ist jetzt ein **Anschlag** wie jeder andere
(`anschlaege` am Deck); wo ein Ball auf einem drehenden Deck liegt, sitzt an seiner
Talseite eine Leiste, die ihn schon berührt. Höhe 16 px bei r = 16,8: Ruhig betrachtet
hielte ab 11,6 px (Kippwinkel acos((r − h)/r) ≥ 72°), aber `weich()` bremst den
Schwenk am Ende mit 5,2 rad/s² ab — 120 px vom Scharnier hebt das den Ball fast vom
Deck (628 px/s² gegen 618 px/s² Schwerkraft senkrecht zum Deck). Als starre Hohlkugel
um die Leistenkante gerechnet, rollt er mit 12–14 px darüber, hebt sich mit 15 px
um 4,4 px, mit 16 px um 0,3 px. Gerechnet wird dieser Ruck im Spiel nicht; die Höhe
ist so gewählt, dass es nicht nötig ist. **Dabei aufgefallen:** Die von Hand
gesetzte OBERKANTE der Klappe (41) liegt auf dem weißen Band unter dem unteren Holm,
die Bohlen beginnen 11 px tiefer (52). Der Ball liegt jetzt auf den Bohlen
(`bohlenMessen` in `kulisse-bauen.mjs`); der Wolf lief zunächst weiter auf dem
Körper bei 41 und schwebte sichtbar über dem Deck.

*Klappenkörper auf die Bohlen, 18.12. (Koordinator):* Die Ursache war die getippte
OBERKANTE 41. Sie ist weg; die Klappe hat jetzt `GELAENDER` (41, von Hand: Unterkante
des Geländers, Start der Bohlensuche und — unverändert — Drehpunkt), und ihre
`oberkante` ist der Median der gemessenen Bohlenlinie: 52. Körper, `auflage()`,
`schweben-messen` und Bälle folgen daraus; die Klappe schwenkt um denselben Punkt wie
vorher. Ball 58,5 bekam dafür in `BAELLE` die Standzeile 11,75 statt 11,52 (getippt
gegen den alten Körper; Strang s8 setzt Bälle ohnehin nach der Auflage-Regel).
Gemessen aus den Bildpixeln: Die Sohle des Wolfs liegt im Median 1,9 px unter der
Bohlenlinie (Laufzyklus −5,9 bis +5,1 px), vorher rund 9 px darüber. Das Anheben
beim Anstoß greift auf der Klappe nicht mehr; am Kahn bleibt es nötig, solange dessen
Körper auf Ladungshöhe liegt (dort steht auch der Wolf 14 px über dem Bug — offen).
Die Stufe vom Ufer auf die Brücke ist jetzt 44 statt 55 px; ohne Sprung kommt der
Wolf weiterhin nicht hinauf.

**R7 — Geprüft wird bei jedem Bau.** `werkzeug/schweben-pruefen.mjs` wendet
dieselbe `auflage()` auf alle Leveldaten an — ohne Browser — und hängt in
`spiel:bauen` vor Vite. **Geprüft am 18.12.:** Node 25 lädt `src/logik/werte.ts`
direkt, scheitert aber an `bot.ts`, weil dieses `./werte.js` importiert und Node
die Endung nicht umschreibt. Darum importieren `level-probe.ts` und `auflage.ts`
ihre Nachbarn mit `.ts`-Endung (`allowImportingTsExtensions` in `tsconfig.json`;
geht, weil `noEmit` gesetzt ist und Vite `.ts`-Importe versteht).
Dieselbe Funktion für Platzieren und Prüfen: **eine Wahrheit**, nicht zwei.

## 4. Arbeitspakete

### B0 — Bestandsaufnahme (Messung vorher)

Im laufenden Spiel: Für jedes gezeichnete Teil die unterste deckende Reihe gegen
die Oberfläche darunter messen (Spielpixel Luft, Anteil Fußauflage). Ergebnis als
Tabelle `probe/schweben-vorher.json`. Für jeden Fund einen **Ausschnitt in voller
Größe** (Regel: jedes Bild einzeln ansehen, kein Kontaktbogen), den ich einzeln
prüfe, bevor ich ihn „Fund" nenne.

Nachweis: Liste mit Teil, x, Luft in px, Auflageanteil, Ausschnitt.

### B1 — Fuß messen (Atlasbau)

`werkzeug/kulisse-bauen.mjs`: `fussUnten`, `fussVon`, `fussBis` je Teil;
`kunst/vorlage/regeln-kulisse.mjs`: `AUFLAGE`-Tabelle; Ausgabe in
`kulisse-teile.json`. Prüfausgabe in der Tabelle, die das Werkzeug schon druckt.

Nachweis: Für drei Teile von Hand am Bild nachgemessen = Werkzeugwert.

### B2 — `auflage()` und die Leveldaten als Daten

- Die Tabellen `GELAENDE`, `KANAL`, `NIEDRIG`, `DINGE`, `SCHMUCK`, `POKALE`,
  `BAELLE` aus `szene-probe.ts` nach `src/logik/level-probe.ts` (reine Daten, kein
  Phaser) — das ist ohnehin, was ADR 0005 „Level als Daten" verlangt, und die
  Voraussetzung dafür, dass ein Prüfwerkzeug sie ohne Browser lesen kann.
- `src/logik/auflage.ts` mit `auflage()`.
- Kleine Prüfdatei mit festen Fällen: Mitte eines Bodens, Überhang 30 %, Kante,
  Kanal, Steg oben/unten.

Nachweis: alle Fälle grün; `tsc` sauber; Spiel unverändert (Bildvergleich
vorher/nachher an fünf Stellen — die Daten sind nur umgezogen).

### B3 — Platzieren nach der Regel

Die Szene setzt `steht`/`schwimmt`-Teile über `auflage()` statt über die getippte
Zeile; Verstöße brechen ab (R5). Die Leveldaten verlieren ihre Standzeilen für
diese Teile. Funde aus B0 werden **im Level** behoben (Teil verschieben oder
entfernen), nicht durch Lockern der Regel.

Nachweis: Messung B0 wiederholen → 0 Verstöße; jeder geänderte Fund einzeln als
Ausschnitt vorher/nachher; Spiel startet.

### B4 — Prüfung im Bau und ADR

`werkzeug/schweben-pruefen.mjs`, eingehängt in `spiel:bauen`; ADR 0029 „Was
steht, steht auf etwas"; README-Abschnitt (Stand, nicht Geschichte).

Nachweis: absichtlich einen Halm 1 Kachel über eine Kante schieben → Bau scheitert
mit lesbarer Meldung; zurücknehmen → Bau läuft; `git diff` leer.

### B5 — Abnahme durch dich

Spiel starten, die geänderten Stellen anspringen. Du entscheidest, ob es
natürlich aussieht — insbesondere ob 60 % Mindestauflage passt.

## 5. Entschieden am 18.12.2026

- Pokale sind `frei` — sie dürfen schweben.
- Mindestauflage 80 %.
- Überlappungen, die nur in der Tiefe aufgehen (Heide vor torf-1, Moortreppe
  torf-2/torf-3 …), werden **im Level aufgelöst** — keine Auflage-Art „vorne".
- Bülten **stecken auch an Land** ein Stück im Boden, wie im Wasser.
- Bälle auf Klappe und Kahn **fahren mit** (R6 wird gebaut, nicht umgangen).

## 6. Befunde der Bestandsaufnahme (B0, 18.12.)

Gemessen auf `a0848e4`, Ausschnitte von mir einzeln angesehen
(`probe/schweben-vorher.json`, Feld `gesehen`).

- **U3 gibt es nicht:** `fussUnten` ist bei allen 64 Teilen 0.
- **Bälle sitzen mit der Mitte auf x**, Dinge mit der linken Kante — neun Bälle
  hängen halb neben ihrem Tritt. Ein Fehler, viele Folgen.
- **Überhang (U2)** bestätigt und schlimmer als vermutet: schilfkolben 94,8 hängt
  160 px über dem Wasser, wollgras 55,9 16 px; torflore 261 zu zwei Dritteln über
  dem Kanal; bruecken-bock 54,6; torf-3 32,5.
- **Laufanfänge:** Vier Schilfkolben stehen auf dem abgerundeten Anfang eines
  Bodenstücks, der tiefer liegt als die Narbe.
- **U5 ist schon da:** Öffnet die Klappe, hängt Ball 58,5 in der Luft; fährt der
  Kahn weg, schwebt Ball 66,4.
- **Narbe ≠ Körper:** Die sichtbare Grasnarbe liegt im Median 2–3,5 px über der
  Körperoberkante, nur 27–41 % der Spalten liegen innerhalb ±2 px. Kerben im
  Stickerrand lassen Himmel durch (buelte-klein 47, birke 6 und 129). Die Regel
  muss deshalb an der Narbe prüfen, nicht nur am Körper.

## 7. B3 umgesetzt (Strang s8-platzieren, 18.12.)

- **Zwei Durchgänge** in `levelPlatzieren` (logik/auflage.ts): erst DINGE und
  Stadion auf den Boden, dann prüfen sich die Dinge gegeneinander (findet
  Überlappungen); danach SCHMUCK, BAELLE, Fahnen und die Steg-Pfosten auf alle
  Flächen. Pokale bleiben `frei`. Die Daten tragen nur noch x und, wo zwei Ebenen
  übereinanderliegen, `wahl` ("oben"/"unten"; ohne Wahl gilt die obere).
- **Eine x-Konvention: linke Bildkante**, auch für Bälle. Die Fahne ist ein
  Punkt; ihr Stock steht darauf. Füchse und Keiler bleiben Mittelpunkte (keine
  Teile, die auf etwas stehen).
- **Verstöße sind laut**: im Dev-Bau `console.error` und ein roter Rahmen am
  Teil; Ausnahmen (`AUSNAHMEN`, genaues x) als Warnung, verwaiste als Fehler.
- **Die Bildmessung hatte selbst einen Fehler:** Sie nahm je Spalte die Narbe,
  die dem Fuß am nächsten liegt. Wo Abschluss und Kachelfläche eines Laufs sich
  überdecken, ist aber die **höhere** sichtbar. Ergebnis war ein Scheinverstoß
  (heide 211,5, torflore 258,35). Jetzt gelten Narben unter 12 px Abstand als
  eine Fläche.
- **Die Regel reicht nicht ganz ans Auge:** torf-2 bei 26,85 und Steg-Pfosten
  155,8 mit 2 px bestanden die Regel, im Ausschnitt schien trotzdem ein
  Himmelsstreifen durch. Erst der Ausschnitt in voller Größe hat das gezeigt.
- **Offen:** pfahl 76 steht im Fahrweg des Kahns (einzige Ausnahme). Pfahl 109
  und torfsode 111 stehen hinter den Pfosten der Bohlen 103/108 (zwei Wege,
  älter als B3; nur Tiefe, kein Schweben). Die gedrehte Klappe misst
  schweben-messen nicht (das macht mitfahren-pruefen).
