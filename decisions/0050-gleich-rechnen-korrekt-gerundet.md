# 0050 — Winkelfunktionen korrekt gerundet und selbst gerechnet

- **Status:** Angenommen
- **Datum:** 2026-12-24
- **Anlass:** Vorarbeit für Online-Koop im Gleichschritt (Stufe 7 im
  [Plan](../plaene/2026-12-23-menue-profile-koop-shop-touch.md)). Dafür müssen zwei Browser
  auf verschiedenen Geräten aus denselben Tasten Bit für Bit dasselbe Spiel rechnen.
- **Betrifft:** `src/logik/gleich-rechnen.ts`, `src/spiel/gleich-physik.ts`, alle Aufrufe von
  `Math.sin/cos/atan2/acos/hypot` im Spielablauf, `npm run level:pruefen`

## Kontext

ECMAScript legt `Math.sin`, `cos`, `atan2`, `hypot`, `pow` usw. nicht aufs letzte Bit fest.
Gemessen am 24.12.2026 ([wissen](../wissen/2026-12-24-gleiches-rechnen.md)):

- Chrome 159 rundet sin, cos, atan2, asin und acos **korrekt**.
- Node 25 und Firefox 162 rechnen nach fdlibm und liegen in 2 bis 18 von 100 Fällen ein Bit
  daneben.
- `hypot` rechnet jeder Browser auf seine eigene Art.

Ohne Ersatz laufen Chrome und Firefox auf einem Zielweg nach 300 Bildern auseinander.

Im Spielablauf rufen 20 Stellen diese Funktionen auf. Dazu kommt Phasers Trennung von Kreisen
(`World.separateCircle`), die jeden Ball betrifft.

Harte Randbedingung: Die aufgenommenen Bot-Wege (zehn Bestwege, Archive) sind mit Chrome
entstanden und müssen gültig bleiben.

## Entscheidung

1. **Eigene Funktionen, korrekt gerundet,** nur aus `+ - * /`, `Math.sqrt` und BigInt, denn
   diese sind genau festgelegt:
   - sin, cos, atan, atan2, asin, acos.
   - Rechenweg: Bereichsreduktion, Reihe in doppelter Doppelgenauigkeit, Rundungsprobe. Wenn
     die Probe nicht entscheidet, rechnet BigInt genau.
   - `hypot` ist das Verfahren von V8, aus denselben Grundrechenarten nachgebaut.
2. **Alle Aufrufe im Ablauf** gehen über dieses Modul: `src/logik` ganz, in `src/spiel` die
   Rechenzeilen von `szene-probe.ts` und `markt.ts`.
3. **Phasers `separateCircle`** ist Zeile für Zeile nachgebaut, mit diesen Funktionen
   (`src/spiel/gleich-physik.ts`). Sonst rechnet die Arcade-Physik im festen Takt nur genau.
4. **Reine Anzeige bleibt bei `Math.*`.**
5. **Eine Regel wacht darüber.** `werkzeug/gleich-rechnen-pruefen.mjs --regel` läuft in
   `npm run level:pruefen`. Sie meldet neue Aufrufe im Ablauf, ebenso jede Änderung an den
   eingeordneten Phaser-Stellen.

## Begründung

**Korrekt gerundet ist das einzige Ergebnis, das nicht an einer Bibliothek hängt.** Es stimmt
heute Bit für Bit mit Chrome überein. Darum laufen alle zehn Bestwege nach dem Ersatz mit
denselben Bildern, Endsummen und Ereignissen wie vorher. Kein Archiv musste neu aufgenommen
werden. Firefox rechnet mit dem Ersatz auf allen zehn Wegen dieselben Prüfsummen wie Chrome.

Ein fdlibm-Nachbau war der erste Versuch. Er stimmte mit Node überein, mit Chrome aber nur in
82 bis 98 von 100 Fällen. Damit wären die Archive verloren gewesen.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| fdlibm nachbauen | gleich mit Firefox und Node, nicht mit Chrome; hätte die Archive gekostet |
| `Math.*` global ersetzen | trifft auch Phasers Zeichnen und fremden Code, und V8 optimiert dann schlechter. Eine stille Änderung an etwas Eingebautem |
| Festkomma für das ganze Spiel | genau, aber ein Umbau aller Regeln und der Physik |
| Tabellen von sin/cos mit festem Raster | gleich überall, aber andere Werte als heute, also neue Archive. Außerdem gröber |
| Nur Chrome für Online zulassen | Chrome auf ARM oder eine spätere Version kann wieder anders rechnen, und Safari auf dem iPad fiele weg |

## Konsequenzen

**Positiv**

- Das Spiel ist für den Gleichschritt rechnerisch vorbereitet. Getestet sind Chrome und
  Firefox; für Safari steht der Weg im Wissensblatt.
- Bestwege, Archive und Stand-Treue bleiben gültig.

**Negativ**

- Ein Aufruf kostet rund 1 µs statt einiger Nanosekunden, etwa 0,1 ms je Bild.
- `separateCircle` ist eine Kopie. Ändert Phaser die Funktion, meldet das die Regel, und die
  Kopie muss nachgezogen werden.

**Danach zu tun (Netzstufe, nicht hier)**

- Den Takt des Menschen von der Wanduhr lösen: je Takt ein Physikschritt und ein `update` mit
  1/60 s, wie beim Bot.
- Den Startwert vom Gastgeber würfeln und mitschicken lassen.
- Safari einmal messen (`werkzeug/gleichlauf-browser.mjs --zeigen`).
