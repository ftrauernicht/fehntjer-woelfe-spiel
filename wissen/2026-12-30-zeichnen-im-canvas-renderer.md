# Was im Canvas-Renderer ein Bild kostet: gestreckte Bilder, irreführende Profile, DynamicTexture

Erhoben am 30.12.2026 mit Chrome 159 und Phaser 4.3 aus `node_modules`, im Fanshop. Entscheidung:
[ADR 0085](../decisions/0085-fanshop-vorschau-in-scheiben.md), Nachtrag vom 30.12.2026.

## Wann Phaser mit Canvas zeichnet

Mit `--disable-gpu --disable-software-rasterizer` (so laufen die Browser-Prüfungen in der CI) bietet
Chrome kein WebGL an, und `Phaser.AUTO` nimmt den Canvas-Renderer. Jedes Spielobjekt wird dann in
jedem Bild mit `drawImage` in einen 2D-Canvas gezeichnet, gerastert von der CPU. Nur `--disable-gpu`
allein lässt WebGL in Software laufen; das ist ein anderer Fall.

## Ein gestrecktes Bild ist teuer

Der Himmel des Hintergrunds ist ein Verlauf von 8 x 720 Bildpunkten, auf 1680 x 720 gestreckt. Mit
WebGL ist das ein Viereck. Im Canvas wird das Strecken (bilinear) in jedem Bild für jeden Bildpunkt neu
gerechnet: Bei vierfach gebremster CPU kostete der Himmel allein 16 bis 17 von 33 ms je Bild. Derselbe
Himmel einmal in voller Größe in eine Leinwand gezeichnet und dann 1:1 kopiert: rund 3 bis 4 ms.

Faustregel für den Canvas-Renderer: Was gestreckt, gedreht oder halbdurchsichtig über großen Flächen
liegt, kostet je Bildpunkt; was sich nicht ändert, einmal zeichnen.

## Das CPU-Profil zeigt die Zeit an der falschen Stelle

Ein Profil (`Profiler.start` über CDP) schrieb fast die ganze Zeit `restore` zu, aufgerufen in
`SpriteCanvasRenderer` → `batchSprite`, also beim Wolf. Der Wolf war es nicht: Chrome sammelt die
Zeichenbefehle eines 2D-Canvas und rastert sie gesammelt, und die Zeit fällt auf den Aufruf, der das
auslöst. Was übrig bleibt, erscheint als `(program)` nach dem Bild.

Verlässlich war:

- **Gruppen ausblenden** (`setVisible(false)`) und die Zeit je Bild vergleichen.
- **Bis die Aufgabe fertig ist messen**, nicht bis `postrender`: Im Ereignis `prestep` die Uhr
  starten, in `postrender` eine Nachricht über einen `MessageChannel` schicken; deren Empfänger läuft
  erst, wenn das Bild samt Rastern fertig ist. Beispiel: 33 ms bis `postrender`, 41 ms bis fertig.
- Die Rechenzeit gebremst messen (`Emulation.setCPUThrottlingRate`), sonst endet jedes Bild an der
  Bildwiederholung (16,7 ms) und Unterschiede verschwinden.

## DynamicTexture: was man wissen muss

- `textures.addDynamicTexture(key, b, h)` hat eine eigene Kamera (`textur.camera`). Mit
  `setOrigin(0, 0).setZoom(fx, fy)` zeichnet sie vergrößert, ohne Verschiebung durch den Ursprung.
- `draw(objekte, x, y)` verschiebt die Objekte um (x, y) in Weltkoordinaten. Wer einen Ausschnitt ab
  `oben` backen will, nimmt `draw(objekte, 0, -oben)`, nicht `camera.setScroll(…, oben)`: Die Kamera wirkt
  auf jedes Objekt nur mit dessen `scrollFactor`, und Ebenen mit 0,08 oder 0,2 lagen dann zu tief.
- `draw` zeichnet auch verborgene Objekte (Canvas und WebGL rufen das Zeichnen direkt auf, ohne
  `willRender`). Darum kann man die Teile nach dem Backen verbergen und später aus ihnen neu backen.
- `render()` muss nach `draw` gerufen werden (Phaser 4 puffert die Befehle).
- `textures.remove(key)` gibt den Speicher frei; Bilder, die die Textur zeigen, vorher zerstören.
- Mit WebGL geht der Inhalt mit dem Kontext verloren; `renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL)`
  meldet, wann neu gezeichnet werden muss.

## Zeichenstufe und Canvas-Breite sind nicht dasselbe

`aufloesung.ts` rundet den Canvas auf ganze Bildpunkte: 1558 Spielpixel bei Stufe 1,75 sind 2727
Bildpunkte, also 1,75032 je Spielpixel. Eine Textur, die mit genau 1,75 gebacken wurde, lag rechts bis
zu einem halben Bildpunkt daneben (240 000 abweichende Werte, Kanten bis 77 Stufen). Mit dem Verhältnis
`game.canvas.width / scale.width` als Zoom blieb eine einzige Zeile: Dort zeichnete WebGL einzeln eine
feine helle Naht zwischen zwei Ebenen, die gebacken fehlt.

## Wie das Prüfen ging

Im selben Augenblick vergleichen: Uhr des Hintergrunds festhalten (`landschaft.stellen` mit fester
Zeit), Wolf anhalten (`anims.pause()`), Bild mit `renderer.snapshot`, umschalten, nach drei Bildern
noch eins, Punkt für Punkt. So steht es in `werkzeug/fanshop-laden-pruefen.mjs`.
