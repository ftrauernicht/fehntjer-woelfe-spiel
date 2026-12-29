# Langsame Geräte nachstellen und messen: Phasers geglättete Bilddauer, Speicher über CDP

Erhoben am 29.12.2026 mit Chrome 159 und Phaser 3 aus `node_modules`. Entscheidung:
[ADR 0077](../decisions/0077-online-zu-zweit-fluessig.md), Punkt 7.

## Phaser glättet die Bilddauer, die `STEP` mitgibt

`Phaser.Core.TimeStep` reicht an `game.step(time, delta)` und damit an das Ereignis `STEP` mit
dem voreingestellten `fps.smoothStep: true` nicht die echte Bilddauer weiter, sondern ein
geglättetes Mittel (`smoothDelta` in `src/core/TimeStep.js`,
<https://github.com/phaserjs/phaser/blob/master/src/core/TimeStep.js>):

- Nach `resetDelta` (Start, Fokus zurück, Tab wieder sichtbar) läuft `_coolDown` über
  `fps.panicMax` Bilder (voreingestellt 120). So lange wird jede Bilddauer auf das Soll gekappt,
  bei 60 Hz also 16,7 ms.
- Danach wird jedes Bild, das länger dauert als `1000 / fps.min` (voreingestellt 5, also 200 ms),
  durch den letzten Wert aus dem Verlauf ersetzt, höchstens 200 ms.
- Gemittelt wird über die letzten `fps.deltaHistory` Bilder (voreingestellt 10).

Für eine Bildrate, die etwas über das Gerät sagen soll, taugt das nicht: Ein Gerät mit drei
Bildern je Sekunde meldet 40 s lang 16,7 ms. Ungeglättet steht die Dauer in
`game.loop.rawDelta` (`time - lastTime` des Browserbilds); `time` im Ereignis ist der Zeitstempel
von `requestAnimationFrame`.

## `navigator.deviceMemory` über CDP setzen

- `Page.addScriptToEvaluateOnNewDocument` antwortet auch ohne `Page.enable` mit einer
  `identifier`, führt das Skript dann aber auf keiner neuen Seite aus. Beobachtet mit einem
  `globalThis`-Merker im Skript: ohne `Page.enable` nach der Navigation nicht da, mit da.
- `Object.defineProperty(Navigator.prototype, "deviceMemory", { get: () => 2, configurable: true })`
  wirkt; die Eigenschaft ist dort `configurable`.
- Das kopflose Chrome auf dem Entwicklungsrechner meldete ohne Vorgabe 32.
- `deviceMemory` gibt es nur in Chromium-Browsern; Firefox und Safari kennen es nicht
  (<https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory>, dort nicht
  nachgeprüft).

## Ein altes Tablet nachstellen

`werkzeug/fern-fluessig-messen.mjs --geraet tablet`: 1280 × 800 CSS-Pixel, Dichte 1,5, Touch,
Rechenzeit sechsfach gedrosselt (`Emulation.setCPUThrottlingRate`), `deviceMemory` 2.
`--ohne-gpu` startet den Browser mit `--disable-gpu`; WebGL läuft dann in Software (Renderer
„Microsoft Basic Render Driver“) und steht für eine schwache Grafik. `--ohne-webgl` lässt Phaser
auf Canvas ausweichen. Die Drossel setzt erst ein, wenn das Level steht, sonst dauert das Laden
minutenlang.

**Stolperstelle:** Gedrosselte Rechenzeit ist ein Bruchteil der echten. Läuft auf dem Rechner
nebenher anderes, schwankt das Ergebnis stark: Dieselbe Einstellung ergab einmal 1, einmal 9 Bilder
je Sekunde. Bildraten taugen dann nur im Wechsel vorher/nachher zur selben Zeit; robuster ist, was
das Spiel daraus macht (etwa die Zeichenstufe am Ende).
