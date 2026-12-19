# Erkenntnisse des Lerners: probe · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-sammler.json`, Stand des Archivs 2026-12-19T17:33:17 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 295,54** (Zelle `291|21|l|26|3`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 72 (Tor braucht 26, dazu 5 getretene Bälle — hier 26) — Zielweg 3414 Bilder = 56,9 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 7354 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 140–148 (1,04) · 2. Kanal 262–278 (0,78) · 3. Kanal 15–24 (0,69) |
| Gesammelt | höchstens **26 von 26 Bällen** (bei Kachel 295,6); lückenlos bis Kachel **295,6** (26 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | **keiner — Platin** |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 249,3 unten (in 32,6 % der Zellen dahinter) · 270,63 (in 46,7 % der Zellen dahinter) · 250,65 oben (in 68,1 % der Zellen dahinter) |
| Sitzungen | 2: #1 frisch, 11136 Versuche in 8 min · #2 aus Archiv, 14888 Versuche in 12 min |
| Stichproben „geladen = am Stück" | 18 gut, 0 schlecht |
| Umfang | 26024 Versuche, 20261 Zellen, 5000 Ereignisse plus 11719 verdichtete |
| Seit dem letzten Bericht | nicht vergleichbar (Archiv neu begonnen) |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **26 im Pokal** und **5 getretenen Bällen** auf (`GRENZEN` in `level-probe.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 278): 541 Zellen, nach getretenen Bällen 23: 154, 24: 121, 25: 121, 26: 145.
- **Woher der Pokal auf dem Zielweg kam** (59 Archivzellen auf dem Weg, 3414 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 4,7 | 30 | 0 → 1 | 0 |
| 14,2 | 108 | 1 → 2 | 0 |
| 20,8 | 222 | 2 → 4 | 0 |
| 37 | 384 | 4 → 18 | 0 |
| 39,6 | 402 | 18 → 19 | 0 |
| 50,7 | 486 | 19 → 20 | 0 |
| 59,4 | 582 | 20 → 21 | 0 |
| 66,5 | 630 | 21 → 22 | 0 |
| 86,5 | 846 | 22 → 28 | 0 |
| 105,5 | 978 | 28 → 29 | 0 |
| 107,1 | 1032 | 29 → 30 | 0 |
| 157,2 | 1848 | 30 → 43 | 0 |
| 169,6 | 2160 | 43 → 44 | 0 |
| 183,9 | 2316 | 44 → 58 | 0 |
| 248,8 | 3036 | 58 → 76 | 1 |
| 256,3 | 3144 | 76 → 71 | 2 |
| 280,3 | 3312 | 71 → 72 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 544× | 13 | **0,69** (544 in 788) | GUT 317 ms | — |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 473× | 27 | **0,61** (474 in 780) | keine Hürde | — |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 555× | 22 | **0,34** (555 in 1616) | LASCH 417 ms | — |
| Kante bei 82 | 79–82,5 | ja | — | 4 | **0** (0 in 268) | — | — |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 49× | 20 | **0,02** (49 in 2000) | keine Hürde | — |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 1117× | 8 | **1,04** (1117 in 1076) | GUT 183 ms | — |
| Niedriger Steg 155–161 | 154–161 | ja | Wand (steckt) 9× | 6 | **0,02** (12 in 776) | — | — |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 2× | 8 | **0,01** (4 in 496) | — | — |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 474× | 10 | **0,53** (474 in 896) | LASCH 650 ms | — |
| Häufung 184–192 (Fuchs 196) | 184–192 | ja | ins Wasser (Tod) 298× | 25 | **0,65** (301 in 460) | LASCH 650 ms | neu |
| Häufung 196–212 (Fuchs 196, Keiler 205) | 196–212 | ja | dritter Treffer (Tod) 33× | 22 | **0,03** (33 in 1280) | — | neu |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 647× | 12 | **0,46** (647 in 1412) | GUT 317 ms | — |
| Kante bei 240 | 237–240,5 | ja | Wand (steckt) 27× | 3 | **0,05** (27 in 548) | — | — |
| Häufung 244–248 (Fuchs 249,5, Fuchs 257,8) | 244–248 | ja | dritter Treffer (Tod) 21× | 10 | **0,03** (35 in 1120) | — | neu |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 42× | 19 | **0,04** (56 in 1376) | — | — |
| Häufung 252–256 (Fuchs 249,5, Fuchs 257,8) | 252–256 | ja | dritter Treffer (Tod) 30× | 24 | **0,03** (30 in 1056) | — | neu |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 531× | 18 | **0,78** (531 in 684) | GUT 267 ms | — |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 544×
- **Treffer:** Ball flach 8×
- **Lösungen:** 13 verschiedene
  - Boden → Höhe 13 *(139 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 21,5 *(72 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(51 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-gross 18,6 → pfahl 21,5 *(16 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden → Höhe 13 → pfahl 21,5 → Höhe 13 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - dalben 16,3 *(7 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → Höhe 13 → pfahl 21,5 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - pfahl 21,5 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - buelte-gross 18,6 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - buelte-gross 18,6 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Höhe 13 → buelte-gross 18,6 → dalben 16,3 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → Höhe 13 → buelte-gross 18,6 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 788× gewählt in 719 Zellen, 544 Fehlschläge, 10 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** —

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 473×, dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 36×, Fuchs 33×, Ball als Flanke 3×
- **Lösungen:** 27 verschiedene
  - ohne Tritt in der Stelle *(138 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torfsode 38,3 *(29 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,1 → Höhe 12,4 → torfsode 38,3 *(21 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,1 → Höhe 12,4 *(19 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 10,3 *(16 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 *(8 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,7 → Höhe 9,7 → Höhe 11,3 → torfsode 38,3 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - torf-3 30,4 *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 8,5 → Höhe 10,1 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,4 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,3 → Höhe 12,9 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,1 → Höhe 10,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,6 → Höhe 9,3 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,6 → Höhe 9,3 → Boden → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 9,7 → Höhe 11,6 → torfsode 38,3 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,7 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 → torfsode 38,3 *(2 Zellen dahinter, Tasten: Schießen)*
  - Höhe 10 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → torf-3 30,4 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,2 *(1 Zelle dahinter, Tasten: Springen)*
  - torfsode 38,3 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 8,6 → Höhe 9,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,9 *(1 Zelle dahinter, Tasten: Schießen)*
  - Höhe 11,1 → Höhe 12,4 → Höhe 13 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 780× gewählt in 795 Zellen, 474 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** —

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 1 Tritt (seerose)*

- **Grund:** ins Wasser (Tod) 555×
- **Lösungen:** 22 verschiedene
  - Klappbruecke → Höhe 12,5 *(46 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Klappbruecke → Höhe 12,5 → Kahn *(37 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(34 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Kahn *(25 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Klappbruecke → Höhe 12,5 → Höhe 12,1 *(18 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12 → Kahn *(14 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → seerose 63 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke → seerose 63 → Kahn *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 13,2 → Kahn *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Kahn *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Boden *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Klappbruecke *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 → Kahn → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,1 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,2 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Klappbruecke → Kahn → Höhe 12,5 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 12 *(2 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Klappbruecke → Höhe 12,5 → Kahn → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke → Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 12,1 → Kahn *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke → Höhe 12,5 → Höhe 12,1 → Kahn *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1616× gewählt in 1387 Zellen, 555 Fehlschläge, 568 Versuche bzw. 28 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 73,77–76 LASCH 417 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** —
- **Treffer:** Ball flach 43×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(118 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torf-1 78,5 *(20 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 10 → torf-1 78,5 *(8 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 268× gewählt in 199 Zellen, 0 Fehlschläge, 545 Versuche bzw. 31 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 49×
- **Lösungen:** 20 verschiedene
  - Höhe 10,3 → seerose 106,5 *(61 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(37 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 9,6 → bohlen-kurz 97 → bohlen-kurz 102,5 *(35 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 9,6 → bohlen-kurz 97 *(13 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 → bohlen-kurz 97 → bohlen-kurz 102,5 *(9 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,3 → seerose 106,5 → bohlen-kurz 108 *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 10 → bohlen-kurz 97 *(4 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 9,6 → Höhe 10,1 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 97 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - bohlen-kurz 97 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,3 → bohlen-kurz 108 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück)*
  - bohlen-kurz 102,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Kante 82 → Höhe 9,7 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 9,2 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2000× gewählt in 1173 Zellen, 49 Fehlschläge, 1213 Versuche bzw. 50 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** —

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 1117×
- **Treffer:** Ball als Flanke 1×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(213 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - buelte-klein 145 *(19 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 13 *(16 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 12,9 *(16 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - pfahl 142,5 *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,3 *(6 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - pfahl 142,5 → buelte-klein 145 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,4 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1076× gewählt in 617 Zellen, 1117 Fehlschläge, 848 Versuche bzw. 31 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** —

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 9×, Decke (steckt) 2×, dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 79×, Fuchs 5×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(173 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(90 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Steg oben → Boden *(79 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 8,8 → Steg oben *(7 Zellen dahinter, Tasten: Schießen, Springen)*
  - Steg oben → Boden → Steg oben *(6 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 776× gewählt in 469 Zellen, 12 Fehlschläge, 1287 Versuche bzw. 48 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 2×, Wand (steckt) 2×
- **Treffer:** Fuchs 31×, Ball als Flanke 3×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(185 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 8,8 *(26 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 10 *(7 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 8,8 → heuballen 162 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Boden → Höhe 10 *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 10,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,1 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 10,5 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 496× gewählt in 357 Zellen, 4 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 474×
- **Treffer:** Ball flach 23×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(125 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - seerose 180,5 *(25 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,4 *(24 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 *(11 Zellen dahinter, Tasten: Zurück, Schießen, Ducken, Springen)*
  - pfahl 183 *(5 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 183 → Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Kante 164 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kante 164 → seerose 180,5 → pfahl 183 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - seerose 180,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 896× gewählt in 910 Zellen, 474 Fehlschläge, 467 Versuche bzw. 21 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Häufung 184–192 (Fuchs 196)

*Kachel 184–192 · Revier von Fuchs 196*

- **Grund:** ins Wasser (Tod) 298×, dritter Treffer (Tod) 3×
- **Treffer:** Fuchs 142×, Ball flach 115×
- **Lösungen:** 25 verschiedene
  - ohne Tritt in der Stelle *(118 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(23 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden → baumstumpf 190 *(20 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12 *(13 Zellen dahinter, Tasten: Springen, Zurück)*
  - baumstumpf 190 *(9 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 10,8 *(9 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 13 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,4 *(7 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden → Höhe 11,1 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,8 → Höhe 11,3 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 13 → Boden *(4 Zellen dahinter, Tasten: Ducken, Springen)*
  - Boden → Höhe 11,6 *(3 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 10,3 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,5 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Boden → Höhe 12 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 10,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → baumstumpf 190 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,6 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 12,5 → Höhe 12 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,4 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,1 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 10,8 → baumstumpf 190 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,5 → Höhe 12,6 *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 460× gewählt in 564 Zellen, 301 Fehlschläge, 1759 Versuche bzw. 72 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 183,77–186 LASCH 650 ms
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 196–212 (Fuchs 196, Keiler 205)

*Kachel 196–212 · Revier von Fuchs 196 und Keiler 205*

- **Grund:** dritter Treffer (Tod) 33×
- **Treffer:** Keiler 363×, Ball als Flanke 138×
- **Lösungen:** 22 verschiedene
  - ohne Tritt in der Stelle *(56 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 10,6 → Höhe 10,7 *(20 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 11,3 → Höhe 12,7 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,3 *(18 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 11,6 → Höhe 12,1 *(7 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,3 → Boden *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - heuballen 205 *(5 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,8 → heuballen-stapel 208,5 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 → heuballen-stapel 208,5 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,8 → Boden *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 10,8 → Höhe 11,6 → Höhe 10 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,8 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,8 → Boden → heuballen-stapel 208,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,6 → Höhe 12,1 → Boden → heuballen 205 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,8 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 11,3 → Höhe 12,7 → heuballen 205 → Boden *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 → Höhe 11,2 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,3 → Höhe 12,7 → Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1280× gewählt in 1182 Zellen, 33 Fehlschläge, 2040 Versuche bzw. 8 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 647×
- **Treffer:** Ball als Flanke 24×
- **Lösungen:** 12 verschiedene
  - ohne Tritt in der Stelle *(207 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - pfahl 215,5 → pfahl 228 → torfsode 230,5 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 225,5 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - torfsode 230,5 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → pfahl 228 *(4 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - pfahl 220,5 *(4 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - seerose 225,5 → pfahl 228 → Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 215,5 *(3 Zellen dahinter, Tasten: Springen)*
  - pfahl 228 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 → Höhe 12,9 → buelte-klein 223 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 220,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - pfahl 228 → torfsode 230,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1412× gewählt in 849 Zellen, 647 Fehlschläge, 266 Versuche bzw. 16 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 27×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(161 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 8,8 *(18 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - heuballen-stapel 236,7 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 548× gewählt in 324 Zellen, 27 Fehlschläge, 150 Versuche bzw. 7 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Häufung 244–248 (Fuchs 249,5, Fuchs 257,8)

*Kachel 244–248 · Revier von Fuchs 249,5 und Fuchs 257,8*

- **Grund:** dritter Treffer (Tod) 21×, Wand (steckt) 7×, Decke (steckt) 7×
- **Treffer:** Ball flach 290×, Fuchs 50×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(208 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Kante 240 *(26 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Kante 240 → Höhe 8,2 *(13 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(8 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Steg oben *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 8,8 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,1 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Steg oben → Boden *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Kante 240 → Steg oben *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,2 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1120× gewählt in 481 Zellen, 35 Fehlschläge, 133 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 42×, Wand (steckt) 7×, Decke (steckt) 7×
- **Treffer:** Ball flach 270×, Fuchs 157×
- **Lösungen:** 19 verschiedene
  - ohne Tritt in der Stelle *(227 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(51 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 7,9 *(40 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 7,8 *(33 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(20 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 8,5 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 7 → Höhe 7,6 → Steg oben *(18 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 7,9 → Steg oben *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 7,2 *(7 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 7,3 → Höhe 8,3 → Steg oben *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 7,3 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,2 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 7 *(4 Zellen dahinter, Tasten: Zurück)*
  - Höhe 7,5 *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 7,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,1 → Höhe 8,2 *(2 Zellen dahinter, Tasten: Schießen)*
  - Höhe 7,9 → Höhe 7,1 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,7 → Steg oben *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 7,2 → Höhe 7,9 *(1 Zelle dahinter, Tasten: Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1376× gewählt in 613 Zellen, 56 Fehlschläge, 667 Versuche bzw. 29 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Häufung 252–256 (Fuchs 249,5, Fuchs 257,8)

*Kachel 252–256 · Revier von Fuchs 249,5 und Fuchs 257,8*

- **Grund:** dritter Treffer (Tod) 30×
- **Treffer:** Fuchs 89×, Ball flach 9×, Ball als Flanke 8×
- **Lösungen:** 24 verschiedene
  - ohne Tritt in der Stelle *(154 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 8,8 *(30 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - heuballen 255,9 *(29 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 11,5 *(23 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 9,8 → Höhe 11,1 → Boden *(20 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Höhe 8,8 → heuballen 255,9 → Höhe 12,2 → Boden *(14 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,2 → Höhe 11,8 → Boden *(10 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,1 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9,8 → Höhe 11,1 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - heuballen 255,9 → Boden *(4 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 9,1 → Höhe 11,2 *(3 Zellen dahinter, Tasten: Schießen)*
  - Höhe 8,8 → heuballen 255,9 → Höhe 12,2 → Boden → Höhe 11,4 *(3 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 9,8 → Höhe 11,3 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,8 → Boden *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,4 → Höhe 12,3 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 8,4 *(2 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 8,1 → Höhe 9,3 → Höhe 11,2 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,1 → Höhe 9,3 → Höhe 11,2 → Höhe 11,8 *(2 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 8 → Höhe 11,4 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 9,1 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,1 → Höhe 11,8 → Boden *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 7,7 *(1 Zelle dahinter, Tasten: Springen)*
  - heuballen 255,9 → Höhe 8,8 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 9,8 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1056× gewählt in 615 Zellen, 30 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 531×
- **Lösungen:** 18 verschiedene
  - ohne Tritt in der Stelle *(38 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 270 → pfahl 273 *(13 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,6 *(10 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 270 → Höhe 13,2 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - seerose 270 → pfahl 273 → torfsode 276 → Höhe 12,9 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,4 → buelte-gross 267 → seerose 270 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - torflore 258,4 → Höhe 12,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - torflore 258,4 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,5 → seerose 270 → torfsode 276 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - buelte-gross 267 → pfahl 273 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → pfahl 264 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,5 → seerose 270 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen)*
  - seerose 270 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - torfsode 276 *(1 Zelle dahinter, Tasten: Springen)*
  - seerose 270 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13,2 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 684× gewählt in 1080 Zellen, 531 Fehlschläge, 3131 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 262–264 LASCH 700 ms · 264,77–267 GUT 342 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
- **Veränderung:** —

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-19T17:33:17","versuche":26024,"beispiel":false,"bestwert":295.54,"stellen":{"kanal-15-24":{"durch":true,"loesungen":13,"fehlschlaege":544,"gewaehlt":788},"kanal-36-41":{"durch":true,"loesungen":27,"fehlschlaege":474,"gewaehlt":780},"kanal-56-77":{"durch":true,"loesungen":22,"fehlschlaege":555,"gewaehlt":1616},"kante-82":{"durch":true,"loesungen":4,"fehlschlaege":0,"gewaehlt":268},"kanal-95-113":{"durch":true,"loesungen":20,"fehlschlaege":49,"gewaehlt":2000},"kanal-140-148":{"durch":true,"loesungen":8,"fehlschlaege":1117,"gewaehlt":1076},"steg-155-161":{"durch":true,"loesungen":6,"fehlschlaege":12,"gewaehlt":776},"kante-164":{"durch":true,"loesungen":8,"fehlschlaege":4,"gewaehlt":496},"kanal-178-186":{"durch":true,"loesungen":10,"fehlschlaege":474,"gewaehlt":896},"haeufung-184-192":{"durch":true,"loesungen":25,"fehlschlaege":301,"gewaehlt":460},"haeufung-196-212":{"durch":true,"loesungen":22,"fehlschlaege":33,"gewaehlt":1280},"kanal-214-232":{"durch":true,"loesungen":12,"fehlschlaege":647,"gewaehlt":1412},"kante-240":{"durch":true,"loesungen":3,"fehlschlaege":27,"gewaehlt":548},"haeufung-244-248":{"durch":true,"loesungen":10,"fehlschlaege":35,"gewaehlt":1120},"steg-247-252":{"durch":true,"loesungen":19,"fehlschlaege":56,"gewaehlt":1376},"haeufung-252-256":{"durch":true,"loesungen":24,"fehlschlaege":30,"gewaehlt":1056},"kanal-262-278":{"durch":true,"loesungen":18,"fehlschlaege":531,"gewaehlt":684}}}
-->
