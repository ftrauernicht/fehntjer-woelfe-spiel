# 0030 — Was steht, steht auf etwas

**Stand:** angenommen · 18.12.2026

## Lage

Im Probelevel schwebte immer wieder etwas: ein Halm über der Kante, ein
Ball neben seinem Tritt, ein Pfosten über einer Kerbe im Boden. Einzeln
korrigiert hielt das nicht — die Pfosten in der Luft vor
[0025](0025-bauregeln-statt-einzelfaelle.md) waren schon einmal behoben.
Die Ursache war nicht eine, sondern fünf (U1–U5):

| | Ursache |
|---|---|
| U1 | eine von Hand getippte Standzeile, die vom Gelände nichts weiß |
| U2 | Überhang: Die Zeile stimmt, der Fuß reicht über das Ende des Bodens |
| U3 | durchsichtiger Rand unter dem Fuß im Bild |
| U4 | sichtbare Oberfläche ≠ Kollisionsoberfläche (Narbe, Wasserspiegel) |
| U5 | bewegliche Unterlagen: Klappe, Kahn, Schranke |

Eine Regel, die nur eine davon abdeckt, lässt die anderen vier durch.

## Entscheidung

**Die Höhe eines Teils wird gerechnet, nicht getippt, und jeder Bau prüft
sie. Was nicht steht, hält den Bau an.**

**Jedes Teil hat eine Auflage-Art** (`AUFLAGE` in
`kunst/vorlage/regeln-kulisse.mjs`). Ohne Eintrag gilt `steht` — damit kann
nichts aus Versehen frei sein.

| Auflage | heißt |
|---|---|
| `steht` | Fuß auf festem Boden oder einer Plattform |
| `schwimmt` | Fuß auf dem Wasserspiegel |
| `steckt` | taucht je Untergrund um eine eigene Tiefe ein, `eintauchen: { wasser, land }`; fehlt die Tiefe für den Untergrund, auf dem es steht, ist das ein Fehler und keine Null |
| `haengt` | hängt an etwas darüber — gibt es noch nicht und ist darum ein Verstoß |
| `frei` | darf frei im Raum sein, nur mit Begründung im Regelwerk |

**Die Zahlen** (`MINDEST_AUFLAGE`, `HOECHSTE_LUFT` in `src/logik/auflage.ts`):

- **80 %** der Fußspanne müssen aufliegen. Die Fußspanne ist gemessen
  (`fussVon`/`fussBis` aus dem Alphakanal, `kulisse-bauen.mjs`), nicht die
  Bildbreite.
- **Höchstens 2 Spielpixel** Luft. Dieselben 2 px sind die Toleranz, mit der
  zwei fast gleich hohe Flächen als eine Ebene gelten — für das Auge ist das
  eine Standlinie.

**Die Leveldaten tragen für alles, was aufliegt, nur noch x** (linke
Bildkante, in Kacheln) und, wo zwei Ebenen übereinanderliegen, `"oben"`
oder `"unten"`. Die Höhe rechnet `levelPlatzieren()` in
`src/logik/auflage.ts` — dieselbe Funktion für die Szene und für die
Prüfung. Zwei Rechnungen wären zwei Wahrheiten.

**Geprüft wird an der Narbe, nicht am Körper.** Auf Gelände zählt Spalte
für Spalte die gemalte Narbe: Eine Spalte trägt, wenn die Narbe dort
höchstens 2 px unter dem Fuß liegt.

**Laut, nicht still.** `werkzeug/schweben-pruefen.mjs` hängt in
`npm run spiel:bauen` und bricht mit einer Meldung ab, die Tabelle, Eintrag,
x und Grund nennt:

```text
VERSTOSS  SCHMUCK[2], x 14.7, Eintrag [14.7,"wollgras"]
          wollgras bei 14,7: nur 0 % des Fusses haben Boden (Boden endet bei 15,0, ...)
```

Im Entwicklungsbau meldet die Szene denselben Verstoß mit `console.error`
und einem roten Rahmen am Teil. Wer einen Verstoß bewusst stehen lässt,
trägt ihn mit Tabelle, genauem x und Grund in `AUSNAHMEN` der Leveldaten
ein; er steht dann in jeder Prüfung, hält sie aber nicht an. Eine Ausnahme,
zu der es keinen Verstoß gibt, hält den Bau an.

## Entschieden vom Betreiber am 18.12.2026

- **Pokale sind `frei`** — sie dürfen schweben, damit auch einmal ein
  schwieriger Sprung nötig ist.
- **Mindestauflage 80 %.**
- **Überlappungen, die nur in der Tiefe aufgehen** (Heide vor einem
  Torfblock, Moortreppe torf-2/torf-3), **werden im Level aufgelöst** — keine
  Auflage-Art „vorne“.
- **Bülten stecken auch an Land** ein Stück im Boden, wie im Wasser.
- **Bälle auf Klappe und Kahn fahren mit** (gebaut in `src/logik/mitfahren.ts`),
  statt verboten zu werden. Auf der drehenden Klappe hält sie eine Leiste am
  Deck, an der der Ball hängen bleibt.

## Begründung

**Warum gerechnet statt getippt.** Die getippte Standzeile war die häufigste
Ursache (U1): Sie wusste nichts vom Gelände, und wer das Gelände änderte,
vergaß sie. Eine Zahl, die es nicht gibt, kann nicht veralten.

**Warum Narbe statt Körper.** Der Arcade-Körper ist eine gerade Linie, die
gemalte Narbe nicht. Gemessen lag sie im Median 2–3,5 px über der
Körperoberkante, und nur 27–41 % der Spalten lagen innerhalb ±2 px. Kerben im
Stickerrand lassen Himmel durch (buelte-klein 47, birke 6 und 129): Wer auf
der Körperlinie über einer Kerbe steht, steht sichtbar über Himmel. Am
Körper geprüft, wären genau diese Fälle grün gewesen.

**Warum laut statt still korrigieren.** Die *Höhe* ist keine Korrektur
mehr, sie ist die einzige Quelle. Ein Verstoß heißt deshalb: Das *x* geht
nicht — und welches x stattdessen, ist eine Entscheidung über das Bild des
Levels (links oder rechts, verschieben oder weglassen), die ein Werkzeug
nicht treffen kann. Ein stilles Einrasten hätte einen Halm irgendwohin
gerückt, wo ihn niemand hingesetzt hat, oder ihn bei 12 % Auflage stehen
lassen. Engines kennen „Snap to Floor“ seit Jahren und haben genau damit
ihre Falle: gemessen vom Ursprung statt vom sichtbaren Fuß.

**Warum die festen Fälle mit in den Bau.** Teil 1 der Prüfung fragt nur, ob
das Level der Regel genügt. Wer die Regel lockert, bekommt dort Grün.
Nachgeprüft: `MINDEST_AUFLAGE` probeweise auf 0,5 — das Level hatte weiter
0 Verstöße, 6 der 49 festen Fälle (`werkzeug/auflage-faelle.mjs`) wurden rot.

**Warum im Bau und nicht beim Start des Spielservers.** Die Prüfung hängt
nur in `spiel:bauen`, nicht in `kulisse` und damit nicht in `spielen`. Wer
ein Teil falsch setzt, soll das Level trotzdem starten können: Dort zeigt der
rote Rahmen die Stelle, und daran wird verschoben. Außerdem läuft eine
Änderung an den Leveldaten gar nicht durch `kulisse`. In `spiel:bauen` läuft
`kulisse` jetzt vor dem Atlas des Wolfs: Die Prüfung braucht nur
`kulisse-teile.json`, und so scheitert ein Bau nach rund 25 s statt nach
rund 100 s.

## Was die Bestandsaufnahme fand

Gemessen im laufenden Spiel auf `ac8cc6f` (`probe/schweben-vorher.json`),
jeder Fund als Ausschnitt in voller Größe einzeln angesehen:

- **34 Verstöße** unter 137 gemessenen Bildern: 14 Bälle, 10 Schmuck,
  9 Dinge, 1 Stegpfosten.
- **U3 gab es nicht:** Der durchsichtige Rand unter dem Fuß ist bei allen
  64 Teilen 0.
- **Bälle saßen mit der Mitte auf x**, alles andere mit der linken Kante —
  neun Bälle hingen halb neben ihrem Tritt. Seitdem gilt eine Konvention:
  linke Bildkante.
- **Überhang (U2)** schlimmer als vermutet: schilfkolben 94,8 hing 160 px
  über dem Wasser; torflore 261 lag zu zwei Dritteln über dem Kanal.
  Vier Schilfkolben standen auf dem abgerundeten Anfang eines Laufs.
- **U5 war schon da:** Bei offener Klappe hing Ball 58,5 in der Luft, mit
  dem Kahn schwebte Ball 66,4 davon.
- **Die Messung hatte selbst einen Fehler:** Sie nahm je Spalte die Narbe,
  die dem Fuß am nächsten liegt, statt der höheren, sichtbaren — das ergab
  Scheinverstöße.
- **Die Regel reicht nicht ganz ans Auge:** torf-2 bei 26,85 und ein
  Stegpfosten bei 155,8 bestanden mit 2 px; im Ausschnitt in voller Größe
  schien trotzdem ein Himmelsstreifen durch.

Nach dem Umbau (`probe/schweben-nachher.json`): 0 Verstöße unter 132
gemessenen Bildern.

## Verworfene Alternativen

- **Still einrasten lassen** — siehe Begründung.
- **Die Bildmessung in den Bau** (`werkzeug/schweben-messen.mjs`). Sie misst,
  was die Szene wirklich gezeichnet hat, und findet damit, was die Zahlen
  nicht wissen. Aber sie braucht Spielserver und Browser, ist langsam und
  prüft das *Bild*, das sich nur ändert, wenn Kunst sich ändert. Sie bleibt
  eine eigene Prüfung — nach jeder Änderung an Kulissenbildern,
  `regeln-kulisse.mjs` oder `kulisse-bauen.mjs`. Ebenso
  `mitfahren-pruefen.mjs` (Klappe, Kahn) und `auflage-abgleich.mjs`
  (Flächenmodell gegen die Arcade-Körper der Szene).
- **Prüfen am Körper** — siehe Begründung.
- **Auflage-Art „vorne“** für Überlappungen in der Tiefe — vom Betreiber
  verworfen.
- **60 % Mindestauflage** (erster Vorschlag im Plan) — vom Betreiber auf 80 %
  gesetzt.

## Konsequenzen

- Was schwebt, kommt nicht in einen Bau. Wer ein Teil setzt, setzt nur x;
  wer Gelände verschiebt, bekommt die Höhen mitgeliefert — oder eine Meldung,
  welches Teil jetzt nicht mehr steht.
- Ein Verstoß wird **im Level** behoben, nicht durch Lockern der Regel.
  Die festen Fälle halten die Regel fest; eine Änderung an ihr ist ein neues
  ADR.
- Die Prüfung ist nur so gut wie `kulisse-teile.json`. Allein aufgerufen,
  warnt sie, wenn `regeln-kulisse.mjs` oder `kulisse-bauen.mjs` neuer sind.
- **Offen:**
  - Die Regel begrenzt Luft, nicht Einsinken. Die Nachher-Messung führt
    29 Teile als „eingesunken“ (Fuß im Median 5,5–10,5 px unter der
    sichtbaren Narbe). Ob das als Stehen im Gras gilt oder ein Fehler ist,
    ist nicht entschieden.
  - Die 2 px reichen nicht überall ans Auge (torf-2 26,85, Stegpfosten
    155,8) — die Bildmessung bleibt deshalb nötig.
  - Dinge außer Bällen auf beweglichen Flächen sind verboten, nicht gebaut;
    `haengt` gibt es nicht.
  - `schweben-pruefen.mjs` kennt ein Level, das Probelevel. `levelPlatzieren`
    nimmt jede Datei derselben Form; mit dem zweiten Level kommt die Schleife.

## Nachtrag: Einzelheiten aus dem Arbeitsplan

Der Arbeitsplan „nichts schwebt“ ist nach der Umsetzung entfallen. Was nur
dort stand:

- **Die Leiste an der Klappe ist 16 px hoch** (Ballradius r = 16,8). Ruhig
  betrachtet hielte sie ab 11,6 px (Kippwinkel acos((r − h)/r) ≥ 72°). Aber
  `weich()` bremst den Schwenk am Ende mit 5,2 rad/s² ab; 120 px vom
  Scharnier hebt das den Ball fast vom Deck (628 px/s² gegen 618 px/s²
  Schwerkraft senkrecht zum Deck). Als starre Hohlkugel um die Leistenkante
  gerechnet, rollt er mit 12–14 px darüber, hebt sich mit 15 px um 4,4 px,
  mit 16 px um 0,3 px. Der Ruck wird im Spiel nicht gerechnet; die Höhe ist
  so gewählt, dass es nicht nötig ist. Verworfen wurde, den Ball frei über
  das Scharnier abrollen zu lassen: Er lag 7,5 s nach Levelstart im Kanal,
  in jedem Lauf, bevor ein Spieler dort sein kann.
- **Die Klappe liegt auf ihren Bohlen.** Ihre getippte Oberkante (41) lag
  auf dem weißen Band unter dem unteren Holm, die Bohlen beginnen 11 px
  tiefer. Seitdem ist 41 nur noch `GELAENDER` (Start der Bohlensuche und
  Drehpunkt), die `oberkante` ist der Median der gemessenen Bohlenlinie (52).
  Die Sohle des Wolfs liegt danach im Median 1,9 px unter der Bohlenlinie,
  vorher rund 9 px darüber.
- **`.ts`-Endungen in Importen.** Node lädt die Logikdateien direkt, schreibt
  aber `./werte.js` nicht auf `./werte.ts` um. Darum importieren
  `level-probe.ts` und `auflage.ts` ihre Nachbarn mit `.ts`
  (`allowImportingTsExtensions`; geht, weil `noEmit` gesetzt ist). So nutzen
  Szene und Prüfung ohne Bauschritt dieselbe Funktion.
- **Vorbilder:** „Snap to Floor“ in Godot, CryEngine und Unity-Werkzeugen;
  Level-Validatoren gegen schwebende Objekte (BeamNG Level Validator, Arma
  Reforger Floaters Finder); regelbasierte Deko in LDtk-Auto-Layern und
  Tiled-Automapping, wo der Untergrund bestimmt, was wo stehen darf.
  Quellen: https://documentation.beamng.com/world_editor/windows/level_validator ·
  https://community.bistudio.com/wiki/Arma_Reforger:Floaters_Finder_Plugin ·
  https://ldtk.io/docs/general/auto-layers/auto-layer-rules ·
  https://doc.mapeditor.org/en/latest/manual/automapping/

## Nachtrag 29.12.2026: Ein Ball, der auf der Klappe zur Ruhe kommt

Rückmeldung aus Level 2: ein Ball, der sich nicht mit der Brücke bewegte und über
dem Wasser schwebte. Die Leveldaten waren richtig; jeder Ball, der dort von Anfang
an auf einer Klappe liegt, fährt mit. Es traf einen Ball, den ein anderer Ball
geweckt hatte. Er rollte über das geschlossene Deck, blieb liegen und ruhte, und
die Ruheprüfung der Szene fragte `overlapRect` nach einem Körper unter ihm. Die
Klappe schaltet ihren Körper beim Öffnen nur ab (`enable`), im Suchbaum der festen
Körper bleibt er. So hielt der abgeschaltete Körper den Ball für immer an der
Stelle, an der das geschlossene Deck lag. Ein geweckter Ball verblasst nicht wie
ein angestoßener; er blieb, bis man ihn trat. Auch der gelernte Sammlerweg in
`dorf` führte über so einen Ball: Ball 18 an der Klappe bei 124 hing dort in der
Luft, als die Klappe aufging. Seitdem fährt der Ball mit, und dieser Weg endet
bei Kachel 224 statt im Ziel, in beiden Läufen bitgleich. Er muss neu gelernt
werden; bis dahin meldet die CI dort einen Hinweis, keinen Fehler.

Seitdem:

- **Getragen wird nur von einem Körper, der trägt** (`enable`), wie es die
  Prüfung beim Zusammenhalten zu zweit schon tat.
- **Wer auf einem fahrenden Deck zur Ruhe kommt, wird wieder dessen Kind**
  (`aufsteigen` in der Szene, dieselbe Erkennung wie beim Start, `liegtAuf`).
  Auf der Klappe rollt er beim Heben bis an die nächste Leiste oder ans
  Scharnier, auf dem Kahn fährt er mit. Eine neue Leiste bekommt er nicht;
  die gibt es nur für Bälle aus den Leveldaten.
- **Verworfen:** nur `enable` prüfen. Dann fiele der Ball beim Öffnen durch das
  Deck, das sich gerade unter ihm hebt, ins Wasser, und Platin wäre verloren,
  obwohl er auf der Brücke lag.
- **Geprüft** in `werkzeug/mitfahren-pruefen.mjs`, Lauf G: Ball 7 auf der Klappe
  und Ball 8 auf dem Kahn in probe werden geweckt und angeschoben und müssen
  danach wieder mitfahren, mit höchstens 2 px Luft. Die Prüfung läuft in der CI
  im Job „Bestweg probe“. Ohne die Änderung ist Lauf G rot.
