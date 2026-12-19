# Auf einer Schräge stehen, in Phaser Arcade

*19.12.2026, Phaser 4.3.0. Erfahren beim Bau der Mühle, nicht nachgelesen. Die
Entscheidung dazu: [ADR 0035](../decisions/0035-schraegen-und-die-obere-ebene.md).*

- **In `update()` hängt das Bild einen Schritt hinterher.** Phaser zählt die Bewegung des
  Körpers erst *nach* `update()` auf das Sprite (`postUpdate`: `position - prevFrame`).
  Wer in `update()` die Lage vom Sprite liest, rechnet mit der von gestern: Der Wolf
  verlor den Flügel ein Bild nach der Landung, 11 px daneben. Also vom Körper lesen
  (`body.center.x`, `body.bottom`) und das Sprite auf `Ziel - (position - prevFrame)`
  setzen.
- **`renderer.snapshot` vor dem Zeichnen bestellen.** Wird von Hand gezeichnet, wartet
  eine danach bestellte Aufnahme für immer.
- **Das Zeitfenster zum Aufsteigen entscheidet, ob es Spaß macht.** Mit 12 s Umdrehung
  und ohne Stufe blieb rund eine halbe Sekunde. Mehlsäcke am Galerierand und 16 s haben
  es etwa verdoppelt.
- **Der Flügel als Bild:** waagerecht, Wurzel links, Windbrett oben, Gatter unten, nur ein
  Flügel. Viermal um die Nabe gedreht, stimmt er rundum. In Ostfriesland liegt das Gatter
  nur auf *einer* Seite der Rute; ein beidseitiges sähe nach Spielzeugmühle aus. Vorbilder
  waren Fotos der Mühlen in Westgroßefehn und Bagband (nur angesehen, nicht im Repo).
- **Das Freistellen kommt in geschlossene Löcher nicht hinein**, es läuft vom Bildrand
  nach innen. Für Gatter und Galeriestreben gibt es `LOECHER`.
