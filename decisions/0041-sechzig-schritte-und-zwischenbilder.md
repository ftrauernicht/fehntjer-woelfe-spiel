# 0041 — Sechzig Rechenschritte überall, Zwischenbilder für schnelle Schirme

- **Status:** angenommen
- **Datum:** 2026-12-20

## Kontext

Der Eigentümer meldete eine ruckelnde Ruhe-Animation und einen beim Springen verwaschenen
Wolf. Gemessen an seinem Bildschirm (120 Hz):

- `idle` hatte 16 Bilder für 3,6 s, also **4,4 je Sekunde**.
- Die Physik rechnet fest 60 Schritte je Sekunde. Der Wolf wanderte deshalb abwechselnd
  **7,2 und 0 Spielpixel** je Bild. In jedem zweiten Bild stand er, das Auge sah ihn doppelt.
- Die Spiellogik lief dagegen mit 120 Takten. Regeln, die je Takt gelten (etwa das Kürzen
  des Sprungs beim Loslassen), griffen dort doppelt so oft wie beim Bot.

Aufgefallen war es nie, weil alle Messungen mit 60 Hz laufen.

## Entscheidung

1. **Die Szene rechnet nur, wenn auch die Physik einen Schritt macht.** Damit spielt ein
   Mensch auf jedem Schirm dasselbe Spiel, das die Bots prüfen.
2. **Zwischen zwei Schritten wird nur die Anzeige verschoben** (`src/spiel/fluessig.ts`):
   jedes bewegte Ding um den Anteil seines letzten Schritts, für genau ein Bild, danach
   zurück. Nichts davon gerät in den Spielstand.
3. **Ruhige Bewegung braucht nicht weniger Bilder.** Mindestens 16 je Sekunde, `idle` 20,
   Laufen 31 (`BILDER` in `werkzeug/atlas.mjs`).

## Geprüft

Bei 120 Hz wandert der Wolf jetzt gleichmäßig 3,6 Spielpixel je Bild. Die Platin-Wege von
Level 1 bis 4 laufen bildgenau wie vorher.

## Nachtrag: Der Bot rechnet jedes Bild

Der erste Lerner danach (Level „Im Hafen“) fand Wege, die es nicht gibt. Der Grund war der
Zeitrest `angespart`. Das erste echte Bild nach dem Start ist oft kürzer als 1/60 s und
rechnete deshalb nicht. Sein Rest lief in den ersten Bot-Schritt hinein, und der hing damit
an der Wanduhr. Außerdem wurde der Rest nicht mitgespeichert, und ein geladener Stand lief
danach 13 ms voraus.

Seitdem gilt: Fährt der Bot, rechnet jedes Bild mit genau seiner Bildlänge, und es bleibt
nichts liegen. Der Rest steht trotzdem im Spielstand. Nur der Mensch an einem schnellen
Bildschirm spart an. Geprüft: Die Bestwege von Level 1 bis 4 laufen weiter bildgenau, und
ein im Hafen geladener Stand läuft danach genau wie der durchgespielte.

## Verworfen

- **Das ganze Spiel auf 60 Bilder begrenzen.** Gleichmäßig, aber auf 120 Hz bleibt jedes
  Bild zweimal stehen, und das Auge sieht weiter doppelt.
- **Zwischen den letzten beiden Schritten mitteln.** Genauer bei Richtungswechseln, kostet
  aber einen ganzen Schritt Verzögerung auf jeden Tastendruck.

## Konsequenzen

- Das Figurenblatt ist 4025 × 4012 Punkte groß, mehr passt nicht unter 4096. Wer mehr
  Bilder will, braucht ein zweites Blatt.
- Das Spiel zeichnet weiter in 1280 × 720 und wird auf größeren Schirmen hochgezogen. Das
  macht das Bild insgesamt etwas weich und ist nicht Teil dieser Entscheidung.
