# Online-Koop: Machbarkeit (Stufe C1)

Erhoben am 25.12.2026 für [ADR 0058](../decisions/0058-online-koop-eingabe-gleichlauf.md)
(Eingabe-Gleichlauf über einen eigenen Vermittler). Zwei Fragen:

1. Rechnen verschiedene Browser-Engines aus denselben Tasten Bit für Bit dasselbe Spiel?
2. Taugt ein Spielstand dazu, ein abgewichenes Gerät neu zu synchronisieren, auch über
   Engines hinweg? Was kostet er?

Vorarbeit: [Gleich rechnen in jedem Browser](2026-12-24-gleiches-rechnen.md) (ADR 0050). Dort
wurden Chrome 159 und Firefox 162 verglichen, Safari blieb offen.

## Wie gemessen

`werkzeug/browser-gleich.mjs`, gesteuert über Playwright 1.52. Jede Engine startet kopflos mit
einem frischen Profil, das Playwright selbst anlegt und löscht. Gezeichnet wird nicht
(`OHNE_BILD`, wie beim Lerner). Je Level und Engine laufen zwei Durchgänge, jeder in einer
frischen Seite:

1. **Gleichlauf.** Der Zielweg aus `probe/<level>-archiv-durchkommer.json` vom Levelanfang,
   genau wie `lerner.mjs --bestweg`: `botFolge(startKachel, folge, { startwert, pruefAlle: 60 })`.
   Für das Koop-Level „An der Schleuse“ und die Bühne `koop-probe` die feste Folge für beide
   Spieler (`probe/<level>-zuzweit.json`) mit `?spieler=2`, wie `folge-zuzweit.mjs --pruefen`.
   Verglichen werden die Prüfsummen alle 60 Bilder (`zustandsPruefsumme`), die Endsumme und das
   Ereignisbuch.
2. **Stand.** Derselbe Weg bis zur Mitte (ein Vielfaches von 60 Bildern). Dort sichert die
   Engine den vollen Stand (`standSichern`, im Takt, synchron). Dann lädt sie in einer frischen
   Seite den Stand der **ersten** Engine (Chromium) und spielt den Rest der Folge. Gleich heißt:
   Die Prüfsummen ab der Mitte sind dieselben wie in Durchgang 1 der ersten Engine, und der
   eigene Stand ist derselbe wie der von Chromium.

Laden und Losspielen stehen im selben synchronen Abschnitt. `botFolge` legt die Browserschleife
schlafen (`messlauf`), bevor sie wieder ein freies Bild nach Wanduhr rechnen könnte.

```bash
mkdir <ordner> && cd <ordner> && npm init -y && npm i playwright@1.52.0
npx playwright install chromium firefox webkit       # entfällt, wenn schon im Zwischenspeicher
cd /c/_claude/fw-fern && npm run spielen -- --port 5194 --strictPort
SPIEL_URL=http://localhost:5194/ PLAYWRIGHT_PFAD=<ordner> \
  node werkzeug/browser-gleich.mjs alle --engines chromium,firefox,webkit,chrome --aus erg.json
```

Playwright liegt nicht im Repo: Es wird nur für diese Messung gebraucht, und mit drei Browsern
sind es mehrere hundert MB. Ob es für die CI (C5) eine Entwicklungsabhängigkeit wird, ist eine
offene Frage im ADR.

## Ergebnis 1: dasselbe Spiel in allen Engines

| Engine | Fassung | probe | wieke | dorf | gallimarkt | hafen | meer |
|---|---|---|---|---|---|---|---|
| Chromium (Playwright) | 136.0.7103.25 | gleich | gleich | gleich | gleich | gleich | gleich |
| Google Chrome (installiert) | 159.0.8154.113 | gleich | gleich | gleich | gleich | gleich | gleich |
| Firefox (Playwright) | 137.0 | gleich | gleich | gleich | gleich | gleich | gleich |
| WebKit (Playwright, Windows) | 18.4 | gleich | gleich | gleich | gleich | gleich | gleich |
| Bilder / Summen | | 4423 / 73 | 3478 / 57 | 4012 / 66 | 3581 / 59 | 4059 / 67 | 3821 / 63 |
| Endsumme | | `d943395d` | `163fe7ff` | `9513945b` | `d590acc3` | `f1163926` | `2163f50e` |

Zu zweit, also im Fall, um den es online geht:

| Engine | schleuse (5532 Bilder, 92 Summen) | koop-probe (949 Bilder, 15 Summen) |
|---|---|---|
| Chromium 136, Chrome 159, Firefox 137, WebKit 18.4 | gleich, Ende `5503f588` | gleich, Ende `87ea5657` |

`5503f588` ist auch die Endsumme, die in `probe/schleuse-zuzweit.json` steht.

- Jeder Weg kommt in jeder Engine ans Ziel („geschafft“). Alle Zwischensummen, Endsummen und
  Ereignisbücher sind gleich, **von Bild 60 bis zum Schluss**. Es gibt also kein „ab Bild …“.
- Gegenprobe: `lerner.mjs meer durchkommer --bestweg 1` im installierten Chrome endet mit
  derselben Summe `2163f50e`. `gleichlauf-browser.mjs probe meer --browser firefox` mit dem
  installierten **Firefox 162** liefert `d943395d` und `2163f50e`.
- Damit sind es fünf Browser in drei Engines, die übereinstimmen: Blink/V8 136 und 159,
  Gecko 137 und 162, WebKit 18.4.

### Warum es trägt: die eingebaute Mathematik ist in jeder Engine anders

Fingerabdruck aus dem Werkzeug: Von 20 000 festen Eingaben liefert `Math.*` so oft ein anderes
Bit als `src/logik/gleich-rechnen.ts` (korrekt gerundet):

| | sin | cos | atan2 | acos | asin | atan | hypot |
|---|---|---|---|---|---|---|---|
| Chromium 136 | 20 | 30 | 3597 | 1535 | 1233 | 1486 | 0 |
| Chrome 159 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Firefox 137 | 604 | 565 | 3597 | 1535 | 1233 | 1486 | 7162 |
| Firefox 162 | 604 | 565 | 3597 | 1535 | 1233 | 1486 | 7162 |
| WebKit 18.4 (Windows) | 604 | 565 | 28 | 1534 | 1303 | 1449 | 7386 |

- **Neu: Auch Chrome ist nicht gleich Chrome.** Chromium 136 rechnet atan2, asin, acos und atan
  noch wie fdlibm, sin und cos fast korrekt. Chrome 159 rundet alles korrekt (wie am 24.12.
  gemessen). Zwischen diesen beiden Fassungen hat V8 seine Mathematik also gewechselt. Wer auf
  „nur Chrome“ gesetzt hätte, hätte zwei Chrome-Fassungen gehabt, die verschieden rechnen. Das
  bestätigt ADR 0050 von einer Seite, die dort nur vermutet war.
- WebKit unter Windows hat ein drittes Muster: atan2 fast korrekt, sin und cos wie fdlibm, hypot
  eigen. Safari auf macOS und iOS nimmt für `Math.*` die Systembibliothek von Apple und dürfte
  wieder anders aussehen. Für das Spiel ist das gleich, weil es diese Funktionen im Ablauf nicht
  ruft.
- Der Ersatz läuft dabei wirklich: Auf `meer` sind es 5122 sin, 5122 cos, 4928 atan2 und
  4928-mal die nachgebaute Kreistrennung (`gleich-physik.ts`).

## Ergebnis 2: der Stand reist zwischen Engines

Ein Stand, den Chromium in der Mitte des Wegs sichert, lädt in **jeder** anderen Engine. Der Rest
des Wegs läuft dort mit denselben Prüfsummen bis zum Ziel wie ohne Unterbrechung. Das gilt in
allen sechs Saisonleveln, zu zweit in der Schleuse und auf `koop-probe`, in allen vier Engines.

Verglichen mit dem eigenen Stand jeder Engine an derselben Stelle:

| | gleich wie Chromium 136? |
|---|---|
| Firefox 137 | ja, Byte für Byte |
| Chrome 159 | bis auf 2 bis 8 Felder `koerper.angle` |
| WebKit 18.4 | bis auf dieselben Felder, und dort gleich wie Chrome 159 |

**Die Ursache ist bekannt und harmlos.** Phasers `Body.update` (`node_modules/phaser/src/physics/arcade/Body.js`,
Zeile 1220) legt `this.angle = Math.atan2(vy, vx)` mit dem eingebauten atan2 ab. Gelesen wird
das Feld weder von Phaser noch vom Spiel (`grep` in `src/` findet nichts, das Wissensblatt vom
24.12. nennt es „wird nur abgelegt“). Betroffen waren nur Körper der Gruppe `fuechse` (die
Gegner), deren Geschwindigkeit in beiden Richtungen nicht null ist. Der Stand sichert es nur, weil `spielstand.ts`
alle einfachen Felder eines Körpers sichert. Chromium 136 und Firefox nehmen fdlibm, Chrome 159
und WebKit runden hier korrekt. Darum fallen sie paarweise zusammen.

- In der Prüfsumme steht das Feld nicht (`zustandsTeile` nimmt Lage und Geschwindigkeit).
- Nach dem Laden überschreibt das nächste `Body.update` es ohnehin.
- `browser-gleich.mjs` zählt es darum getrennt und meldet nur andere Unterschiede als
  „VERSCHIEDEN“. Nicht behoben, wie verlangt. Ob es aus dem Stand soll, ist eine offene Frage
  im ADR.

Andere Ursachen wurden nicht gefunden. Gesucht wurde nach den üblichen Verdächtigen, und nichts
davon wirkt:

| Verdacht | Befund |
|---|---|
| Math-Funktionen | im Ablauf ersetzt (0050); einziger Rest: `body.angle`, ungelesen |
| Reihenfolge der Gleitkommarechnung | JavaScript kennt kein FMA und keine erweiterte Zwischengenauigkeit, jede Engine rechnet `+ - * /` gleich |
| Zeitquellen | Der Bot-Weg rechnet jedes Bild mit `sys.step(…, 1000/60)`, keine Wanduhr. Der Mensch nicht: siehe unten |
| Sortierung | `sort` ist seit ES2019 stabil, die Vergleicher im Ablauf vergleichen endliche Zahlen |
| Zahl → Text in der Prüfsumme und im Stand | `String(zahl)` und `JSON.stringify` sind genau festgelegt; im Stand sind sie in allen Engines Byte für Byte gleich (bis auf `angle`) |

## Ergebnis 3: was ein Stand kostet

Gemessen in der Mitte jedes Wegs, Median aus 5 Wiederholungen, ohne Zeichnen, auf dem
Entwicklungsrechner (Windows 11, x64):

| Level | JSON | deflate | brotli |
|---|---|---|---|
| probe | 217 KB | 11 KB | 8 KB |
| wieke | 157 KB | 9 KB | 7 KB |
| dorf | 155 KB | 8 KB | 6 KB |
| gallimarkt | 176 KB | 9 KB | 7 KB |
| hafen | 182 KB | 9 KB | 7 KB |
| meer | 157 KB | 8 KB | 6 KB |
| schleuse (zu zweit) | 112 KB | 8 KB | 5–6 KB |
| koop-probe (zu zweit) | 41 KB | 5 KB | 4 KB |

| ms | sichern | stringify | parse | laden | Prüfsumme | ein Bild rechnen |
|---|---|---|---|---|---|---|
| Chromium 136 | 6,0–9,0 | 1,7–2,8 | 0,9–1,2 | 7,9–10,8 | 0,2–0,3 | 1,4–1,6 |
| Chrome 159 | 6,6–8,8 | 1,5–2,1 | 0,7–1,2 | 5,6–8,6 | 0,2–0,3 | 1,1–1,2 |
| Firefox 137 | 5–13 | 1–2 | 1–2 | 9–12 | 0–1 | 2,6–3,0 |
| WebKit 18.4 | 8–11 | 1–2 | 2 | 10–22 | 0–1 | 2,4–3,0 |

Das sind die sechs Saisonlevel. In der Schleuse (zu zweit, kleinerer Stand) sind es 4 bis 7 ms
für das Sichern und 5 bis 10 ms für das Laden, ein Bild kostet 0,8 bis 2,3 ms.

- Firefox und WebKit geben `performance.now()` nur auf die Millisekunde genau heraus (Schutz vor
  Zeitmessangriffen). Ihre Werte sind darum ganze Millisekunden, und unter 1 ms steht dort 0.
- **Für die Neu-Synchronisation reicht das gut.** Der Stand ist gepackt 6 bis 11 KB groß, über
  jede Leitung ein Bruchteil einer Sekunde. Sichern, Packen, Senden, Entpacken und Laden zusammen
  bleiben unter 100 ms plus Laufzeit. Das ist ein kurzes Stocken, einmal, wenn etwas abweicht.
- **Für Rollback reicht es nicht.** Ein Stand je Bild kostet 8 bis 12 ms von 16,7, auf dem
  Entwicklungsrechner. Ein Tablet ist langsamer.
- **Die Prüfsumme ist billig genug für einmal je Sekunde** (0,2 bis 0,3 ms in Chrome), aber nicht
  für jedes Bild.
- Ein Bild rechnen kostet ohne Zeichnen 1,1 bis 3 ms. Beim Aufholen (zwei Bilder in einem
  Browserbild) sind es bis 6 ms plus Zeichnen. Auf einem echten Tablet ist das noch zu messen.

## Was offen bleibt

- **Safari auf echtem Gerät.** WebKit unter Windows ist dieselbe JS-Engine (JavaScriptCore),
  aber eine andere Systembibliothek und kein ARM. Weil das Spiel keine eingebaute Winkelfunktion
  mehr im Ablauf ruft, ist Gleichheit zu erwarten. Gemessen ist sie nicht. Der Weg steht im
  Wissensblatt vom 24.12. (`gleichlauf-browser.mjs --zeigen`, Ausdruck in die Konsole von Safari).
- **Der Mensch rechnet nach der Wanduhr.** `update()` in `szene-probe.ts` nimmt die Zeit seit dem
  letzten Rechenbild als `dt` (`angespart`). Gemessen wurde hier nur der Bot-Weg mit festen
  Bildern. Für Online braucht es den Netztakt aus ADR 0058, sonst laufen zwei Geräte auch mit
  gleicher Mathematik auseinander.
- **Zwei Geräte** wurden nicht gemessen, nur zwei Wölfe in einem Browser. Dass zwei Browser
  mit Tasten über das Netz im selben Bild rechnen, zeigt erst C2 und C5.
