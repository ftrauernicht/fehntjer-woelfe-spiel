# Plan: ein Lerner, der stetig weiterkommt und Erkenntnisse liefert

*Arbeitsplan vom 18.12.2026. Wenn umgesetzt, wandern die Entscheidungen in ein ADR
und dieser Plan wird gelöscht. Hintergrund:
[wissen/2026-12-18-selbstlernende-testbots.md](../wissen/2026-12-18-selbstlernende-testbots.md).*

## 1. Was heute falsch ist — durchdacht, nicht nur aufgezählt

Die Liste vom 18.12. (eine Zahl statt eines Grundes, kein Zurückgehen, zu wenig
Tasten, unverwundbar, sechs Gedächtnisse) beschreibt Symptome. Die Recherche zeigt
**eine gemeinsame Ursache**: Der Durchlauf ist eine Suche mit einem einzigen
Ankerpunkt — „die weiteste Stelle". Alles hängt an ihr:

- Fällt dort nichts ein, gibt es keinen anderen Ort zum Weitermachen → er bricht ab
  oder wiederholt sich.
- Weil nur „wie weit" zählt, ist ein Tod durch einen Fuchs bei 150 dasselbe wie ein
  Sturz ins Wasser bei 150 → kein Grund, keine Erkenntnis.
- Weil der Anker nach jedem Lauf neu bestimmt wird, ist nichts dauerhaft gelernt
  außer einer Markenliste → kein stetiger Fortschritt über Sitzungen hinweg.

Go-Explore löst genau das: **viele Anker (ein Archiv), Zurückkehren statt Neustart,
Erkunden von dort.** Und dazu kommen zwei Dinge, die vorher erledigt sein müssen,
sonst lernt auch das beste Verfahren Unsinn:

- **Wiederholbarkeit mit Gegnern.** `Math.random()` entscheidet, ob ein Fuchs flach
  schießt oder flankt. Ohne Startwert für den Zufall ist jeder Lauf mit Gegnern ein
  anderer Lauf.
- **Das richtige Spiel.** Schonfrist 99 heißt: ein anderes Spiel als deines.

## 2. Ziel und woran wir es messen

| # | Kriterium | wie geprüft |
|---|---|---|
| Z1 | Der Lerner erreicht das Stadion **verwundbar**, mit Gegnern | Lauf mit `verwundbar: true`, Ende `geschafft` |
| Z2 | Dieser Lauf ist wiederholbar | 3 von 3 Wiederholungen identisch (Zustands-Prüfsumme je 60 Bilder) |
| Z3 | Jeder Tod und jedes Steckenbleiben hat einen **Grund** und einen **Ort** | Bericht: kein Eintrag „unbekannt" |
| Z4 | Er lernt **stetig**: zweite Sitzung startet aus dem Archiv | A/B wie beim Lückenbericht: Zeit bis zum alten Bestwert mit vs. ohne Archiv |
| Z5 | Er **merkt Änderungen**: Tritt verschieben → Bericht nennt genau diese Stelle | Probe-Änderung, danach `git diff` leer |
| Z6 | Er liefert **Erkenntnisse**: je Stelle Grund, Lösung(en), Spielraum, Suchaufwand | lesbarer Bericht + Lernkarte |
| Z7 | Man kann **zusehen** | Lernkarte im Browser, Bestlauf in Echtzeit abspielbar |

## 3. Bauplan in Arbeitspaketen

Jedes Paket hat **eigene Dateien** (siehe Fahrplan), ein prüfbares Ende und einen
Nachweis. Reihenfolge und Parallelität: [2026-12-18-fahrplan-parallel.md](2026-12-18-fahrplan-parallel.md).

### F — Fundament (zuerst, kurz, sequenziell)

1. **Bisherige Arbeit committen** (`botLauf`, Schleife schlafen/wecken,
   `tastenSetzen`, `durchlauf*.mjs`, `bot-rennen.mjs`, Chrome-Portwächter).
2. **Zufall mit Startwert**: ein kleiner Zufallsgenerator in `src/logik/zufall.ts`
   (z. B. mulberry32, framework-frei), in der Szene statt `Math.random()` an allen
   vier Stellen. Beim Spielen ein beliebiger Startwert, bei Messungen ein fester;
   `scene.restart()` setzt ihn zurück.
3. **Schalter `verwundbar`** für alle Bot-Läufe; Standard für Durchläufe: an.
   Schonfrist 99 bleibt nur dort, wo eine einzelne Stelle vermessen wird.
4. **Gleichlauf-Prüfung** `werkzeug/gleichlauf-pruefen.mjs`: derselbe Lauf zweimal,
   Prüfsumme über Wolf, Gegner, Bälle, Kahn, Klappe, Uhr je 60 Bilder. Muss
   gleich sein — **mit** Gegnerkontakt. Das wird eine Daueraufgabe vor jedem
   Lernlauf (wie der Startprobe im Lückenbericht).
5. **Die Altlast klären**: Mit der Gleichlauf-Prüfung nachweisen, ob „die Physik
   rauscht" in `wissen/2026-12-16-ein-level-vermessen.md` und in `probe.json` der
   Doppeltakt war. Erst dann berichtigen (als Ergänzung, nicht stilles Umschreiben).
6. **JSON-Schema des Archivs festlegen** (`probe/<level>-archiv.json`) — damit die
   Pakete A2, A5 und A6 gleichzeitig dagegen bauen können. Entwurf unten.

Nachweis: `tsc` sauber, Gleichlauf 3/3 mit Treffern durch Füchse, Commit.

### A1 — Gründe statt Zahlen (Szene)

Die Szene führt ein **Ereignisbuch** je Lauf: `{bild, x, y, art, grund}`.

| Ereignis | Gründe |
|---|---|
| Tod / Sturz | `wasser`, `loch` (unter den Levelrand), `gegner` (dritter Treffer), `zeit` |
| Treffer | `fuchs`, `keiler`, `ball-flach`, `ball-flanke` |
| Steckt | `wand` (blocked.right am Boden), `decke` (blocked.up, keine Aufstehhöhe), `kante` (steht vor Abgrund, springt nicht) |
| Fortschritt | `rettung` (Eckfahne geholt), `ball-getreten`, `pokal`, `klappe-auf` |

Die Gründe werden dort ermittelt, wo das Spiel sie ohnehin kennt (`treffer()`,
die Sturzerkennung, `blocked`) — kein Raten von außen. Rückgabe von `botLauf` und
der neuen Abspiel-API enthält das Ereignisbuch.

Nachweis: drei absichtlich herbeigeführte Enden (ins Wasser laufen, in einen Fuchs
laufen, unter dem Steg stehend nicht ducken) melden den richtigen Grund.

### A2 — Der Lerner (Go-Explore, Kern)

`werkzeug/lerner.mjs` + in der Szene `botFolge(start, eingaben, optionen)`.

- **Eingaben Bild für Bild**, verdichtet als Abschnitte
  `[{t: "R", n: 14}, {t: "RJ", n: 9}, {t: "", n: 20}, …]` (R rechts, L links,
  J springen, D ducken, S schießen). In einer wiederholbaren Welt ist das exakt;
  Positionsmarken waren nur eine Krücke gegen das Rauschen.
- **Zelle** = (Kachel ganzzahlig, Höhenstufe in halben Kacheln, am Boden ja/nein,
  bei der Persona „Sammler" zusätzlich: Bälle geholt / Pokale geholt).
  Die Szene meldet die Zelle alle 6 Bilder mit dem Bildzähler.
- **Archiv**: je Zelle der kürzeste bekannte Weg (Eingabefolge), wie oft gewählt,
  wie oft daraus Neues entstand, Ereignisse unterwegs.
- **Auswahl**: Gewicht ∝ 1/√(gewählt+1), Bonus für Zellen, aus denen zuletzt Neues
  kam, Bonus für Zellen weit rechts (Durchkommer) bzw. nahe offener Bälle (Sammler).
- **Zurückkehren**: zunächst durch Wiederholen der Eingabefolge (korrekt, langsam);
  ab Paket A3 durch Spielstand laden (schnell).
- **Erkunden**: 30–120 Bilder aus einem **Vorrat von Bausteinen**, nicht reiner
  Zufall: laufen, warten, kurz/lang springen, ducken, zurück und Anlauf nehmen,
  schießen, Sprung+Ducken. Der Vorrat wird **nach dem Grund gewichtet**, der an
  dieser Zelle zuletzt gemeldet wurde (Decke → ducken mehr, Fuchs → warten/schießen
  mehr, Loch → Sprungzeitpunkte mehr). Damit kann ein Bot nicht mehr nur eine
  Sorte Fehler machen.
- **Archiv bleibt über Sitzungen** (Z4). Beim Start wird es **nachgeprüft**:
  Jede gespeicherte Folge wird abgespielt; landet sie nicht mehr in ihrer Zelle,
  ist dort etwas geändert → Meldung (Z5), Zelle wird neu erschlossen.
- **Parallel** in mehreren Chromes (eigene Ports): Arbeiter holen sich Zellen,
  das Archiv führt ein Leiterprozess.

Nachweis: Z1, Z2, Z4, Z5.

### A3 — Spielstand speichern und laden

`botStandSichern()` / `botStandLaden(stand)` in der Szene: Wolf (Ort, Tempo,
Zustände, Zeitgeber), Füchse und Keiler (Ort, Tempo, KI-Zustand, Zeitgeber),
Bälle, Gegnerbälle, Kahn, Klappe, Schranke, Uhr, Zähler, Zufallszustand.

Das Risiko ist bekannt: **Ein vergessenes Feld macht den Stand still falsch.**
Darum gibt es die Treue-Prüfung als Teil des Pakets: Lauf bis t1, sichern,
weiter bis t2 → Prüfsumme P. Laden, weiter bis t2 → P'. P ≠ P' heißt: ein Feld
fehlt. Diese Prüfung läuft an 20 Stellen quer durchs Level, mit und ohne Gegner.

Erst wenn die Treue-Prüfung grün ist, schaltet der Lerner von „wiederholen" auf
„laden" um. Erwartung laut Go-Explore: um ein Vielfaches schneller; **gemessen
wird es** (A/B), nicht angenommen.

### A4 — Dein Lauf als Startgerüst (Mitschnitt)

Ein Mitschnitt im Spiel (erlaubt am 18.12.): Taste `M` (nur im Entwicklungsbau) zeichnet Bild für
Bild deine Eingaben auf, mit Startwert des Zufalls und Prüfsumme der Leveldaten;
gespeichert wird lokal (Download als JSON), nichts geht ins Netz.

Der Lerner nimmt einen Mitschnitt als **Startgerüst** (Salimans & Chen): Er spielt
ihn ab und trägt alle Zellen unterwegs ins Archiv ein. Und der Bericht vergleicht:
Wo hast du gezögert oder bist gestorben, wo der Lerner? Das ist der Maßstab, den
die Regel „Botbefund ist keine Levelaussage" verlangt.

Nachweis: Ein Mitschnitt wird abgespielt und landet genau dort, wo du gelandet
bist (gleiche Prüfsumme am Ende).

### A5 — Bericht und Lernkarte

- `werkzeug/lern-bericht.mjs` → `probe/<level>-erkenntnisse.md`, lesbar:
  je Stelle **Grund** (häufigster Tod/Halt), **Lösungen** (wie viele verschiedene,
  MAP-Elites-Gedanke), **Spielraum** (aus A6), **Suchaufwand** (Versuche bis zur
  ersten Lösung — die A*-Idee von Schwierigkeit), **erzwungene Mechanik** („geht
  nur mit Ducken"), und **Veränderung** seit dem letzten Bericht.
- `werkzeug/lernkarte.html` (statisch, liest das Archiv-JSON, lädt alle 2 s neu):
  das Level als Streifen, erreichte Zellen eingefärbt, Todesorte als Punkte nach
  Grund, aktueller Bestwert, laufende Arbeiter. **Das ist der eine Ort zum
  Zusehen** — statt fünf Chrome-Fenstern.
- Bestlauf in Echtzeit abspielen: `durchlauf-zeigen.mjs` liest künftig das Archiv.

Kann gleich nach F gebaut werden, gegen Beispieldaten im festgelegten Schema.

### A6 — Wie eng ist es für einen Menschen?

Für jede gefundene Lösung je Stelle:
- **Fenster**: die entscheidenden Tastendrücke um ±1…±12 Bilder verschieben,
  zählen, wie viele noch durchkommen (wie im Lückenbericht).
- **Ungenauigkeit**: 200 Wiederholungen mit normalverteiltem Versatz jedes
  Tastendrucks (σ als Persona: Erwachsener ≈ 2 Bilder, Kind ≈ 4 Bilder — Werte
  sind **Annahmen**, mit deinem Mitschnitt nachzuprüfen) → Erfolgsquote je Stelle.

Nachweis: Für die bekannten Lücken stimmt das Fenster mit dem Lückenbericht
überein (gleiche Kategorie).

### A7 — Aufräumen (zum Schluss, nur mit deinem OK)

Wenn der Lerner Z1–Z7 erfüllt: `durchlauf.mjs` und `bot-rennen.mjs` gehen in ihm
auf. Der Lückenbericht bleibt (er ist eine *Messung*, kein Lerner) und liefert dem
Lerner seine Spielraum-Werte. Der reagierende Bot bleibt als Persona
„Erstspieler" (liest die Stelle zum ersten Mal), falls er sich bewährt — sonst
weg. Nichts wird gelöscht, bevor eine A/B-Messung zeigt, dass der Lerner
mindestens dasselbe findet.

## 4. Archiv-Schema (Entwurf, wird in F festgeschrieben)

```json
{
  "level": "probe",
  "levelPruefsumme": "sha1 der Leveldaten",
  "zufall": 12345,
  "persona": "durchkommer",
  "stand": "2026-12-18T14:03:00",
  "zellen": {
    "151|26|b": {
      "weg": [{"t": "R", "n": 40}, {"t": "RJ", "n": 12}],
      "bild": 1834,
      "gewaehlt": 7, "neuDaraus": 2,
      "zuletztGeprueft": "2026-12-18"
    }
  },
  "ereignisse": [
    {"zelle": "154|26|b", "art": "tod", "grund": "gegner", "x": 154.6, "bild": 2010}
  ],
  "bestwert": {"x": 234.6, "zelle": "234|26|b", "ende": "steckt", "grund": "wand"},
  "veraendert": [{"zelle": "17|26|b", "war": "erreicht", "ist": "nicht mehr"}]
}
```

## 5. Risiken

| Risiko | Gegenmittel |
|---|---|
| Spielstand vergisst ein Feld | Treue-Prüfung in A3; bis dahin Wiederholen statt Laden |
| Zellen zu fein → Archiv explodiert; zu grob → Stellen verschmelzen | Rasterung als Schalter, zwei Rasterungen gegeneinander messen |
| Mehrere Chromes bremsen sich, Fristen laufen ab | Arbeiterzahl nach Messung festlegen (erst 1, dann 2, 3); Fristen an Bildzahl, nicht an Uhrzeit |
| `mess-fenster-zu.mjs` schließt **alle** Messfenster, auch die anderer Arbeiter | in F: Schließen je Port statt alle |
| Der Lerner findet einen **Exploit** (z. B. Wandsprung durch eine Kante) | Das ist ein Befund, kein Fehler: Bericht kennzeichnet Wege, die kein Mensch nehmen würde (Erfolgsquote unter Ungenauigkeit ≈ 0) |
