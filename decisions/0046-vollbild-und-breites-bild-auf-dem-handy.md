# 0046 — Vollbild und breiteres Bild auf Handy und Tablet

- **Status:** Angenommen
- **Datum:** 2026-12-23
- **Anlass:** Erster Test auf einem Android-Handy: Das Spiel füllte den Bildschirm nicht. Oben
  blieb die Browserleiste stehen, links und rechts schwarze Streifen.
- **Betrifft:** Bildgröße, Menü, Touch-Knöpfe, `index.html`

## Entscheidung

1. **Die Höhe bleibt 720, die Breite folgt dem Fenster** (`src/logik/bildformat.ts`): nie
   schmaler als 16:9 (1280), nie breiter als 21:9 (1680). Ein Handy quer (etwa 20:9) sieht
   seitlich etwas mehr vom Level statt Streifen. Dreht sich das Gerät oder geht es ins Vollbild,
   ändert `haupt.ts` die Größe; die Szenen hören auf das `resize`-Ereignis.
2. **Menü und Levelauswahl bleiben für 1280 gelegt** und stehen auf breitem Bild mittig: Die
   Kamera rückt um den halben Überstand nach links (`src/spiel/buehne.ts`). Landschaft und Wiese
   reichen dafür über beide Ränder.
3. **Im Level** hängen die rechten Touch-Knöpfe am rechten Rand, Auftrag und Platzverweis stehen
   in der Mitte. Himmel und Sterne sind so breit wie das breiteste Bild.
4. **Vollbild beim ersten Fingertipp**, einmal je Seitenaufruf, auf Android dazu Querformat.
   Wer es verlässt, bleibt draußen; der Knopf oben links im Menü holt es zurück
   (`src/spiel/vollbild.ts`). Maus und Tastatur lösen nichts aus.
5. **Fürs iPhone ein Manifest und ein App-Symbol** (`werkzeug/symbol.mjs`, läuft mit
   `npm run atlas`): Safari erlaubt Webseiten kein Vollbild, aber ein Spiel vom
   Home-Bildschirm startet ohne Browserleiste.

## Begründung

- **Breiter statt Streifen, aber nur in der Breite:** Die Spielregeln (`src/logik/`) kennen die
  Bildgröße nicht; die Bot-Bestwege spielen unverändert nach. Wer auf dem Handy etwas weiter
  nach vorn sieht, hat es ein wenig leichter. Das ist bei bis zu 4 Kacheln je Seite hinnehmbar
  und gleicht aus, dass alles auf dem kleinen Schirm kleiner ist. Die Höhe wächst nie: Dann
  sähe man unter den Boden und über die Kulissen hinaus.
- **Bis 21:9:** Breiter sind nur Kino-Monitore; dort lieber Streifen als ein Bild, das die
  Hintergründe und Wahrzeichen dünn verteilt.
- **Vollbild nur auf Berührung:** Der Browser erlaubt es ohnehin nur als Antwort auf eine
  Eingabe. Am Rechner wäre es überraschend; dort gibt es F11.

## Verworfen

- **Phasers Modus EXPAND:** wächst auch in der Höhe (Tablet 4:3 sähe unter den Boden).
- **Menü bei jeder Größenänderung neu aufbauen:** verlöre die offene Seite, etwa mitten in der
  Elternschranke, sobald das Vollbild angeht.

## Folgen

- Die Messwerkzeuge starten Chrome mit 640 × 480; das ergibt wie bisher 1280 × 720.
- `werkzeug/menue-pruefen.mjs` erwartet den Vollbild-Knopf, wo der Browser Vollbild kann.
