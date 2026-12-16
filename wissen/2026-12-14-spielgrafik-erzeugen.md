# Kulisse erzeugen: was den Unterschied macht

**Erster Lauf am 14.12.2026.** Sechs Szenen, sechs brauchbare Bilder, keine Wiederholung
nötig, rund 0,30 USD. Das ist eine andere Trefferquote als bei der Figur (dort lag sie
bei 70–80 %, siehe [ADR 0001](../decisions/0001-vektorfigur-statt-generierter-sprites.md)),
und der Grund dafür ist einfach: **Ein Bretterstapel hat keine Anatomie, die falsch sein
kann.** Ein Wolf hat Ohren, Pfoten, Augenfarbe und eine Schnauze, die jeweils einzeln
misslingen können. Eine Bank hat nichts davon.

Daraus folgt nichts gegen ADR 0001 — die Figur bleibt gebaut, nicht gewürfelt. Es heißt
nur: **Für Dinge ist Erzeugen der richtige Weg, für die Figur nicht.** Die Entscheidung
hängt am Gegenstand, nicht am Verfahren.

## Die drei Sätze, die alles entschieden haben

Nachgewiesen nicht durch Vergleichsläufe, sondern durch Überlegung vorweg und ein
Ergebnis, das auf Anhieb saß. Wenn ein späterer Lauf schiefgeht, sind das die Stellen,
an denen zuerst zu drehen ist.

### 1. Strenge Seitenansicht, mehrfach und negativ

```
Everything is drawn in STRICT ORTHOGRAPHIC SIDE ELEVATION, as if looked at
straight from the side: no perspective, no vanishing point, no three-quarter
view, no top surfaces visible, no foreshortening.
```

Dazu in der Negativliste nochmals `isometric view, perspective view,
three-quarter view`. Das Spiel läuft im Profil
([ADR 0009](../decisions/0009-seitenansicht-statt-frontalem-gesicht.md)) — eine Bank mit
Fluchtpunkt steht im Level schief und ist unbrauchbar. Das ist der Fehler, der eine
ganze Serie wertlos macht, und er ist beim flüchtigen Hinsehen leicht zu übersehen.

### 2. Getrennte Gegenstände auf leerem Grund

```
fully separated from every other object with clear empty space around it,
never overlapping and never touching ... on a single flat plain background
of uniform light grey
```

Was sich überlappt, lässt sich nicht ausschneiden. Das ist derselbe Grund, aus dem die
Anstoß-Vorlage die Willkommensvorlage abgelöst hat
([ADR 0008](../decisions/0008-teile-je-koerperteil-aus-bester-quelle.md)) — dort lag ein
Arm über dem Rumpf, und daraus ließ sich kein Bauteil schneiden.

### 3. Kein Wolf

```
Avoid: any wolf, any animal, any character, any person, any mascot, any face
```

Das Website-Skript `generate.py` **erzwingt** eine Figur: `build_prompt` setzt je nach
Besetzung einen Charakterblock davor, und Besetzung ist Pflichtfeld. Für Kulisse ist das
genau verkehrt. Deshalb ein eigenes Werkzeug in diesem Repo
(`werkzeug/kulisse-erzeugen.mjs`) statt eines Kniffs im fremden.

## Was von selbst kam, ohne dass es verlangt war

- **Die Vereinsfarben.** Auf den Holzplattformen liegen rote und weiße Bänder, obwohl
  die Szenenzeile nur „wooden plank platforms" sagt. Der Stilblock nennt die Farben, und
  das Modell hat sie verteilt. Angenehm, aber nicht steuerbar — wer es braucht, schreibt
  es in die Szenenzeile.
- **Ein Erdsockel unter Tor, Zaun und Ballfangzaun.** Nicht verlangt, hilft beim
  Einordnen der Größe, muss aber beim Ausschneiden weg.
- **Der weiße Sticker-Rand.** Steht im Stilblock und kam zuverlässig — er ist dasselbe
  Merkmal, das die Figur trägt, und damit passen Kulisse und Figur im Bild zusammen.

## Was ein Bildmodell hier NICHT liefert

Und zwar grundsätzlich, nicht wegen eines schlechten Prompts:

| gebraucht | warum es nicht kommt |
|---|---|
| kachelbare Kanten | links und rechts stoßen nicht aneinander; jede Kachel ist ein Einzelbild |
| pixelgenaue Maße | 48 px Kachelraster ist eine Rechengröße, keine Bildeigenschaft |
| gleiche Höhe über mehrere Bilder | jedes Bild hat seinen eigenen Maßstab |

Deshalb ist das Ergebnis eine **Vorlage, kein Erzeugnis**. Nachgezeichnet und geschnitten
wird danach, mit derselben Kette wie bei der Figur
([ADR 0007](../decisions/0007-figur-vektorisieren-statt-nachbauen.md)). Wer erwartet,
dass ein Bildmodell einen Kachelsatz ausgibt, hat die Aufgabe falsch verstanden.

## Kosten in dieser Größenordnung

Sechs Bilder in 2K: rund 0,30 USD. Bei 12 € Monatsdeckel sind das etwa 240 Bilder im
Monat. **Die Kostenfrage stellt sich hier nicht** — die Zeitfrage schon: Jedes Bild
muss einzeln und in voller Größe angesehen werden (Markenleitfaden), und das Schneiden
danach ist die eigentliche Arbeit.

## Was ein Einzelbild nicht verraet

Drei Fehler sind erst aufgefallen, als die Teile **nebeneinander im
Spielmassstab** standen — auf dem Bogen sahen sie alle gut aus.

**„Hoehe in Kacheln" meint die TRAGENDE Flaeche, nicht das ganze Bild.** Die
ersten Plattformen bekamen eine Kachel. Sie bringen aber ihre Pfosten mit,
und die machen mehr als die Haelfte der Zeichnung aus: Es blieben rund 20 px
Trittflaeche, der Wolf passte nicht darauf. Dasselbe gilt fuer den
Bohlenweg. Wer eine Hoehe setzt, muss wissen, welcher Teil des Bildes das
Brett ist.

**Ein Sockel unter einem Gegenstand faellt erst auf, wenn er auf einem Boden
steht.** Tor, Holzzaun und Ballfangzaun kamen mit einem Streifen Gras und
Erde darunter. Auf dem grauen Bogen las sich das wie Sorgfalt. Im Spiel
waere der Boden doppelt gewesen. Der Prompt sagt seitdem ausdruecklich, dass
unter einem Gegenstand NICHTS gezeichnet wird — und das musste in BASIS und
in NEGATIVE stehen, einmal reichte nicht.

**Eine Breite, die man schaetzt, ist um den Faktor zwei daneben.** Beim
ersten Fehn-Level habe ich die Teile nach Augenmass gesetzt. Der Bohlenweg
war dann 11,9 Kacheln lang statt der vermuteten sechs und spannte ueber den
ganzen Kanal; der Torfkahn lag mit 10,2 Kacheln halb an Land. Die Breite
folgt aus der Hoehe und dem Seitenverhaeltnis der Zeichnung — sie steht in
`kulisse-teile.json` und ist nachzulesen, nicht zu raten.

## Eine Naht sieht man nur an vieren

Ein Bodenstueck, das aneinandergereiht wird, hat rundum die schwarze Kontur
und den weissen Sticker-Rand der Hausmarke. Gereiht steht damit alle paar
hundert Pixel ein senkrechter Strich.

Zwei Griffe loesen das:

1. **An den Stosskanten die Kontur wegschneiden** (`KANTE` in
   regeln-kulisse.mjs), aussen stehen lassen — dort ist die Schnittflaeche.
   Beim ersten Versuch waren nur die Mittelstuecke beschnitten und nicht die
   Abschluesse; jeder Lauf zerfiel sichtbar in drei Bloecke, weil zwei
   weisse Raender nebeneinander wie eine Luecke aussehen.
2. **Jedes zweite Stueck spiegeln** (`SPIEGELN`). Dann treffen immer zwei
   GLEICHE Kanten aufeinander, und was vom Rand uebrig ist, faellt nicht
   mehr auf. Der Preis ist eine Symmetrie alle zwei Stuecke — bei verstreuten
   Steinen weit weniger auffaellig als ein Strich.

Beurteilen laesst sich das nur an einer **Nahtprobe**: vier Stuecke
aneinander, als Bild. `kulisse-bauen.mjs` schreibt sie fuer jedes Teil in
`SPIEGELN` von selbst.

## Die Messung muss von der Seite kommen, von der die Sache eindeutig ist

Die tragende Flaeche zuerst von OBEN gemessen: hinunter, solange die Zeile
breit genug ist. Das brach bei fast jedem Teil nach drei Pixeln ab, denn ein
gewachsener Umriss — Grasbueschel, Torfsodenkante, Moosrand — ist oben immer
ausgefranst, und jede Schwelle, die das verzeiht, verzeiht auch einen
Pfosten.

Von UNTEN ist dieselbe Frage eindeutig: Pfosten sind schmal. Solange eine
Zeile unter 55 % der breitesten bleibt, ist sie Pfosten; darueber faengt das
Brett an. Teile ohne Pfosten kommen damit auf ihre volle Hoehe heraus, und
das ist richtig — sie tragen ueberall.

Ein Fall bleibt: Bei `plattform-schmal` sind die beiden Pfosten zusammen
fast so breit wie das Brett. Statt die Schwelle zu verbiegen, bis sie auch
diesen Fall trifft und dafuer einen anderen verfehlt, steht die Zahl dort
von Hand (`TRAGEND`). **Eine Ausnahme ist billiger als eine Regel, die
niemand mehr versteht.**

## Ein Gelaender sieht aus wie eine Oberflaeche

Die Narbenmessung sucht die erste Zeile, die aus hoechstens zwei
zusammenhaengenden Streifen besteht und breit genug ist — das ueberspringt
Grashalme und Blueten zuverlaessig.

Bei der Klappbruecke ging es schief. Der obere Holm des Gelaenders ist ein
durchgehender Balken ueber die ganze Breite: ein Streifen, breit genug, und
damit nach der Regel die Oberflaeche. Der Wolf lief auf dem Handlauf, rund
40 px ueber dem Deck. Im Einzelbild ist das unsichtbar; erst in der
Nahaufnahme des laufenden Spiels faellt auf, dass die Figur in der Luft
steht.

Nachgemessen wurde dann anders: die erste Zeile, die **fuenfzehn Zeilen
lang** ueber 90 % Breite bleibt. Ein Handlauf ist duenn, eine Bohlenlage
nicht. Ergebnis 43,2 % der Hoehe, also 41 von 96 px — als Handwert in
`OBERKANTE` eingetragen, nicht als neue Regel. Eine Regel, die Grashalme,
Blueten UND Gelaender trifft, trifft irgendwann das Falsche.

**Merksatz:** Jede dieser Messungen beantwortet die Frage „wo ist oben?"
fuer eine Form, die der Messende im Kopf hat. Kommt eine Form dazu, die er
nicht im Kopf hatte, antwortet die Messung trotzdem — nur falsch. Deshalb
gehoert zu jeder solchen Regel eine Ausnahmeliste und ein Blick ins
laufende Spiel.

## Wasser muss ueber den Dingen liegen

Pfahl, Dalben und Buelte standen im Kanal und sahen aus, als lagen sie auf
dem Wasser: Unterkante sichtbar, weisser Sticker-Rand drumherum, darunter
Wasser. Kein Teil war falsch gesetzt — es fehlte die Zeichenreihenfolge.

Der Wassersaum wird jetzt ZWEIMAL gezeichnet: einmal hinter allem, damit
der Kanal einen Grund hat, und einmal darueber. Was in den Kanal hineinragt,
wird vom zweiten Durchgang abgeschnitten und taucht damit ein. Beim Kahn
verschwindet der halbe Rumpf, beim Pfahl das untere Drittel — und der Wolf
liegt eine Stufe darunter, sodass er beim Sturz sichtbar versinkt, statt
auf dem Wasser zu liegen.

Das kostet nichts und ersetzt jede Sondergrafik fuer „halb im Wasser".

## Eine Wasserkante genau auf der Lauflinie ist keine Kante

Der Wasserspiegel lag auf derselben Höhe wie der Boden, auf dem man geht.
Das klingt richtig und ist es nicht: Dann steht das Wasser **neben** dem
Land, nicht darunter. Die Torfkante hat keine Böschung, und der Kanal
sieht aus wie ein Loch mit grünem Grund.

Ein Drittel Kachel tiefer, und man sieht die Kante als Kante — dreißig
Punkte Torf stehen über dem Wasser. Mehr braucht es nicht.

## Zwei Flächen, die sich exakt berühren, berühren sich nicht

Das Wasser endete genau an der Kanalgrenze, das Geländebild endete genau
dort — und dazwischen schien der **Himmel** durch, ein heller Spalt über
die ganze Länge des Ufers.

Zwei Gründe stapelten sich: Das Bild wird einen Punkt weiter links
gezeichnet (wegen der Fugen zwischen den Geländestücken, siehe oben), und
sein weißer Sticker-Rand gehört nicht zur Fläche, die er darstellt. Exakte
Grenzen treffen sich darum nie.

**Flächen, die aneinanderstoßen sollen, müssen überlappen.** Zehn Punkte
reichen. Das gilt für jedes Paar aus Bild und Rechteck in dieser Kulisse.

## Wer eine Bezugslinie verschiebt, braucht eine Regel

Als der Spiegel um ein Drittel Kachel sank, tauchten Pfähle und Bülten nur
noch halb so tief ein und sahen aus, als lägen sie obenauf. Die Verlockung
ist, zwanzig Standzeilen nachzuziehen.

Stattdessen eine Regel: *Was im Kanal steht, bekommt den Versatz des
Wasserspiegels dazu.* Drei Zeilen Code, und beim nächsten Mal geht nichts
vergessen — bei zwanzig nachgezogenen Zahlen geht immer etwas vergessen.
Gemessen: Eintauchtiefen 24–29 px vorher wie nachher.

## Was sich ändern soll, darf nicht im Bild festkleben

Die Schranke am Stadiontor war Teil des Torbildes. „Tor öffnet sich" hieß
darum: das ganze Bild wird etwas heller. Der Wolf jubelte vor einer
geschlossenen Schranke.

Der Prompt erzeugt jetzt **zwei Objekte nebeneinander** — das Tor mit leerer
Durchfahrt und den Schrankenbalken allein, mit einem runden Beschlag am
linken Ende als Drehpunkt. Das Modell liefert das zuverlässig, wenn man
„both standing completely alone with clear empty space between them"
dazuschreibt. Im Spiel ist die Schranke ein eigenes Bild mit
`setOrigin(0.04, 0.5)`, das in 0,9 s auf −74° schwenkt.

**Regel für jeden weiteren Prompt:** Was im Spiel einen Zustand hat, wird
getrennt erzeugt. Zusammensetzen kann man immer, herauslösen nicht.

## Was man zur Anzeige beschneidet, ist für jede Messung unsichtbar

Im Gelände wurde das letzte Mittelstück eines Laufs mit `setCrop` auf die
Restbreite gestutzt. Das riss ein handbreites Loch in den Boden, kurz vor
jedem rechten Abschluss.

Der Spaltentest fand nichts — denn `displayWidth` kennt die Beschneidung
nicht. Ein beschnittenes Bild meldet weiterhin seine volle Breite, und
die Messung sah lauter dichte Stöße. Gesehen hat es erst die
Nahaufnahme bei vierfachem Zoom.

**Lieber überlappen als beschneiden.** Das Stück wird jetzt so weit nach
links gerückt, dass seine rechte Kante am Abschluss sitzt. Es überlappt
das vorige — egal, die Stücke sind deckend. Kein Crop, keine blinde
Stelle.

Und als Regel für jede Messung: *Prüfe, ob das, was du misst, die Sache
überhaupt erfassen kann.* Eine Messung, die systematisch blind ist,
ist schlimmer als keine — sie gibt Sicherheit, wo keine ist.

## Hüftsenkung und Kniebeugung ziehen gegeneinander

Die Duckpose sollte tiefer werden. Naheliegend: `hub` hoch UND die Knie
stärker beugen. Ergebnis: ein Wolf, der die Beine anzieht und in der Luft
hockt — die Füße weit über dem Gras.

Denn `hub` senkt die Hüfte und mit ihr den ganzen Körper, die Kniebeugung
dagegen **hebt den Fuß zur Hüfte hin**. Wer beides hochdreht, hebt die
Figur vom Boden ab, statt sie zu ducken.

`werkzeug/hocke-messen.mjs` fährt dafür ein Raster ab und zeigt je Paar,
wo die Sohle steht und wie hoch die Figur bleibt. Dabei fiel noch etwas
auf: Der Rig-Rahmen **schneidet unterhalb der Standpose ab**, gemessene
Höhen aus dem Rig sind also nur bis zur Standhöhe gültig. Wer tiefer
messen will, muss den Rahmen vergrößern — oder im Spiel messen, wo der
Atlas-Ausschnitt ein anderer ist.

## Was eine Kulisse zeigt, ist ein Versprechen

Der niedrige Balken war ein Bohlenweg-Bild mit einer sechs Kacheln hohen
Sperre dahinter. Technisch genau das Gewollte: eine Decke, unter der man
sich ducken muss. Als Bild aber ein Weg — und im Fehn laufen Bohlenwege
quer über das Moor, dafür sind sie da.

Die Rückmeldung kam prompt: „als ob man auf den Stegen nicht laufen
kann? Hier komme ich nicht drauf." Der Spieler sucht den Fehler bei
sich, wenn das Bild etwas anderes sagt als die Physik.

Dazu kam ein handfester Fehler, den dieselbe Sperre verursachte: Sie
reichte von Zeile 5,3 bis 11,3 und verschluckte die Hochmoorkante auf
Zeile 9. Gemessen blieb der Wolf bei Kachel 245,3 vor einer unsichtbaren
Wand stehen.

**Die Regel geht in beide Richtungen.** Eine Plattform braucht einen
Grund, oben zu sein — und was wie ein Weg aussieht, muss einer sein.
Jetzt ist der Körper genau das Brett: oben begehbar, unten weiterhin
Decke mit gemessenen 82 px lichter Höhe. Aus einem Hindernis, das wie
ein Weg aussah, sind zwei Routen geworden.

## Zahlen, die aufeinander zeigen, müssen zusammen wachsen

Als das Level von 130 auf 310 Kacheln ging, wurden die Pokalschwellen auf
14/27/42 gezogen. Was ein gefundener Pokal einfüllt, blieb bei 3/5/6 —
ein Goldpokal füllte danach ein Siebtel statt der gedachten Abkürzung.

Beim Lesen fällt so etwas nicht auf: Beide Zahlenblöcke stehen für sich
und sehen jeder richtig aus. Aufgefallen ist es erst, als ein Test den
Pokal wirklich einsammelte und die Differenz mitzählte — 3 statt 5.

**Wer eine Zahl skaliert, muss die suchen, die auf sie zeigen.** Und sie
dort prüfen, wo sie wirken, nicht dort, wo sie stehen.

## Eine kachelnde Flaeche ist ein TileSprite, keine Reihe Sticker

Ein durchgehender Boden aus drei Teilen - Abschluss links, Mittelstueck,
Abschluss rechts - verfuehrt dazu, die Mittelstuecke nebeneinander zu
setzen. Das geht in drei Anlaeufen schief, und die ersten zwei sind
dieselbe Falle:

| Versuch | Was man sieht |
|---|---|
| Stoss an Stoss | Gemessen **0 Punkte Ueberlappung** - und dazwischen scheint der Himmel durch. Zwei Flaechen, die sich genau beruehren, beruehren sich nicht. |
| Zwei Punkte Ueberlappung | Die Fuge ist zu, dafuer sieht man die Ueberlappung: Das Profil springt, der Stoss wird als Strich sichtbar. |

Der Grund ist derselbe: Die **gespeicherte** Breite eines Teils und die
**gezeichnete** sind nicht dieselbe Zahl (gemessen 273 gegen 272,5), und
jede Rundung dazwischen entscheidet, ob es klafft oder doppelt. Das kann
man nicht ausrechnen - man darf es gar nicht erst entstehen lassen.

Ein `TileSprite` wiederholt die Textur in der Grafikkarte. Da gibt es
keine Fuge, weil es keine zwei Objekte gibt - bei jeder Breite, in jedem
Level, ohne eine einzige Zahl von Hand.

**Regel: Was sich horizontal wiederholt, wird gekachelt, nicht gereiht.
Gereiht wird nur, was einen Anfang und ein Ende hat.**

## Der Rand gehoert nach aussen, also gehoert der Abschluss nach unten

Der dritte Anlauf scheiterte an der Reihenfolge. Die Abschlussstuecke
haben einen weissen Stickerrand rundherum - aussen gewollt, innen nicht.
Lagen sie obenauf, zog ihr **Innenrand** einen weissen Strich senkrecht
durch die ganze Flaeche.

Also: erst die Abschluesse, dann die Kachelflaeche **darueber**. Sie
deckt beide Innenraender zu; sichtbar bleibt von jedem Abschluss nur,
was aussen vor ihr liegt - seine Schnittflaeche.

Die Voraussetzung ist pruefbar und muss geprueft werden: Das
Mittelstueck darf an seinen **Seitenkanten** keinen Rand haben. Fuer
`moor-mitte` nachgemessen - die Randpunkte sind dunkle Erde (31/25/25
links, 29/25/24 rechts).

## Eine Messung an der falschen Stelle beweist nichts

Die erste Suche nach diesem weissen Rand tastete die Teile auf **60 %
der Hoehe** ab, also im Erdreich. Dort ist kein Rand, und die Messung
meldete pflichtschuldig `randRechts: 0` fuer alle drei Teile. Im Gras
ist er da. Gefunden hat ihn erst die Nahaufnahme mit dreifachem Zoom.

Eine Messung, die nur eine Zeile abtastet, beantwortet eine Frage ueber
diese Zeile - nicht ueber das Bild. Wo ein Fehler sein koennte, muss man
abtasten, nicht wo es bequem ist.

## Wo ein Bild aufhoert, hoert die Welt nicht auf

Ein Bohlensteg ist so breit, wie er gemalt wurde, und seine Pfosten sind
so lang, wie sie gemalt wurden. Beides hat mit dem Level nichts zu tun:

* Die **Spanne** kommt aus den Leveldaten - also wird das Bild auf die
  Spanne gezogen, nicht beschnitten. (Ein beschnittenes Bild meldet
  weiterhin seine volle Breite; dort ist jede Messung blind.)
* Die **lichte Hoehe** darunter kommt aus der Mechanik - hier 82 Punkte,
  damit ein geduckter Wolf durchpasst. Genau so viele Punkte Pfosten
  endeten vorher im Nichts. Also werden die Pfosten mit eigenen
  Pfahlstuecken bis auf den Boden darunter verlaengert.

Und der Pfahl uebernimmt den **ganzen** Pfosten, nicht nur das Stueck
darunter: Nur verlaengert sieht man die Naht, wo der gemalte Pfosten
aufhoert und der eigene anfaengt.

## Bauregeln gehoeren nicht in die Levelszene

Alles oben steht jetzt in `src/spiel/kulisse-bauen.ts`, nicht in der
Szene. Dort steht das **Wie** - wie aus Kulissenteilen eine Flaeche oder
ein Steg wird -, in den Leveldaten das **Wo**. Sonst macht jedes weitere
Level dieselben drei Anlaeufe noch einmal.

## Eine Vorlage zeigt nicht, was im Auftrag stand

Der Fuchs lief nach rechts und schaute nach links. Die Ursache war
nicht der Code, sondern mein Glaube an den eigenen Auftrag: Im Auftrag
an das Bildmodell stand "alle drei nach links gewandt", also stand im
Code `blickLinks: true`. Das Modell hatte sich nicht daran gehalten.

Nachgewiesen wurde es, indem zwei Fuechse nebeneinander gesetzt wurden,
einer gespiegelt, einer nicht - der **nicht** gespiegelte hat die Rute
links und die Schnauze rechts. Danach 375 Proben ueber beide Arten und
beide Richtungen: null falsch herum.

Wie eine Figur gewandt ist, liest man am Bild ab, nicht am Auftrag.

## Eine Kachel muss sich selbst vertragen

Das Kacheln beseitigte den Spalt und machte dafür etwas anderes sichtbar:
Das gemalte Mittelstück ist **nicht wiederholbar**. Seine linke Kante
passt nicht zu seiner rechten, also springt bei jeder Wiederholung das
Profil. Vorher fiel das nicht auf, weil jedes zweite Stück gespiegelt
gesetzt wurde — dadurch trafen immer zwei gleiche Kanten aufeinander.

Nachgemessen an den Randspalten:

| Kachel | größter Unterschied | mittlerer |
|---|---|---|
| Einzelbild `moor-mitte` | **255** | 23,9 |
| `A + gespiegeltes A` | **0** | 0 |

`A + gespiegeltes A` ist nahtlos **per Bauart**: Die linke Randspalte ist
A's Spalte 0 — und die rechte ist, weil gespiegelt, ebenfalls A's
Spalte 0. Eine solche Kachel stößt beim Wiederholen immer auf sich
selbst. Der Preis ist eine Spiegelsymmetrie alle zwei Stückbreiten; bei
unruhigem Gras fällt sie nicht auf, bei einem Motiv mit klarer Richtung
wäre sie das falsche Mittel.

**Regel: Ein Bild, das sich wiederholen soll, muss entweder von Hand
nahtlos gebaut sein — oder gespiegelt verdoppelt werden. Hoffen, dass es
passt, ist keine der beiden Möglichkeiten.**

Nebenbei: Phasers `RenderTexture` lieferte in Phaser 4 eine leere Fläche
(das ganze Gelände verschwand) und lässt sich auch nicht nachmessen, weil
sie nur in der Grafikkarte liegt. Eine `CanvasTexture` kann beides.

## Ein Bildwechsel verschiebt den Körper — und das kann tödlich sein

Ein Keiler fiel nach dem ersten Kopfsprung durch die Welt. Isoliert
nachgemessen, ohne Kopfsprung, nur mit `setTexture`:

| Zeitpunkt | Bildhöhe | Körperunterkante | steht auf dem Boden |
|---|---|---|---|
| vorher | 240 | 624 | ja |
| nach `setTexture` | 221 | 634 | **nein** |
| 700 ms später | 221 | 1229 | nein |

Der Körper eines Arcade-Sprites sitzt mit festem Versatz im **Bild**.
Wechselt das Bild seine Höhe, wandert der Körper mit — hier zehn Punkte
nach unten, mitten in den statischen Boden. Arcade kennt keine
Durchdringungsprüfung, es schiebt nur auseinander, und von innen heraus
geht das genauso gut nach **unten**. Danach ist der Körper schnell genug,
um durch jede weitere Kachel zu rutschen.

Der erste Berichtigungsversuch wirkte nicht, und zwar aus einem lehrreichen
Grund: Nach `setSize` steht in `body.bottom` noch die **alte** Lage —
Arcade übernimmt die Lage des Bildes erst im nächsten Physikschritt. Wer
dort sofort nachliest und die Differenz ausgleicht, rechnet mit sich
selbst und gleicht null aus. Es braucht **zwei** `reset`: eines, damit die
Lage neu berechnet wird, dann die Messung, dann eines an die berichtigte
Stelle.

**Regel: Wer bei einer Figur das Bild wechselt, setzt sie danach wieder
auf ihre Füße. Bilder aus einem Satz sind selten gleich hoch.**

## Wer eine Entscheidung später trifft, muss ihre Prüfung mitnehmen

Die Patrouille prüft vor jedem Schritt, ob vorn noch Boden ist. Die neu
eingebaute Verfolgung setzte die Laufrichtung **danach** — und damit lief
ein jagender Gegner an der Prüfung vorbei über die Kante.

Das ist dieselbe Form von Fehler wie das Zappeln der Füchse: Eine Abfrage
und die Entscheidung, die sie auslöst, waren nicht mehr beieinander. Wenn
eine spätere Regel eine frühere überschreibt, erbt sie deren Bedingungen
nicht automatisch.

## Gegen welche Linie man misst, entscheidet das Ergebnis

Die Kanalbrücken standen zweimal falsch. Beim ersten Mal maß ich gegen
Zeile 13 (= 624) und bekam „reicht ins Wasser: ja". Die Wasseroberfläche
liegt aber bei Zeile 13 **plus** `WASSER_UNTER_KANTE`, also 640 — die
Brücken hingen zehn Punkte darüber, und genau das hatte der Spieler
gesehen.

Eine Messung gegen die falsche Bezugslinie ist nicht ungenau, sie ist
**falsch** — und sie klingt dabei genauso zuversichtlich wie eine richtige.

## Eine Messung muss wissen, ob sie gelaufen ist

Die erste Kampagne des Spielbots meldete für eine Kanalquerung
„UNMÖGLICH — keine Stellung kam durch". Das Urteil war formal richtig
gerechnet: zweiundfünfzig Versuche, kein einziger geschafft.

Es war trotzdem falsch. Das Browserfenster wurde gerade nicht gemalt und
rechnete **ein Bild je Sekunde**. Gemessen wurde der Bildtakt, nicht das
Level. Dieselbe Stelle, gültig gemessen: achtzig Prozent Erfolg, Urteil
„bequem".

Der Fehler ist nicht, dass die Drosselung auftrat — die ist normal, wenn
man nebenher arbeitet. Der Fehler ist, dass das Ergebnis **aussah wie ein
Befund**. Eine Zahl ohne Gültigkeitsprüfung ist gefährlicher als gar
keine Zahl, weil man ihr glaubt und danach handelt.

Zwei Konsequenzen, die für jede automatische Messung gelten:

- **Gemessen wird Spielzeit, nie Wanduhrzeit.** Wer in Sekunden rechnet,
  die am Fenster hängen, misst das Fenster.
- **Jede Messung prüft sich selbst mit.** Spielzeit geteilt durch
  Wanduhrzeit ist der Takt. Unter der Hälfte lautet das Ergebnis
  „ungültig" statt einer Zahl — und kommt nicht in die Ablage.

Und ein dritter Punkt, der erst beim Umbauen klar wurde: Wenn man die
Szene **selbst Schritt für Schritt treibt**, statt auf Bilder zu warten,
ist man das Problem los und nebenbei achtmal so schnell. Zum Zusehen
braucht es Echtzeit. Zum Messen braucht es das Gegenteil.

## Zusehen findet, was Messen nicht sucht

Während der Bot lief, fiel dem Zuschauer sofort auf: Der Wolf steht in
der Luft. Keine meiner Messungen hatte danach gesucht, denn ich prüfte
Erfolgsquoten, nicht Schwerkraft.

Die Ursache: Beim Versetzen an den Anlaufpunkt hatte ich `lebt` wieder
auf wahr gesetzt und die Deckkraft zurückgedreht — aber nicht die
Schwerkraft, die das Ausscheiden abgeschaltet hatte. Die Probe startete
damit unter anderen Regeln als ein Mensch. Jede Zahl daraus hätte etwas
gemessen, das es im Spiel nicht gibt.

Die Lehre ist nicht „besser aufpassen", sondern: **Es darf nur eine
Stelle geben, die den Spieler ins Spiel setzt.** Rettungspunkt und
Probenanlauf gehen jetzt beide durch dieselbe Methode. Eine zweite
Fassung desselben Vorgangs vergisst früher oder später etwas, das die
erste kann.

## Derselbe Anlauf, zweierlei Ausgang — dann liegt es nicht am Anlauf

Am Kanal starb der Bot achtzehn von zwanzig Malen auf derselben Kachel.
Naheliegend war: Er kommt zu schnell. Gemessen: Bei längerem Anlauf wird
es **besser**, nicht schlechter. Nächste Vermutung: der Ball, der dort
liegt. Weggenommen — nichts ändert sich.

Erst die Aufzeichnung der letzten Bodenberührung brachte es: Absprung
jedes Mal identisch, gleiche Kachel, gleiche Zeile, gleiches Tempo —
sechsmal Wasser, einmal Ufer. Wenn gleicher Anlauf verschieden ausgeht,
liegt es nicht am Anlauf, sondern an dem, was danach entschieden wird.

Das ist ein brauchbares Ausschlussverfahren: Erst festhalten, was beim
Scheitern und beim Gelingen **gleich** war. Was gleich ist, kann die
Ursache nicht sein — und der Rest ist überschaubar.
