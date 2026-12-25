# 0057 — Zeichnen in Geräteauflösung: Canvas-Puffer × Faktor, Spielpixel unverändert, Mipmaps fürs Menü

- **Status:** Angenommen
- **Datum:** 2026-12-24
- **Ergänzt durch:** [0063](0063-zeichenstufe-nach-bildrate.md) (Stufe senken auf langsamen Geräten)
- **Ergänzt:** [0056](0056-laden-in-paketen-webp-fingerabdruck.md) (die Texturen, die hier gezeichnet werden)
- **Betrifft:** `src/spiel/aufloesung.ts`, `src/haupt.ts`, `src/spiel/wolf-look.ts`,
  `werkzeug/atlas.mjs` (wolf-titel), `werkzeug/kulisse-bauen.mjs` (Paket menue),
  `werkzeug/schaerfe-fotos.mjs`

## Kontext

Rückmeldung beim Ansehen: Die Grafik wirkte pixelig, die kleinen Wölfe im Menü waren nur Pixelbrei. Zwei
Ursachen waren zu messen statt zu glauben, beide trafen zu:

1. **Der Canvas hatte nur Spielpixel.** Das Spiel rechnet mit 720 Pixeln Höhe (`BILD` in
   `logik/werte.ts`, Breite 1280–1680 nach `logik/bildformat.ts`), und der Canvas hatte genau so
   viele Bildpunkte. `Scale.FIT` zog ihn per CSS auf den Bildschirm. Gemessen mit
   `devicePixelRatio 2` auf 1280 × 720: Puffer **1280 × 720**, gezeigt auf 2560 × 1440. Jeder
   Bildpunkt wurde vierfach. Die Bilder selbst lagen längst in doppelter Größe im Atlas (ZOOM 2).
2. **Verkleinerte Texturen ohne Mipmaps.** Der Wolf im Profilschild (≈ 50 px) und in den Kacheln
   kommt aus einem Atlas, dessen Bilder rund 190 px hoch sind. Phaser 4.3 erzeugt Mipmaps nur bei
   gesetztem `render.mipmapFilter` und nur für Texturen mit Zweierpotenz-Kanten (WebGL 1, das
   Phaser 4 benutzt). Ohne sie tastet `LINEAR` bei vierfacher Verkleinerung nur jeden vierten
   Bildpunkt ab, und es flimmert.

Die Spiellogik darf sich nicht ändern: Bestwege, Kamera, Totzone, die Möwe, die kommt, wenn man
wegschaut ([0042](0042-die-moewe-kommt-wenn-man-wegschaut.md)), Spielstand mit `scrollX`, die
Koop-Kamera und die Trefferflächen der Touch-Knöpfe hängen an Spielpixeln.

## Entscheidung

**Der Canvas-Puffer bekommt Bildpunkte nach dem Gerät, gerechnet wird weiter in Spielpixeln.**

- Faktor `f = min(2, CSS-Breite × devicePixelRatio / Spielbreite, √(4,2 MP / Spielfläche))`,
  auf Viertel gerundet, mindestens 1. Gemessen: 1280 × 720 bei DPR 1 → Puffer 1280 × 720
  (unverändert), 1920 × 1080 → 1920 × 1080, 1280 × 720 bei DPR 2 → 2560 × 1440, Handy quer
  844 × 390 bei DPR 3 (Spiel 1558 × 720) → 2727 × 1260, iPad 1024 × 768 bei DPR 2 → 1920 × 1080,
  640 × 480 → 1280 × 720 (unverändert).
- **Eine Ebene unter den Kameras** (`src/spiel/aufloesung.ts`): Phaser 4 gibt seinen
  Zeichenzustand an genau einer Stelle an WebGL, in `DrawingContext.beginDraw`. Für den Kontext
  des Canvas (`useCanvas`) werden dort **Viewport und Schere mit f multipliziert**. Die Projektion
  bleibt in Spielpixeln. Eine Kamera zeichnet also dieselben Koordinaten in einen größeren
  Puffer. Kontexte für Filter und Framebuffer bleiben unberührt.
- **Drei Stellen rechnen aus Bildpunkten zurück** und bekommen die Umrechnung: der SDF-Shader
  gezogener Linien (`BatchHandlerShape.uFragToContext`, sonst fehlten im Vollbild-Zeichen je
  zwei Schenkel der Ecken, gesehen am 24.12.2026), `renderer.snapshotArea` (Druckkarte) und
  Texte (`GameObjectFactory.text` bekommt `resolution: f`, außer der Aufrufer setzt eine).
- Der Scale Manager setzt den Canvas bei jeder Größenänderung auf Spielpixel zurück und meldet
  dann `RESIZE`. Danach wird er wieder groß, auch bei Drehen, Vollbild und `setGameSize`.
- Fehlt nach einem Phaser-Update eine der Innereien, bleibt der Canvas in Spielpixeln (mit
  Warnung), statt falsch zu zeichnen. Der Canvas-Renderer bleibt, wie er war.
- **`render.mipmapFilter: "LINEAR_MIPMAP_LINEAR"`**, und die Texturen, die das Menü stark
  verkleinert zeigt, bekommen Zweierpotenz-Kanten: `wolf-titel` (512 × 512, drei Bilder),
  das Kulissenpaket `menue` (4096 × 512) und die Leinwand der Look-Vorschau in `wolf-look.ts`.

## Ergebnis

Vorher/nachher mit `werkzeug/schaerfe-fotos.mjs` (DPR 2, 2560 × 1440, Ausschnitte in voller
Größe angesehen): Der Wolf im Profilschild war eine Treppe aus Pixeln mit ausgefransten Ohren und
wird zur sauberen Zeichnung. Die Kachel-Wölfe verlieren das Flimmern an Strich und Fell. Im Level
sind Wolf, Fahne und Ball sichtbar schärfer. Text und Knopfränder sind glatt. Auf einem
1280-×-720-Fenster mit DPR 1 bleibt der Puffer gleich. Dort wirken nur die Mipmaps.

Die zehn Bestwege bleiben GLEICH: Die Messwerkzeuge laufen in 640 × 480, dort ist `f = 1`, und
selbst mit `f = 2` ändert sich keine Zahl, die das Spiel rechnet.

## Verworfene Alternativen

- **Kamera-Zoom** (der übliche Rat: Spielgröße × 2, `camera.setZoom(2)`): Dann ändern sich
  `scrollX`, `midPoint`, `worldView` und die Folge-Rechnung der Kamera in ihren Zahlen. Daran
  hängen Spielstand, Koop-Kamera und die Möwe. Das Risiko für den Determinismus ist zu groß.
- **`scale.zoom` / `resolution` in der Spielkonfiguration:** `zoom` skaliert nur das CSS, eine
  `resolution` gibt es in Phaser 4 nicht mehr.
- **Kleine vorgerenderte Fassungen in den Atlas legen:** bräuchte für jede Größe eigene Bilder
  und mehr Bytes. Mipmaps leisten dasselbe für die POT-Texturen ohne Ladezeit.
- **Mipmaps für alles:** Wolf-Atlas (4025 × 1888) und die großen Kulissenpakete sind nicht POT.
  Auf POT aufzufüllen kostete Speicher (wolf: 4096 × 2048, +10 %), und im Level wird kaum
  verkleinert. Das bleibt offen, falls es dort einmal flimmert.

## Konsequenzen

- **Schärfer** auf jedem Bildschirm mit mehr Bildpunkten als Spielpixeln, ohne ein Byte mehr zu
  laden.
- **Mehr Füllrate:** bis zu viermal so viele Bildpunkte je Bild (Obergrenze 4,2 MP). Auf einem
  iPad von 2018 noch nicht gemessen. Wird es dort zäh, die Obergrenze senken (eine Zahl in
  `aufloesung.ts`).
- **Phaser-Innereien:** `DrawingContext.beginDraw`, `BatchHandlerShape.setupUniforms`,
  `snapshotArea`. Nach einem Phaser-Update `werkzeug/schaerfe-fotos.mjs` laufen lassen und die
  Ausschnitte ansehen.
- `renderer.snapshot()` liefert jetzt das Bild in Puffergröße. Die Prüfwerkzeuge laufen in kleinen
  Fenstern mit `f = 1` und merken davon nichts.
