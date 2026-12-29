# Den Wolf umfärben und ausstatten

Gemessen und ausprobiert am 24.12.2026 für den Fanshop
([ADR 0048](../decisions/0048-der-wolf-wird-im-spiel-umgefaerbt.md)). Alles hier ist am
eigenen Rig und im eigenen Spiel gemessen, nicht nachgelesen, wo nicht anders vermerkt.

## Zahlen

| | |
|---|---|
| Wolf-Atlas | 384 Bilder zu 175 × 236, Blatt 4025 × 4012 = 16,1 Mio. Bildpunkte |
| als PNG / als Textur | 4,4 MB / 61,6 MB (RGBA, unkomprimiert auf der Grafikkarte) |
| `npm run atlas` | rund 2 min, also 0,3 s je Bild in resvg |
| Bereichskarte roh / verdichtet | 2,8 MB / 0,8 MB |
| Musterkarte roh / verdichtet | 2,0 MB / 0,1–0,2 MB |
| Kopf-Artikelbild (doppelte Atlasschärfe) | 3–4 KB |
| `node werkzeug/fanshop-atlas.mjs` | rund 2 min je Karte, dazu 1,5 min Kopfprüfung |

**Im Browser** (Chrome 2026, Windows-Rechner; `werkzeug/fanshop-messen.mjs`):

| Schritt | Rechner | CPU 4× gebremst |
|---|---|---|
| Atlas und Bereichskarte laden, entpacken | 0,19 s | 0,19 s |
| ganzer Atlas: Bildpunkte holen (2 × `getImageData`) | 0,28 s | 0,95 s |
| umfärben (Fell + Trikot), reine Rechnung | 0,10 s | 0,40 s |
| in Streifen: holen + färben + schreiben | 0,40 s | 1,1 s |
| Kopf-Artikel in 384 Bilder (`setTransform` + `drawImage`) | 0,08 s | 0,35 s |
| zum Vergleich: Rig im Browser zeichnen, je Bild | 38 ms | 190 ms |
| … hochgerechnet auf den Atlas | 15 s | 74 s |

Die vierfache Bremse ist die Drosselung der Chrome-Entwicklerwerkzeuge – eine grobe
Annäherung an ein Tablet. **Auf einem echten iPad nicht gemessen.**

## Was am Bild aufgefallen ist

- **Fell ist Grau mit Blaustich.** Alle Fellpfade der Vorlage haben Blau mindestens 4 über
  Rot. Zwei Grautöne gehören trotzdem nicht dazu:
  - Ein Glanzpunkt ist neutral grau (#BDBDBD).
  - Der Glanz auf der Nase hat **genau** das dunkle Fellgrau #7C838C. Nach Farbe allein ist
    er nicht zu trennen, nur nach Lage. Umgefärbt bekam ein brauner Wolf eine braune Nase.
- **Am Bein ist Grau unterhalb des Stutzens Sohle und Sockenschatten**, kein Fell
  (Ruhelage, Pfad endet unter y 682).
- **Stutzenring und Schuh** haben dieselben Rottöne und überlappen sich in der Lage. Sie
  sind ein Bereich.
- **Die Schatten auf der Schnauze** (unter dem Maul, am Nasenrücken) sind Fellgrau und
  werden mitgefärbt. An einem braunen Wolf sieht das natürlich aus.
- **Die Gelenkscheiben** legt `figurSvg` selbst an, in Fellgrau. Sie müssen mitgefärbt
  werden (`bauUmfaerben`), sonst blitzt am gebeugten Knie ein grauer Fleck.

## Was beim Bauen der Karten zu beachten ist

- **Die Karte muss Bildpunkt für Bildpunkt auf dem Atlas liegen.** Gleicher Ausschnitt,
  gleiche Bildfolge, gleicher Renderer, gleiche Kanten. Darum ist die Karte nicht scharf
  (`crispEdges`), sondern mit denselben weichen Kanten gezeichnet wie der Atlas.
- **Ohne Sticker-Rand zeichnen** (`rand: 0`). Er ist weiß und läge in der Karte als „alle
  drei Bereiche zugleich“.
- **Die Kontur bleibt dunkelgrau** (#1A1A1D), weil `figurSvg` ihre Farbe fest einsetzt.
  Gelesen wird deshalb der **Abstand** des stärksten Kanals zum schwächsten, nicht der
  Kanal allein. Beim Verdichten wird die Kontur abgezogen.
- **Eine Maske im Teil überlebt `figurSvg` nicht:** Im Konturdurchgang schreibt es alle
  `fill`-Angaben des Teils auf `none` um – auch die in einer Maske. Die Masken stehen
  darum in `<defs>`, das Teil verweist nur darauf. `maskUnits="userSpaceOnUse"` mit großem
  Feld, sonst schneidet die Maske am Begrenzungsrahmen ab.
- **Keine Alpha-Kanäle in Karten.** Ein Canvas speichert vormultipliziert; bei Alpha 0
  wären die Farbkanäle verloren. Die Karten sind deckend, Schwarz heißt „nichts“.
- **16 Stufen je Kanal** ergeben unter 256 Farben, also ein verlustfreies PNG mit
  Farbtafel. 32 Farben mit automatischer Auswahl (libimagequant) änderten an 1,1 % der
  Bereichspunkte die Entscheidung, 16 feste Stufen an 0,35 %.

## Warum Helligkeit und volles Umfärben

- Ein Bereich wird **voll** umgefärbt, sobald er an einem Bildpunkt trägt. Anteilig
  gemischt blieb an jeder Kante ein Saum der alten Farbe: eine halb schwarze, halb graue
  Kante wurde zu einem Viertel grau.
- Der Verlauf läuft über die **Helligkeit** und beginnt bei Schwarz. Eine Kante aus Fell
  und Kontur ist dunkler als das Fell und wird darum zu einer ebenso dunklen Kante in der
  neuen Farbe – richtig, ohne zu wissen, wie viel Kontur darin steckt.
- Wo Fell an die helle Schnauze grenzt, ist die Kante heller und läuft im Verlauf Richtung
  Weiß. Das ist nicht exakt, aber kaum zu sehen: Gegen einen Atlas, der direkt aus dem
  umgefärbten Rig gezeichnet ist, weichen 0,7–2 % der sichtbaren Bildpunkte um mehr als 48
  ab, alle an solchen Kanten.

## Kopf-Artikel

- Der Kopf liegt in der Zeichenfolge ganz oben (`REIHENFOLGE` in `regeln-rig.mjs`). Ein
  Artikel auf dem Kopf kann deshalb von nichts verdeckt werden; eine Matrix je Bild reicht.
- Die Kette in `figurSvg`, von innen nach außen: Kopf dreht um sein Gelenk (352/418),
  Stauchung um den **Boden des Ausschnitts** (y = −71 + 899), Neigung um die Rumpfmitte
  (360/600), Hub. resvg skaliert nach der Breite (175/666) und schneidet die Höhe auf 236
  ab; dieselbe Zahl gilt darum für beide Achsen.
- Der Sticker-Rand eines Artikels darf nur außen liegen. Gezeichnet wird der Kopf mit und
  ohne Artikel, behalten wird der Unterschied.
- Die Mütze saß zuerst **zwischen** den Ohren (überholt, siehe „zweiter Durchgang“ unten). Ohren durch Löcher zu
  stecken bräuchte den Artikel zwischen Kopf und Ohren – die sind ein Teil.

## Im Spiel eingebaut (24.12.2026)

- **Phaser bindet jede Animation an einen Texturschlüssel:** Jedes Animationsbild kennt
  seine Textur, und `anims.play` setzt sie mit. Eine Look-Textur braucht darum eigene
  Animationen; sie heißen `<textur>:<name>` (`spiel/wolf-look.ts`, `animName`). Der
  Spielstand merkt sich Texturname und Animationsschlüssel ohnehin – Laden geht damit
  ohne Änderung.
- **Streifen statt Einzelbilder:** Der ganze Atlas Bild für Bild (384 × `getImageData`)
  brauchte 0,8 s am Rechner und 3,0 s gebremst; in Streifen einer Bildzeile (17 Zugriffe)
  0,4–0,7 s und 2,1 s. Für wenige Bilder (die Vorschau im Laden, 54 Bilder) ist Bild für
  Bild richtig: 0,08 s / 0,3 s.
- **Nur ein Kopf-Artikel, nichts zu färben:** Den Atlas mit einem `drawImage` kopieren
  statt Bild für Bild – 0,19 s wurden 0,07 s.
- **Gemessen mit `werkzeug/fanshop-messen.mjs`** („wie im Spiel“). Die Zeiten schwanken je
  Lauf um ±30 %; der erste Aufruf in einer Seite ist der langsamste.
- **Safari begrenzt den Speicher aller Canvas einer Seite.** Die genaue Grenze ist hier
  **nicht geprüft**; darum wird in Streifen gefärbt (15 MB Zwischenspeicher statt dreimal
  62 MB).
- **Bewegung prüfen:** `werkzeug/fanshop-film.mjs` holt die Textur aus der laufenden Seite
  und schreibt je Look und Animation ein laufendes WebP mit den echten Bildraten und einen
  nummerierten Streifen. Am 24.12. so angesehen: Kappe und Mütze bleiben in Rennen,
  Sprung, Fall, Hocke, Schuss, Autsch und Jubel auf dem Kopf, ohne zu springen.
- **Bauzeit:** Die drei Karten und die Kopfprüfung laufen als eigene Prozesse
  gleichzeitig: 108 s statt 7,5 min. Danach entscheidet ein Fingerabdruck der Quellen, ob
  überhaupt gebaut werden muss (0,3 s).

## Kappe und Mütze auf dem Kopf, Ladenbilder aus dem Rig (24.12., zweiter Durchgang)

Rückmeldung beim Ansehen, mit Bildschirmfotos: Die Kappe schwebte zwischen den Ohren, war zu
klein und hatte den Schirm seitlich; die Schuhbilder im Laden wirkten wie klobige Kästen.

- **Warum die Kappe schwebte:** Sie musste zwischen die Ohren passen, also blieb nur der
  schmale Streifen Oberkopf dazwischen, und sie ragte darüber hinaus.
- **Erster Versuch, verworfen: Ohren vor dem Stoff.** Über den Artikel kam eine Kopie des
  Kopfes, beschnitten auf ein Vieleck je Ohr; weil das Artikelbild nur den Unterschied zum
  nackten Kopf behält, fielen die Ohren dabei wieder heraus. Technisch ging das. Aber die
  Schnittlinien machten Kerben und Stufen in die Silhouette, links endete die Kappe in
  einer Kante ohne Kontur – und weil die Kappe flach unter den Ohren durch musste, verlor
  sie ihre Kuppel und sah in voller Größe aus wie eine flachgedrückte Schiebermütze.
- **Was trägt: Ohren dahinter.** Runde Krone bzw. Haube, gut ein Viertel breiter als
  vorher, so tief, dass der Saum knapp über den Augen sitzt. Der Artikel liegt einfach über
  dem Kopf, verdeckt den Ohrenansatz, und die Ohrspitzen schauen seitlich heraus – bei
  Cartoonfiguren üblich, und die Kontur bleibt durchgehend. Keine Sonderwege im Bau.
- **Schirm nach vorn:** Der Kopf ist in Dreiviertelansicht gezeichnet, die Schnauze zeigt
  nach rechts vorn. Der Schirm sitzt deshalb vorn rechts am Saum, ragt etwas über den
  Kopfumriss hinaus und fällt leicht ab – über den Augen, ohne sie zu berühren.
- **Ladenbilder aus dem Rig** (`ladenBild` in `werkzeug/fanshop-atlas.mjs`): dieselben Teile,
  gefärbt über die Pfadfarben, auf einen Ausschnitt beschnitten und auf ein Blatt mit
  Phaser-Atlasliste gelegt. Zwei Dinge musste man sehen, nicht ausrechnen: Die Kniescheibe
  stand ohne Rumpf davor als graue Kugel am Schuh (Scheiben aus), und die Sohle steht in
  Ruhe schräg. `bein-vorn-u: +20` macht sie waagerecht; -18 hatte sie noch schräger gestellt
  (positiv dreht der Unterschenkel nach hinten, die Spitze senkt sich).
- **Das Trikot nicht aus dem Rig:** Rumpf mit Armen ohne Kopf sah aus wie ein Torso. Das
  gezeichnete Trikot bleibt.
- **Die Schuhkarte braucht Rand:** Das Bild endet oben im angeschnittenen Bein; auf die
  volle Kartenhöhe eingepasst stieß es an die Kartenkante. Schuhe werden kleiner und etwas
  tiefer eingepasst als Köpfe.
- **Python unter Windows schreibt CRLF**, wenn man eine Datei im Textmodus speichert. Git
  meldet es nur als Warnung; der Fingerabdruck der Karten ändert sich trotzdem, und der Bau
  läuft neu. Mit `newline=""` lesen und schreiben.

## Augenfarben (28.12.2026)

Für [ADR 0071](../decisions/0071-augenfarben-im-fanshop.md) am eigenen Rig angesehen und gemessen.

- **Die Iris ist flach.** Vier Blautöne (#4295CD, #4A96CA, #3D97D3, #4895CA), alle mit
  Helligkeit 130–133. Schatten und Licht gibt es in ihr nicht; andere Töne entstehen nur an
  den Kanten, mit Pupille, Ring (#1E1E22), Lederhaut (#F5F5F6) und deren Schatten gemischt.
  Darum reicht je Augenfarbe eine Farbe.
- **Im Atlas ist die Iris klein:** rund 160 Bildpunkte je Bild mit etwas Iris, davon die
  Hälfte Rand. Wie der Rand gefärbt wird, sieht man darum sofort.
- **Die Lederhaut ist auch bläulich**, aber nur um 11 (#BABFC5, #BFC3C7). Die Grenze für die
  Iris (Blau 60 über Rot) liegt weit von beiden.
- **In der Pupillenfläche liegen zwei Irisstücke**, die beim Blick stillstehen
  (`PUPILLEN.aus`). Das entscheidet `figurSvg` an der Füllfarbe; in einer umgefärbten Karte
  hätten sie eine andere und wanderten mit der Pupille. In Bereichs- und Musterkarte fiel das nie auf, weil das ganze Auge dort schwarz
  ist. Für die Augenkarte steht die alte Farbe jetzt am Pfad (`data-vorlage`). Bereichs- und
  Musterkarten blieben dadurch Byte für Byte gleich.
- **Erster Versuch: über die Helligkeit wie beim Fell.** Zwei Fehler, beide erst in der
  Vergrößerung zu sehen. Mit der Schwelle der Bereichskarte (24 von 255) blieben fast weiße
  Randpunkte mit einem Hauch Blau stehen: hellblaue Pünktchen um eine braune Iris. Ohne
  Schwelle wurde ein grauer Randpunkt (etwa 97,108,118 mit einem Fünftel Iris) zu einem satten
  Dunkelgrün, weil die Helligkeit allein nicht sagt, wie viel davon Iris ist; der Rand sah
  gepunktet aus. Der Vergleich mit dem direkt aus dem Rig gezeichneten Auge zeigte den Rand dort
  glatt.
- **Was trägt: den Iris-Anteil herausrechnen.** Ein Randpunkt ist a Teile Iris und 1 − a Teile
  Nachbar; die Augenkarte liefert a. Neu = alt + a · (neue Farbe − #4295CD). Das ist an jeder
  Art Kante richtig, gegen Schwarz, Weiß und Grau.
- **Lid in „autsch“:** Das Augenteil wird gestaucht, die Karte kommt aus derselben Pose und
  staucht mit. Am Bild und im laufenden Streifen geprüft: keine blauen Reste im halb
  geschlossenen Auge.
- **Am ganzen Kopf ist die Iris auf einer Ladenkarte keine zehn Punkte groß.** Die Augenkarten
  zeigen die Augen darum aus der Nähe, in einem Oval mit Ring; eine gerade Schnittkante quer
  durchs Fell sah nach Fehler aus.
- **`werkzeug/fanshop-film.mjs` lieferte leere Streifen**, seit das Menü nur den kleinen Wolf
  lädt (ADR 0056). Es lädt den ganzen Atlas jetzt selbst nach.

## Nachmachen

```bash
npm run atlas                                         # Atlas
node werkzeug/fanshop-atlas.mjs [--neu]               # Karten, Kopfmatrizen, Artikelbilder (laeuft mit npm run atlas)
node werkzeug/fanshop-atlas.mjs --muster <ordner>     # Musterbilder und laufende Bilder
node werkzeug/fanshop-atlas.mjs --kopf                # sitzen die Kopf-Artikel?
node werkzeug/fanshop-atlas.mjs --laden <ordner>      # die Ladenbilder einzeln, in voller Groesse
SPIEL_URL=http://localhost:5212/ node werkzeug/fanshop-messen.mjs --bremse 4
node werkzeug/fanshop-pruefen.mjs                     # Punkte, Kauf, Speicher, Abgleich, Umfärben
SPIEL_URL=http://localhost:5212/ node werkzeug/fanshop-laden-pruefen.mjs --fotos <ordner>   # der Laden im Browser
SPIEL_URL=http://localhost:5212/ node werkzeug/fanshop-film.mjs <ordner>                   # Looks in Bewegung
```
