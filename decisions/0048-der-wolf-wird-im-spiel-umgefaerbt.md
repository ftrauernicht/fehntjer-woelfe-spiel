# 0048 — Der Wolf wird im Spiel umgefärbt, Kopf-Artikel folgen einer Kopfmatrix

- **Status:** Angenommen (Weg, Punkte und Preise freigegeben am 24.12.2026; Laden gebaut)
- **Datum:** 2026-12-24
- **Baut auf:** [0001](0001-vektorfigur-statt-generierter-sprites.md), [0013](0013-figurenhoehe-96-kachel-48.md), [0043](0043-menue-editor-fanshop-teilen-vorgemerkt.md), [0044](0044-profile-koop-level-und-fell-im-fanshop.md), [0045](0045-hauptmenue-vor-der-levelauswahl.md), [0047](0047-profile-auf-dem-geraet.md), [0049](0049-lokal-zu-zweit.md)
- **Betrifft:** Fanshop (Stufe 5 des [Plans](../plaene/2026-12-23-menue-profile-koop-shop-touch.md)), Atlasbau, Speicher im Browser
- **Wissen:** [Den Wolf umfärben](../wissen/2026-12-24-den-wolf-umfaerben.md)

## Kontext

Im Fanshop wählt ein Kind Fellfarbe, Fellmuster, Trikot, Schuhe und etwas auf den Kopf
(ADR 0044). Alles muss offline und auf Tablets laufen (ADR 0004), und die Figur kommt aus
dem Rig, nicht aus einem Bildgenerator (ADR 0001).

Der Wolf ist ein Atlas: 384 Bilder zu 175 × 236 Punkten, ein Blatt 4025 × 4012, 4,4 MB als
PNG, **62 MB als Textur**, gebaut in rund zwei Minuten (`npm run atlas`). Zwei Fragen aus
dem Plan: Wie bekommt der Wolf andere Farben, und wo sitzt eine Mütze in jedem Bild?

## Entscheidung

1. **Farben werden im Spiel umgefärbt, nicht je Aussehen gezeichnet.** Beim Bauen entsteht
   neben dem Atlas eine **Bereichskarte** (`wolf-bereiche.png`), Bildpunkt für Bildpunkt
   deckungsgleich: Rot = Fell, Grün = Trikot, Blau = Schuh. Im Spiel übersetzt ein Verlauf
   die Helligkeit jedes Bereichspunkts in die neue Farbe (`src/logik/umfaerben.ts`). Die
   Schattierung der Zeichnung bleibt, nur der Farbton wechselt.
   - Ein Verlauf hat drei Töne (Schatten, Grundton, Licht). Sie treten an die Stelle der drei
     Töne der Vorlage; Schwarz bleibt Schwarz, Weiß bleibt Weiß.
   - Augen, Schnauze, Ohrinneres, Pfoten und Kontur gehören zu keinem Bereich. **Die Augen
     bleiben blau**, in jedem Aussehen.
2. **Welcher Pfad zu welchem Bereich gehört, entscheidet eine Stelle aus Teil und Farbe**
   (`kunst/ausstattung.mjs`), nicht eine Liste einzelner Pfade. Drei Ausnahmen sind am Bild
   gefunden und dort begründet: der Nasenglanz, ein neutral grauer Glanzpunkt und das Grau
   unter dem Stutzen (Sohle).
3. **Ein Fellmuster ist eine Zeichnung je Körperteil** in Rig-Koordinaten
   (`kunst/muster/<name>.svg`). Beim Bauen wird es mit einer Maske aus den Fellpfaden des
   Teils beschnitten und als **Musterkarte** gerendert (`wolf-muster-<name>.png`). Es dreht
   mit Glied, Knie und Kopf, und es liegt nie auf Schnauze, Trikot oder Auge.
4. **Kopf-Artikel folgen einer Kopfmatrix.** Für jedes Atlasbild steht in
   `wolf-ausstattung.json`, wohin der Kopf in diesem Bild abgebildet wird – dieselbe Kette
   wie in `figurSvg` (Kopfdrehung, Stauchung, Neigung, Hub). Jeder Artikel ist **ein** Bild
   (`artikel-<name>.png`, 3–4 KB), gezeichnet wie ein Rig-Teil mit Kontur und Sticker-Rand.
   Damit der Rand nur außen um die Figur liegt und nicht als weißer Strich über der Stirn,
   wird der Kopf mit und ohne Artikel gezeichnet und nur der Unterschied behalten.
   **Kappe und Mütze sitzen auf dem Kopf, die Ohren dahinter** (seit 24.12., nach
   Rückmeldung beim Ansehen: Sie schwebte zwischen den Ohren, war zu klein, der Schirm saß seitlich):
   runde Krone bzw. Haube, gut ein Viertel breiter als vorher, Saum knapp über den Augen,
   der Schirm nach vorn in Blickrichtung. Der Artikel liegt über dem Kopf und verdeckt den
   Ohrenansatz; die Ohrspitzen schauen seitlich heraus, wie bei Cartoonfiguren üblich.
   Ohren *vor* dem Stoff (eine beschnittene Kopie des Kopfes über dem Artikel) war
   versucht und ist verworfen: Kerben in der Silhouette, und die Kuppel ging verloren.
5. **Ein Aussehen ist eine Textur.** Beim Anlegen (oder beim ersten Levelstart) wird der
   Atlas einmal umgefärbt, der Artikel in alle 384 Bilder gezeichnet, und das Ergebnis wird
   eine eigene Textur. Im Spiel bleibt es **ein** Sprite mit **einer** Textur: Hitbox,
   Anker und Bildgröße sind dieselben, die Bewegung ändert sich nicht. Das Aussehen hängt
   am einzelnen Wolf-Sprite, nicht an einer globalen Stelle – zwei Wölfe im Koop können
   zwei verschiedene tragen. Gleiche Looks teilen sich eine Textur (`lookSchluessel`).
6. **Umgefärbt wird in Streifen** von einer Bildzeile Höhe. So liegt nur die fertige
   Leinwand ganz im Speicher, nicht Atlas und Karte zusätzlich – Safari begrenzt den
   Canvas-Speicher.
7. **Die Karten werden verdichtet:** Kontur abziehen, 16 Stufen je Kanal, PNG mit
   Farbtafel. Bereichskarte 2,8 MB → 0,8 MB, Musterkarte 2 MB → 0,1–0,2 MB.

## Gemessen

| | Wert |
|---|---|
| Abweichung zum Atlas, der direkt aus dem umgefärbten Rig gezeichnet ist | 0,7–2 % der sichtbaren Bildpunkte, alle an Kanten (Fell neben Creme) |
| Kopf-Artikel gegen Rig, erstes, mittleres und letztes Bild jeder Animation | höchstens 1,5 % (Mütze in `ducken-06`) – Grenze 3 % |
| Download zusätzlich | Bereichskarte 0,8 MB, je Muster 0,1–0,2 MB, je Kopf-Artikel 7 KB, Ladenbilder 133 KB |
| Bau zusätzlich (`node werkzeug/fanshop-atlas.mjs`, läuft in `npm run atlas`) | rund 140 s, wenn sich etwas geändert hat (vier Prozesse gleichzeitig); sonst 0,3 s |
| Umfärben im Browser, Chrome am Rechner | laden 0,19 s, in Streifen färben 0,4 s, Artikel 0,08 s |
| dasselbe, CPU vierfach gebremst (Annäherung an ein Tablet) | laden 0,19 s, färben 1,1 s, Artikel 0,35 s |
| Look-Textur im Spiel (`spiel/wolf-look.ts`, Fell + Muster + Trikot + Kappe), Rechner / gebremst | 0,3–0,7 s / rund 2 s, einmal je Sitzung und Look |
| Vorschau im Laden (54 Bilder), Rechner / gebremst | 0,08 s / 0,3 s |
| Speicher je getragenem Aussehen | +62 MB Textur, beim Färben kurz +15 MB |

Mit `werkzeug/fanshop-messen.mjs` nachzumessen. Ein echtes iPad steht noch aus.

## Begründung

- **Ein Atlas je Variante** wäre die einfachste Rechnung im Spiel, scheitert aber an der
  Zahl: Jede Variante kostet 4,4 MB Download, 62 MB Textur und zwei Minuten Bau. Schon
  acht Fellfarben mal fünf Muster sind 40 Atlanten; mit Trikots, Schuhen und Mützen sind es
  Tausende. Die Abweichung des Laufzeitwegs zu genau diesem Atlas ist gemessen und
  unsichtbar (siehe oben, Musterbilder im Wissensblatt).
- **Das Rig im Browser zeichnen** kann jedes Aussehen ohne Karte, kostet aber 38 ms je
  Bild am Rechner und 190 ms gebremst: 15 s bzw. 74 s für den Atlas. Zum Vergleich der
  gewählte Weg: unter 2 s gebremst.
- **Ein Paletten-Shader** (eigener Filter in Phaser 4) spart die zweite Textur, braucht aber
  die Bereichskarte ebenfalls als Textur (62 MB), rendert jeden Wolf jedes Bild in einen
  Zwischenpuffer und greift tief in Phasers Renderer. Der Gewinn zeigt sich erst ab drei
  verschiedenen Wölfen gleichzeitig. Bleibt als Ausweg, falls der Speicher auf Tablets
  knapp wird.
- **Den Artikel als zweites Sprite nachführen** wäre ohne Umfärben möglich, verlangt aber,
  dass jede Szene, die einen Wolf zeigt, das zweite Sprite mitbewegt, mitspiegelt,
  mittönt (Treffer-Blinken) und mit ausblendet. In den Atlas gezeichnet gibt es nichts
  nachzuführen. Die Kopfmatrix steht trotzdem in den Daten – für ein Namensschild im Koop
  ist sie ebenso brauchbar.
- **Der Artikel liegt ganz oben**, weil der Kopf ganz oben liegt (`REIHENFOLGE`). Kein Arm
  kann ihn verdecken; die Matrix reicht.
- **Der Verlauf hängt an der Helligkeit, nicht am Farbton**, weil die Kanten eines Bereichs
  im Atlas mit der schwarzen Kontur gemischt sind. Ein Verlauf, der bei Schwarz beginnt,
  färbt eine halb schwarze Kante richtig, ohne zu wissen, wie viel Kontur darin steckt.
  Anteilig gemischt blieb dagegen ein Saum der alten Farbe stehen.

## Punkte

Festgelegt in `src/logik/fanshop.ts`, geprüft in `werkzeug/fanshop-pruefen.mjs`:

| wofür | Punkte |
|---|---|
| Bronze in einem Level, einmalig | 10 |
| Silber zusätzlich | 10 (zusammen 20) |
| Gold zusätzlich | 15 (zusammen 35) |
| Platin zusätzlich | 25 (zusammen 60) |
| jedes Mal durchs Stadiontor, auch beim Wiederholen | 2 |
| Erstes Gold · Erstes Platin · Alle Level geschafft · Alles Gold · Alles Platin | 10 · 20 · 30 · 50 · 100 |

Preise (`src/logik/fanshop-katalog.ts`): Mütze 15, Schuhe gelb oder schwarz je 20, Kappe 25,
Fell braun oder schwarz je 30, Auswärtstrikot 40, Flecken oder Streifen je 50, Fell blau 60 –
zusammen 340. Gratis von Anfang an: Heimtrikot, rote Schuhe, Wolfsgrau, „Ohne“ (Kopf) und
„Ohne Muster“.

Ein Level mit Silber bringt 22 Punkte, zwei mit Bronze 24. Der billigste Artikel kostet 15
(Mütze): nach einem Level mit Silber oder zwei mit Bronze. Alles Platin ohne Wiederholen
bringt 510 Punkte.

- **Der Kontostand wird gerechnet, nicht gespeichert:** verdient (aus dem Fortschritt und
  den gezählten Abschlüssen) minus bezahlt (je Artikel der Preis beim Kauf). Kein
  Speicherfehler kann Punkte erfinden, und der Stand geht nie unter null.
- **Zu zweit gibt es keine Punkte** – weder für Ränge (die zählen zu zweit ohnehin nicht,
  ADR 0049) noch die 2 je Ziel. Erst mit der Koop-Bestenliste wird entschieden, was ein
  gemeinsames Ziel bringt. Sonst wäre zu zweit der schnellere Weg zu Punkten, und das
  Einzelspiel verlöre seinen Wert.
- **„Neu“ heißt: jetzt erreichbar und noch nicht gesehen.** Nicht „alles Ungesehene“ –
  sonst stünde beim ersten Besuch an jedem Artikel NEU. Der Punkt auf der Kachel erscheint
  also, wenn das Spielen etwas Neues erreichbar gemacht hat, und geht weg, sobald der
  Reiter offen war.

## Der Laden

- **Kachel „Fanshop“ im Hauptmenü**, mit rotem Punkt, wenn es etwas Neues gibt. Darauf
  der Wolf mit Kappe. Mit vier Kacheln stehen sie in zwei Reihen; die beginnen etwas
  tiefer, damit das Zahnrad von der rechten Kachel aus noch „hoch“ liegt.
- **Links der Wolf zur Probe:** Er trägt, was gewählt ist, auch was man noch nicht hat,
  und bewegt sich (jedes zweite Ruhebild, nach dem Kauf der Jubel). Gerechnet werden nur
  diese 54 Bilder, nicht der ganze Atlas. (Geändert durch
  [0085](0085-fanshop-vorschau-in-scheiben.md): alle Bilder, in Scheiben gebaut.)
- **Rechts vier große Reiter** (Trikot, Schuhe, Kopf, Fell) mit Bild und einem Wort, darunter
  die Artikel als Karten: Bild, Name, Preis oder „Gehört dir“ / „Trägst du“, „NEU“-Schild.
  Fell hat oben die Farben, unten die Muster.
- **Die Bilder auf Reitern und Karten kommen aus dem Rig** (`fanshop-bilder.png`, gebaut von
  `werkzeug/fanshop-atlas.mjs`): Schuhe als das echte Bein des Wolfs von der Seite, Kopf-
  Artikel als Wolfskopf, der sie trägt, Fellfarben und Muster als Wolfskopf im neuen Fell.
  Frei gezeichnet wirkten die Schuhe wie klobige Kästen. Nur das Trikot bleibt
  gezeichnet – aus dem Rig wäre es ein Rumpf ohne Kopf.
- **Ein großer Knopf sagt, was geht:** „Kaufen für 15“, „noch 10 Punkte“, „Anziehen“,
  „Ausziehen“ (nur Kopf und Muster) oder „Trägst du schon“. **Antippen einer Karte kauft
  nie**, es wählt nur – ein Kind soll sich umsehen können, ohne aus Versehen einzukaufen.
  Mit der Tastatur geht die Wahl mit den Pfeilen mit; Enter auf einer Karte tut, was der
  Knopf anbietet.
- Bedienung wie im Menü: Maus und Finger lösen beim Loslassen aus, nur auf dem Knopf, auf
  dem sie heruntergingen; Esc zurück, die Wahl steht dann auf „Fanshop“.

## Speicher und Abgleich

Der Stand liegt im Profil, als Teil „fanshop“ (ADR 0047, `spiel/profil-ablage.ts`), und zwar
als **Menge**, wie `logik/abgleich.ts` sie zusammenführt: `{ version, dinge, geaendert }`.
Die Einträge:

| Eintrag | heißt | mehrere davon (nach dem Abgleich) |
|---|---|---|
| `hat:<artikel>:<preis>` | gekauft, zu diesem Preis | der kleinere Preis |
| `sah:<artikel>` | im Laden gesehen | – |
| `ziel:<level>:<anzahl>` | so oft allein geschafft | die größte Zahl |
| `trage:<platz>:<zeit>:<artikel>` | angelegt (leer: Grundausstattung) | die jüngste Wahl |

Abschlüsse als größte Zahl statt als Zähler: Spielt ein Kind an zwei Geräten, verliert der
Abgleich höchstens ein paar Abschlusspunkte, er zählt aber nie doppelt. Eine neue Wahl
ist immer jünger als die alte, auch wenn die Uhr des Geräts zurückspringt. Einträge einer
neueren Fassung bleiben beim Schreiben erhalten.

## Im Spiel

Spieler 1 trägt den Look des aktiven Profils, Spieler 2 vorerst den ausgelieferten Wolf
(Profile für Spieler 2 kommen später). Die Look-Textur entsteht beim ersten Levelstart
und bleibt, bis ein anderer Look gebraucht wird; ohne Look wird nichts geladen und nichts
gerechnet. Jede Look-Textur hat eigene Animationen (`<textur>:<name>`), weil Phaser eine
Animation an eine Textur bindet. Bildgröße und Anker sind die des Atlas: Hitbox und
Bewegung bleiben bitgleich (Bestwege und Stand-Treue unverändert).

## Konsequenzen

- `npm run atlas` baut die Karten mit (`werkzeug/fanshop-atlas.mjs`): neu nur, wenn sich
  der Fingerabdruck der Quellen ändert (fertiger Atlas, Muster, Artikel, Werkzeug,
  Rechnung). Raster und Bildzahlen stehen in `kunst/atlas-raster.mjs`, damit Atlas und
  Karten nicht auseinanderlaufen.
- Ein neuer Artikel ist ein Eintrag in `src/logik/fanshop-katalog.ts`, bei Mustern und
  Kopf-Artikeln dazu eine SVG-Zeichnung. Neue Bereiche (etwa die weißen Trikotstreifen
  als zweite Trikotfarbe) brauchen eine Regel in `kunst/ausstattung.mjs` und einen Kanal.
  Die drei Kanäle sind belegt; ein vierter Bereich hieße eine zweite Karte.
- Stutzenring und Schuh sind ein Bereich („Schuhe“); sie lassen sich nach Farbe allein
  nicht trennen.
- Gespeichert wird in **einem** Modul (`src/spiel/fanshop-ablage.ts`).
- Ein Look kostet so viel Grafikspeicher wie der Atlas (62 MB). Zu zweit mit zwei Looks
  wären es zwei Texturen; wird das auf Tablets knapp, ist der Paletten-Shader der Ausweg.
- Offen: ein echtes iPad nachmessen; Looks für Spieler 2; was zu zweit Punkte bringt.
