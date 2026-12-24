# 0048 — Der Wolf wird im Spiel umgefärbt, Kopf-Artikel folgen einer Kopfmatrix

- **Status:** vorgeschlagen (Versuch fertig, Laden noch nicht gebaut)
- **Datum:** 2026-12-24
- **Baut auf:** [0001](0001-vektorfigur-statt-generierter-sprites.md), [0013](0013-figurenhoehe-96-kachel-48.md), [0043](0043-menue-editor-fanshop-teilen-vorgemerkt.md), [0044](0044-profile-koop-level-und-fell-im-fanshop.md)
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
| Kopf-Artikel gegen Rig, erstes, mittleres und letztes Bild jeder Animation | höchstens 1,0 % |
| Download zusätzlich | Bereichskarte 0,8 MB, je Muster 0,1–0,2 MB, je Kopf-Artikel 4 KB |
| Bau zusätzlich (`node werkzeug/fanshop-atlas.mjs`) | rund 2 min für die Bereichskarte, 2 min je Muster |
| Umfärben im Browser, Chrome am Rechner | laden 0,19 s, in Streifen färben 0,4 s, Artikel 0,08 s |
| dasselbe, CPU vierfach gebremst (Annäherung an ein Tablet) | laden 0,19 s, färben 1,1 s, Artikel 0,35 s |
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

Ein Level mit Silber bringt 22 Punkte, zwei mit Bronze 24. Der billigste Artikel kostet 15
(Mütze): nach einem Level mit Silber oder zwei mit Bronze. Alles Platin ohne Wiederholen
bringt 510 Punkte.

- **Der Kontostand wird gerechnet, nicht gespeichert:** verdient (aus dem Fortschritt und
  den gezählten Abschlüssen) minus bezahlt (je Artikel der Preis beim Kauf). Kein
  Speicherfehler kann Punkte erfinden. Nach „Neues Spiel“ fallen die Rangpunkte weg, die
  Sachen bleiben, und der Stand geht nie unter null.
- **„Neu“ heißt: jetzt erreichbar und noch nicht gesehen.** Nicht „alles Ungesehene“ –
  sonst stünde beim ersten Besuch an jedem Artikel NEU. Der Punkt auf der Kachel erscheint
  also, wenn das Spielen etwas Neues erreichbar gemacht hat, und geht weg, sobald der
  Reiter offen war.

## Konsequenzen

- `npm run atlas` bleibt, wie er ist; Raster und Bildzahlen stehen jetzt in
  `kunst/atlas-raster.mjs`, damit Atlas und Karten nicht auseinanderlaufen.
- Ein neuer Artikel ist ein Eintrag in `src/logik/fanshop-katalog.ts`, bei Mustern und
  Kopf-Artikeln dazu eine SVG-Zeichnung. Neue Bereiche (etwa die weißen Trikotstreifen
  als zweite Trikotfarbe) brauchen eine Regel in `kunst/ausstattung.mjs` und einen Kanal.
  Die drei Kanäle sind belegt; ein vierter Bereich hieße eine zweite Karte.
- Stutzenring und Schuh sind ein Bereich („Schuhe“); sie lassen sich nach Farbe allein
  nicht trennen.
- Gespeichert wird in **einem** Modul (`src/spiel/fanshop-ablage.ts`). Profile hängen dort
  ein, indem `ablageSchluessel` das Profil bekommt.
- Offen bis zur Freigabe: die Ladenszene, die Kachel im Menü, das Anlegen im Spiel, die
  Artikelauswahl und ihre Preise.
