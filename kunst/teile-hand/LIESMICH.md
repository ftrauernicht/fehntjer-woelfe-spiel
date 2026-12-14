# Teile von Hand

Was hier liegt, gewinnt. Der Bau legt diese Dateien ganz zum Schluss ueber
die erzeugten Teile in `kunst/teile-rig-figur/`.

## Warum es dieses Verzeichnis gibt

`kunst/teile-rig-figur/` wird bei jedem `npm run figur` vollstaendig neu
erzeugt. Eine Aenderung von Hand dort ist beim naechsten Bau weg - ohne
Warnung, ohne Konflikt, einfach ueberschrieben.

Hier nicht. Dieses Verzeichnis ist das einzige am Rig, das der Bau liest
und niemals schreibt.

## So bearbeitet man ein Teil

1. Die erzeugte Datei herkopieren, einmalig:
   `cp kunst/teile-rig-figur/rumpf.svg kunst/teile-hand/rumpf.svg`
2. Hier bearbeiten - Inkscape, Affinity, Editor, egal.
3. `npm run schau`, im Browser ansehen.

Beim naechsten `npm run figur` bleibt die Handfassung stehen.

## Was eine Teiledatei ist

Ein normales SVG, 608 x 780, viewBox `0 0 608 780`. Alle Teile teilen
dieses Feld: Ein Pfad steht in jeder Datei an derselben Stelle wie in der
ganzen Figur. Nichts verschieben, nichts beschneiden, keine Ebene mit
`transform` darum legen - der Drehpunkt eines Gliedes steht in
`kunst/vorlage/regeln-rig.mjs` in genau diesen Koordinaten.

Was ein Zeichenprogramm an eigenen Angaben anhaengt (Fensterlage, Zoom,
Knotentypen), nimmt der Bau beim Laden selbst wieder heraus. Einfach
speichern genuegt.

Zwei Blöcke in der Datei sind **erzeugt**, nicht gezeichnet:

| Block | was damit geschieht |
|---|---|
| `<!--strichwerk-->…` | feine Zeichnung. Gehört dazu, bitte stehen lassen. |
| `<!--flicken-->…` | Lückenfüller. Wird bei jedem Bau neu berechnet; was hier steht, wird verworfen. Gern löschen. |

Zwei Attribute haben Bedeutung und sollten bleiben, wo sie stehen:

| Attribut            | Bedeutung                                       |
|---------------------|-------------------------------------------------|
| `data-strich="1"`   | feine Zeichnung - kommt in den Rand, nicht in die Kontur |
| `data-scheibe="1"`  | Gelenkscheibe - wird nie von der Groessenfilterung erfasst |

## Was hier NICHT hingehoert

Teile, die ohnehin aus einer anderen Vorlage uebernommen werden - Kopf und
Augen. Die kommen aus `kunst/teile-kopfgross/`, und eine Handfassung hier
wuerde die Uebernahme stumm aushebeln.

## Was gerade hier liegt

- `rumpf.svg` - der Betreiber hat einen grauen Rest an der Schulter
  entfernt und die schwarze Kontur umgeformt.
