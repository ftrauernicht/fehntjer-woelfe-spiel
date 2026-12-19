# Erkenntnisse des Lerners: probe · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-sammler.json`, Stand des Archivs 2026-12-19T17:15:55 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 295,55** (Zelle `283|25|l|23|3`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 80 (Tor braucht 26, dazu 5 getretene Bälle — hier 23) — Zielweg 2991 Bilder = 49,9 s Spielzeit, nachgespielt 2026-12-19T17:08:04 |
| Gründe „unbekannt" | 0 von 24847 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 140–148 (0,93) · 2. Kanal 262–278 (0,68) · 3. Kanal 36–41 (0,58) |
| Gesammelt | höchstens **24 von 26 Bällen** (bei Kachel 276,2); lückenlos bis Kachel **156,6** (18 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | Ball 156,65 unten · Ball 173,15 · Ball 249,3 unten |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 156,65 unten (in 4,3 % der Zellen dahinter) · 249,3 unten (in 35,7 % der Zellen dahinter) · 250,65 oben (in 48,8 % der Zellen dahinter) |
| Sitzungen | 3: #1 frisch, 11004 Versuche in 8 min · #2 aus Archiv, 49524 Versuche in 60 min · #3 aus Archiv, 2332 Versuche in 8 min |
| Stichproben „geladen = am Stück" | 73 gut, 0 schlecht |
| Umfang | 62860 Versuche, 38771 Zellen, 5000 Ereignisse plus 41223 verdichtete |
| Seit dem letzten Bericht | Bestwert 295,55 → 295,55, Versuche 60528 → 62860, Stand vorher 2026-12-19T15:41:52 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **26 im Pokal** und **5 getretenen Bällen** auf (`TOR_BRAUCHT`, `TOR_BAELLE`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 278): 2713 Zellen, nach getretenen Bällen 13: 52, 14: 7, 15: 252, 16: 281, 17: 289, 18: 387, 19: 359, 20: 289, 21: 288, 22: 284, 23: 225.
- **Woher der Pokal auf dem Zielweg kam** (54 Archivzellen auf dem Weg, 2991 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 6,7 | 36 | 0 → 1 | 0 |
| 11,2 | 66 | 1 → 2 | 0 |
| 21 | 132 | 2 → 4 | 0 |
| 31,6 | 372 | 4 → 10 | 1 |
| 69,1 | 792 | 10 → 18 | 1 |
| 84,9 | 918 | 18 → 24 | 1 |
| 112,9 | 1248 | 24 → 26 | 1 |
| 129,1 | 1416 | 26 → 34 | 1 |
| 132 | 1440 | 34 → 35 | 1 |
| 271,8 | 2832 | 35 → 80 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 116× | 13 | **0,41** (116 in 280) | GUT 317 ms | Lösungen 12 → 13; Fehlschläge +20 |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 268× | 15 | **0,58** (295 in 508) | keine Hürde | Fehlschläge +23 |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 837× | 12 | **0,47** (837 in 1776) | LASCH 417 ms | Lösungen 13 → 12; Fehlschläge +34 |
| Kante bei 82 | 79–82,5 | ja | dritter Treffer (Tod) 1× | 5 | **0,01** (2 in 344) | — | unverändert |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 81× | 31 | **0,03** (83 in 2772) | keine Hürde | Lösungen 33 → 31; Fehlschläge +1 |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 1789× | 14 | **0,93** (1793 in 1928) | GUT 183 ms | Fehlschläge +71 |
| Niedriger Steg 155–161 | 154–161 | ja | dritter Treffer (Tod) 42× | 6 | **0,06** (75 in 1268) | — | Fehlschläge +1 |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 53× | 16 | **0,06** (54 in 884) | — | Lösungen 17 → 16 |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 1440× | 13 | **0,53** (1440 in 2712) | LASCH 650 ms | Lösungen 14 → 13; Fehlschläge +38 |
| Häufung 192–212 (Fuchs 196, Keiler 205) | 192–212 | ja | dritter Treffer (Tod) 1358× | 74 | **0,19** (1359 in 7184) | — | Lösungen 78 → 74; Fehlschläge +16 |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 2328× | 37 | **0,47** (2357 in 5064) | GUT 317 ms | Lösungen 35 → 37; Fehlschläge +134 |
| Kante bei 240 | 237–240,5 | ja | Wand (steckt) 60× | 4 | **0,04** (60 in 1356) | — | Lösungen 5 → 4; Fehlschläge +7 |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 504× | 47 | **0,19** (536 in 2760) | — | Lösungen 45 → 47; Fehlschläge +19 |
| Häufung 252–260 (Fuchs 249,5, Fuchs 257,8) | 252–260 | ja | dritter Treffer (Tod) 809× | 65 | **0,19** (811 in 4292) | — | Lösungen 60 → 65; Fehlschläge +21 |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 4251× | 42 | **0,68** (4254 in 6292) | GUT 267 ms | Lösungen 41 → 42; Fehlschläge +87 |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 116×
- **Lösungen:** 13 verschiedene
  - pfahl 21,5 *(65 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - buelte-gross 18,6 *(51 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(23 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - ohne Tritt in der Stelle *(19 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → pfahl 21,5 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 → pfahl 21,5 *(4 Zellen dahinter, Tasten: Springen)*
  - buelte-gross 18,6 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-gross 18,6 → pfahl 21,5 → buelte-gross 18,6 → pfahl 21,5 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Höhe 11,8 → buelte-gross 18,6 *(2 Zellen dahinter, Tasten: Springen)*
  - buelte-gross 18,6 → pfahl 21,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → dalben 16,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: nur laufen)*
  - pfahl 21,5 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 280× gewählt in 300 Zellen, 116 Fehlschläge, 30 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** Lösungen 12 → 13; Fehlschläge +20

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 268×, dritter Treffer (Tod) 27×
- **Treffer:** Fuchs 46×, Ball als Flanke 1×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(129 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torf-3 30,4 *(33 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torfsode 38,3 *(16 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - torf-3 30,4 → torfsode 38,3 *(11 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 10,3 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,7 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,1 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,4 → Höhe 10,8 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 8,4 → Höhe 10,8 → Höhe 13 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 9,6 → Höhe 10,5 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 9,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,1 → Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,9 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 508× gewählt in 574 Zellen, 295 Fehlschläge, 90 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** Fehlschläge +23

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 1 Tritt (seerose)*

- **Grund:** ins Wasser (Tod) 837×
- **Lösungen:** 12 verschiedene
  - ohne Tritt in der Stelle *(96 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kahn *(49 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Klappbruecke → Kahn *(38 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,1 *(17 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Klappbruecke *(11 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Klappbruecke → Höhe 12,5 → Kahn *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Klappbruecke → seerose 63 *(5 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12,1 → Kahn *(4 Zellen dahinter, Tasten: Ducken, Springen)*
  - Klappbruecke → Höhe 13 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Klappbruecke → Höhe 12,2 *(4 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13 *(4 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13 → Klappbruecke → Höhe 12,2 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1776× gewählt in 1597 Zellen, 837 Fehlschläge, 441 Versuche bzw. 19 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 73,77–76 LASCH 417 ms · 1 Lücke ohne Hürde
- **Veränderung:** Lösungen 13 → 12; Fehlschläge +34

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 1×, Wand (steckt) 1×
- **Treffer:** Ball flach 61×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(172 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torf-1 78,5 *(6 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,4 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 → torf-1 78,5 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 344× gewählt in 256 Zellen, 2 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 81×, Wand (steckt) 2×
- **Treffer:** Ball flach 3×, Ball als Flanke 1×
- **Lösungen:** 31 verschiedene
  - ohne Tritt in der Stelle *(95 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kante 82 → bohlen-kurz 102,5 → bohlen-kurz 108 *(17 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Kante 82 → Höhe 10 → bohlen-kurz 97 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 9,9 → bohlen-kurz 108 *(16 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 106,5 → bohlen-kurz 108 *(16 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - seerose 106,5 *(16 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Kante 82 → bohlen-kurz 108 *(15 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kante 82 *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 9,9 *(9 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - bohlen-kurz 97 *(9 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - bohlen-kurz 97 → bohlen-kurz 108 *(9 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 8,6 → Höhe 8,5 → Höhe 9,1 → bohlen-kurz 97 *(9 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Kante 82 → Höhe 10 → bohlen-kurz 108 *(8 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 *(8 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Kante 82 → seerose 106,5 *(5 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → bohlen-kurz 108 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Kante 82 → bohlen-kurz 102,5 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,9 → bohlen-kurz 102,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 96,5 *(3 Zellen dahinter, Tasten: Springen)*
  - Kante 82 → bohlen-kurz 97 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kante 82 → Höhe 10 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,4 *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - bohlen-kurz 102,5 → bohlen-kurz 108 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - bohlen-kurz 102,5 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Kante 82 → Höhe 10 → bohlen-kurz 97 → bohlen-kurz 102,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kante 82 → Höhe 10 → bohlen-kurz 108 → torfsode 111 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,6 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → torfsode 111 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - torfsode 111 *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2772× gewählt in 1724 Zellen, 83 Fehlschläge, 192 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** Lösungen 33 → 31; Fehlschläge +1

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 1789×, dritter Treffer (Tod) 4×
- **Treffer:** Ball als Flanke 26×
- **Lösungen:** 14 verschiedene
  - ohne Tritt in der Stelle *(240 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(21 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 12,9 *(19 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 13 *(13 Zellen dahinter, Tasten: Zurück, Springen)*
  - buelte-klein 145 *(13 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden → Höhe 12,9 *(7 Zellen dahinter, Tasten: Springen, Zurück)*
  - pfahl 142,5 → buelte-klein 145 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 12,9 → buelte-klein 145 *(4 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 142,5 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden → Höhe 12,3 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 13 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Boden → Höhe 12,5 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - buelte-klein 145 → Höhe 13 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden → pfahl 142,5 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1928× gewählt in 946 Zellen, 1793 Fehlschläge, 727 Versuche bzw. 31 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** Fehlschläge +71

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 42×, Wand (steckt) 22×, Decke (steckt) 11×
- **Treffer:** Ball flach 153×, Fuchs 52×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(396 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Steg oben *(91 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(53 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 8,8 *(8 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 8,2 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,3 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1268× gewählt in 739 Zellen, 75 Fehlschläge, 664 Versuche bzw. 26 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +1

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 53×, Wand (steckt) 1×
- **Treffer:** Fuchs 154×, Ball als Flanke 28×
- **Lösungen:** 16 verschiedene
  - ohne Tritt in der Stelle *(238 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,2 → Höhe 11,1 *(18 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 10,3 *(11 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 10,2 *(9 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 11,3 → Höhe 11,5 *(5 Zellen dahinter, Tasten: Springen, Ducken)*
  - Boden → Höhe 11,8 *(4 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 9,5 *(3 Zellen dahinter, Tasten: Springen)*
  - heuballen 162 *(2 Zellen dahinter, Tasten: Springen)*
  - Boden *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,3 → Höhe 11 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 8,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,8 → Höhe 11,7 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10,2 → Höhe 11,1 → heuballen 162 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 10 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 884× gewählt in 550 Zellen, 54 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 17 → 16

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 1440×
- **Treffer:** Ball flach 20×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(289 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Kante 164 → seerose 180,5 *(35 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - seerose 180,5 *(34 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,4 *(21 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Kante 164 *(19 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 10 *(16 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 183 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Kante 164 → Höhe 10 *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 13 *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Kante 164 → Höhe 13 *(4 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 11,9 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Kante 164 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2712× gewählt in 1839 Zellen, 1440 Fehlschläge, 79 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** Lösungen 14 → 13; Fehlschläge +38

### Häufung 192–212 (Fuchs 196, Keiler 205)

*Kachel 192–212 · Revier von Fuchs 196 und Keiler 205*

- **Grund:** dritter Treffer (Tod) 1358×, Wand (steckt) 1×
- **Treffer:** Keiler 2335×, Ball als Flanke 1093×, Fuchs 840×, +1 weitere
- **Lösungen:** 74 verschiedene
  - ohne Tritt in der Stelle *(117 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen 205 → heuballen-stapel 208,5 *(25 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 10,8 → buelte-gross 194 *(21 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - buelte-gross 194 → Höhe 11,1 → heuballen-stapel 208,5 *(20 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-gross 194 → Höhe 11,8 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,8 → Höhe 11,3 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-gross 194 → Höhe 11,1 *(18 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden → Höhe 12 → heuballen-stapel 208,5 *(17 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,4 → Höhe 10,2 → Höhe 10,3 → heuballen-stapel 208,5 *(16 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,4 → Höhe 12 *(16 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,8 → heuballen 205 *(14 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,4 → Höhe 12 → Höhe 9,9 *(14 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,6 *(13 Zellen dahinter, Tasten: Springen, Zurück)*
  - heuballen-stapel 208,5 → Höhe 10,7 *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,8 → buelte-gross 194 → Höhe 10,9 *(12 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 10,8 → heuballen 205 → heuballen-stapel 208,5 *(11 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 10,6 *(11 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(10 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden → Höhe 10,2 → Höhe 9,7 → Höhe 9,4 *(10 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,4 → Höhe 12 → heuballen 205 *(10 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,3 *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 10,2 → Höhe 10,6 → Höhe 11,2 → Höhe 12,2 *(9 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 11,4 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - heuballen 205 *(7 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,4 → Höhe 11,1 → Höhe 12,4 → Boden *(7 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,3 *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 10,8 → Höhe 11,3 → Boden *(7 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,2 → Höhe 9 *(7 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Boden → Höhe 10,2 *(6 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,6 → Boden *(6 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - heuballen-stapel 208,5 *(5 Zellen dahinter, Tasten: Springen)*
  - Boden → heuballen 205 *(5 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,4 → Höhe 12 → heuballen-stapel 208,5 → Höhe 10,7 *(5 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → Höhe 10 *(5 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,5 → Höhe 11,3 → Höhe 11,8 → Boden → Höhe 11,4 *(5 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - buelte-gross 194 → Boden → heuballen-stapel 208,5 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 → heuballen-stapel 208,5 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,8 → buelte-gross 194 → heuballen-stapel 208,5 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,2 → Höhe 10,6 → Höhe 11,2 → Höhe 12,2 → heuballen-stapel 208,5 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 11,8 → Boden → Höhe 11,4 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,4 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - buelte-gross 194 → Höhe 11,1 → heuballen-stapel 208,5 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,2 → Höhe 10,6 → Höhe 11,2 → Höhe 12,2 → heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Boden → Höhe 10,9 → heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10,2 → Höhe 10,6 → Höhe 10 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,4 → Höhe 12 → heuballen 205 → Boden *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,8 → buelte-gross 194 → Höhe 10,2 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,8 → buelte-gross 194 → Höhe 10,4 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,2 → Höhe 9 → Höhe 9,4 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 10,2 → Höhe 10,6 → Höhe 11,2 → Höhe 12,2 → Höhe 11,1 *(2 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 11,5 → Boden → Höhe 10,7 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - buelte-gross 194 → Boden → Höhe 11,5 → Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen, Zurück, Ducken)*
  - buelte-gross 194 → Boden → Höhe 11,5 → Höhe 12,3 → heuballen-stapel 208,5 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - heuballen 205 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,3 → Höhe 11,9 → Boden → heuballen-stapel 208,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,2 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,4 → Höhe 10,8 → Höhe 11,8 → Boden *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,2 → Höhe 10,6 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 10,1 → Höhe 10,9 *(1 Zelle dahinter, Tasten: Ducken, Springen, Zurück)*
  - Boden → Höhe 12 → heuballen-stapel 208,5 → Höhe 10,7 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,1 → Höhe 11,4 → heuballen 205 *(1 Zelle dahinter, Tasten: Ducken, Schießen, Springen)*
  - Höhe 10,1 → Höhe 10,9 → Höhe 10,6 *(1 Zelle dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 11,4 → Höhe 12 → heuballen 205 → Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,2 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,2 → heuballen 205 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,5 → Höhe 11,8 → heuballen 205 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken)*
  - heuballen 205 → heuballen-stapel 208,5 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 10,8 → Höhe 11,3 → Boden → heuballen-stapel 208,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,8 → buelte-gross 194 → Boden *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken)*
  - Boden → heuballen-stapel 208,5 *(1 Zelle dahinter, Tasten: Springen)*
  - heuballen 205 → Höhe 10,9 → heuballen 205 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 7184× gewählt in 4588 Zellen, 1359 Fehlschläge, 2037 Versuche bzw. 80 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 78 → 74; Fehlschläge +16

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 2328×, dritter Treffer (Tod) 29×
- **Treffer:** Ball als Flanke 70×
- **Lösungen:** 37 verschiedene
  - ohne Tritt in der Stelle *(250 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torfsode 230,5 *(46 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - pfahl 228 *(36 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - seerose 218 → pfahl 220,5 *(23 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 225,5 *(20 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - pfahl 220,5 → buelte-klein 223 → seerose 225,5 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 → seerose 225,5 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 220,5 *(14 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 → buelte-klein 223 → torfsode 230,5 *(12 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 220,5 → Höhe 12,4 *(11 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 *(10 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,4 *(9 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - seerose 218 → pfahl 220,5 → seerose 225,5 → torfsode 230,5 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 215,5 → buelte-klein 223 → seerose 225,5 → Höhe 12,4 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - pfahl 220,5 → pfahl 228 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 → seerose 225,5 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,5 *(5 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - pfahl 220,5 → buelte-klein 223 → torfsode 230,5 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 218 *(4 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13,2 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 → seerose 225,5 → pfahl 228 → Höhe 12,4 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 215,5 → buelte-klein 223 → seerose 225,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → seerose 218 → Höhe 13,2 → buelte-klein 223 → seerose 225,5 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Boden → seerose 218 → Höhe 13,2 → buelte-klein 223 → seerose 225,5 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 13,2 → seerose 225,5 → Höhe 12,4 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13,2 → seerose 225,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 225,5 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen)*
  - pfahl 228 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen)*
  - seerose 218 → pfahl 220,5 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 215,5 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 215,5 → buelte-klein 223 → seerose 225,5 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen)*
  - seerose 218 → pfahl 220,5 → seerose 225,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Boden → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen)*
  - pfahl 215,5 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - pfahl 215,5 → pfahl 220,5 → buelte-klein 223 → seerose 225,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - pfahl 215,5 → pfahl 220,5 → buelte-klein 223 → seerose 225,5 → torfsode 230,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - torfsode 230,5 → pfahl 228 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 5064× gewählt in 3076 Zellen, 2357 Fehlschläge, 1435 Versuche bzw. 64 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** Lösungen 35 → 37; Fehlschläge +134

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 60×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(364 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 8,8 *(36 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - heuballen-stapel 236,7 *(29 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - heuballen-stapel 236,7 → Höhe 8,8 *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1356× gewählt in 701 Zellen, 60 Fehlschläge, 56 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 5 → 4; Fehlschläge +7

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 504×, Decke (steckt) 18×, Wand (steckt) 14×
- **Treffer:** Ball flach 723×, Fuchs 298×
- **Lösungen:** 47 verschiedene
  - ohne Tritt in der Stelle *(736 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Steg oben *(184 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 7,1 *(44 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 7,2 *(39 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 7,9 *(31 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 7,5 *(29 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 7,3 → Höhe 8,2 *(28 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 6,9 *(27 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(26 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 7,3 *(23 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben → Höhe 7,6 *(22 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 7,7 *(21 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 7,3 → Höhe 8,3 *(19 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 7,2 → Höhe 7,8 *(18 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,3 → Steg oben *(16 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 7,3 → Höhe 8,3 → Steg oben *(16 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 6,9 → Höhe 7,5 → Steg oben *(13 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 7,2 → Steg oben *(11 Zellen dahinter, Tasten: Schießen, Zurück, Ducken, Springen)*
  - Höhe 7,3 → Steg oben *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,4 → Höhe 8,1 *(10 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 7,8 → Höhe 8,2 → Steg oben *(9 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,5 → Höhe 8,3 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,1 → Höhe 8 *(7 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 7,8 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,4 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 8,3 *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 8,2 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,4 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 7,4 → Höhe 8,2 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 7,4 → Höhe 8,2 → Steg oben *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 7,8 → Höhe 8,5 → Steg oben *(4 Zellen dahinter, Tasten: Schießen)*
  - Höhe 7,2 → Höhe 7,5 → Höhe 8,5 → Steg oben *(4 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 7 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,1 → Steg oben *(3 Zellen dahinter, Tasten: Schießen)*
  - Höhe 7,1 → Höhe 7,9 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,2 → Höhe 7,5 → Höhe 8,5 *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 7,4 → Höhe 8,5 → Steg oben *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 7,1 → Höhe 7,9 → Steg oben *(3 Zellen dahinter, Tasten: Schießen)*
  - Höhe 7,9 → Höhe 8,2 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 7,9 → Höhe 8,1 *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 8,1 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Steg oben → Höhe 8,2 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,1 → Steg oben *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 7 → Höhe 7,6 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Steg oben → Höhe 8,2 → Steg oben *(1 Zelle dahinter, Tasten: Schießen)*
  - Höhe 7,6 → Höhe 8,1 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 8,8 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2760× gewählt in 1689 Zellen, 536 Fehlschläge, 243 Versuche bzw. 13 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 45 → 47; Fehlschläge +19

### Häufung 252–260 (Fuchs 249,5, Fuchs 257,8)

*Kachel 252–260 · Revier von Fuchs 249,5 und Fuchs 257,8*

- **Grund:** dritter Treffer (Tod) 809×, Wand (steckt) 2×
- **Treffer:** Fuchs 1193×, Ball flach 95×, Ball als Flanke 46×
- **Lösungen:** 65 verschiedene
  - ohne Tritt in der Stelle *(336 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - heuballen 255,9 *(61 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - torflore 258,4 *(50 Zellen dahinter, Tasten: Ducken, Schießen, Springen, Zurück)*
  - Höhe 8,8 *(28 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Boden *(20 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 11,1 *(19 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden → heuballen 255,9 *(18 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,2 → torflore 258,4 *(17 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 9 → torflore 258,4 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → torflore 258,4 *(15 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 11,3 *(14 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 8,8 → Höhe 9,1 → Höhe 10 *(13 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 8,8 → Höhe 9,1 → Höhe 10 → heuballen 255,9 *(13 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 8,8 → torflore 258,4 *(10 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - heuballen 255,9 → torflore 258,4 *(9 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 9,4 *(9 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 7,7 → Höhe 9,2 → Höhe 11,2 *(8 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 10,4 → Höhe 10,9 → heuballen 255,9 *(7 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 9,8 → Höhe 11,1 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,8 → heuballen 255,9 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,7 → Höhe 9,2 → Höhe 11,2 → Höhe 11,9 *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 8,8 → Boden *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → heuballen 255,9 → torflore 258,4 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,1 → torflore 258,4 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,2 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,4 → Höhe 10,9 *(5 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11,1 → heuballen 255,9 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,6 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 7,7 → Höhe 9,2 → Höhe 11,2 → torflore 258,4 *(3 Zellen dahinter, Tasten: Zurück, Schießen)*
  - Höhe 9 → Höhe 11,1 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,4 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,7 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - heuballen 255,9 → Boden *(3 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Boden → Höhe 12,6 → Boden → heuballen 255,9 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,6 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12 → Boden → Höhe 12,4 → heuballen 255,9 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,8 → Höhe 10,2 → Höhe 11,7 → Boden *(3 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 10,4 → torflore 258,4 *(3 Zellen dahinter, Tasten: Schießen)*
  - Höhe 8,1 → heuballen 255,9 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,7 → Höhe 9,2 → Höhe 11,2 → Höhe 11,9 → Boden *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 8,6 → Höhe 10,2 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 7,3 → torflore 258,4 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 7,9 → Höhe 9,1 → Höhe 11,4 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 12,6 → Boden → torflore 258,4 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,8 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,7 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 9,8 → Höhe 10 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 10,5 → heuballen 255,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,3 → Höhe 12 → Boden *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - heuballen 255,9 → torflore 258,4 → heuballen 255,9 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,6 → Höhe 10,2 → Höhe 11,4 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 11,9 → Boden *(1 Zelle dahinter, Tasten: Schießen, Ducken, Springen)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,2 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,1 → Höhe 9,2 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 12,4 → torflore 258,4 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,1 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 10,2 → Höhe 10,6 → heuballen 255,9 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 10,4 → Höhe 10,9 → Höhe 10,7 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,1 → heuballen 255,9 → Boden → torflore 258,4 *(1 Zelle dahinter, Tasten: Ducken, Zurück, Springen)*
  - Höhe 11,9 → torflore 258,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 4292× gewählt in 3162 Zellen, 811 Fehlschläge, 414 Versuche bzw. 23 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 60 → 65; Fehlschläge +21

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 4251×, dritter Treffer (Tod) 3×
- **Treffer:** Ball als Flanke 3×
- **Lösungen:** 42 verschiedene
  - ohne Tritt in der Stelle *(181 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,4 *(34 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 13,2 *(23 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torfsode 276 *(23 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,9 *(17 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,5 *(15 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - buelte-gross 267 → Höhe 12,5 → seerose 270 *(14 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 270 → torfsode 276 *(11 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - pfahl 264 → buelte-gross 267 → Höhe 12,5 → seerose 270 *(11 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 → seerose 270 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 273 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torflore 258,4 → Höhe 12,4 → pfahl 264 → Höhe 12,6 *(9 Zellen dahinter, Tasten: Schießen, Springen)*
  - torflore 258,4 → pfahl 273 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 → torfsode 276 *(8 Zellen dahinter, Tasten: Springen, Zurück)*
  - seerose 270 *(8 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 12,5 → seerose 270 → Höhe 13,2 → Höhe 12,9 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torflore 258,4 → buelte-gross 267 → Höhe 12,5 → seerose 270 → torfsode 276 *(7 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,5 → Höhe 12,9 *(6 Zellen dahinter, Tasten: Ducken, Springen)*
  - torflore 258,4 → Höhe 12,6 *(5 Zellen dahinter, Tasten: Springen)*
  - buelte-gross 267 → torfsode 276 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 → seerose 270 → Höhe 12,4 *(5 Zellen dahinter, Tasten: Zurück, Springen)*
  - pfahl 264 → torfsode 276 *(5 Zellen dahinter, Tasten: Springen)*
  - buelte-gross 267 → Höhe 12,9 *(5 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - buelte-gross 267 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - buelte-gross 267 → Höhe 12,5 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - torflore 258,4 *(4 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → pfahl 264 *(3 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - torflore 258,4 → Höhe 12,4 → pfahl 264 *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12,9 → torfsode 276 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - seerose 270 → pfahl 273 *(3 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - pfahl 264 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 → seerose 270 → Höhe 13,2 *(3 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → buelte-gross 267 *(3 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → Höhe 12,4 → pfahl 264 → Höhe 12,5 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - buelte-gross 267 → Höhe 12,5 → seerose 270 → torfsode 276 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 → Höhe 13,2 → torfsode 276 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - torflore 258,4 → buelte-gross 267 → Höhe 12,5 → seerose 270 *(2 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → buelte-gross 267 → torfsode 276 *(2 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → Höhe 12,6 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - torflore 258,4 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - pfahl 264 → buelte-gross 267 → Höhe 12,5 → seerose 270 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 6292× gewählt in 3910 Zellen, 4254 Fehlschläge, 333 Versuche bzw. 19 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 262–264 LASCH 700 ms · 264,77–267 GUT 342 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
- **Veränderung:** Lösungen 41 → 42; Fehlschläge +87

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-19T17:15:55","versuche":62860,"beispiel":false,"bestwert":295.55,"stellen":{"kanal-15-24":{"durch":true,"loesungen":13,"fehlschlaege":116,"gewaehlt":280},"kanal-36-41":{"durch":true,"loesungen":15,"fehlschlaege":295,"gewaehlt":508},"kanal-56-77":{"durch":true,"loesungen":12,"fehlschlaege":837,"gewaehlt":1776},"kante-82":{"durch":true,"loesungen":5,"fehlschlaege":2,"gewaehlt":344},"kanal-95-113":{"durch":true,"loesungen":31,"fehlschlaege":83,"gewaehlt":2772},"kanal-140-148":{"durch":true,"loesungen":14,"fehlschlaege":1793,"gewaehlt":1928},"steg-155-161":{"durch":true,"loesungen":6,"fehlschlaege":75,"gewaehlt":1268},"kante-164":{"durch":true,"loesungen":16,"fehlschlaege":54,"gewaehlt":884},"kanal-178-186":{"durch":true,"loesungen":13,"fehlschlaege":1440,"gewaehlt":2712},"haeufung-192-212":{"durch":true,"loesungen":74,"fehlschlaege":1359,"gewaehlt":7184},"kanal-214-232":{"durch":true,"loesungen":37,"fehlschlaege":2357,"gewaehlt":5064},"kante-240":{"durch":true,"loesungen":4,"fehlschlaege":60,"gewaehlt":1356},"steg-247-252":{"durch":true,"loesungen":47,"fehlschlaege":536,"gewaehlt":2760},"haeufung-252-260":{"durch":true,"loesungen":65,"fehlschlaege":811,"gewaehlt":4292},"kanal-262-278":{"durch":true,"loesungen":42,"fehlschlaege":4254,"gewaehlt":6292}}}
-->
