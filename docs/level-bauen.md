# Ein Level dazubauen

Wie ein neues Level entsteht und geprüft wird, mit Länge und Bestzeiten der vorhandenen Level.

## Ein Level dazubauen

Ein Level ist eine Datei und eine Zeile ([ADR 0033](../decisions/0033-level-sind-austauschbar.md)):

1. `src/logik/level-<name>.ts` nach dem Format in `src/logik/level.ts`. Vorlage ist
   `level-wieke.ts`; was die Zahlen bedeuten, steht im Kopf von `level-probe.ts`.
2. Eine Zeile mit Name und Titel in `src/logik/level-liste.ts`. Die Reihenfolge dort ist
   die Spielreihenfolge.

```bash
npm run schweben          # liegt jedes Teil auf? Nennt sonst die nächsten gültigen Plätze
npm run level:pruefen     # Pokalgrenzen, Torbälle, Land/Kanal, Gegner, Rettungspunkte
# ansehen: npm run spielen, dann /?level=<name>
node werkzeug/lerner.mjs <name> durchkommer --bis-geschafft --url <server>   # kommt man durch?
node werkzeug/lerner.mjs <name> sammler --minuten 5 --url <server>           # sind alle Bälle zu holen?
```

Die ersten beiden laufen in jedem Bau mit. Dass man durchkommt, beweist nur der Lerner.
Die Regeln hinter `level:pruefen` stehen in `src/logik/bauregeln.ts`; dieselben prüft später der
Levelmaker im Browser ([ADR 0094](../decisions/0094-levelmaker-und-markt.md)).
Liegt ein Ball erst nach einem Umweg zurück und nach oben, hilft `werkzeug/wegweiser.mjs`:
Man nennt ihm die Etappen (`probe/<name>-etappen.json`), gesucht wird weiter mit Zufall,
und jede Etappe wird vom Levelanfang aus nachgespielt. Ist ein genannter Ball weggerollt,
sucht er ihn dort, wo er jetzt liegt.
Werkzeuge ohne eigenen Level-Schalter nehmen `LEVEL=<name>` aus der Umgebung.

| Level | Datei | Durchkommer | Sammler |
|---|---|---|---|
| Durchs Fehn | `level-probe.ts`, 504 Kacheln | 74 s | 43 von 43 Bällen (Platin), 92 s |
| An der Wieke | `level-wieke.ts`, 434 Kacheln | 58 s | 39 von 39 Bällen (Platin), 92 s |
| Im Dorf | `level-dorf.ts`, 446 Kacheln | 67 s | 49 von 49 Bällen (Platin), 109 s |
| Auf dem Gallimarkt | `level-gallimarkt.ts`, 468 Kacheln | 60 s | 50 von 50 Bällen (Platin), 122 s |
| Im Hafen | `level-hafen.ts`, 474 Kacheln | 68 s | offen: 36 von 52 Bällen bis Kachel 333; die Bälle bei 227 und 229 (Kranbahn, nur über den Fischer) findet der Zufallssucher nicht |
| Am Timmeler Meer | `level-meer.ts`, 474 Kacheln | 64 s | 46 von 46 Bällen (Platin), 96 s |
| Boßeln im Winter | `level-bosseln.ts`, 460 Kacheln | 67 s | 52 von 52 Bällen (Platin), 108 s |
| Im Moor | `level-moor.ts`, 460 Kacheln | 69 s | 51 von 52 Bällen (Gold), 88 s; den Ball unter der Plattform bei 324,5 (im Laufweg des Fuchses) holt der Lerner nicht |

Koop-Level spielt der Lerner nicht, er spielt allein. Für sie gibt es eine feste Folge für beide
Spieler (`probe/<name>-zuzweit.json`, siehe [Spielen](spielen.md)):

| Koop-Level | Datei | feste Folge zu zweit |
|---|---|---|
| An der Schleuse | `level-schleuse.ts`, 470 Kacheln | 92 s, 30 von 42 Bällen, alle drei Pokale, Silber |
| Im Wallheckenland | `level-wallhecken.ts`, 535 Kacheln | 97 s, 43 von 62 Bällen, alle drei Pokale, Gold |
| In der Mühle | `level-muehle.ts`, 460 Kacheln | 101 s, 26 von 52 Bällen, alle drei Pokale, Silber |

Ein neues Koop-Level kommt an seinen Platz in `KOOP_LEVEL`; es öffnet sich, wenn das davor
zusammen geschafft ist ([ADR 0091](../decisions/0091-koop-level-in-einer-reihe.md)).

`werkzeug/wind-pruefen.mjs` rechnet ohne Browser nach, dass jeder Wind fair ist: Zeichen vor Kraft,
eine Fahne vor jeder Strecke über Wasser, jede Pflichtlücke auch bei Flaute oder Gegenwind zu
schaffen, kein Gegner an einer Wasserkante ([ADR 0051](../decisions/0051-wind-am-timmeler-meer.md)).
Es läuft in `npm run level:pruefen` mit.
`werkzeug/bosseln-pruefen.mjs` rechnet ebenso Eis und Boßelkugeln nach: Eis auf Gelände und fünf Kacheln
vor jedem Wasser (mehr als der Rutschweg), kein Gegner auf Eis oder in einer Kugelbahn, jede Bahn auf
durchgehendem Gelände, der Takt lässt einen Wurf ganz zu. Liegt eine Querstraße hinter einem Werfer,
rollt keine Kugel über sie, kein Eis liegt näher als fünf Kacheln, und wer am Bordstein wartet, steht
dort, wo keine Kugel hinkommt; nachgespielt wird, dass dann das Auto hält und kein Wurf losgeht
([ADR 0090](../decisions/0090-glatteis-und-kloots-beim-bosseln.md)). Auch das läuft in `npm run level:pruefen` mit.
`werkzeug/moor-pruefen.mjs` rechnet Soden und Loren nach: mindestens 2 s, bevor man auf einer frischen
Sode nass wird, jede Sode ganz im Moor, von Stand zu Stand höchstens 2,5 Kacheln, ein Rettungspunkt vor
jeder Stelle, kein Gegner darüber, am Ufer davor oder an der Landung, jede Lore bündig von Ufer zu Ufer über eine Stelle,
die breiter ist als der weiteste Sprung, kein Ball auf einer Sode ([ADR 0093](../decisions/0093-soden-und-lore-im-moor.md)).
Es läuft ebenfalls in `npm run level:pruefen` mit.
`werkzeug/dorf-pruefen.mjs` prüft ohne Browser, dass Autos für Wartende halten, für den Takt des Dorfs
und für jeden eigenen Takt einer Querstraße (`QUERUNGEN[].takt`); es läuft ebenfalls in `npm run level:pruefen` mit.
`werkzeug/auswahl-pruefen.mjs` prüft Auswahl, Freischalten und Speicher mit echten
Tastendrücken, dazu das Raster ohne Browser (1 bis 30 Kacheln), Reiter, Band und Blättern mit
Taste, Mausklick und Finger. `werkzeug/menue-pruefen.mjs` prüft Hauptmenü, Hilfe, Einstellungen und Elternschranke
mit Tasten, Mausklicks und Finger, die Schranke auch mit den breitesten Zahlwörtern, die
sie ziehen kann; `--fotos <ordner>` legt von jeder Seite ein Bild ab.
`werkzeug/profile-pruefen.mjs` prüft Namen, Profilregel, Zusammenführen, Speicher (Umstellung,
kaputte Liste, neuere Fassung, Wechsel, Löschen) und die Profilwahl mit Tasten und Mausklicks;
`--ohne-browser` nur die Regel. `npm run dienst:pruefen` prüft den Abgleich-Dienst mit zwei
simulierten Geräten über HTTP (auseinander und wieder gleich, Kurzcode, Ablauf, Erneuern, Löschen,
Grenzen, Proxy und CORS, Gesundheit, Beenden, was in der Datenbank steht) gegen PGlite, einmal
direkt und einmal über den Treiber `pg`, und den QR-Code mit einem eigenen Leser;
mit `PGHOST`, `PGUSER`, `PGDATABASE` und `ABGLEICH_DB_PASSWORT_DATEI` (oder `DATABASE_URL`) prüft
`node werkzeug/dienst-pruefen.mjs` gegen ein echtes Postgres (die CI gegen Postgres 18).
`werkzeug/auslieferung-pruefen.mjs --phase 1|2` prüft das gebaute Spiel hinter dem echten
`deploy/Caddyfile` mit einem lokalen Caddy (`CADDY_PFAD`): Kopfzeilen und CSP, Abgleich über
einen zweiten Host, Druckseite, Kamera, Einbettung mit und ohne Vollbild, keine Einbettung bei
Fremden; in Phase 1, dass keine Anfrage das Gerät verlässt.
`werkzeug/weiterspielen-pruefen.mjs` prüft dasselbe im Spiel mit drei Browsern als drei Geräte,
über die Knöpfe; es braucht einen Entwicklungsserver mit `VITE_ABGLEICH_DIENST`. `werkzeug/namen-uebersicht.mjs`
schreibt die [Übersicht der Wortlisten](../plaene/2026-12-24-namen-wortlisten.md) neu.

## Ein Level als Bauplan

Ein Level aus dem Levelmaker kommt als Bauplan ins Spiel: JSON mit Kopf und denselben Tabellen wie
eine Leveldatei, gelesen von einem strengen Leser (`src/logik/bauplan.ts`,
[ADR 0094](../decisions/0094-levelmaker-und-markt.md)). Jedes eingebaute Level lässt sich als Bauplan
spielen; die Prüfsumme bleibt dieselbe.

```bash
node werkzeug/bauplan-pruefen.mjs                 # jedes Level als Bauplan gleich dem Modul?
node werkzeug/bauplan-pruefen.mjs --schreiben     # dazu ausgabe/bauplaene/<name>.json
# ansehen: npm run spielen, dann /?bauplan=<name> (nur im Entwicklungsserver)
node werkzeug/lerner.mjs <name> durchkommer --bestweg 2 --bauplan --url <server>   # Bestweg über den Bauplan
SPIEL_URL=<server> node werkzeug/bauplan-pruefen.mjs --browser                     # Bestwege über die Prüfseite
node werkzeug/bauplan-einheit.mjs                 # Leser mit bösen Eingaben, Regeln des Levelmakers
```

Wer einem Level eine neue Tabelle gibt, beschreibt sie auch im Schema von `bauplan.ts` (`TABELLEN`).
Sonst lehnt der Leser das Level ab, und `bauplan-pruefen.mjs` wird rot.

### Alles, was ein Level hat, kann auch der Levelmaker

Entscheidung des Betreibers ([ADR 0097](../decisions/0097-alle-elemente-im-levelmaker.md)): Jedes
Element, das in einem eingebauten Level vorkommt, gibt es auch als Baustein im Levelmaker. **Eine neue
Mechanik ist erst fertig, wenn ein Kind sie im Levelmaker bauen kann.** Dazu gehören:

1. ein Eintrag in `TEIL_ARTEN` (`src/logik/levelmaker-teile.ts`): Wort, Reiter, Kartenbild aus den
   vorhandenen Sprites, wenige feste Stufen statt Zahlen, Raster, höchstens wie viele, was er an Wasser
   oder Hügel mitbringt, und die Einträge, die er in die Tabellen schreibt;
2. ein Bild für den Editor in `Z` (dieselbe Datei): Es ist die Fläche zum Radieren und erneuten Antippen
   und das Bild, solange keine Klasse des Spiels die Tabelle malt. Malt eine Klasse sie (Dorf, Markt, Hafen,
   Meer, Bosseln, Moor, Stellen zu zweit), gehört die Tabelle in `SPIEL_TABELLEN`
   (`src/spiel/levelmaker-spielbild.ts`); dann zeigt die Bauansicht genau die Zeichnung des Spiels
   ([ADR 0098](../decisions/0098-spielbild-im-levelmaker.md));
3. Live-Regeln ohne falsches Rot: Was in einem eingebauten Level steht, darf im Levelmaker nicht rot werden.
   Eine Tabelle ohne Werkzeug steht mit Begründung in `GRUND_TABELLEN` (heute nur `AUSNAHMEN`);
4. ein Sprite, das nur eine Kulisse lädt, in `PAKET_JE_TABELLE` (`src/logik/level-liste.ts`).

```bash
node werkzeug/levelmaker-alle-pruefen.mjs                    # jede Tabelle hat ein Werkzeug, jeder Baustein rechnet
SPIEL_URL=<server> node werkzeug/levelmaker-alle-pruefen.mjs --browser --port <p>   # Beispiel je Baustein, angetippt
```

Die erste Zeile läuft in der CI und wird rot, sobald eine Tabelle im Schema oder in einem eingebauten
Level kein Werkzeug hat. Die zweite öffnet zuerst jedes eingebaute Level im Levelmaker (nur im
Entwicklungsbau, Knopf „Eingebaut (DEV)“) und sichert es unverändert mit derselben Prüfsumme; dann baut
sie je Baustein ein kleines Beispiel mit dem Finger, probiert es und lässt die Prüfseite den Lauf
zweimal bitgleich nachspielen. Jedes Beispiel muss ins Ziel kommen, auch zu zweit. Wo es dafür eine
abgestimmte Folge beider Spieler braucht (Räuberleiter, Doppelpass, Schleusenkammer, Sackaufzug, Tür
mit Riegel), steht sie fest in `probe/levelmaker-zuzweit.json`, zusammen mit der Prüfsumme des
Beispiellevels; dabei muss die Stelle benutzt sein (Tor offen, Kammer unten), nicht umgangen. Die
Regie dazu steht in `werkzeug/regie/levelmaker.mjs`. Wer einen dieser Bausteine ändert, nimmt die
Folge neu auf:

```bash
SPIEL_URL=<server> node werkzeug/levelmaker-alle-pruefen.mjs --browser --port <p> --ohne-eingebaut --nur <werkzeug> --regie
```

Ein neuer Baustein zu zweit, den die einfache Folge nicht schafft, bekommt dort eine Regie.

### Wie weit ein Wolf springt

`src/logik/sprung-huelle.ts` rechnet einen Sprung Schritt für Schritt wie das Spiel nach. Die Regeln
lesen die Weiten aus `sprung-tabelle.ts`; nach einer Änderung an `werte.ts` wird sie neu geschrieben
(`node werkzeug/sprung-tabelle.mjs --schreiben`) und im Spiel nachgeprüft
(`SPIEL_URL=<server> node werkzeug/sprung-huelle-pruefen.mjs`). Größte Lücke in Kacheln, die in jeder
Phase des Anlaufs gelingt:

| Höhenunterschied | −2 | −1 | 0 | +1 | +2 | +3 |
|---|---|---|---|---|---|---|
| mit Anlauf | 8,71 | 8,25 | 7,81 | 7,35 | 6,46 | 4,83 |
| aus dem Stand | 6,58 | 6,13 | 5,69 | 5,23 | 4,50 | 3,29 |

Sprunghöhe allein 3,08 Kacheln, mit Räuberleiter zu zweit 5,41.
