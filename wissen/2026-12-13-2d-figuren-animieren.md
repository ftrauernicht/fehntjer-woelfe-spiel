# Wie 2D-Spiele ihre Figuren animieren

**Recherchiert am 13.12.2026.** Quellen am Ende.

Anlass: Der handgebaute Wolf sah dem Maskottchen nicht ähnlich (siehe
[ADR 0007](../decisions/0007-figur-vektorisieren-statt-nachbauen.md)). Die Frage war,
wie andere das lösen.

---

## Drei Verfahren, nicht zwei

Ich bin mit der Annahme hineingegangen, es gäbe nur „gezeichnete Einzelbilder" gegen
„Knochenanimation". Es gibt ein drittes, und es ist für uns das interessanteste.

### 1. Gezeichnete Einzelbilder

Jedes Bild von Hand. Schönste Ergebnisse, teuerste Methode. Für uns in ADR 0001
ausgeschlossen — die Zahl der Bilder mal der Zahl der freispielbaren Looks ist nicht zu
bewältigen.

### 2. Ausschneide-Animation mit Knochen

Körperteile als Einzelbilder, an ein Skelett gehängt, animiert werden die Knochen. Das
ist, was wir bauen. Werkzeuge: **Spine**, DragonBones, Live2D, Unity 2D Animation.

### 3. 3D-Modell, als 2D-Bilder ausgerendert

**Das Verfahren von Dead Cells.** Motion Twin hat Figuren und Gegner als 3D-Modelle in
3DS Max gebaut und sie mit einem selbstgeschriebenen Werkzeug zu 2D-Sprites
ausgerendert. Laut Interview machte das **eine Person** — und genau das war der Punkt:
Eine Person konnte so sehr viele Animationen erzeugen.

> Nicht geprüft: Den Originalartikel von Thomas Vasseur („Art Design Deep Dive: Using a
> 3D pipeline for 2D animation in Dead Cells") habe ich nicht im Volltext gelesen, nur
> Sekundärquellen, die ihn übereinstimmend zitieren.

**Warum das für uns zählt:** Es löst genau unser Problem — ein Modell, beliebig viele
Posen und Blickwinkel, keine verdeckten Stellen. Es löst es aber mit einem
3D-Arbeitsgang, den im Projekt niemand beherrscht. **Als Option vormerken, nicht jetzt
einschlagen.** Falls das Zerschneiden scheitert, ist das der Plan B — und zwar ein
erprobter.

Bemerkenswert: Motion Twins Nachfolger *Windblown* benutzt diesen Weg **nicht** mehr,
sondern Spine über vereinfachten 3D-Umgebungen.

---

## Regeln fürs Zerschneiden

Aus mehreren Rigging-Anleitungen, übereinstimmend. Faustregeln, keine Gesetze — aber
jede einzelne betrifft etwas, das wir falsch machen würden.

### Wie viele Teile?

**Nur dort schneiden, wo Bewegung, Verdeckung, Verformung oder Austauschbarkeit es
verlangen.** Zu wenige Teile begrenzen das Spiel der Figur, zu viele erzeugen Nähte,
Zeichenreihenfolge-Probleme und Pflegeaufwand.

Üblicher Satz starrer Teile: Kopf, Rumpf, Becken, Ober- und Unterarm, Hand, Oberschenkel,
Unterschenkel, Fuß. Requisiten auf eigene Ebenen, damit sie tauschbar sind.

**Für uns heißt das:** Der Ball gehört auf eine eigene Ebene. Trikot und Hose auch — das
sind die freispielbaren Looks aus ADR 0001.

### Überlappung — die wichtigste Regel

> **Jedes Teil muss unter sein Nachbarteil reichen, sonst klafft das Gelenk beim Drehen
> auf.** Empfohlen werden 2–5 Pixel Überlappung an jedem Schnitt.

**Und: die Enden der Gelenkstücke abrunden**, damit sie in jedem Winkel geschlossen
bleiben.

Das erklärt rückblickend, warum die handgebauten Kapseln einigermaßen funktionierten —
sie waren rund und überlappten. Beim Zerschneiden einer nachgezeichneten Figur ist beides
nicht automatisch gegeben und muss **bewusst hergestellt** werden.

### Zeichenreihenfolge und Verdeckung

- Ebenenreihenfolge ist Zeichenreihenfolge.
- **Abgewandte Gliedmaßen unter den Rumpf, zugewandte darüber.**
- Teile mit klaren `vorn`/`hinten`-Präfixen benennen, sonst wird die Reihenfolge
  unübersichtlich.
- Bei der Abnahme gezielt auf Verdeckungsfehler prüfen — falsche Ebene vorn oder hinten.

### Für Maskottchen zusätzlich

- Schwanz gegen Körper auf Durchdringung prüfen.
- Zeichenreihenfolge von nahem und fernem Bein in **jeder** Pose prüfen, nicht nur in
  der Ruhepose.
- **Logo-Ausrichtung in jeder Ansicht prüfen.** Für uns direkt einschlägig: Das
  Vereinswappen auf dem Trikot darf nicht spiegelverkehrt erscheinen, wenn die Figur
  sich dreht.

---

## Spine: Stand und Preis

- **69 USD Essential, 379 USD Professional**, einmalig (Stand 2026). Dazu eine
  Enterprise-Stufe.
- Laufzeitumgebungen unter anderem für **Phaser**, Unity und Godot — passt zu
  [ADR 0006](../decisions/0006-phaser-statt-eigenbau.md).
- Essential genügt für starre Teile; Netzverformung (Mesh) gibt es erst in Professional.
  Für einen flächigen Cartoon-Wolf ist das vermutlich verzichtbar — **vermutlich, nicht
  geprüft.**

### KI-Werkzeuge für Spine

Es gibt Fremdprojekte, die das Rigging aus zerschnittenen Einzelbildern automatisieren:
ein MCP-Server (`egorfedorov/spine-mcp`) und ein Claude-Skill
(`GenielabsOpenSource/spine-animation-ai`).

> **Ungeprüft.** Weder Qualität noch Pflegezustand angesehen. Hier nur vermerkt, damit
> die Spur nicht verlorengeht. Beide setzen ohnehin voraus, was uns fehlt: fertig
> zerschnittene Teile.

---

## Gemessen: Wo erzeugte Bilder driften

Drei Referenzposen desselben Steckbriefs, mit denselben drei Bildreferenzen erzeugt
(Seite, Dreiviertel, Rücken). Einzeln in voller Größe geprüft:

| Bereich | Drift |
|---|---|
| **Kopf** | **stark.** Alle drei: schmalerer Schädel, längere vorstehende Schnauze, kleinerer Kopfanteil — genau die Punkte der Negativliste (*„a husky or fox face, a narrow head, a long forward-jutting snout"*) |
| Trikot, Hose | gering, Schnitt und Farbe treffen |
| Arme, Beine, Pfoten, Schuhe | **gering** |
| Schwanz | gering |

**Deutung:** Ein grauer Arm mit cremefarbener Pfote hat wenig Gestaltungsspielraum, ein
Gesicht hat viel. Je mehr Freiheitsgrade eine Form hat, desto weiter driftet sie von der
Vorlage weg.

**Folge für die Arbeit:** Köpfe nur aus kanonischen Bildern, Gliedmaßen gern aus
erzeugten — festgehalten in [ADR 0008](../decisions/0008-teile-je-koerperteil-aus-bester-quelle.md).

Nebenbefund: Die Szenenzeile *„plain flat light grey background"* setzt sich gegen den
STYLE-Baustein durch, der einen gezeichneten Hintergrund verlangt. Alle drei Bilder kamen
auf glattem Grau.

## Was ich *nicht* belegen konnte

- Dass **Hollow Knight** Knochenanimation benutzt. Eine Sekundärquelle behauptet es,
  eine Entwickleraussage habe ich nicht gefunden.
- Dass **Rayman Legends** dieses Verfahren benutzt. Die Suche ergab dazu nichts
  Belastbares. (Ubisofts UbiArt-Framework wäre die Spur, falls das jemand weiterverfolgt.)
- Den Volltext des Dead-Cells-Postmortems.

---

## Quellen

- [Spine — 2D skeletal animation for games](https://esotericsoftware.com/)
- [Interview With the Developers of Dead Cells (80.lv)](https://80.lv/articles/interview-with-the-developers-of-dead-cells)
- [Dead Cells: A 3D Pipeline For 2D Animation (Game Anim)](https://www.gameanim.com/2018/01/31/dead-cells-3d-pipeline-2d-animation/)
- [3D to pixel art: the complete guide to pre-rendered sprites (Pixor)](https://pixor.art/learn/3d-to-pixel-art/)
- [Windblown: die technische Entwicklung der Dead-Cells-Engine (foro3d, Mai 2026)](https://foro3d.com/en/2026/mayo/windblown-la-evolucion-tecnica-del-motor-de-dead-cells-al-caos-isometr.html)
- [How to organize PNG layers for rigging (Charios)](https://charios.com/blog/how-to-organize-png-layers-for-rigging)
- [How to attach PNG layers to a skeleton rig (Charios)](https://charios.com/blog/how-to-attach-png-layers-to-a-skeleton-rig)
- [How to Rig a 2D Character (Drawphics)](https://drawphics.com/how-to-rig-a-2d-character/)
- [How to prepare character art for 2D animation (Digiclaw Studio)](https://digiclawstudio.com/blog/prepare-character-art-for-2d-animation/)
- [Best 2D Skeletal Animation Software 2026 (worldmetrics.org)](https://worldmetrics.org/best/2d-skeletal-animation-software/)
- [spine-mcp (GitHub)](https://github.com/egorfedorov/spine-mcp) · [spine-animation-ai (GitHub)](https://github.com/GenielabsOpenSource/spine-animation-ai)

## Blickrichtung bei Seitenscrollern

> **Korrigiert am 13.12.2026.** Hier stand zuerst, klassische Maskottchen-Plattformer
> hielten das Gesicht zur Kamera. Das ist falsch, und der Betreiber hat zu Recht
> widersprochen. Nachgeprueft:

| Figur | Laufansicht |
|---|---|
| Sonic | **Profil**, nach rechts |
| Mario | **Profil** |
| Mega Man | **Profil** |
| Rayman | **Profil** beim Laufen |
| Kirby | fast frontal - hat aber kaum ein gerichtetes Gesicht |

**Die Seitenansicht ist der Normalfall.** Frontal bleiben vor allem Figuren ohne
gerichtete Schnauze. Ein Wolf hat eine.

### Der Trick, mit dem das Gesicht trotzdem lesbar bleibt

Profil heisst in diesen Spielen fast nie *anatomisches* Profil. Verbreitet ist ein
Zwischending:

- Schnauze und Kinn klar in Laufrichtung
- **beide Augen sichtbar**, obwohl im echten Profil nur eines zu sehen waere
- das abgewandte Auge kleiner und naeher am Nasenruecken
- Mund laeuft bis zur abgewandten Seite durch

Sonic macht genau das, ebenso die meisten Funny-Animal-Maskottchen. Es ist keine
Nachlaessigkeit, sondern der Kompromiss, der Richtung UND Wiedererkennung zugleich traegt.

### Was die Richtung sonst noch traegt

- Rumpf leicht in Laufrichtung geneigt (5-10 Grad)
- deutlicher, gegenlaeufiger Ausschlag der Gliedmassen
- Schwanz und lose Teile schleppen nach hinten nach
- Fuesse zeigen in Laufrichtung

### Spiegeln

Teile spiegeln, nie die ganze Figur, und nie ein Teil mit Schrift oder Vereinswappen -
beides liest sich sonst verkehrt herum. Nebenbefund vom 13.12.2026: Unser kanonischer
Anstoss-Kopf ist nahezu symmetrisch; gespiegelt und ungespiegelt nebeneinandergestellt
sind beide kaum zu unterscheiden. Bei einem frontalen Kopf erzeugt Spiegeln keine
Blickrichtung.

## Kopfgrösse nicht schätzen — messen

Zweimal am 13.12.2026 hielt ich den Kopf der zusammengesetzten Figur für zu groß. Beide
Male war er es nicht:

| Fassung | gemessener Kopfanteil | kanonisch |
|---|---|---|
| Dreiviertel mit Anstoß-Kopf | 54,0 % | 55,9 % |
| Seitenansicht mit `kopfgross`-Kopf | 54,8 % | 55,9 % |

Beide Male war er **zu klein**, nicht zu groß. Das kanonische Maskottchen hat einen sehr
großen Kopf — gut die Hälfte der Figurenhöhe. Das sieht auf einem Seitenkörper ungewohnt
aus, ist aber Markenregister und kein Fehler.

**Messvorschrift:** Deckkanal des gerenderten Kopfteils gegen den Deckkanal aller Teile
zusammen, jeweils Höhe der Begrenzung. Nicht am Bildrand messen und nicht schätzen — der
erste Eindruck täuscht hier verlässlich in dieselbe Richtung.

Was stattdessen tatsächlich falsch war: Die Figur passte nicht mehr in die Zeichenfläche
der Herkunftsvorlage und wurde an Ohren und Flanken beschnitten. Das sah nach „zu groß"
aus, war aber ein zu kleiner Rahmen.

## Ein Ausschneide-Rig hat eine Beugegrenze - und sie ist messbar

Knie und Ellbogen entstehen hier durch zwei einander ueberlappende
Beschneidungen. Dabei gibt es eine harte Grenze, die mit der *Gliedlaenge*
zusammenhaengt, nicht mit der Anatomie:

Das **Oberteil dreht sich nicht**. Was es ueber die Schnittlinie hinausragt,
bleibt gerade stehen. Dreht sich das Unterteil weit weg, schaut dieser Stummel
daneben hervor und sieht aus wie ein abgetrenntes Stueck.

Daraus folgt zweierlei:

1. **Die beiden Haelften brauchen verschiedene Ueberstaende.** Erst hatten
   beide denselben, und das war falsch - sie haben verschiedene Aufgaben. Das
   Oberteil braucht *wenig* (sonst Stummel), das Unterteil *viel* (sonst
   klafft das Gelenk). Hier: 5 oben, 28 unten beim Bein.

2. **Oberhalb von rund 65 Grad traegt es nicht mehr.** Gemessen an einer
   Bildreihe mit 40 / 55 / 70 / 85 Grad. Das Schienbein ist nur rund 55 px
   lang; bei so kurzen Gliedern ist das die Grenze. Anatomisch waeren beim
   Rennen ueber 80 Grad richtig - die Animation nimmt 62.

Lieber eine Bewegung, die etwas zu brav ist, als eine, die zerfaellt.

## "Falsche Ebene" ist meistens eine falsche ZUORDNUNG

Der Betreiber sah, dass die ferne Pfote vom Schwanz angeschnitten wurde, als
laege sie darunter, und nannte es ein Ebenenproblem. Die Zeichenreihenfolge
stimmte aber: `schwanz` kommt vor `arm-hinten`, der Arm liegt also darueber.

Die Ursache lag eine Stufe davor. Die Schwanzregel griff zuerst und nahm alles
mit `x < 208`; die Pfote liegt bei x 164-237. **Vier Pfade der Pfote steckten
im Schwanzteil** - und ein Pfad, der im falschen Teil steckt, bewegt sich mit
dem falschen Glied.

Merksatz: Sieht etwas nach einem Ebenenfehler aus, erst die Zuordnung pruefen.
Die Reihenfolge ist eine Zeile und schnell geprueft; die Zuordnung ist eine
Regelkette, in der sich eine fruehe Regel unbemerkt zu viel nimmt.

## Eine helle Flaeche vor hellem Grund braucht eine kraeftigere Kontur

Zweimal hielt ich die Schuhe fuer unvollstaendig - und der Betreiber sah es
richtig: *"die schuhe sind nicht unvollstaendig, die linie ist nur nicht zu
erkennen."*

Die Kontur wird UNTER der Fuellung gezeichnet, sichtbar ist also nur ihre
halbe Breite als Saum. Bei Breite 3 waren das anderthalb Pixel - und die
weisse Schuhsohle vor hellem Hintergrund verlor damit ihren Umriss. Sie
fehlte nie. Breite 5 loest es.

Das gehoert zu dem Muster aus der Kopfgroesse: **Der Eindruck "da fehlt was"
ist keine Messung.** Erst nachsehen, was tatsaechlich im Teil steckt.

## Splitter haben zwei Formen, nicht eine

Die erste Splitterregel verwarf Pfade, die in *beiden* Richtungen unter 3 px
lagen - also Punkte. Nadeln kamen durch: ein Pfad von 1x16 px erfuellte die
Bedingung nicht und erschien im Bild als feiner heller Strich neben der Figur.
Genau diese Striche sieht man in den frueheren Aufnahmen der Schau.

Richtig ist: verwerfen, wenn der Pfad in *einer* Richtung unter 2 px liegt,
egal wie lang er ist. Eine Linie von einem Pixel Breite ist nie Zeichnung,
sondern immer ein Rest der Palettenreduktion.

Hinterher am Bild geprueft, ob dabei echte Zeichnung verlorenging -
Schattierungen, Sockenstreifen und Schuhe waren vollstaendig.

## Verdecktes wurde nie gezeichnet - und laesst sich nur teilweise erschliessen

Die Vorlage ist eine flache Zeichnung. Was darin verdeckt liegt, existiert
nicht: Wo die Pfote vor dem Schwanz liegt, hat der Schwanz ein
pfotenfoermiges Loch. Solange die Pfote davor bleibt, sieht man nichts -
sobald der Arm sich bewegt, klafft der Biss auf.

`werkzeug/loecher-fuellen.mjs` erschliesst, was sich erschliessen laesst:

    Flicken = Schliessung(Teil) UND Flaeche-der-Teile-davor UND NICHT Teil

Die Schliessung (ausdehnen, dann abtragen) beschreibt, wie das Teil ohne den
Biss aussaehe. Der zweite Faktor ist die eigentliche Begrenzung: Gefuellt wird
nur, wo tatsaechlich ein anderes Teil davorliegt. Wo nichts verdeckt, war auch
nie etwas zu verdecken.

### Was dabei NICHT funktioniert hat

**"Rand des Lochs an eigenem Material" als Unterscheidung.** Die Annahme war,
dass ein echtes Innenloch stark umschlossen ist und ein Biss am Rand nicht.
Gemessen ist es andersherum: Der echte Biss im Schwanz kam auf 59 Prozent, die
Rumpfloecher auf 65 bis 94. Die Kennzahl trennt die Faelle nicht.

**Die Silhouette unter dem verdeckenden Teil fortsetzen.** Klingt vernuenftig -
eine Form hoert nicht dort auf, wo zufaellig ein Arm davorliegt. Am Bild war es
klar schlechter: An Schulter, Knie und Rumpf entstanden grosse helle Schuerzen,
weil die Farbe aus der naechsten Nachbarschaft kam und das dort oft Trikotweiss
ist. Verworfen.

### Was offen bleibt

Die Schliessung ueberbrueckt nur, was auf BEIDEN Seiten Material hat. Ein Biss
am Silhouettenrand ist nach aussen offen - da gibt es nichts zu ueberbruecken,
und kein Radius hilft. Am Schwanz bleibt deshalb eine Kerbe, die ab etwa
30 Grad Armausschlag sichtbar wird, also im Rennen.

Dafuer hilft nur der Weg aus ADR 0008: das Teil aus einer Vorlage ernten, in
der es FREI liegt. Morphologie kann Verdecktes ergaenzen, aber nicht erfinden.

## Ein Mass aus einem beschaedigten Teil taugt nicht als Bezug

Beim Uebernehmen des neuen Schwanzes habe ich den Massstab ueber den Abstand
Ansatz-Spitze gerechnet: 450 px in der Quelle gegen 215 im Rig, also 0,52.
Das Ergebnis war ein Stummel.

Der Fehler: Die alte Spitze war SELBST vom Biss betroffen, der gemessene
Abstand also zu kurz. Ich habe das kaputte Teil als Mass fuer sein eigenes
Ersatzstueck genommen.

Richtig war, zwei Massstaebe nebeneinander zu rendern und hinzusehen - 0,75
gegen 0,85. Das ist derselbe Gedanke wie bei der Kopfgroesse, nur andersherum:
Dort half Messen gegen den falschen Eindruck, hier half Hinsehen gegen die
falsche Messung. Entscheidend ist nicht die Methode, sondern ob der Bezug
taugt.

## Die Richtung einer Verschiebung prueft man, man leitet sie nicht her

`teile-mischen` rechnet  Ziel = Zielgelenk + Massstab * (Punkt - Quellgelenk).
Daraus folgt: ein KLEINERES Quellgelenk-y schiebt das Teil im Ziel TIEFER.

Das ist richtig hergeleitet - und ich habe es trotzdem erst geglaubt, als zwei
Bilder mit y=420 und y=560 bei FESTEM Rahmen nebeneinander lagen. Vorher sah
es im Bild nach dem Gegenteil aus, weil der automatische Rahmen mitwuchs und
die ganze Figur dadurch kleiner wurde.

Merksatz: Bei einem Vergleich zweier Varianten muss der Rahmen fest sein,
sonst vergleicht man zwei verschiedene Zoomstufen.

## Eine Korrektur gehoert an die Stelle, wo der Fehler sitzt

Der uebernommene Schwanz sass zu hoch. Ich habe das ueber den Ansatzpunkt in
der QUELLE ausgeglichen - einen bewusst falschen Wert eingetragen, der das
Ergebnis nach unten schob. Es sah danach richtig aus.

Der Betreiber fragte: *"Ist der Schwanz nicht am Hintern befestigt?"* Und
genau da sass der Fehler: Der Drehpunkt im ZIEL stand bei (222, 452), also
auf Brusthoehe. Der Schwanz wuchs aus dem Ruecken, und mein Gegenwert in der
Quelle hat das nur kaschiert.

Zwei falsche Werte, die sich aufheben, sind keine Loesung. Sie halten genau
so lange, bis sich einer von beiden aendert - und dann sucht man den Fehler
an der Stelle, die nie falsch war. Richtig ist: Drehpunkt an den Hintern,
Ansatz in der Quelle auf seinen ehrlichen Wert.

**Nebenbefund:** Ein Drehpunkt genau auf der Kante reicht nicht. Mit (272, 595)
- am Raster als "Rueckseite der Hose" abgelesen - klaffte eine Luecke von
21 px, weil der Rumpf im Ziel erst bei x 293 beginnt. Zwei Teile, die
aneinander stossen, muessen sich UEBERLAPPEN, sonst zeigt sich dazwischen der
Hintergrund. Der Drehpunkt gehoert INS Teil hinein, nicht an seinen Rand.

## Nachtrag: die Korrektur war beschrieben, aber nicht eingebaut

Der Abschnitt oben stimmt in der Sache und war trotzdem falsch, weil die eine
Haelfte der Korrektur nie in der Datei ankam. Geaendert wurde nur der Ansatz
in der QUELLE (`regeln-schwanz.mjs`, von 420 auf 520); der Drehpunkt im ZIEL
(`regeln-rig.mjs`) stand unveraendert bei (222, 452). Der Commit-Text nennt
(310, 595) - das Rig kannte diesen Wert nie.

Die Folge war schlimmer als vorher: Der Ansatz in der Quelle war jetzt
ehrlich, der Drehpunkt immer noch falsch, und nichts hob sich mehr auf. Der
Schwanz rutschte um 78 px nach oben und wuchs aus dem Ellbogen. Genau so
meldete es der Betreiber.

Merksatz: Ein Commit-Text ist kein Beleg. Was eine Datei enthaelt, steht in
der Datei. `git show --stat` haette in einer Zeile gezeigt, dass
`regeln-rig.mjs` gar nicht angefasst wurde.

## Palettenangleich erzeugt Dithering, und das Nachzeichnen macht Wolken daraus

Der Schwanz hatte ein Pfeffer-und-Salz-Feld aus drei Dutzend winzigen
Graupfaden. Die Vorlage selbst ist sauber - flache Toene, harte Kanten.

Die Stoerung entsteht beim Angleichen an die Markenpalette. Ein weicher
Verlauf kreuzt die Entscheidungsgrenze zwischen zwei Palettengrau sehr
langsam; in dieser Zone entscheidet das Bildrauschen Pixel fuer Pixel, auf
welche Seite es faellt. Nachgezeichnet wird daraus eine Wolke.

Gemessen an der Schwanzvorlage (698 px breit): ohne Nachbehandlung 153 Farben
im Ergebnis, mit Mehrheitsfilter Radius 4 noch 42.

Zwei Wege wurden erprobt:

* **Weichzeichnen VOR dem Angleichen** - falsch. Es loest die schwarze Kontur
  auf; bei Radius 6 ist sie weg. Die Stoerung sitzt nach dem Angleichen.
* **Mehrheitsfilter NACH dem Angleichen** - richtig. Jedes Pixel bekommt die
  Farbe, die in seiner Umgebung ueberwiegt. Ausreisser verschwinden, Flaechen
  bleiben, Grenzen werden glatt.

Der Radius richtet sich nach der Bildbreite (etwa 1/175), nicht nach einer
festen Zahl: Die Stoerung waechst mit dem Bild mit. Ab etwa 1/85 beginnt die
Kontur aufzureissen.

## Weiss vor Weiss beurteilt man nicht

Zweimal in einer Stunde habe ich ein Teil fuer zerstoert gehalten - "die
Schuhe sind in Stuecke zerfallen" - und beide Male war nichts kaputt. Die
weissen Flaechen standen vor weissem Grund.

Das Tueckische daran: Eine fehlende Flaeche und eine weisse Flaeche sehen
identisch aus, und beide Male sprach alles Uebrige fuer das Schlimmere (ich
hatte gerade die Nachzeichnung ausgetauscht).

Regel: Jede Beurteilung einer Figur mit weissen Teilen laeuft auf farbigem
Grund. Ein Gruen wie `#3aa655` zeigt sofort, wo wirklich nichts ist.

## Eine Zuordnungsregel ohne beidseitige Grenze greift quer durch die Figur

Der Zwickel zwischen fernem Arm und Rumpf gehoert zum Trikot. Die Regel dafuer
lautete zuerst:

    x > 258 && y > 460 && y < 560 && breite < 70

Sie traf auch die FINGER des nahen Arms - schmal, hell, dieselbe Hoehe, nur
300 px weiter rechts. Die Hand landete im Rumpf und blieb beim Bewegen des
Arms stehen.

Eine Zuordnung schreibt man beidseitig begrenzt, in beiden Achsen. Nach oben
offen zu lassen, weil "da ohnehin nichts mehr kommt", stimmt immer nur fuer
die eine Vorlage, die man gerade vor Augen hat.

## Der Nachzeichner erfindet Farben, die in der Vorlage nicht vorkommen

Im unteren Drittel der Iris stand ein graues Feld. In der Vorlage ist die
Iris durchgehend blau. Das Grau ist die Mischfarbe aus dem Uebergang zwischen
hellem und dunklem Blau, die vtracer zu einer eigenen Flaeche zusammenfasst.

Dasselbe im roten Ohrinneren: graue Inseln mitten im Rot.

Zwei naheliegende Wege wurden gemessen und verworfen:

* **An die Palette angleichen** macht daraus ein anderes Grau. Die Mischfarbe
  liegt tatsaechlich naeher an Grau als an Blau - die Palette hat recht und
  trotzdem ist das Ergebnis falsch.
* **Neu nachzeichnen mit Palette und Mehrheitsfilter** zeigt denselben Fleck,
  und am Kopf kostet es Schnauze, Zahn und Nasenglanz.

Berichtigt wird deshalb benannt, bei der Uebernahme (`faerben` im Rezept).
Fuer das Auge reicht die Farbe als Schluessel; fuer das Ohr nicht, denn das
Grau dort ist zugleich die Fellschattierung am halben Kopf. Dort braucht es
Farbe UND Feld.

Merksatz: Wo eine Zuordnung ueber die Farbe nicht traegt, traegt sie ueber
Farbe und Ort. Nie ueber die Farbe allein, wenn die Farbe anderswo richtig
ist.

## Die Schau gehoert dem Betreiber - auch waehrend ich sie pruefe

Beim Nachsehen habe ich das Browser-Pane umgestellt, um die Figur besser zu
sehen. Der Betreiber schaute auf dasselbe Pane. Fuer ihn sah es aus, als
waere die Figur kaputt - "nur noch ein halber Wolf".

Zwei Dinge daraus:

* Was ich an einer gemeinsamen Ansicht aendere, aendert sich fuer beide.
  Groesse, Zoom, geoeffnete Seite - das ist kein Arbeitsmaterial, das ist
  sein Bildschirm.
* Die Meldung war trotzdem ein Fund. Die Seite vertrug eine schmale Breite
  gar nicht, und das waere frueher oder spaeter ohnehin aufgefallen. Eine
  Beschwerde, die auf eine Stoerung von mir zurueckgeht, kann an einer
  echten Schwaeche haengen - erst nachsehen, dann entschuldigen.

## Ein Pfad hat zwei Lagen: seine eigene und die im Rig

`teile-mischen` legt einen Transform ueber die uebernommenen Teile. Die
`d`-Attribute stehen danach weiterhin in TEIL-Koordinaten, die gerenderte
Lage ist eine voellig andere. Am fernen Auge sind das 87 Pixel.

Daran haengen drei Fehler, die ich in einer Stunde alle gemacht habe:

* Ausschnitte an den Pfadmassen abgemessen - und die Lupe zeigte eine
  leere Stelle. Richtig ist, das gerenderte Teil zu vermessen (Alphakanal),
  nicht seine Pfade.
* `PUPILLEN` steht in Teil-Mass, `LIDER` in Rig-Mass. Beide richtig, beide
  im selben Rig, 70 Pixel auseinander. Wer das fuer einen Tippfehler haelt,
  "berichtigt" eins davon kaputt.
* Ein Clip-Pfad ERBT den Transform seiner Umgebung. Einmal habe ich ihn
  zusaetzlich hineingeschrieben (Clip lag hundert Pixel daneben, Auge leer),
  einmal Clip und Versatz an dasselbe Element gehaengt (der Rahmen wanderte
  mit und begrenzte nichts).

Merksatz: Zu jeder Koordinate gehoert die Frage, in welchem Raum sie steht.

## Eine Nachzeichnung stapelt keine Flaechen, sie legt Ringe nebeneinander

Um die wandernde Pupille im Auge zu halten, wollte ich auf die Lederhaut
beschneiden. Zwei Anlaeufe loeschten das Auge:

* "der groesste Pfad" ist der Lidrand - ein RING. Beschnitten blieb nur der
  Ring.
* "die groesste HELLE Flaeche" ist das Augenweiss - ebenfalls ein Ring,
  weil die Iris darin ein Loch laesst.

Ein Zeichner stapelt: erst die weisse Scheibe, dann die Iris darauf. Ein
Nachzeichner tut das nie - er findet Farbgebiete und legt sie
nebeneinander. Es gibt keinen Pfad, der "das ganze Auge" ist.

Was es gibt, ist ihre VEREINIGUNG, und mehrere Kinder in einem `clipPath`
vereinigen sich genau so. Genommen werden die Pfade, die NICHT wandern -
damit begrenzt sich jedes Auge selbst.

Beim fernen Auge trug auch das nicht: Dort IST die Iris fast das ganze
Auge, es bleibt keine Flaeche zum Begrenzen. Es folgt dem Blick jetzt gar
nicht mehr. Nicht jede Stelle braucht dieselbe Loesung.

## Gegen eine Ditherwolke hilft kein oertlicher Filter

Der Mehrheitsfilter sieht ein Fenster an und nimmt die haeufigste Farbe
darin. Gegen verstreute Pixel wirkt er sofort. In der MITTE einer
Ditherwolke ist die falsche Farbe aber gar nicht in der Minderheit - sie
ueberlebt und wird zu einem kompakten Block mit Treppenkante. Genau die
standen als graue Kaestchen im Schwanzfell, und der Betreiber meldete sie
ein zweites Mal.

Dagegen hilft nur ein Mass, das die GANZE zusammenhaengende Flaeche kennt:
Flecken unter einer Schwelle bekommen die Farbe, die an ihrem Rand
ueberwiegt.

**Die Schwelle ist nicht allgemein.** Am Schwanz (Fell, nur grosse Flaechen)
sind 2500 px richtig. Am Rig kostet schon 250 px die halbe Zeichnung -
Kopf 50 -> 26 Pfade, Hand 19 -> 8 - und bei 1886 px bleibt von der Hand ein
einziger Pfad. Je feiner die Vorlage, desto kleiner die Schwelle.

Weil solche Werte sich niemand merkt, stehen sie jetzt in
`werkzeug/figur-bauen.mjs` (`npm run figur`) und nicht mehr in der
Kommandozeile.

## Die Vorlage ist ein ausgestrichelter Comic, kein Aquarell

Kontur und weisser Rand bekommt nur, was mindestens 30 Prozent der
groessten Flaeche seines Teils misst. Die Regel gibt es, weil sonst die
Zacken der Brustkrause ihre Striche unter dem Kinn zu einem schwarzen
Balken verschmelzen lassen.

Nur: Die Finger messen 4 bis 11 Prozent des Arms, der Schuhbesatz 6 bis 13
Prozent des Beins. In der Vorlage sind genau diese Stellen am
KRAEFTIGSTEN ausgestrichelt - dicke schwarze Linien zwischen allen Fingern,
um den ganzen Schuh. Bei 0.3 fielen sie durch und blieben als blasse
Klumpen ohne Kante stehen. Der Betreiber kreiste beide Haende und beide
Schuhe ein: "der Unterschied zum Hintergrund ist zu gering."

Die Schwelle steht jetzt je Teil: 0.03 fuer Arme, Beine und Rumpf, 0.3 nur
noch fuer den Kopf.

Merksatz: Eine Schwelle, die aus EINEM Problemfall stammt, gilt nicht fuer
die ganze Figur. Der Fall gehoert benannt, nicht verallgemeinert.

## Weiss vor Weiss braucht einen Saum, keine Kontur

Die Figur traegt viel Weiss - Pfoten, Schuhe, Aermel - und der Sticker-Rand
ist ebenfalls weiss. Vor hellem Grund verschwinden beide.

Die schwarze Kontur hilft dort nicht: Sie laeuft je Teil und liegt UNTER
dem weissen Rand, der sie nach aussen hin zudeckt - genau da, wo die
Trennung gebraucht wird.

Der Saum ist eine Lage weiter unten und etwas breiter als der Rand, in
einem hellen Blaugrau. Sichtbar bleibt ringsum ein schmaler Streifen.
Durchprobiert von 1 bis 3 px: Bei 3 verschmelzen die Finger, bei 1 ist er
kaum da; 1.5 trennt, ohne zu zeichnen.

## Ein Teil kann hinter einem anderen weitergehen

`loecher-fuellen` rekonstruierte nur, wo ein Teil DAVOR liegt - eine gute
Vorgabe, sie verhindert Schuerzen, die man dann sieht.

Zwischen fernem Arm und Oberkoerper klaffte trotzdem ein Loch. In der
Vorlage steht dort ein breiter schwarzer Schattenkeil; der steckt im
grossen Umrisspfad, den das Zerschneiden verwerfen MUSS, weil er sich nicht
mit einem Glied mitbewegen kann. Uebrig blieb der Trikotzwickel als
freischwebende Insel mit eigenem weissem Rand - "zwischen Arm und
Oberkoerper ist noch etwas".

Dass der Arm hinter dem Rumpf gezeichnet wird, aendert nichts daran, dass
der Rumpf dort weitergeht. Er wird jetzt auch gegen Teile DAHINTER
geschlossen - aber nur, wo es im Rig steht (`AUCH_HINTER`), nicht
allgemein: Sonst wuechse der Kopf dort, wo der Schwanz hinter ihm liegt.

## Selbst nachsehen braucht ein Werkzeug, nicht guten Willen

Der Betreiber hat mich gebeten, selbst zu pruefen. Das scheitert nicht am
Willen, sondern daran, dass jede Pruefung ein Wegwerfskript war: Ausschnitt
abmessen, rendern, hinsehen, Skript loeschen - und beim naechsten Mal ein
anderer Ausschnitt, ein anderer Grund, kein Vergleich.

`werkzeug/lupe.mjs` haelt die Stellen fest, an denen bisher etwas war
(Augen, Schwanz, Achsel, Haende, Schuhe), rendert sie gross und zeigt sie
standardmaessig AUF BEIDEN GRUENDEN nebeneinander - hell wie die Schau,
und gruen, wo man sieht, wo wirklich nichts ist.

    node werkzeug/lupe.mjs achsel --zoom=5
    node werkzeug/lupe.mjs augen --pose='{"auge-vornX":-7}'

Ein benanntes Feld ist mehr als Bequemlichkeit: Es macht zwei Durchlaeufe
vergleichbar. Ein jedes Mal neu abgemessener Ausschnitt tut das nicht.

## Das Schwarz einer Nachzeichnung ist eine Silhouette, kein Strich

Drei Meldungen des Betreibers hatten dieselbe Ursache, und ich habe sie
dreimal verschieden und jedes Mal halb falsch behandelt:

> "die finger sind nicht umrandet? Hae?"
> "Bei den Schuhen ist es aehnlich."
> "beim oberkoerper stimmt noch was nicht"

Ein ausgestrichelter Comic hat zwischen allen Flaechen dicke schwarze
Linien. Man erwartet deshalb, in der Nachzeichnung Strichpfade zu finden.
Es gibt keine. Nachgemessen am Rig: Das Schwarz ist EIN Pfad mit 34
Unterpfaden, einer davon 608x781 Pixel gross. Es ist eine volle Silhouette,
die UNTER allen Farbflaechen liegt; sichtbar bleibt davon nur, was die
Farben freilassen.

Der Nachzeichner stapelt so, weil es billiger ist: eine Grundflaeche, und
darauf jede Farbe als eigene Flaeche. Die "Linien" sind Zwischenraum.

Daraus folgt dreierlei:

**Beim Zerschneiden faellt das ganze Strichwerk weg.** Eine figurgrosse
Silhouette kann sich nicht mit einem Glied mitbewegen, also wird sie
verworfen - und mit ihr jede Linie der Zeichnung.

**Beschneiden hilft nicht.** Den schwarzen Pfad auf ein Teil zu
beschneiden, ergibt ein schwarzes Rechteck in Teilform. Es ist ja eine
Flaeche, kein Strich.

**Nachziehen hilft nur halb.** Jeder kleinen Flaeche eine eigene Kontur zu
geben, brachte die Linien an Fingern und Schuhen zurueck - dort hatte die
Nachzeichnung Spalten gelassen. Am Oberkoerper half es nicht: Rot und Grau
beruehren sich dort, es gibt keine Spalte, in der eine Kontur sichtbar
wuerde. Und es brachte einen eigenen Fehler mit, siehe unten.

Der Weg ist, das Schwarz zu UEBERNEHMEN statt es zu erfinden. Die Vorlage
weiss an jedem Pixel, ob dort Strich war. `werkzeug/strichwerk.mjs` rendert
sie, sammelt die dunklen Pixel ein, schlaegt jedes dem naechstgelegenen
Teil zu (Breitensuche von allen Teilmasken gleichzeitig) und zeichnet den
Anteil je Teil nach. An der Naht zwischen zwei Teilen teilt sich der
Strich, und jede Haelfte bewegt sich mit ihrem Teil.

## Der weisse Rand gehoert an den Umriss, die Kontur an jede Flaeche

Der Fehlversuch mit den Einzelkonturen hatte eine Nebenwirkung, die der
Betreiber sofort sah: "die beine sehen nun aus, als waeren sie doppelt und
bestuenden aus steinen".

Die Figur hat drei Umrandungen, und ich hatte sie wie eine behandelt:

| Lage | Aufgabe | Reichweite |
|---|---|---|
| Saum (blaugrau) | trennt Weiss von hellem Hintergrund | nur Umriss |
| Weisser Rand | der Sticker-Rand der Marke | nur Umriss |
| Schwarze Kontur | trennt Flaeche von Flaeche | jede Flaeche |

Als die niedrigere Schwelle fuer alle drei galt, bekam jedes kleine Rot und
jedes kleine Weiss am Schuh seinen eigenen weissen Rand. Der schiebt sich
zwischen benachbarte Flaechen - aus einem Schuh wurden Kiesel, die beim
Beugen des Knies einzeln davonschwammen.

## Schwarz ist nicht dasselbe wie dunkel

Erster Versuch, Strichwerk zu erkennen: Helligkeit nach der ueblichen
Formel `0.299 R + 0.587 G + 0.114 B`, Schwelle 70.

Das Vereinsrot #BE0B02 kommt damit auf **63**. Rot traegt kaum zur
empfundenen Helligkeit bei, also gilt es nach dieser Rechnung als dunkler
als die Schwelle. Trikot, Hose und Schuhe wurden schwarz uebermalt - die
Figur sah aus wie in Trauerkleidung.

Strichschwarz erkennt man daran, dass KEIN Kanal hell ist. Rot hat einen
Kanal bei 190 und faellt heraus, Schwarz hat keinen. `Math.max(r,g,b) <
70` statt einer Helligkeitsformel.

## Ein Loch hat keine Farbe - seine Raender haben welche

Das Loecherfuellen hat die Farbe eines Flickens zweimal GERATEN, und beide
Male kam an der Achsel Weiss heraus, wo die Vorlage einen schwarzen
Schattenkeil hat:

- *haeufigste Farbe in einem Kasten von +-14 px* - der weisse Aermelbesatz
  ist dort die groesste Nachbarflaeche
- *Farbe des naechsten echten Nachbarn* - derselbe Aermelbesatz

Raten war die ganze Zeit unnoetig. Ein Loch entsteht nicht, weil die Stelle
unbekannt waere, sondern weil beim Zerschneiden etwas wegfaellt. Die
Vorlage hat es noch. `loecher-fuellen.mjs --vorlage=...` sieht nach:
Ist die Stelle dort dunkel, war es Strich oder Schatten und bekommt die
Konturfarbe; nur wo wirklich ein anderes Teil davorlag, wird weiter aus der
Nachbarschaft ergaenzt.

## Eine handgepflegte Liste von Angaben rutscht durch

Die Animations-Schau baute ihr HTML mit einer Aufzaehlung der Rig-Angaben,
die mitwandern sollen - `GELENKE`, `REIHENFOLGE`, `GLIEDER`, `LIDER`,
`FOLGT`, `PUPILLEN`. Dreimal ist dabei eine neue Angabe haengengeblieben,
zuletzt `ANTEILE` und `INNENTEILE`.

Das Tueckische: Die Standbilder benutzen dasselbe `figur-bau.mjs` und sehen
richtig aus. Nur die Schau nicht. Man sucht den Fehler dann in der Figur
statt in der Uebergabe - und der Betreiber sieht Verbesserungen nicht, die
laengst eingebaut sind.

Uebernommen wird jetzt alles, was sich in JSON ausdruecken laesst;
ausgenommen sind nur die beiden Angaben, die im Browser nichts zu suchen
haben. Eine Liste, die man pflegen muss, wird irgendwann nicht gepflegt.

## Jede Vorlage traegt ihr eigenes Schwarz bei - vor dem Mischen

Der erste Lauf des Strichwerks setzte auf der fertig gemischten Figur an,
mit dem Rig als Vorlage. Das Ergebnis war ungleich, und der Betreiber sah
es sofort:

> "jetzt sind die striche aber deutlich dicker und anders als die des
> kopfes und des schwanzens"

Nachgezaehlt: Die Schwanzvorlage hat 706 schwarze Pfade, der ausgeschnittene
Schwanz hat **null**. Der Kopf hat zwei (Maul und Ohr). Was an Kopf und
Schwanz wie eine Kontur aussah, war die nachgezogene 5-px-Kontur aus
`figur-bau.mjs`. Nur Rumpf, Arme und Beine hatten zusaetzlich das echte,
dicke Strichwerk - daher der Unterschied.

Richtig ist, jedes Teil in den Koordinaten SEINER Herkunft zu behandeln,
bevor `teile-mischen` es verschiebt und skaliert. Drei Laeufe statt einem:
Rig, Schwanz, Kopfgross.

Und: zwei Zustaendige fuer dasselbe sind einer zu viel. Solange das
Strichwerk fehlte, hat `loecher-fuellen` dunkle Stellen der Vorlage
schwarz gefuellt. Mit dem Strichwerk wuchsen daraus an Achsel und Pfote
schwarze Keile weit ueber die Vorlage hinaus. Ein Flicken fuellt wieder
nur Farbe.

## Weiss liegt ausserhalb von Schwarz

Als das Strichwerk stand, verschwand der weisse Sticker-Rand. Grund: Er
wird um die FARBFLAECHEN gelegt, das Strichwerk liegt daneben und deckt
ihn zu.

Die Reihenfolge der Lagen ist in der Vorlage von aussen nach innen: Saum,
Weiss, Schwarz, Farbe. Also muessen Saum und weisser Rand das Strichwerk
mitfassen - nur die schwarze Kontur darf es nicht, sonst bekommt jede
Linie noch einen Strich darum und wird doppelt so dick.

## Ein Eindruck ist kein Urteil: werkzeug/abgleich.mjs

Vier Runden lang ging es "mal besser, mal schlechter", und keiner von uns
konnte sagen, ob eine Aenderung insgesamt geholfen hat. Ich habe jeweils
die eine gemeldete Stelle angesehen und dabei zweimal etwas anderes
kaputtgemacht.

`npm run abgleich` stellt die Figur in der Grundpose auf dieselbe Flaeche
wie die Vorlage und misst Pixel fuer Pixel - je Stelle, gegen den zuletzt
gemerkten Stand:

    MASSGEBLICH    11.93   besser um 0.25

Die Zahl faellt nie auf Null; der weisse Rand, der Saum und jede bewusste
Abweichung gehen mit ein. Kopf, Augen und Schwanz stammen aus anderen
Vorlagen und SOLLEN nicht mit dem Rig uebereinstimmen. Ihr Nutzen ist der
Vergleich zweier Durchlaeufe, nicht der absolute Wert.

Damit liess sich in einem Zug durchmessen, was vorher Runde um Runde
geraten wurde: Kontur 0 gegen 5 (5 ist besser), Strichwerk-Naehe 2/8/18
(ab 8 gleichauf, 8 ist sauberer), ANTEILE weg oder behalten (behalten,
12.95 gegen 11.93).

## Ein Bauwerkzeug, das sich an seinem eigenen Ergebnis naehrt

Dieselbe Kette, dreimal hintereinander auf dieselbe Vorlage angewandt:

    Lauf 1    10.83
    Lauf 2    12.75
    Lauf 3    15.06

Jeder Bau machte die Figur schlechter. Von aussen sah das aus wie "mal
besser, mal schlechter" - und genau so hat es sich ueber vier Runden
angefuehlt. Man vermutet dann die letzte Aenderung, nicht das Werkzeug.

Die Ursache: `strichwerk.mjs` entscheidet anhand der MASKE eines Teils,
welches Schwarz ihm zufaellt ("beruehrt es seine Farbe?"). Die Maske kam
aus der Teildatei - in der seit dem letzten Lauf schon Strichwerk stand.
Also beruehrte beim naechsten Mal mehr Schwarz das Teil, und es wuchs.

Zwei Regeln daraus:

**Erneuern, nicht ueberspringen.** Beide Werkzeuge haben ein schon
behandeltes Teil uebersprungen. Das ist bequem und falsch: Aendert sich
eine Stellschraube, bleibt der alte Stand unsichtbar in einer
eingecheckten Datei stehen. So sind schwarze Flicken aus einer laengst
verworfenen Regel im Schwanz haengengeblieben und tauchten Runden spaeter
als schwarzer Klotz an der Huefte wieder auf.

**Eigene Spuren entfernen, bevor gemessen wird.** Was ein Werkzeug selbst
hinzufuegt, darf seine eigene Eingabe nicht veraendern - weder die Maske
in `strichwerk.mjs` noch die Farbvorlage in `loecher-fuellen.mjs`, die
sich das Schwarz prompt als Flickenfarbe geholt hat.

Geprueft wird das jetzt: `npm run figur -- --zweimal` baut zweimal und
vergleicht. Ein Bauwerkzeug, das aus derselben Vorlage zweimal etwas
anderes macht, ist kaputt, egal wie gut das Ergebnis beim ersten Mal
aussieht.

## Wer spaeter ersetzt wird, darf nichts besitzen

Im Rig liegt der Schwanz hinter der Huefte. Der breite schwarze
Schattenkeil in der Achsel war ihm am naechsten, fiel ihm also zu - und
verschwand, sobald `teile-mischen` den Rig-Schwanz durch den aus der
eigenen Vorlage ersetzte. Achsel und ferne Pfote sprangen dadurch um 4,5
beziehungsweise 3,1 ins Schlechte, ohne dass an ihnen etwas geaendert
worden waere.

`--ohne=schwanz` nimmt ihn als Besitzer heraus; sein Schwarz faellt dem
naechsten Teil zu, das bleibt.

## Ein Standbild zeigt einen Zustand, ein Fehler ist ein VERLAUF

Vier Runden lang wurden Posen geprueft, die einzeln stimmten, und der
Betreiber sah trotzdem jedes Mal etwas Falsches. Der Grund ist banal und
teuer: Er sah die laufende Animation, geprueft wurden Einzelbilder.

Ein Arm, der in zwei Schluesselposen richtig steht, kann auf dem Weg
dazwischen durch den Koerper wandern. Ein Loch, das im Stand hinter einem
anderen Teil liegt, kommt bei 20 Grad Drehung zum Vorschein. Beides ist am
Standbild unsichtbar und in Bewegung das Erste, was auffaellt - weil das
Auge auf Veraenderung anspringt, nicht auf Form.

`werkzeug/film.mjs` rendert eine Animation als Folge: ein laufendes GIF mit
den echten Zeiten und einen nummerierten Streifen. Der Streifen ist das
Werkzeug zum Draufschauen, das GIF das zum Vorzeigen. Mit `--feld` laesst
sich eng beschneiden - Ueberschneidungen, die in der Gesamtansicht
untergehen, stehen dort gross da.

Regel daraus: **Was sich bewegt, wird als Bewegung geprueft.** Ein
Einzelbild beweist nur, dass dieser eine Takt stimmt.

## Gruen zeigt, was Weiss verbirgt

Die Figur auf GRUEN rendern, mit abgeschaltetem Sticker-Rand
(`lupe --rand=0 --saum=0`). Was gruen durchscheint, ist nicht hell
gezeichnet, sondern gar nicht da.

Das klingt nach einer Spielerei und hat zwei Fehler gefunden, die auf
weissem Grund wie Zeichnung aussahen: einen Keil unter der fernen Pfote und
eine Luecke an der fernen Schulter. Auf weiss waren beide "ein helles
Stueck Trikot". Auf gruen waren sie Loecher.

`werkzeug/loecher-zaehlen.mjs` macht denselben Test in Zahlen, fuer die
ganze Figur auf einmal, gegen die Vorlage. Ein Kniff war noetig: Um die
Figur laeuft ein zusammenhaengender Saum von ein bis drei Pixeln, weil die
geschnittenen Teile minimal kleiner sind als die Vorlage. In der Summe ist
dieser Saum der groesste "Fleck" von allen und verdeckt jedes echte Loch.
Flaeche trennt die beiden nicht, **Erodieren** schon: Was nach dem Abtragen
von zwei Pixeln von jedem Rand noch steht, ist dicker als der Saum.

## Eine Luecke fuellen heisst nicht, sie zudecken zu lassen

`AUCH_HINTER` liess den Rumpf auch dort wachsen, wo ein Teil DAHINTER liegt
- gedacht fuer den schwarzen Schattenkeil an der Achsel, der im verworfenen
Umrisspfad steckte. Die Angabe hat mehr genommen als gegeben: Der Rumpf
wuchs weiter, als der Keil breit ist, und deckte die rote Aermelblende der
fernen Schulter zu. Das auffaelligste Stueck Farbe in dieser Ecke war weg.

Am Lochzaehler war das NICHT zu sehen - es fehlte ja nichts, es lag etwas
Falsches darueber. Gefunden wurde es erst beim Nebeneinanderlegen von
Vorlage und Figur am selben Ausschnitt, gross genug, dass die Blende
sichtbar wird.

    mit    { rumpf: ["arm-hinten"] }   achsel 22.68   MASSGEBLICH 10.83
    ohne                               achsel 11.61   MASSGEBLICH  8.79

Die Angabe ist samt Mechanik ausgebaut. Eine Stellschraube, die leer
dasteht, wird irgendwann wieder angefasst.

Allgemeiner: **Ein Reparaturwerkzeug, das Flaeche HINZUFUEGT, braucht eine
Grenze, die nicht aus ihm selbst kommt.** Ohne sie waechst es bis zum
naechsten Hindernis - und das naechste Hindernis ist hier nicht der Rand
des Lochs, sondern der Rand der Figur.

## Ein Ansatzpunkt gehoert zur NAHT, nicht zum Rumpf

Der uebernommene Schwanz sass bei x=308, hergeleitet aus "die Naht liegt
15 px hinter der Rumpfkante". Fuer den Rumpf stimmte das. Fuer den fernen
ARM nicht: Zwischen Schwanzwurzel und Hose blieb ein Keil offen, genau
unter der Pfote, und er leuchtete in der Bewegung weiss auf.

Der uebernommene Schwanz hat eine andere Wurzelform als der des Rigs. Ein
Ansatzpunkt, der fuer die eine passt, laesst bei der anderen den Grund
durch. Gemessen statt geschaetzt, Loch in px:

    x=308: 597   x=316: 451   x=328: 252   x=334: 0   x=346: 0

Genommen wurde 334, der erste Wert ohne Loch - und NICHT 346, obwohl die
Zahl dort weiter faellt. Dort faellt sie nur, weil der Schwanz aus den
gemessenen Feldern herausrutscht; seine untere Keule steckt dann im
Koerper, und er liest sich nicht mehr als buschiger Schwanz.

**Eine Messzahl, die weiter besser wird, nachdem das Gemessene aus dem Bild
verschwindet, misst nicht mehr das Gemeinte.** Deshalb am Ende immer
hinsehen, und zwar an der ganzen Figur, nicht am Ausschnitt.

## Was der Streifen am ersten Tag gefunden hat

`film.mjs` war eine Stunde alt, als damit alle dreizehn Animationen
durchgesehen wurden. Zwei davon waren kaputt, und zwar so, dass es am
Standbild nicht auffallen KONNTE:

**`strecken` hatte in der halben Animation ueberhaupt keine Arme.** Die
Winkel lauteten -150 und -140 Grad. Zwei Ursachen zugleich:

* Der ferne Arm haengt nach unten LINKS. Ein negativer Winkel dreht ihn
  deshalb nicht hoch, sondern quer in den Koerper hinein. Fuer ihn zeigt
  nach oben das POSITIVE Vorzeichen - gespiegelt zum nahen Arm. In `gehen`
  und `rennen` steht es seit jeher richtig, in den Gesten war es geraten.
* Der nahe Arm wird VOR dem Kopf gezeichnet, also hinter ihm sichtbar. Ab
  etwa -100 Grad liegt seine Pfote im Umriss des Kopfes und verschwindet.

Daraus folgt eine Grenze des Rigs, die man kennen muss: **ein Arm ueber
dem Kopf geht nicht**, solange die Zeichenreihenfolge fest ist. Die Geste
wurde umgebaut statt die Maschinerie - Oberarme zur Seite hoch, Ellbogen
weit auf, Brust raus, Kopf in den Nacken.

**`uhr` zeigte gar keine Geste.** Es stand nur `"arm-vorn": -62`. Die
Schulter hebt den ganzen Arm an, die Pfote bleibt dabei auf Brusthoehe und
weit vom Gesicht weg. Zum Handgelenk schaut man, indem sich der UNTERARM
hebt. Dasselbe galt fuer das Achselzucken in `fragen` und fuer
`fuss-wippen`, wo das Tippen in der Huefte sass statt im Knie - die Figur
sah aus, als wolle sie losgehen.

Das Muster ist immer dasselbe: **Nach einem Rigumbau erbt keine
Animation die neuen Gelenke von selbst.** Wer einen Freiheitsgrad
hinzufuegt, muss jede Animation daraufhin durchgehen - oder sie nutzen die
neue Moeglichkeit einfach nie und sehen weiter aus wie vorher.

## Winkel abtasten statt herleiten

Fuer `strecken` und `uhr` wurden die Winkel nicht gerechnet, sondern
nebeneinandergelegt: fuenf Posen in einem Bild, beschriftet, und dann
hingesehen. Das kostet einen Durchlauf und ist jedes Mal schneller als die
Herleitung ueber `rotate(w)`, weil bei der Herleitung die Frage offen
bleibt, die wirklich zaehlt - ob die Pfote hinter dem Kopf landet.

    -30 E-70   Pfote auf Brusthoehe
    -50 E-95   Pfote auf Kinnhoehe, frei          <- genommen
    -70 E-95   Pfote halb hinter der Schnauze
    -70 E-120  Pfote an der Wange

Die Zahlen gehoeren zu DIESEM Rig und sind in der jeweiligen Animation
vermerkt. Nach einem Umbau sind sie neu abzutasten.

## Die Gelenkscheibe, und warum ihr Radius messbar ist

Ein ausgeschnittenes Glied dreht sich um einen Punkt, der an seinem RAND
liegt. Jede Drehung schwenkt seine gerade Schnittkante weg, und dahinter
klafft der Grund. Der uebliche Ausweg - das Glied ueber die Schnittlinie
hinaus stehen lassen - tauscht den Fehler nur aus: Dieser Ueberstand dreht
MIT und steht bei starker Beugung seitlich hervor. Beide Fehler hat der
Betreiber gesehen und benannt:

> "der rechte fuss trennt sich von der hose" (die Luecke)
> "der linke fuss nimmt ein teil des schienbeins mit sich" (der Ueberstand)

Die Loesung ist eine KREISSCHEIBE um den Drehpunkt, hinter dem Glied
gezeichnet. Sie bildet sich beim Drehen auf sich selbst ab: Was sie deckt,
deckt sie in jeder Stellung, und ueber ihren Radius hinaus ragt sie nie.

**Ihr Radius ist keine Geschmacksfrage.** Er ist der groesste Kreis um den
Drehpunkt, der noch ganz unter dem liegt, was ihn decken soll. Geraten
waren am fernen Knie 24 px; gemessen sind dort nur 16 moeglich, und genau
diese 8 px Unterschied waren der graue Zipfel am fernen Fuss. Das Werkzeug
dafuer ist `werkzeug/scheiben-messen.mjs`; es tastet vom Drehpunkt aus in
72 Richtungen ab.

Gemessen wird gegen drei verschiedene Deckungen, weil die Gelenke
verschieden sind:

| Deckung | gilt fuer | warum |
|---|---|---|
| das Glied selbst | Knie, Ellbogen | der Drehpunkt liegt MITTEN im Glied |
| das Teil davor | ferne Schulter | im Ruhestand ganz verdeckt |
| die ganze Silhouette | Huefte | was darueber hinausgeht, steht aus der Figur |

An der Huefte liegt der Drehpunkt NICHT im Bein - das Bein beginnt erst
unter dem Hosensaum. Dort bildet die Scheibe den Oberschenkel, den die
Vorlage nicht als eigenes Teil hergibt. Sie darf deshalb aus dem Bein
herausragen, aber nicht aus der Figur.

**Die Zeichenreihenfolge muss mitspielen.** Eine Huefscheibe funktioniert
nur, wenn das Bein HINTER der Hose liegt. Lag es davor, erschien die
Scheibe als grauer Kreis auf dem roten Hosenbein. Beim nahen Arm, der vor
dem Trikot liegt, gibt es deshalb bewusst KEINE Schulterscheibe.

## Was die Vorlage nicht hergibt, kann kein Winkel erzwingen

Das ferne Bein dieser Figur ist zwischen Hosensaum und Schuh nur ein
schmaler Streifen. Gemessen: Am fernen Knie passt ein Kreis von 16 px
Radius, am nahen einer von 28. Entsprechend vertraegt das nahe Knie
Beugungen bis 48 Grad sauber, das ferne reisst schon bei 18 auf.

Die ehrliche Folge ist nicht mehr Mechanik, sondern ein kleinerer Winkel:
Die Beugung des fernen Knies ist auf hoechstens 14 Grad begrenzt. Eine
Figur darf unterschiedlich bewegliche Seiten haben - das ferne Bein ist
ohnehin kleiner und dunkler, dort faellt weniger Spiel nicht auf.

## Ein geteilter Kragen wird zu zwei Kragen

Die Fellkrause am Hals ist in der Vorlage EINE durchgehende Form. Beim
Zerschneiden fiel ihr oberer Teil an den Kopf, ihr unterer an den Rumpf -
und beim Bauen bekommt jedes Teil seine eigene schwarze Kontur und seinen
eigenen weissen Aufkleberrand. Am Hals standen damit zwei gezackte Kragen
uebereinander.

> "der kragen am halz ist quasi doppelt da, am kopf und ab oberkörper"

Zwei Ursachen, beide behoben:

1. **27 Flicken aus dem falschen Kopf.** `loecher-fuellen` hatte den Hals
   des Rumpfes mit Material gefuellt, das es aus der Maske des RIG-Kopfes
   zugeschnitten hat. Der kanonische Kopf, der beim Bauen an die Stelle
   tritt, deckt davon nur den oberen Teil. Ein ausgetauschtes Teil darf
   deshalb nicht als "davor" zaehlen - besser ein Loch, das der Kopf
   wirklich deckt, als ein Flicken, der neben ihm steht.

2. **Der Kopf sass zu hoch.** Abgetastet in Schritten von 10 px: Bei +0 und
   +10 bleiben beide Kragen sichtbar, ab +20 deckt die Krause des
   kanonischen Kopfes die Rumpfkante vollstaendig. Der Preis sind 0,5
   Punkte im Zahlenabgleich gegen die Vorlage - der Kopf steht jetzt
   messbar tiefer als dort. Das ist bewusst: Der Abgleich misst die
   Aehnlichkeit mit einem Bild, in dem es diese Naht gar nicht gibt.

## Ein Standbild der Vorlage ist nicht die Haltung einer stehenden Figur

Die Leerlaufschleife hatte keine Beinwinkel - also galt die Grundpose, und
die ist die Haltung der VORLAGE: ein Bein vorn, eins hinten, mitten im
Gehen.

> "die idle animation ist quasi mitten gestoppt IM laufen und nicht im stehen"

Die Grundpose ist eine Zeichenhaltung, keine Ruhehaltung. Jede Animation,
die Stillstand zeigen soll, braucht ihre eigene Standhaltung. Hier:
bein-vorn 18, bein-hinten -12, dazu ein Grad Gewichtsverlagerung auf dem
Takt der Atmung.

## Der weisse Rand der Vorlage ist kein Stoff

In der Vorlage liegt um jede Form ein weisser Sticker-Rand. Der
Nachzeichner kennt diesen Unterschied nicht - er macht daraus Pfade wie aus
jeder anderen Flaeche auch. Einer davon blieb im Rumpf haengen: ein weisser
Pfad bei x 245-297, y 467-548, exakt derselbe Kasten wie der graue Zwickel
zwischen fernem Arm und Trikot, nur darunter.

Beim Bauen bekommt die Figur ihren weissen Rand NEU, einmal um alle Teile
herum. Das alte Relikt blieb zusaetzlich stehen und legte sich als breites
weisses Band um den Zwickel. Der sah dadurch aus wie ein aufgeklebtes
Schild auf dem Trikot - und er blieb liegen, waehrend der Arm darueber
hinwegschwang.

> "am oberkoerper beim linken arm gibt es immer noch etwas das hervorsteht"
> "da ist immer noch was am oberkoerper dran"

**Wie man so ein Relikt findet:** Es ist weiss und hat einen gleich grossen
Zwilling in einer anderen Farbe direkt darunter oder darueber. Ueber alle
Teile durchgezaehlt gab es im ganzen Rig genau einen solchen Pfad. Das ist
eine Suche, kein Raten - und sie laesst sich wiederholen, wenn die Vorlage
neu nachgezeichnet wird.

**Was man NICHT wegnehmen darf:** den grauen Zwickel selbst. Ohne ihn
klafft in der Achsel ein weisses Loch, das deutlich schlechter aussieht als
das Schild. Es ist der Rand, der weg muss, nicht der Stoff.

**Der Zahlenabgleich wird dabei schlechter**, von 7,52 auf 9,98. Das ist
richtig so: Die Vorlage HAT dort das weisse Band, weil der Zeichner es
gezeichnet hat. Eine Ausschneidefigur braucht ihren Rand aber um die
bewegten Teile, nicht als festes Band mitten im Koerper. Der Abgleich misst
Aehnlichkeit mit einem Bild, in dem sich nichts bewegt.

## Eine einmalige Animation hat kein Schleifenende

Die Abtastung suchte zu jedem Zeitpunkt die beiden umgebenden
Schlüsselbilder und belegte sie vorsorglich mit *letztes* und *erstes*
vor. Für eine Schleife ist das genau richtig: Zwischen dem letzten und
dem ersten Bild liegt dort wirklich ein Übergang.

Für eine einmalige Animation war es falsch, und zwar still. Ein Feld,
dessen letztes Schlüsselbild **vor** dem Ende liegt, fand hinter sich
kein nächstes und bekam das erste zugewiesen. Es lief damit die zweite
Hälfte der Animation lang zu seinem **Anfangswert zurück** — rückwärts,
über eine Naht, die es gar nicht gibt.

Zu sehen war es am Sprung. Die Landung setzt den Ellbogen bei 0 auf −30
und beim tiefsten Punkt auf −18, danach nicht mehr. Also wanderte er von
−18 wieder auf −30, während die Schulter nach 0 ging. Schulter 0 mit
Ellbogen −30 heißt: Unterarm hinter dem Rücken.

> **Regel.** Vor dem ersten Schlüsselbild gilt dessen Wert, nach dem
> letzten gilt dessen Wert. Gehalten, nicht zurückgedreht. Die
> Vorbelegung über die Naht hinweg gilt nur, wenn es eine Naht gibt.

Das ist kein Sonderfall einer Bibliothek, sondern die übliche
Unterscheidung zwischen *loop* und *clamp* am Ende einer Kurve. Wer
beides durch denselben Code schickt, muss sie irgendwo treffen.

## Eine Ruhepose, die nicht vollständig ist, ist keine

`RUHE` nannte Schultern, Hüften, Kopf, Rumpf, Schwanz, Hub, Neigung,
Stauchung und Blick — aber nicht die vier Beugewinkel an Knie und
Ellbogen. Wer `{ ...RUHE }` als Schlussbild einsetzte, richtete die
Figur also auf und ließ die Arme angewinkelt.

Das fällt nicht auf, solange man die Ruhepose nur als *Ausgangs*pose
benutzt: Da ist ohnehin alles null. Als *Schluss*pose ist jedes
ungenannte Feld ein offenes Ende.

> **Regel.** Eine Pose, die „alles steht still" bedeuten soll, muss jedes
> Feld nennen, das irgendeine Animation bewegt. Sonst ist sie keine
> Haltung, sondern eine Teilmenge.

## Eine Folge endet nicht an einem schleifenden Takt

Der Sprung ist bewusst keine Animation, sondern fünf: Hocke, Abdruck,
Scheitel, Fall, Landung. Der Scheitel schleift, und das ist richtig —
das Spiel hält ihn, solange die Figur oben ist.

In der Vorführung wurde daraus eine Sackgasse. Weitergeschaltet wurde,
wenn eine Animation *fertig* war; eine Schleife wird nie fertig. Die
Folge lief bis zum Scheitel und blieb dort stehen.

> **Regel.** In einer Folge zählt die Dauer eines Taktes, nicht seine
> Schleifeneigenschaft. Ein Takt, der für sich schleift, läuft in der
> Folge einmal durch.

## Erzeugte Dateien von Hand zu bearbeiten ist richtig — und geht verloren

Der Betreiber hat `rumpf.svg` in Inkscape aufgemacht, einen grauen Rest
an der Schulter entfernt und die Kontur umgeformt. Das war der kürzeste
Weg zum Ziel und schneller als jede Regel, die dasselbe automatisch
treffen soll.

Zwei Dinge standen dem im Weg, beide behebbar:

**Das Verzeichnis wird neu geschrieben.** `kunst/teile-rig-figur/`
entsteht bei jedem Bau aus den Regeln. Handarbeit dort ist beim nächsten
`npm run figur` weg, ohne Warnung und ohne Konflikt. Dafür gibt es jetzt
`kunst/teile-hand/`: ein Verzeichnis, das der Bau liest und nie
schreibt, und das zum Schluss gewinnt.

**Ein Zeichenprogramm hängt eigene Angaben an.** Inkscape schreibt
Fensterlage, Zoomstufe und Knotentypen in eigene Namensräume. Für die
Zeichnung bedeuten sie nichts — aber resvg bricht die ganze Kette ab
(`unknown namespace prefix 'inkscape'`), weil Inkscape ein Attribut vor
die zugehörige `xmlns`-Zeile setzt und sein Parser die Reihenfolge ernst
nimmt. Der Browser ist nachsichtiger: Die Animationsschau lief weiter,
während Film, Lupe und Abgleich scheiterten.

> **Regel.** Wer von Hand bearbeitete Dateien einliest, putzt sie beim
> Einlesen. An der einen Stelle, durch die alles hereinkommt. Niemand
> soll wissen müssen, was ein Namensraum ist, um eine Datei zu
> speichern.

Dass derselbe Inhalt im Browser lief und im Werkzeug nicht, ist dabei
der eigentliche Hinweis: Zwei Renderer, zwei Strengegrade. Die
Vorschau allein beweist nicht, dass die Kette hält.

## Die Tiefenlage des fernen Arms — drei Anläufe, und warum nur einer trägt

Eine feste Zeichenreihenfolge beschreibt genau **eine** Haltung. Für das
Rig war sie aus der Ruhelage abgeleitet: Schwanz, ferner Arm, Beine,
Rumpf, naher Arm, Kopf. Richtig, solange der ferne Arm hinter dem Körper
hängt — und falsch, sobald er nach vorn schwingt: Der Rumpf schnitt ihm
die Pfote ab. Bei −40° war er zur Hälfte weg, bei −60° ganz.

Dieser Abschnitt steht hier vollständig, auch die zwei Anläufe, die
gescheitert sind. Sie sind der eigentliche Ertrag: Beide sind die
naheliegende Lösung, und beide gehen aus demselben Grund schief.

### Anlauf 1: harter Wechsel bei einer gemessenen Schwelle

Gemessen wurde, welcher Anteil des fernen Arms vom Rumpf verdeckt wird:

| Schulterwinkel | verdeckt |
|---:|---:|
| +20 bis −15 | 21–22 % |
| −20 | 24 % |
| −30 | 36 % |
| −40 | 52 % |
| −60 | 75 % |

Die 22 % am Anfang sind konstant — das ist die **Schulter**. Erst ab etwa
−18° steigt der Wert: Da schiebt sich der Unterarm vor die Brust. Also
dort wechseln, wo die Verdeckung zu steigen beginnt.

Falsch. Der Wechsel sprang um 1 663 Bildpunkte, und zwar **an der
Schulter** (x 248–321, y 397–589), nicht an der Pfote. Der Betreiber sah
es sofort: *„jetzt ploppt der Arm hoch."*

> **Warum die Schwelle nicht hilft.** Die Schulter ist in *jeder* Haltung
> vom Trikot verdeckt — auch in Ruhe, auch beim Rückschwung. Es gibt
> keinen Winkel, bei dem ein harter Wechsel nichts kostet. Eine Schwelle
> kann nur bestimmen, *wann* es springt, nicht *ob*.

### Anlauf 2: ein Beschnitt, der mitwandert

Dann eben gleitend: Der Arm wird ein zweites Mal vor dem Rumpf
gezeichnet, beschnitten auf alles jenseits einer Linie quer zur
Armachse. Bei der Schwelle liegt die Linie hinter den Fingerspitzen —
der zweite Durchgang ist leer und kann nicht springen. Mit wachsendem
Schwung wandert sie die Achse hinauf.

Gemessen stimmte es: Die Änderung je Grad blieb bei 2 600–4 000
Bildpunkten, ohne jeden Ausschlag an der Schwelle. Kein Ploppen.

Angesehen stimmte es nicht. Die Schnittlinie zog eine **gerade Kante quer
durch die Pfote**, sobald sie über dem Trikot lag.

> **Warum ein wandernder Schnitt nicht hilft.** Ein Schnitt ist unsichtbar
> nur dort, wo das Teil ohnehin frei liegt. Das Verdeckungsprofil längs
> der Armachse zeigt, dass es ein solches Fenster nur bis etwa −30° gibt
> (40–80 px von der Schulter, 0 % verdeckt); bei −40° sind es schon 16 bis
> 20 %, bei −60° überall über 60 %. Genau dann, wenn man den Schnitt
> braucht, gibt es keine Stelle mehr für ihn.

Hier wäre die Messung allein in die Irre gegangen: Sie sagte „glatt", und
glatt war es auch — mit einer Kante mitten im Bild.

### Was trägt: gar kein Übergang

Der ferne Arm liegt **immer** vor dem Rumpf. Was immer vorn liegt, kann
nicht springen, und es braucht keine Schnittlinie.

Der Preis ist gemessen und klein:

| Haltung | Unterschied zu „hinten" |
|---|---:|
| Ruhe | 1 305 px |
| Rückschwung +60° | 2 603 px |
| Vorschwung −60° | **+7 763 px**, die überhaupt erst sichtbar werden |

Der zurückgeschwungene Arm steht ohnehin *neben* dem Körper, nicht
dahinter — deshalb kostet die Lage auch dort fast nichts.

> **Regel.** Wenn ein Übergang in jeder Variante sichtbar ist, ist der
> Übergang das Problem, nicht seine Abstimmung. Dann lieber eine Lage,
> die immer gilt — auch wenn sie an einer Stelle theoretisch falsch ist.

Die Tiefe trägt hier ohnehin nicht die Reihenfolge, sondern die **Farbe**:
Der ferne Arm ist eine abgedunkelte Kopie des nahen. Das unterscheidet
ihn deutlicher, als jede Zeichenreihenfolge es könnte — und es wirkt in
jeder Haltung gleich.

### Was dabei entfällt

Die **Wurzelscheibe** an der Schulter. Sie füllte die Lücke zwischen Arm
und Rumpf; vor dem Rumpf füllt der Rumpf sie selbst, und die Scheibe wäre
dort ein grauer Fleck auf dem Trikot. Genau deshalb hatte der *nahe* Arm
von Anfang an keine.

Das ferne **Bein** bekommt nichts dergleichen. Es schwingt unter der Hose,
und dort ist nichts, wovor es müsste.

## Am Gelenk trägt entweder die Scheibe oder der Überstand — je nachdem, wo der Drehpunkt sitzt

Beim Durchsehen aller dreizehn Animationen als Film fiel eine **Kerbe an
der Unterseite des Unterarms** auf: ein spitzer Keil samt weißem Rand,
der bei jeder Beugung über etwa 30° aufging. Am deutlichsten in `fragen`
und `uhr`, am Standbild kaum zu sehen, in der Folge sofort.

Der erste Reflex — größere Gelenkscheibe — hilft dort **nicht**, und das
ist messbar. Vom Ellbogen aus gemessen reicht der Arm:

| Richtung | Abstand |
|---|---:|
| nach oben | 17 px |
| nach unten | 42 px |
| nach rechts | 85 px |

Der Drehpunkt sitzt also **nah an der Oberkante**. Eine Scheibe, die die
Unterkante erreicht (r ≈ 42), stünde oben als grauer Buckel heraus; sie
ist deshalb auf 14 begrenzt. Am Knie ist das anders — dort liegt der
Drehpunkt mittig, die Scheibe deckt, und es gibt keine Kerbe.

> **Regel.** Eine Gelenkscheibe taugt nur, wenn der Drehpunkt ungefähr in
> der Mitte des Glieds liegt. Sitzt er außermittig, ist ihr Radius durch
> die *kürzeste* Richtung begrenzt und die *längste* bleibt offen. Dann
> muss die Deckung vom Überstand kommen.

Durchgefahren mit Beugungen von −30 bis −95°:

| oben/unten | Ergebnis |
|---|---|
| 4 / 6 | tiefe Kerbe bei jedem Winkel |
| 12 / 18 | kleiner, immer noch da |
| **20 / 30** | **bei −30 zu, bei −50 nur eine flache Delle** |
| 36 / 48 | zu, aber der Stummel steht als Beule unter dem Ellbogen |

20/30 ist der Punkt, an dem die Kerbe weg ist, bevor die Beule anfängt.
Der gestreckte Arm bleibt bei allen Werten gleich — der Überstand kostet
dort nichts.

Wichtig war auch die Seite: Die Kerbe liegt auf der **Außenseite** der
Beugung, und die füllt der Überstand **oben** (der Stummel des Oberteils,
der über die Schnittlinie hinaussteht). Ein erster Durchgang drehte nur
an `unten` und half kaum.

## Ein Messwerkzeug, das nicht weiß, wofür ein Teil da ist

`scheiben-messen` meldete nebenbei die beiden Hüftscheiben als „ZU
GROSS" (44 gesetzt, 14 gedeckt). Nachgeprüft: Die Meldung kommt mit der
alten wie mit der neuen Zeichenreihenfolge, hat also mit der Änderung
nichts zu tun — und im Bild sind die Hüften bei jedem Winkel geschlossen,
auch bei den äußersten (−46°/+40°).

Der Grund ist, dass das Werkzeug *Deckung* misst und daraus ein Urteil
macht. Für eine **Gelenk**scheibe stimmt das: Sie soll gedeckt sein, und
was heraussteht, ist ein grauer Keil. Für eine **Wurzel**scheibe an der
Hüfte stimmt es nicht — die soll ja gerade sichtbar sein und die Lücke
zwischen Hose und Bein füllen.

> **Regel.** Ein Werkzeug, das ein Urteil ausspricht, muss sagen, wovon
> das Urteil gilt. Sonst „repariert" später jemand etwas, das die
> Messung nur nicht einordnen konnte.

Die Ausgabe sagt es jetzt selbst.
