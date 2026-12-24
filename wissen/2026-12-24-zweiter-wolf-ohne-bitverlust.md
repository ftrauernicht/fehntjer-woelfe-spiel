# Einen zweiten Spieler einbauen, ohne dass der erste ein Bit anders rechnet

Stand 24.12.2026, beim Bau von „Lokal zu zweit“ (ADR 0049). Was dabei gelernt wurde.

## Die Lage

Die Spielszene hatte genau einen Wolf, seine Werte als Felder der Szene (`this.lebt`,
`this.taumel`, `this.seitBoden` …). Daran hingen gut 3300 Zeilen, der Spielstand, der Bot und
der Lerner. Die harte Bedingung: Allein muss alles **bitgleich** weiterlaufen. Das prüfen die
zehn Bestwege des Lerners (Prüfsumme alle 60 Bilder, Endsumme, Ereignisbuch).

## Was getragen hat

1. **Durchleitung statt Umschreiben.** Die Felder wandern in ein Objekt je Wolf
   (`WolfZustand`). Die Szene behält ihre Namen als Getter/Setter am Prototyp, die auf den Wolf
   zeigen, der gerade rechnet (`this.w`). `alsWolf(z, f)` setzt ihn für die Dauer von `f`. Der
   alte Code bleibt Zeile für Zeile gleich und rechnet allein genau wie vorher.
2. **`declare` vor den Feldern.** Mit `target: ES2022` (`useDefineForClassFields`) legt jedes
   Klassenfeld eine eigene Eigenschaft am Objekt an – auch `private x!: T`. Die verdeckt den
   Getter am Prototyp still, und nichts leitet mehr durch. `private declare x: T` erzeugt kein
   Feld. Nebeneffekt, der hier passt: `Object.keys(szene)` sieht die Felder nicht mehr, `k in
   szene` schon – genau so prüft der Spielstand (unbekannte Felder über `Object.keys`, fehlende
   über `in`).
3. **Neue Körper ans Ende.** Arcade trennt in der Reihenfolge, in der Körper und Kollisionen
   angelegt wurden. Spieler 2 entsteht ganz am Ende von `create()`; für Spieler 1 ist die
   Reihenfolge dieselbe. Die Anlage von Spieler 1 wanderte in eine Methode (`wolfAnlegen`),
   aufgerufen an derselben Stelle – die Folge der Aufrufe blieb gleich.
4. **Schleifen statt Verzweigungen.** Wo vorher „der Wolf“ stand, läuft jetzt eine Schleife über
   alle Wölfe. Allein läuft sie genau einmal und tut dasselbe. Wo eine Rechnung zu zweit anders
   sein muss (das Auto wartet auf alle), steht eine eigene Funktion daneben
   (`autoSchrittAlle`), und allein wird weiter die alte gerufen. `koop-pruefen.mjs` zeigt, dass
   beide mit einem Wolf bitgleich rechnen.
5. **Das frühe `return` wird zum Filter.** Vorher endete der Schritt, wenn der Wolf tot war. Jetzt
   filtert `ausOderWeiter` die Wölfe, die weiterrechnen; ist die Liste leer, endet der Schritt
   an derselben Stelle wie vorher.
6. **Rückrufe, die später kommen, nehmen den Wolf als Wert mit.** `delayedCall(…, () =>
   this.wolf.clearTint())` hätte zu zweit nach einer Sekunde den falschen Wolf entfärbt. Jetzt
   `delayedCall(ms, (w) => w.clearTint(), [this.wolf])`. Auch Arcades Kollisionsrückrufe kommen
   zwischen zwei Bildern, wenn gerade Spieler 1 „dran“ ist – sie setzen den Wolf selbst
   (`alsWolf(z, …)`).
7. **Früh und oft messen.** Die Bestwege liefen vor der ersten Änderung (Grundlinie) und nach
   jedem Umbauschritt. Verglichen wird die Zeile `Lauf 1:` (Bilder, x, Endsumme, Ereignisse) mit
   der Grundlinie – `--bestweg 1` allein vergleicht nur den Lauf mit sich selbst.

## Was man dabei beachten muss

- **Während eine Messung läuft, keine eingebundene Quelldatei speichern.** Vite lädt die Seite
  dann neu, und der Lauf bricht ab oder misst einen anderen Stand. Neue, noch nicht eingebundene
  Dateien (Werkzeuge, Dokumente) gehen.
- **Kamera-Zoom trifft alles, was die Kamera zeichnet**, auch `setScrollFactor(0)`. Darum zu zweit
  drei Kameras (hinten ungezoomt, Welt gezoomt, Anzeige ungezoomt) und `cameraFilter` je Ding,
  eingeteilt beim ersten Zeichnen (`koop-kamera.ts`).
- **Teleportieren ist kein Laufen.** Ein Prüfwerkzeug, das Wölfe versetzt, muss der Kamera Zeit
  lassen; sie folgt mit 0,12 je Bild wie allein. Ein echter Lauf ist höchstens neun Kacheln je
  Sekunde schnell, der Rand von drei Kacheln reicht dafür.
