# Gleich rechnen in jedem Browser

Erhoben am 24.12.2026 als Vorarbeit für Online-Koop im Gleichschritt (Lockstep, Stufe 7 im
[Plan](../plaene/2026-12-23-menue-profile-koop-shop-touch.md)). Dabei schickt jeder nur seine
Tasten, und jeder Browser rechnet das Spiel selbst. Das geht nur, wenn alle aus denselben Tasten
Bit für Bit dasselbe rechnen. Entscheidung: [ADR 0050](../decisions/0050-gleich-rechnen-korrekt-gerundet.md).

## Was ECMAScript festlegt und was nicht

- **Genau festgelegt** sind `+ - * /`, `%`, `Math.sqrt`, `Math.abs`, `floor`, `round`, `trunc`,
  `min`, `max`, `imul`, Vergleiche, `Number(bigint)` (zur nächsten Zahl gerundet), alle
  BigInt-Rechnungen und die Umwandlung Zahl → Text (`String`, `JSON.stringify`, `toFixed`).
  JavaScript kennt kein FMA und keine erweiterte Zwischengenauigkeit.
- **„Implementation-approximated“** sind `Math.sin`, `cos`, `tan`, `asin`, `acos`, `atan`,
  `atan2`, `sinh` usw., `exp`, `expm1`, `log`, `log1p`, `log2`, `log10`, `pow`, `cbrt`,
  `hypot` und der Operator `**`. Hier darf jeder Browser im letzten Bit anders runden.
  - https://tc39.es/ecma262/#sec-function-properties-of-the-math-object
  - https://tc39.es/ecma262/#sec-numeric-types-number-exponentiate

## Was die Browser heute tun (gemessen)

Gemessen mit `werkzeug/gleich-rechnen-pruefen.mjs` gegen eine unabhängige BigInt-Rechnung mit
400 Bit, je Fall 100 000 Zufallseingaben:

| | sin, cos | atan2 | asin, acos | atan | hypot |
|---|---|---|---|---|---|
| Chrome 159 (Windows x64) | korrekt gerundet | korrekt gerundet | korrekt gerundet | korrekt bis auf 2^-27 ≤ \|x\| < 2^-26: dort gibt Chrome x zurück | eigenes Verfahren (V8 `math.tq`: Kahan-Summe), nicht korrekt gerundet |
| Node 25.6.1 (V8) | fdlibm: 2–4 % ein Bit daneben | 6–18 % | 6–8 % | 0,4 % | wie Chrome |
| Firefox 162 | wie Node | wie Node | wie Node | wie Node | eigenes Verfahren, bis 2 ulp von Chrome entfernt, 37 % anders |

- „Korrekt gerundet“ heißt: Das Ergebnis ist die Zahl, die dem wahren Wert am nächsten liegt.
  Das ist das einzige Ergebnis, das nicht von einer Bibliothek abhängt.
- Chrome und Node sind beide V8, rechnen aber verschieden. Welche Bibliothek Chrome 159
  benutzt, ist nicht nachgeprüft, nur das Ergebnis.
- Safari nicht gemessen, es gab keinen Mac. Wie man es misst, steht unten.

**Ohne Ersatz** (Math.* direkt) laufen Chrome und Firefox auf dem Zielweg von „An der Wieke“ (`wieke`) ab
Bild 300 auseinander. Auf den anderen vier Zielwegen blieben sie zufällig gleich.

## Bestandsaufnahme: was in den Spielablauf eingeht

„Ablauf“ heißt: Es wirkt auf den Spielstand, die Prüfsumme oder das Ereignisbuch. „Anzeige“
heißt: Es wirkt nur auf das Bild.

### Ersetzt durch `src/logik/gleich-rechnen.ts`

| Stelle | Funktion | Wirkung |
|---|---|---|
| `logik/markt.ts` `gondelLage` | sin, cos | Gondelböden des Riesenrads, darauf steht man (Ablauf) |
| `logik/markt.ts` `bahnTeile` | hypot | Fahrzeit der Wildwasserbahn je Stück (Ablauf) |
| `logik/markt.ts` `stammLage` | atan2 | `neigung`, heute von niemandem gelesen |
| `logik/hafen.ts` `kranLage` | hypot | Weg der Kiste am Kran (Ablauf) |
| `logik/mitfahren.ts` `inWelt`, `imRahmen`, `rollen`, `abwurf` | sin, cos | Bälle auf Klappe und Kahn (Ablauf) |
| `logik/mitfahren.ts` `kippWinkel` | acos | heute nirgends gerufen |
| `logik/schraegen.ts` `schraegen` | sin, cos | Linien der Mühlenflügel, die tragen (Ablauf) |
| `logik/schraegen.ts` `neigung` | atan2 | Winkel des Wolfs auf der Schräge; die Drehung steht im Spielstand (Ablauf) |
| `logik/bruecke.ts` `waageStellung` | sin, cos, hypot, atan2 | Balken und Kette der Klappbrücke, nur Schmuck. Ersetzt, damit `src/logik` ganz frei bleibt |
| `spiel/szene-probe.ts` verlorene Bälle | sin, cos | Fluggeschwindigkeit nach einem Treffer (Ablauf) |
| `spiel/szene-probe.ts` „haut um“ | hypot | ab welcher Geschwindigkeit ein Ball einen Fuchs umwirft (Ablauf) |
| `spiel/markt.ts` Mitfahren | hypot | ob der Wolf vom Fahrgeschäft mitgenommen wird (Ablauf) |
| **Phaser** `World.separateCircle` | atan2, cos, sin | trennt jeden Ball (`setCircle`) von dem, was er berührt (Ablauf). Nachgebaut in `src/spiel/gleich-physik.ts` |

Wie oft das läuft: Auf dem Zielweg von `wieke` (3478 Bilder) sind es 174 000 sin, 159 000 cos,
57 000 atan2 und 28 000 hypot. In `dorf` wird 6500-mal ein Kreis getrennt, in `probe` 19 000-mal. Ein Aufruf kostet in Chrome rund 1 µs, in Firefox 0,5 µs. Das sind etwa 0,1 ms je
Bild.

### Bleibt: nur Anzeige

- `spiel/hafen.ts`: der Flug der Beute im Schnabel (cos) und der Flügelschlag der Möwe (sin).
- `spiel/markt.ts`: die Lichter am Riesenrad.
- `spiel/tageslauf.ts` (Funkeln, Feuerwerk, `**`) und `spiel/szene-menue.ts` (Sterne).
- `spiel/fluessig.ts`: `Math.hypot` entscheidet nur, ob ein Zwischenbild geschoben wird.
- Phasers Zeichnen (`TransformMatrix` mit sin/cos).

`Phaser.Math.Distance.Between` (in `dorf.ts`, `hafen.ts`, `touch-knoepfe.ts`) ist
`Math.sqrt(dx*dx + dy*dy)` und damit ohnehin genau.

### Phaser-Arcade intern (4.3.0, Quelltext durchgesehen)

| Stelle | Funktion | Urteil |
|---|---|---|
| `World.separateCircle` | atan2, cos, sin, `pow(d, 2)` | wirkt, nachgebaut. `pow(d, 2)` ist korrekt gerundet `d*d` |
| `Body.update` | `angle = atan2(vy, vx)` | wird nur abgelegt. Weder Spiel noch Phaser lesen `body.angle` |
| `Body.updateBounds` | `RadToDeg(matrix.rotation)` | nur für Körper in einem Container. Container gibt es nur im Menü und bei den Touch-Knöpfen |
| `World.computeVelocity` | `pow(drag, delta)` | nur mit `useDamping`, nicht benutzt |
| `ArcadePhysics.moveTo`, `accelerateTo`, `velocityFromAngle` | atan2, `setToPolar` | nicht benutzt |
| Drehung (`angularVelocity`, `angle`, `rotation`) | nur `*`, `/`, `%` | genau |
| `RTree` (rbush), Neuaufbau je Schritt | `log`, `pow` für die Baumhöhe, `log`, `exp` in der Auswahl | Die Baumhöhe kommt aus ganzen Zahlen. Bei genau 256 Körpern rechnen fdlibm und korrekt gerundete Bibliotheken gleich; heikel würde es erst bei 16^3 = 4096. Die Auswahl mit log und exp greift erst ab 600 Körpern in einem Knoten. Das Spiel hat einige Dutzend |

`werkzeug/gleich-rechnen-pruefen.mjs --regel` merkt sich diesen Stand. Meldet es eine Änderung
in Phaser, muss jemand hier neu hinsehen.

### Zufall

- `logik/zufall.ts` ist mulberry32: Ganzzahlrechnung und eine Division durch 2^32. Das ist
  überall gleich.
- `freierStartwert()` würfelt mit `Math.random`. Für Online-Spiel muss **einer würfeln und den
  Startwert mitschicken**.
- `Math.random` in `logik/bot.ts` ist der Zufall des Bots, nicht des Spiels.

### Zeitquellen

- **Der Bot** rechnet jedes Bild mit genau 1000/60 ms (`BILD_MS`) und taktet die Szene selbst.
  Die Bestwege beruhen darauf.
- **Der Mensch** nicht: `szene-probe.ts` `update` nimmt als `dt` die Wanduhr seit dem letzten
  Rechenbild (`angespart`, höchstens 50 ms). Die Arcade-Physik macht dagegen feste Schritte.
  Die Spieluhr der Szene hängt also an der Wanduhr. **Vor Online-Koop muss sich das ändern:**
  Ein Takt muss ein Physikschritt und ein `update` mit 1/60 s sein, angestoßen vom Netztakt.
  Der Bot macht es heute schon so (`sys.step` mit `SCHRITT`). Das gehört zur Netzstufe, nicht
  hierher.
- `time.delayedCall` (Schonfrist, Tönung zurücksetzen) wirkt nur auf das Bild. Tweens laufen
  nach Wanduhr; `bot-folge.ts` warnt, sobald einer läuft.
- `Date.now` steht nur in Werkzeugen (die Notbremse in `bot-anschluss.ts`) und im
  Debug-Menü. `performance.now` steht nirgends.

### Reihenfolgen und Text

- `Array.prototype.sort` ist seit ES2019 stabil. Die Vergleicher im Ablauf (`auflage.ts`,
  `markt.ts`, `hafen.ts`, `szene-probe.ts`) vergleichen endliche Zahlen. Damit ist die Folge
  eindeutig.
- `Object.keys` (ganze Zahlen zuerst, dann in Einfügereihenfolge), `Map` und `Set` sind
  festgelegt. Phaser-Gruppen behalten die Reihenfolge, in der eingefügt wurde.
- Die Prüfsumme hängt `String(zahl)` aneinander, und diese Umwandlung ist genau festgelegt.

## Wie der Ersatz rechnet

`src/logik/gleich-rechnen.ts` liefert sin, cos, atan, atan2, asin, acos **korrekt gerundet**,
und zwar nur mit `+ - * /`, `Math.sqrt` und BigInt. hypot ist V8s Verfahren, nachgebaut aus
denselben Grundrechenarten.

1. **Reduktion.** sin und cos: x − n·π/2 mit π/2 in vier Teilen aus fdlibm
   (`e_rem_pio2.c`). Die ersten drei Teile haben 33 Bit, also bleibt n·Teil für n < 2^20
   exakt. Die Summe läuft über fehlerfreie Additionen (Knuth `TwoSum`, Dekker `TwoProduct`).
   atan, atan2, asin, acos: ein Bruch u = N/D in [0, 1], darauf c = i/16 und
   v = (u − c)/(1 + u·c), mit |v| ≤ 1/32.
2. **Reihe** in doppelter Doppelgenauigkeit, rund 106 Bit: sin, cos bis r^31, atan bis v^23.
   Die Koeffizienten, π und atan(i/16) entstehen beim ersten Aufruf aus BigInt, also überall
   gleich.
3. **Rundungsprobe:** Fehlerschranke 2^-80 vom Ergebnis; der echte Fehler liegt unter 2^-90.
   Runden beide Enden auf dieselbe Zahl, ist sie das Ergebnis.
4. **Sonst genau:** mit BigInt-Festkomma, 200, 400, 800 Bit (Ziv), bis die Rundung feststeht.
   Das ist auch der Weg für |x| ≥ 2^19·π/2. In den Spielläufen kam er kein einziges Mal vor.

Grenzfälle, die ohne Reihe korrekt gerundet sind:
- sin(x) = x für |x| < 2^-26, weil x³/6 unter einer halben Einheit der letzten Stelle bleibt.
- cos(x) = 1 und atan(x) = x für |x| < 2^-27.
- atan2: bei |y/x| > 2^60 ist das Ergebnis ±π/2. Bei |y/x| < 2^-60 ist es rechts `y/x` selbst
  und links ±π. Für den rechten Fall gilt: y/x liegt nie näher als 2^-108 an einer
  Rundungsgrenze, atan rückt den Wert aber um weniger als 2^-120.

## Geprüft (24.12.2026)

- **Stichprobe:** In Node, Chrome und Firefox sind alle Ergebnisse korrekt gerundet, gemessen
  an der BigInt-Referenz. Es sind 22 Fälle, auch riesige Winkel, Winkel knapp neben k·π/2 und
  asin/acos knapp an ±1. Die Summe über alle Ergebnisse ist in allen drei gleich (`99412c79`
  bei `--n 100000`).
- **Gegen Chrome 159** sind sin, cos, atan2, asin, acos und hypot in 100 000 Fällen je Bereich
  bitgleich. atan weicht nur bei 2^-27 ≤ |x| < 2^-26 ab, weil Chrome dort falsch rundet. Das
  Spiel ruft atan nicht.
- **Die zehn Bestwege** (5 Level × durchkommer/sammler, `lerner.mjs --bestweg 1`) haben vor und
  nach dem Ersatz dieselben Bilder, dieselbe Endsumme und dieselben Ereignisse.
  `stand-treue.mjs` ist in allen fünf Leveln grün.
- **Chrome gegen Firefox** (`werkzeug/gleichlauf-browser.mjs`): Alle zehn Wege haben in beiden
  Browsern dieselben Prüfsummen alle 60 Bilder. Die Endsummen sind dieselben wie beim Lerner.

## Wie man es misst

```bash
npx vite --port 5214 --strictPort --host                       # eigener Spielserver
SPIEL_URL=http://localhost:5214/ node werkzeug/gleichlauf-browser.mjs alle --browser chrome,firefox
SPIEL_URL=http://localhost:5214/ node werkzeug/gleichlauf-browser.mjs alle --persona sammler
SPIEL_URL=http://localhost:5214/ node werkzeug/gleich-rechnen-pruefen.mjs --firefox --n 100000
node werkzeug/gleich-rechnen-pruefen.mjs --regel                # läuft in npm run level:pruefen
```

Firefox startet kopflos mit einem frischen Profil in `%TEMP%` (`werkzeug/mess-firefox.mjs`) und
wird über WebDriver BiDi gesteuert. Ein eigenes Paket braucht es dafür nicht.

**Safari** (auf einem Mac):
1. Den Spielserver mit `--host` starten.
2. In Safari `http://<rechner>:<port>/?level=probe` öffnen.
3. In der Konsole der Webinformationen den Ausdruck aus
   `node werkzeug/gleichlauf-browser.mjs probe --zeigen` einfügen.

Er liefert dasselbe JSON wie im Werkzeug. Entscheidend sind die `pruefsummen`. Ebenso geht es auf
einem iPhone mit Safari-Webinformationen, oder automatisch mit `safaridriver` (klassisches
WebDriver, `executeAsyncScript`).
