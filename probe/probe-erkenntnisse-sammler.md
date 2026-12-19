# Erkenntnisse des Lerners: probe · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-sammler.json`, Stand des Archivs 2026-12-19T21:19:48 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 491,52** (Zelle `481|22|l|43|3`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 122 (Tor braucht 38, dazu 8 getretene Bälle — hier 43) — Zielweg 5602 Bilder = 93,4 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 2 von 32966 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (**verfehlt**, siehe unten) |
| Schwerste Stellen | 1. Kanal 140–148 (2,68) · 2. Kanal 178–186 (2,09) · 3. Kanal 262–278 (1,8) |
| Gesammelt | höchstens **43 von 43 Bällen** (bei Kachel 490,9); lückenlos bis Kachel **490,9** (43 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | **keiner — Platin** |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 438,6 unten (in 20,8 % der Zellen dahinter) · 454,551 (in 67,8 % der Zellen dahinter) · 442,82 (in 75,7 % der Zellen dahinter) |
| Sitzungen | 7: #1 frisch, 11136 Versuche in 8 min · #2 aus Archiv, 14888 Versuche in 12 min · #3 aus Archiv, 12100 Versuche in 23 min · #4 aus Archiv, 15640 Versuche in 23 min · #5 aus Archiv, 0 Versuche in 11 min · #6 aus Archiv, 53972 Versuche in 43 min · #7 aus Archiv, 440 Versuche in 2 min |
| Stichproben „geladen = am Stück" | 103 gut, 0 schlecht |
| Umfang | 108176 Versuche, 30233 Zellen, 5000 Ereignisse plus 57745 verdichtete |
| Seit dem letzten Bericht | Bestwert 295,54 → 491,52, Versuche 26024 → 108176, Stand vorher 2026-12-19T17:33:17 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **38 im Pokal** und **8 getretenen Bällen** auf (`GRENZEN` in `level-probe.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 474): 259 Zellen, nach getretenen Bällen 37: 11, 38: 2, 41: 37, 42: 155, 43: 54.
- **Woher der Pokal auf dem Zielweg kam** (129 Archivzellen auf dem Weg, 5602 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 4,7 | 30 | 0 → 1 | 0 |
| 15,1 | 114 | 1 → 2 | 0 |
| 37 | 384 | 2 → 18 | 0 |
| 39,6 | 402 | 18 → 19 | 0 |
| 51,3 | 480 | 19 → 20 | 0 |
| 87,3 | 828 | 20 → 28 | 0 |
| 107,3 | 1062 | 28 → 30 | 0 |
| 128,8 | 1428 | 30 → 30 | 1 |
| 157,1 | 2160 | 30 → 42 | 1 |
| 184,9 | 2352 | 42 → 56 | 1 |
| 246,2 | 2940 | 56 → 65 | 2 |
| 250,7 | 2970 | 65 → 80 | 2 |
| 259,4 | 3240 | 80 → 81 | 2 |
| 270,1 | 3312 | 81 → 82 | 2 |
| 294,3 | 3474 | 82 → 83 | 2 |
| 310,3 | 3576 | 83 → 84 | 2 |
| 317,5 | 3624 | 84 → 85 | 2 |
| 369,9 | 4044 | 85 → 95 | 2 |
| 399,4 | 4464 | 95 → 107 | 2 |
| 441,1 | 4950 | 107 → 117 | 2 |
| 438,6 | 5100 | 117 → 118 | 2 |
| 456,7 | 5358 | 118 → 119 | 2 |
| 481,1 | 5532 | 119 → 122 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 785× | 13 | **0,69** (785 in 1144) | GUT 317 ms | Fehlschläge +241 |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 693× | 29 | **0,59** (694 in 1168) | keine Hürde | 1 Zelle(n) nicht mehr erreicht; Lösungen 27 → 29; Fehlschläge +220 |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 1261× | 14 | **0,71** (1261 in 1772) | LASCH 417 ms | 1343 Zelle(n) nicht mehr erreicht; Lösungen 22 → 14; Fehlschläge +706 |
| Kante bei 82 | 79–82,5 | ja | Wand (steckt) 1× | 5 | **0,01** (1 in 88) | — | Lösungen 4 → 5; Fehlschläge +1 |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 106× | 22 | **0,08** (107 in 1340) | keine Hürde | Lösungen 20 → 22; Fehlschläge +58 |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 2402× | 9 | **2,68** (2404 in 896) | GUT 183 ms | Lösungen 8 → 9; Fehlschläge +1287 |
| Niedriger Steg 155–161 | 154–161 | ja | Wand (steckt) 15× | 7 | **0,05** (29 in 624) | — | Lösungen 6 → 7; Fehlschläge +17 |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 4× | 13 | **0,02** (8 in 400) | — | Lösungen 8 → 13; Fehlschläge +4 |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 887× | 5 | **2,09** (887 in 424) | LASCH 650 ms | Lösungen 10 → 5; Fehlschläge +413 |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 1775× | 8 | **1,08** (1778 in 1648) | GUT 317 ms | Lösungen 12 → 8; Fehlschläge +1131 |
| Kante bei 240 | 237–240,5 | ja | Wand (steckt) 88× | 2 | **0,1** (89 in 872) | — | Lösungen 3 → 2; Fehlschläge +62 |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 245× | 15 | **0,18** (286 in 1608) | — | Lösungen 19 → 15; Fehlschläge +230 |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 2160× | 15 | **1,8** (2160 in 1200) | GUT 267 ms | Lösungen 18 → 15; Fehlschläge +1629 |
| Kanal 292–331 | 290,5–331 | ja | ins Wasser (Tod) 5322× | 7 | **1,41** (5322 in 3784) | — | 12 Zelle(n) nicht mehr erreicht |
| Kante bei 340 | 337–340,5 | ja | Wand (steckt) 11× | 2 | **0,03** (11 in 416) | — | neu |
| Kante bei 348 | 345–348,5 | ja | Wand (steckt) 8× | 1 | **0,02** (9 in 476) | — | neu |
| Niedriger Steg 362–368 | 361–368 | ja | dritter Treffer (Tod) 29× | 22 | **0,02** (29 in 1648) | — | neu |
| Kante bei 374 | 371–374,5 | ja | dritter Treffer (Tod) 92× | 6 | **0,16** (107 in 660) | — | neu |
| Kante bei 379 | 376–379,5 | ja | dritter Treffer (Tod) 109× | 2 | **0,49** (109 in 224) | — | neu |
| Kante bei 384 | 381–384,5 | ja | dritter Treffer (Tod) 159× | 1 | **0,76** (170 in 224) | — | neu |
| Kanal 410–428 | 408,5–428 | ja | ins Wasser (Tod) 5975× | 17 | **0,94** (5975 in 6364) | — | neu |
| Niedriger Steg 436–441 | 435–441 | ja | dritter Treffer (Tod) 293× | 7 | **0,13** (350 in 2776) | — | neu |
| Häufung 448–452 (Fuchs 450,2) | 448–452 | ja | dritter Treffer (Tod) 280× | 8 | **0,75** (281 in 376) | — | neu |
| Kanal 452–470 | 450,5–470 | ja | ins Wasser (Tod) 1241× | 6 | **1,3** (1280 in 984) | — | neu |
| Häufung 476–480 (Keiler 478) | 476–480 | ja | dritter Treffer (Tod) 57× | 5 | **2,38** (57 in 24) | — | neu |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 785×
- **Treffer:** Ball flach 11×
- **Lösungen:** 13 verschiedene
  - Höhe 13 *(153 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 21,5 *(70 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(58 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13 → pfahl 21,5 → Höhe 13 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - dalben 16,3 *(10 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - buelte-gross 18,6 *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - buelte-gross 18,6 → pfahl 21,5 *(4 Zellen dahinter, Tasten: Springen)*
  - pfahl 21,5 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 13 → pfahl 21,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - buelte-gross 18,6 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Höhe 13 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13 → buelte-gross 18,6 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1144× gewählt in 835 Zellen, 785 Fehlschläge, 10 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** Fehlschläge +241

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 693×, dritter Treffer (Tod) 1×
- **Treffer:** Fuchs 41×, Ball flach 38×, Ball als Flanke 3×
- **Lösungen:** 29 verschiedene
  - ohne Tritt in der Stelle *(145 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torfsode 38,3 *(35 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,1 → Höhe 12,4 → torfsode 38,3 *(34 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,1 → Höhe 12,4 *(21 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 10,3 *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,4 *(8 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,6 → Höhe 9,3 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,7 → Höhe 9,7 → Höhe 11,3 → torfsode 38,3 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,7 → Höhe 11,6 → torfsode 38,3 *(6 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 9,7 *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 8,5 → Höhe 10,1 *(4 Zellen dahinter, Tasten: Springen)*
  - torf-3 30,4 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,2 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,1 → Höhe 10,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,4 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,9 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 9,7 → Höhe 11,6 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,3 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,6 → Höhe 9,3 → Boden → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,4 → torfsode 38,3 *(2 Zellen dahinter, Tasten: Schießen)*
  - Höhe 8,7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - torfsode 38,3 → torf-3 30,4 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,6 → Höhe 9,3 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 8,4 → Höhe 8,9 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - torf-3 30,4 → Höhe 10,3 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 8,6 → Höhe 9,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,1 → Höhe 12,4 → Höhe 13 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1168× gewählt in 856 Zellen, 694 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** 1 Zelle(n) nicht mehr erreicht; Lösungen 27 → 29; Fehlschläge +220
  - bei 35,33: fortschritt:ball-getreten (Pokal 12 → 13) — erste ungültige Zelle `35|25|l|4|0` landet in 35|25|l|5|0, 1 Zellen dahinter (erkannt 2026-12-19T21:18:14)

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1261×
- **Lösungen:** 14 verschiedene
  - ohne Tritt in der Stelle *(122 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Kahn *(21 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Klappbruecke *(19 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Klappbruecke → Kahn *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Klappbruecke → Auffahrt *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Klappbruecke → Höhe 12 *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 12,5 → Kahn *(3 Zellen dahinter, Tasten: Springen)*
  - Kahn → Höhe 12,5 *(3 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 12,1 → Kahn → Höhe 12,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Klappbruecke → Höhe 12 → Kahn *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,1 → Klappbruecke → Kahn *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,6 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1772× gewählt in 1681 Zellen, 1261 Fehlschläge, 45 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 73,77–76 LASCH 417 ms · 1 Lücke ohne Hürde
- **Veränderung:** 1343 Zelle(n) nicht mehr erreicht; Lösungen 22 → 14; Fehlschläge +706
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `61|24|b|8|1` landet in 61|26|b|8|1, 68 Zellen dahinter (erkannt 2026-12-19T19:46:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:46:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:46:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 17 Zellen dahinter (erkannt 2026-12-19T19:46:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:46:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|24|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:46:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `428|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:46:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:46:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 13 Zellen dahinter (erkannt 2026-12-19T19:46:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 0 Zellen dahinter (erkannt 2026-12-19T19:46:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:46:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:46:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|19|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:46:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|18|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:46:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:46:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `428|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:46:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `449|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:46:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 12 Zellen dahinter (erkannt 2026-12-19T19:46:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:46:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:46:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `447|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:46:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:46:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `434|23|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 19 Zellen dahinter (erkannt 2026-12-19T19:47:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:47:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|19|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:47:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `445|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `428|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:47:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `441|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:47:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|25|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:47:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|18|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:47:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|19|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|23|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `428|26|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `441|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `421|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|18|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:47:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:47:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `441|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|17|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:47:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 15 Zellen dahinter (erkannt 2026-12-19T19:47:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:47:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `441|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `447|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|4|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 15 Zellen dahinter (erkannt 2026-12-19T19:47:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|26|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|18|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 16 Zellen dahinter (erkannt 2026-12-19T19:47:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `449|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `449|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:47:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|15|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:47:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|22|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|22|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|23|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|6|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:47:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `441|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 13 Zellen dahinter (erkannt 2026-12-19T19:47:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|20|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|24|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `447|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|24|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|17|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|20|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|23|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `432|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `432|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `447|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|22|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:47:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `445|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `447|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|22|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|11|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 17 Zellen dahinter (erkannt 2026-12-19T19:47:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|20|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `432|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:47:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `445|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `445|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|18|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:47:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|17|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|23|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|22|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:47:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `445|25|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `369|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:47:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:47:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|25|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `432|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|17|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `434|15|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `449|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|24|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|24|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|24|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:48:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|16|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|8|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:48:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:48:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|20|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|20|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|16|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `441|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:48:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|18|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|23|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `441|25|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|22|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:48:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|17|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `449|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `434|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:48:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `444|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|18|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:48:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|23|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|25|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|25|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `445|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|25|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|-2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:48:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `369|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|25|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|23|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|16|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `434|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|16|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|23|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|19|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|24|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 22 Zellen dahinter (erkannt 2026-12-19T19:48:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|16|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|17|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:48:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|15|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|17|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `442|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|26|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|17|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|21|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|14|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:48:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:48:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|21|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|23|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|15|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|15|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|21|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:48:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|20|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|16|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|25|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|15|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 33 Zellen dahinter (erkannt 2026-12-19T19:48:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|24|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|18|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:48:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|25|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:48:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|23|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 17 Zellen dahinter (erkannt 2026-12-19T19:48:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:48:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|13|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `377|12|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:48:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 15 Zellen dahinter (erkannt 2026-12-19T19:48:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|6|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 29 Zellen dahinter (erkannt 2026-12-19T19:48:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `449|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:48:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|21|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `436|21|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:49:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `447|25|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `445|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `377|10|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|10|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:49:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `432|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|19|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|16|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `434|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:49:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|17|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `441|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|10|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|24|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|5|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|21|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:49:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `438|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|7|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|7|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:49:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:49:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:49:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|10|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:49:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|15|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `432|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|4|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|14|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|25|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:49:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:49:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:49:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:49:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|19|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `434|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|20|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|20|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:49:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `435|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|18|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `428|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `434|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|23|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `428|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|26|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:49:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|24|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `437|26|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|26|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:49:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|15|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:49:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:49:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|21|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:49:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|22|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|8|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|11|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|13|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:49:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|25|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|7|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `432|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `432|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|24|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `384|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|12|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|16|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:49:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|25|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|13|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|5|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|26|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|25|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `390|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 51 Zellen dahinter (erkannt 2026-12-19T19:49:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|25|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|26|b|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|25|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:49:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `445|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:50:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `440|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:50:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:50:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `448|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|26|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `449|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|26|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:50:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:50:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|13|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:50:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|25|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|25|l|37|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|24|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:50:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `447|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|18|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|18|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 14 Zellen dahinter (erkannt 2026-12-19T19:50:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|21|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 18 Zellen dahinter (erkannt 2026-12-19T19:50:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|9|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:50:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `428|26|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|8|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 12 Zellen dahinter (erkannt 2026-12-19T19:50:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|6|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|16|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:50:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `447|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|0|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:50:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|24|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|3|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:50:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:50:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `446|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|18|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `443|26|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:50:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|26|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|15|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:50:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `421|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:50:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 41 Zellen dahinter (erkannt 2026-12-19T19:50:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|27|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `421|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:50:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `421|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:50:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:50:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|24|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|27|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|22|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 31 Zellen dahinter (erkannt 2026-12-19T19:50:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:50:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|13|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|19|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|23|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `421|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|4|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:50:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|24|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:50:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:50:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|11|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|12|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|11|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|24|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|5|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|19|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|16|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:50:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:50:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `439|21|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|18|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:50:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|16|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|18|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|22|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:50:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|21|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|17|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:50:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:50:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|24|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:50:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:51:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:51:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|23|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:51:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|26|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:51:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|15|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:51:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|17|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|17|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:51:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:51:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|25|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|-1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:51:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|25|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|23|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|21|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|17|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:51:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|23|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|21|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|17|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|25|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|19|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `384|8|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 13 Zellen dahinter (erkannt 2026-12-19T19:51:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|15|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|24|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|24|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|21|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|18|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|13|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|10|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:51:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|19|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|23|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|22|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|20|l|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|14|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|17|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|10|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|20|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|16|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|-2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|25|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|8|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|24|b|36|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|25|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|6|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|23|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|22|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|17|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `430|26|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:51:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|23|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:51:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|13|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|7|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|14|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:51:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|25|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:51:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|23|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `421|21|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:51:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:51:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 20 Zellen dahinter (erkannt 2026-12-19T19:52:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|18|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|22|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|13|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|16|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:52:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|20|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:52:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|24|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:52:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:52:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|18|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|23|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|15|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:52:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|10|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|11|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|20|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:52:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|24|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:52:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|20|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:52:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|25|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|14|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:52:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|11|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|15|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|22|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:52:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|20|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:52:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|24|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:52:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|13|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:52:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|26|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:52:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:52:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|21|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|24|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:52:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `433|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|25|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|12|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `427|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|12|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:52:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:52:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|12|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|14|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|21|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:52:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|8|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:52:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `428|26|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:52:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:52:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|23|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|6|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `421|21|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `429|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|26|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `431|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|5|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:52:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|19|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|17|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|7|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 26 Zellen dahinter (erkannt 2026-12-19T19:52:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|-2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 12 Zellen dahinter (erkannt 2026-12-19T19:52:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:52:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|26|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|17|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|25|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|6|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|21|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:52:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|9|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|24|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|16|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:52:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|26|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|18|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|22|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|17|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:52:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|21|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|15|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|24|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|23|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|14|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|6|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|25|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|10|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|6|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 13 Zellen dahinter (erkannt 2026-12-19T19:52:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|25|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|12|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:52:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `418|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:52:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:52:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:52:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|23|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `419|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|18|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|16|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:53:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|14|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|15|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|4|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|8|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|5|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 18 Zellen dahinter (erkannt 2026-12-19T19:53:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|8|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|7|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:53:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|23|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|12|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:53:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `426|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|24|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|5|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|13|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:53:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|25|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|13|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|16|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|25|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|6|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|13|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:53:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|15|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|10|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:53:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:53:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|14|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|5|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:53:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|7|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|10|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|14|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|11|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|16|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 16 Zellen dahinter (erkannt 2026-12-19T19:53:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|24|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|25|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|5|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|22|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `390|1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|12|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|17|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|17|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|9|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|5|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|14|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|9|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|6|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|20|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|8|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:53:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|4|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|17|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `416|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|21|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|12|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|12|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|13|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|12|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|7|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|2|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|13|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|17|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|14|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `423|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:53:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|11|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|5|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|7|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|6|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|22|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|7|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:53:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:53:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|9|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|10|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|20|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|2|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `424|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:53:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|18|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:53:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|0|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|22|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|-1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:53:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|21|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:53:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:53:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|26|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:53:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 14 Zellen dahinter (erkannt 2026-12-19T19:53:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `425|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|20|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:53:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `408|24|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|-1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|16|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|11|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|7|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:53:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|19|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:53:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|24|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|18|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `390|5|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:53:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|13|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:53:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|15|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:53:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|8|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `377|18|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:53:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|1|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|13|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|6|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|12|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|4|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|5|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `377|12|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `410|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:54:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|25|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|7|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `422|26|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `403|14|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `413|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:54:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 12 Zellen dahinter (erkannt 2026-12-19T19:54:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:54:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|11|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|6|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:54:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|10|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|6|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `421|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|8|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:54:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|20|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|23|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `420|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|15|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|8|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|7|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:54:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|20|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:54:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|8|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|2|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|5|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:54:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|15|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:54:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|7|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|19|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:54:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|7|b|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `417|21|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|15|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|17|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|14|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `409|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|8|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `414|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|14|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:54:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `406|26|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|26|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `407|22|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|14|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `400|13|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `402|16|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|8|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:54:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:54:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|19|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|12|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:54:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:54:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:54:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|24|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|8|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:54:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `405|26|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|13|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|17|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:54:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|26|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|20|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `415|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|12|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|14|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|10|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:54:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:54:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|5|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|23|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `358|14|b|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 23 Zellen dahinter (erkannt 2026-12-19T19:54:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|8|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `390|2|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|17|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|10|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `404|18|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `412|24|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|20|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `401|16|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:54:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|24|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|12|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|20|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|11|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|15|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|8|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:54:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|9|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:54:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `411|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|4|l|35|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:54:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:54:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|16|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|12|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|13|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|12|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:54:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|12|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|11|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|11|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:54:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|10|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|-1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|5|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `377|18|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:54:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:55:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|5|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|22|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 31 Zellen dahinter (erkannt 2026-12-19T19:55:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:55:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|0|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|8|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:55:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|9|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|7|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|5|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:55:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|9|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|7|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:55:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|9|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:55:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|8|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 12 Zellen dahinter (erkannt 2026-12-19T19:55:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:55:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|8|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `390|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|4|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|5|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|5|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|8|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|6|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:55:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|9|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|14|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|5|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `390|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|6|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|9|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `384|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `390|8|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|8|b|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|6|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|7|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:55:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `399|11|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|5|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|3|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|5|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|3|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `362|10|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:55:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|-1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:55:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|7|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:55:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|5|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `358|12|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 44 Zellen dahinter (erkannt 2026-12-19T19:55:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|3|l|34|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|12|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|6|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:55:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|15|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|8|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `353|14|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:55:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|11|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `341|20|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|10|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|0|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|8|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 14 Zellen dahinter (erkannt 2026-12-19T19:55:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|5|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|5|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|2|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `398|13|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `345|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `394|-2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `390|8|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|4|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|1|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|11|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `397|7|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `395|3|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `350|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `396|0|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `344|17|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `344|16|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `393|6|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `343|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|8|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:55:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|3|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|8|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|5|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `384|6|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:55:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|8|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `392|2|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `359|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 17 Zellen dahinter (erkannt 2026-12-19T19:55:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `391|8|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:55:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `343|15|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `343|17|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|7|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 16 Zellen dahinter (erkannt 2026-12-19T19:55:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `389|3|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 11 Zellen dahinter (erkannt 2026-12-19T19:55:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `384|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|15|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|23|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:55:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `351|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `345|16|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `352|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `351|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:55:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `349|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `342|19|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|18|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:55:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `349|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|3|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `384|6|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:55:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `359|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:55:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|16|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:55:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `346|16|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|20|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `350|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:55:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `323|22|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 50 Zellen dahinter (erkannt 2026-12-19T19:55:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `361|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 10 Zellen dahinter (erkannt 2026-12-19T19:55:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `358|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `354|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:55:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `339|23|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `388|4|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:55:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `350|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:55:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|2|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `387|5|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:55:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `339|20|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:55:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `363|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|7|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:56:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `317|23|l|27|3` nicht erreicht (Lauf endet gestorben bei 126.6), 45 Zellen dahinter (erkannt 2026-12-19T19:56:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `384|8|b|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:56:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|12|b|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:56:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|13|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:01)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `359|11|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 18 Zellen dahinter (erkannt 2026-12-19T19:56:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `351|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `356|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|6|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|11|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:56:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `337|21|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|21|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 15 Zellen dahinter (erkannt 2026-12-19T19:56:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|5|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|14|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:56:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|8|b|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:56:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|21|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|26|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|19|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|9|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|12|b|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `337|23|l|28|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|8|b|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:56:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `385|7|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `386|7|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|14|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|11|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|15|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|16|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `382|10|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|12|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:56:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `338|21|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:56:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|14|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|9|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|15|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|12|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|14|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|10|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|13|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `377|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|16|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `369|21|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|16|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `377|12|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `361|5|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `339|24|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|14|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|24|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:56:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|24|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `351|14|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 12 Zellen dahinter (erkannt 2026-12-19T19:56:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `355|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `377|18|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|14|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 9 Zellen dahinter (erkannt 2026-12-19T19:56:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|26|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `336|24|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `338|24|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `340|20|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|14|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:24)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `381|12|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:56:25)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:26)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|18|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|14|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `338|26|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:27)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|14|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:28)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|23|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `341|14|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:29)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|15|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|26|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:30)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `364|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `336|20|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:31)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `348|8|l|28|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `338|20|l|28|3` nicht erreicht (Lauf endet gestorben bei 126.6), 16 Zellen dahinter (erkannt 2026-12-19T19:56:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `338|25|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:32)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `380|14|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `355|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:33)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:34)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `361|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:35)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `359|10|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:56:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `376|16|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:36)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|14|b|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `379|12|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:56:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:37)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|16|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|11|b|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:38)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `337|24|b|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:39)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `369|15|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `369|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:40)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `362|8|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:56:41)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|19|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `363|13|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:56:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `349|11|l|28|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:56:42)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `369|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:56:43)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|14|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:44)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:45)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|14|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|26|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:46)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|24|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `339|15|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:47)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `348|10|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `357|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `339|17|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:48)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `355|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:49)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `358|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:50)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|18|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:56:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|19|l|28|3` nicht erreicht (Lauf endet gestorben bei 126.6), 8 Zellen dahinter (erkannt 2026-12-19T19:56:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `350|13|l|28|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:56:51)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `364|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:52)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `358|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `356|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:53)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `352|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|25|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:54)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `364|25|b|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|18|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:56:55)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `369|25|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `358|6|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 16 Zellen dahinter (erkannt 2026-12-19T19:56:56)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|21|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|25|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:56:57)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `357|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `356|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:56:58)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `383|14|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `363|26|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:56:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `363|12|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:56:59)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|12|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 7 Zellen dahinter (erkannt 2026-12-19T19:57:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|25|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `364|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:00)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `362|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `364|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `360|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:02)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `363|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `352|11|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|24|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:03)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `373|26|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:04)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|19|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `350|13|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:57:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `362|8|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:05)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `363|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:06)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `358|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `363|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:07)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `378|14|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `352|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:57:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|23|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:08)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `372|24|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|23|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|20|b|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:09)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|13|b|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:10)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `362|14|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `362|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:11)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `354|14|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `361|9|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `360|12|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:12)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `371|21|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:13)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `361|14|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|11|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 5 Zellen dahinter (erkannt 2026-12-19T19:57:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `362|26|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:14)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|19|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:57:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|24|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:15)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `360|13|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:16)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `367|25|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|22|l|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `370|21|l|32|3` nicht erreicht (Lauf endet gestorben bei 126.6), 6 Zellen dahinter (erkannt 2026-12-19T19:57:17)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `375|15|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `350|8|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `368|19|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:18)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `366|26|b|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 4 Zellen dahinter (erkannt 2026-12-19T19:57:19)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `346|15|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `365|24|b|33|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|18|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:20)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `347|15|l|30|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `350|12|l|28|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `374|10|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 2 Zellen dahinter (erkannt 2026-12-19T19:57:21)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `360|10|l|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:22)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `360|14|l|29|3` nicht erreicht (Lauf endet gestorben bei 126.6), 3 Zellen dahinter (erkannt 2026-12-19T19:57:23)
  - bei 61,15: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `360|14|b|31|3` nicht erreicht (Lauf endet gestorben bei 126.6), 1 Zellen dahinter (erkannt 2026-12-19T19:57:23)
  - bei 56,82: fortschritt:ball-getreten (Pokal 12 → 12) — erste ungültige Zelle `53|23|l|4|0` landet in 56|23|l|4|0, 19 Zellen dahinter (erkannt 2026-12-19T20:07:06)
  - bei 54,51: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `53|20|l|8|1` landet in 54|22|l|8|1, 2 Zellen dahinter (erkannt 2026-12-19T20:07:08)
  - bei 64,61: tod:wasser (Pokal 22 → ?) — erste ungültige Zelle `53|26|b|9|1` nicht erreicht (Lauf endet gestorben bei 64.61), 1 Zellen dahinter (erkannt 2026-12-19T20:07:08)
  - bei 54,51: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `53|24|l|8|1` landet in 54|25|b|8|1, 2 Zellen dahinter (erkannt 2026-12-19T20:07:09)
  - bei 64,61: tod:wasser (Pokal 22 → ?) — erste ungültige Zelle `52|26|b|9|1` nicht erreicht (Lauf endet gestorben bei 64.61), 1 Zellen dahinter (erkannt 2026-12-19T20:07:17)
  - bei 64,61: tod:wasser (Pokal 22 → ?) — erste ungültige Zelle `53|25|l|9|1` nicht erreicht (Lauf endet gestorben bei 64.61), 2 Zellen dahinter (erkannt 2026-12-19T20:07:20)
  - bei 55,17: fortschritt:ball-getreten (Pokal 21 → 21) — erste ungültige Zelle `53|18|l|8|1` landet in 55|20|l|8|1, 1 Zellen dahinter (erkannt 2026-12-19T20:07:25)
  - bei 64,61: tod:wasser (Pokal 22 → ?) — erste ungültige Zelle `53|21|l|9|1` nicht erreicht (Lauf endet gestorben bei 64.61), 1 Zellen dahinter (erkannt 2026-12-19T20:07:32)
  - bei 56,82: fortschritt:ball-getreten (Pokal 12 → 12) — erste ungültige Zelle `35|23|l|4|0` landet in 38|24|l|5|0, 1 Zellen dahinter (erkannt 2026-12-19T20:08:50)
  - bei 61,62: fortschritt:ball-getreten (Pokal 12 → 13) — erste ungültige Zelle `53|26|b|4|0` landet in 61|26|b|5|0, 1 Zellen dahinter (erkannt 2026-12-19T20:47:33)

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** Wand (steckt) 1×
- **Treffer:** Ball flach 47×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(93 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torf-1 78,5 *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torf-1 78,5 → Höhe 11,6 *(3 Zellen dahinter, Tasten: Springen)*
  - torf-1 78,5 → Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 88× gewählt in 200 Zellen, 1 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 4 → 5; Fehlschläge +1

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 106×, Wand (steckt) 1×
- **Lösungen:** 22 verschiedene
  - Höhe 12,6 *(42 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - ohne Tritt in der Stelle *(32 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - bohlen-kurz 102,5 *(18 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 9,8 → bohlen-kurz 108 *(12 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Kante 82 → Höhe 10,4 *(12 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,6 → bohlen-kurz 108 *(12 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - bohlen-kurz 108 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 → bohlen-kurz 108 *(7 Zellen dahinter, Tasten: Springen, Ducken)*
  - Kante 82 *(7 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 9,2 → Höhe 10 *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,5 *(5 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 9,2 → Höhe 10 → bohlen-kurz 102,5 → bohlen-kurz 108 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 102,5 → bohlen-kurz 108 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,2 → Höhe 10 → bohlen-kurz 102,5 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,6 → bohlen-kurz 108 → torfsode 111 *(3 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 9,8 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - seerose 106,5 → Höhe 11,1 *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Kante 82 → bohlen-kurz 97 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Kante 82 → bohlen-kurz 102,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 106,5 *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück)*
  - torfsode 111 *(1 Zelle dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1340× gewählt in 952 Zellen, 107 Fehlschläge, 319 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** Lösungen 20 → 22; Fehlschläge +58

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 2402×, dritter Treffer (Tod) 2×
- **Treffer:** Ball als Flanke 5×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(121 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 12,9 *(94 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-klein 145 *(17 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 12,3 *(11 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,9 → Höhe 13 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - pfahl 142,5 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(5 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 12,9 → buelte-klein 145 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 12,9 → pfahl 142,5 *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 896× gewählt in 547 Zellen, 2404 Fehlschläge, 1364 Versuche bzw. 48 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** Lösungen 8 → 9; Fehlschläge +1287

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 15×, dritter Treffer (Tod) 7×, Decke (steckt) 7×
- **Treffer:** Ball flach 145×, Fuchs 15×, Ball als Flanke 2×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(146 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben *(143 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(59 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden → Steg oben *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Steg oben → Höhe 8,8 *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 8,2 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Steg oben → Höhe 8,8 → Boden *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 624× gewählt in 521 Zellen, 29 Fehlschläge, 1070 Versuche bzw. 26 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 6 → 7; Fehlschläge +17

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 4×, Wand (steckt) 4×
- **Treffer:** Fuchs 61×, Ball als Flanke 8×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(131 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(30 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Höhe 10 *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,5 *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - heuballen 162 *(6 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 8,8 *(5 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 10 *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 9,5 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 → heuballen 162 *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 8,8 → heuballen 162 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 8,8 → heuballen 162 → Boden *(3 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Boden → Höhe 10 → Höhe 8,8 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Boden → Höhe 10 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 400× gewählt in 358 Zellen, 8 Fehlschläge, 193 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 8 → 13; Fehlschläge +4

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 887×
- **Treffer:** Ball flach 37×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(112 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - seerose 180,5 *(11 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Kante 164 → Höhe 10 *(11 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(5 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 424× gewählt in 759 Zellen, 887 Fehlschläge, 767 Versuche bzw. 19 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** Lösungen 10 → 5; Fehlschläge +413

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 1775×, dritter Treffer (Tod) 3×
- **Treffer:** Ball als Flanke 78×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(230 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torfsode 230,5 *(16 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 225,5 *(7 Zellen dahinter, Tasten: Springen)*
  - pfahl 220,5 *(6 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - pfahl 220,5 → buelte-klein 223 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - buelte-klein 223 → seerose 225,5 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - pfahl 228 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - buelte-klein 223 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1648× gewählt in 846 Zellen, 1778 Fehlschläge, 298 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** Lösungen 12 → 8; Fehlschläge +1131

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 88×, UNBEKANNT (steckt) 1×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(164 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 8,8 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 872× gewählt in 328 Zellen, 89 Fehlschläge, 364 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 3 → 2; Fehlschläge +62

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 245×, Wand (steckt) 31×, Decke (steckt) 9×, +1 weitere
- **Treffer:** Ball flach 674×, Fuchs 267×, Ball als Flanke 1×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(168 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(87 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 7,6 *(33 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 8,3 *(30 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 7,6 → Höhe 8,3 *(25 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Steg oben → Boden *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 8,2 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 7,6 → Höhe 8,3 → Steg oben *(7 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Boden *(7 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 7,6 → Steg oben *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 7,4 → Steg oben *(4 Zellen dahinter, Tasten: Ducken, Schießen)*
  - Höhe 7,6 → Höhe 8,3 → Steg oben → Boden *(4 Zellen dahinter, Tasten: Ducken, Zurück, Schießen, Springen)*
  - Höhe 7,5 *(3 Zellen dahinter, Tasten: Zurück)*
  - Höhe 7,6 → Höhe 8,2 → Steg oben *(2 Zellen dahinter, Tasten: Schießen)*
  - Höhe 8,1 *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1608× gewählt in 490 Zellen, 286 Fehlschläge, 272 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 19 → 15; Fehlschläge +230

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 2160×
- **Treffer:** Ball flach 1×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(48 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - seerose 270 *(44 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - torflore 258,4 *(12 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - torflore 258,4 → Höhe 13,2 *(10 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torfsode 276 *(8 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,4 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torflore 258,4 → buelte-gross 267 → Höhe 13,2 → torfsode 276 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 → Höhe 12,5 → seerose 270 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - torflore 258,4 → torfsode 276 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,5 → torfsode 276 *(3 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → buelte-gross 267 → Höhe 13,2 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 273 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen)*
  - buelte-gross 267 → Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen)*
  - pfahl 273 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,6 → Höhe 13,2 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1200× gewählt in 1239 Zellen, 2160 Fehlschläge, 586 Versuche bzw. 16 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 262–264 LASCH 700 ms · 264,77–267 GUT 342 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
- **Veränderung:** Lösungen 18 → 15; Fehlschläge +1629

### Kanal 292–331

*Kachel 290,5–331 · 39 Kacheln Wasser, 1 Tritt (buelte-gross)*

- **Grund:** ins Wasser (Tod) 5322×
- **Lösungen:** 7 verschiedene
  - Höhe 12,5 → buelte-gross 308,9 → Höhe 12,5 *(70 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - buelte-gross 308,9 *(17 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-gross 308,9 → Höhe 12,5 → Kahn *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Kahn *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - buelte-gross 308,9 → Höhe 13 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,5 → buelte-gross 308,9 → Höhe 12,5 → Kahn → Höhe 12,5 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 3784× gewählt in 1494 Zellen, 5322 Fehlschläge, 5609 Versuche bzw. 3 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 12 Zelle(n) nicht mehr erreicht
  - bei 295,49: treffer:fuchs — erste ungültige Zelle `291|21|l|26|3` endet fertig bei 295.49, 0 Zellen dahinter (erkannt 2026-12-19T18:45:33)
  - bei 293,72: tod:wasser (Pokal 76 → ?) — erste ungültige Zelle `294|26|b|26|3` nicht erreicht (Lauf endet gestorben bei 293.72), 1 Zellen dahinter (erkannt 2026-12-19T18:45:49)
  - bei 292,71: tod:wasser (Pokal 72 → ?) — erste ungültige Zelle `293|24|l|26|3` nicht erreicht (Lauf endet gestorben bei 292.71), 2 Zellen dahinter (erkannt 2026-12-19T18:46:08)
  - bei 293,62: tod:wasser (Pokal 71 → ?) — erste ungültige Zelle `295|26|b|25|3` nicht erreicht (Lauf endet gestorben bei 293.62), 1 Zellen dahinter (erkannt 2026-12-19T18:46:24)
  - bei 294,62: anderer Weg (Pokal 72 → 72) — erste ungültige Zelle `294|26|l|26|3` landet in 294|24|l|26|3, 1 Zellen dahinter (erkannt 2026-12-19T18:46:24)
  - bei 293,48: fortschritt:rettung (Pokal 76 → 76) — erste ungültige Zelle `293|26|b|26|3` landet in 293|27|l|26|3, 3 Zellen dahinter (erkannt 2026-12-19T18:48:01)
  - bei 292,86: tod:wasser (Pokal 75 → ?) — erste ungültige Zelle `293|24|l|25|3` nicht erreicht (Lauf endet gestorben bei 292.86), 2 Zellen dahinter (erkannt 2026-12-19T18:48:23)
  - bei 292,71: treffer:keiler (Pokal 72 → ?) — erste ungültige Zelle `295|26|b|26|3` nicht erreicht (Lauf endet gestorben bei 292.71), 1 Zellen dahinter (erkannt 2026-12-19T18:50:23)
  - bei 293,62: tod:wasser (Pokal 78 → ?) — erste ungültige Zelle `294|26|b|23|3` nicht erreicht (Lauf endet gestorben bei 293.62), 2 Zellen dahinter (erkannt 2026-12-19T18:51:14)
  - bei 295,23: anderer Weg (Pokal 87 → 87) — erste ungültige Zelle `295|24|l|24|3` landet in 295|23|l|24|3, 1 Zellen dahinter (erkannt 2026-12-19T18:55:44)
  - bei 293,24: tod:wasser (Pokal 72 → ?) — erste ungültige Zelle `295|26|b|23|2` nicht erreicht (Lauf endet gestorben bei 293.24), 2 Zellen dahinter (erkannt 2026-12-19T18:55:44)
  - bei 293,89: tod:wasser (Pokal 78 → ?) — erste ungültige Zelle `293|25|l|23|3` nicht erreicht (Lauf endet gestorben bei 293.89), 2 Zellen dahinter (erkannt 2026-12-19T19:01:55)

### Kante bei 340

*Kachel 337–340,5 · 3 Kacheln hoch*

- **Grund:** Wand (steckt) 11×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(108 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10 *(4 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 416× gewählt in 153 Zellen, 11 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 348

*Kachel 345–348,5 · 3 Kacheln hoch*

- **Grund:** Wand (steckt) 8×, dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 1×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(97 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 476× gewählt in 154 Zellen, 9 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 362–368

*Kachel 361–368 · unten nur geduckt (Unterkante 9,5), oben begehbar (7)*

- **Grund:** dritter Treffer (Tod) 29×
- **Treffer:** Ball flach 20×, Fuchs 9×
- **Lösungen:** 22 verschiedene
  - ohne Tritt in der Stelle *(220 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 6,4 → Steg oben *(51 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 5,9 *(27 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 6,1 *(26 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Kante 348 → Höhe 5,6 *(17 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 5,8 *(15 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 5,5 → Höhe 6,7 → Steg oben *(13 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 5,3 *(12 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 5,5 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 6,6 *(6 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 6,4 *(5 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Kante 348 → Höhe 5,6 → Steg oben *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 5,8 → Kante 348 *(5 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Kante 348 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 6,4 → Höhe 5,5 *(4 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 5,5 → Höhe 6,7 *(4 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 6,4 → Höhe 5,5 → Kante 348 *(4 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 5,9 → Höhe 6,3 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 6,5 *(1 Zelle dahinter, Tasten: Zurück)*
  - Boden *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 5,8 → Steg oben *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1648× gewählt in 505 Zellen, 29 Fehlschläge, 154 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 374

*Kachel 371–374,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 92×, Wand (steckt) 15×
- **Treffer:** Fuchs 76×, Ball als Flanke 11×, Ball flach 5×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(210 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,2 *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 9,6 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - heuballen 371,7 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 660× gewählt in 393 Zellen, 107 Fehlschläge, 177 Versuche bzw. 7 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 379

*Kachel 376–379,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 109×
- **Treffer:** Ball flach 109×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(142 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - heuballen 377,2 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 224× gewählt in 228 Zellen, 109 Fehlschläge, 1321 Versuche bzw. 54 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 384

*Kachel 381–384,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 159×, Wand (steckt) 11×
- **Treffer:** Ball flach 158×, Ball als Flanke 1×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(102 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 224× gewählt in 160 Zellen, 170 Fehlschläge, 4111 Versuche bzw. 3 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 410–428

*Kachel 408,5–428 · 18 Kacheln Wasser, 2 Tritte (pfahl, torfsode)*

- **Grund:** ins Wasser (Tod) 5975×
- **Lösungen:** 17 verschiedene
  - ohne Tritt in der Stelle *(108 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke → Auffahrt → torfsode 425 *(86 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Klappbruecke → Auffahrt *(57 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden *(17 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Boden → Klappbruecke → Auffahrt *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 421,2 *(9 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Boden → torfsode 425 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden → Höhe 12,2 → Höhe 12,1 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 13 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,4 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Klappbruecke → torfsode 425 *(2 Zellen dahinter, Tasten: Springen)*
  - Klappbruecke → Auffahrt → pfahl 421,2 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,9 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,3 → Auffahrt *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Klappbruecke → Auffahrt → Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken)*
  - Boden → Klappbruecke *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 6364× gewählt in 1374 Zellen, 5975 Fehlschläge, 362 Versuche bzw. 16 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 436–441

*Kachel 435–441 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 293×, Wand (steckt) 40×, Decke (steckt) 17×
- **Treffer:** Keiler 260×, Ball als Flanke 33×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(253 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(39 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben → Höhe 8,8 → Boden → Steg oben *(24 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Steg oben → Höhe 8,8 → Boden *(11 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 8,1 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,2 *(2 Zellen dahinter, Tasten: Ducken, Zurück, Springen)*
  - Höhe 8,8 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2776× gewählt in 594 Zellen, 350 Fehlschläge, 372 Versuche bzw. 17 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 448–452 (Fuchs 450,2)

*Kachel 448–452 · Revier von Fuchs 450,2*

- **Grund:** dritter Treffer (Tod) 280×, ins Wasser (Tod) 1×
- **Treffer:** Fuchs 147×, Ball flach 118×, Ball als Flanke 15×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(174 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(20 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,5 *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,2 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,5 → Boden *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,1 *(1 Zelle dahinter, Tasten: Zurück)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,2 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 376× gewählt in 364 Zellen, 281 Fehlschläge, 1284 Versuche bzw. 60 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 452–470

*Kachel 450,5–470 · 18 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1241×, dritter Treffer (Tod) 39×
- **Treffer:** Fuchs 39×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(40 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Kahn *(29 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Kahn → Höhe 12,5 *(11 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kahn → Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 984× gewählt in 1087 Zellen, 1280 Fehlschläge, 5225 Versuche bzw. 4 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 476–480 (Keiler 478)

*Kachel 476–480 · Revier von Keiler 478*

- **Grund:** dritter Treffer (Tod) 57×
- **Treffer:** Keiler 56×, Ball als Flanke 1×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(36 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 11 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 11,7 → Höhe 12,2 *(1 Zelle dahinter, Tasten: Schießen, Zurück)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 24× gewählt in 62 Zellen, 57 Fehlschläge, 2182 Versuche bzw. 3 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Wo die Szene keinen Grund kennt

Jeder Eintrag hier ist ein Mangel der Szene, nicht des Levels: Dort weiß das Spiel nicht, warum es endete, und der Lerner kann nicht gezielt anders probieren.

- Kante bei 240 · steckt: 1× (Kachel 239,5–239,5)
- Niedriger Steg 247–252 · steckt: 1× (Kachel 246,5–246,5)

## Was sich am Level geändert hat (Nachprüfung)

Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht werden, fliegen aus dem Archiv und werden neu erschlossen.

Gruppiert nach Stelle; was in keiner Stelle liegt, je zehn Kacheln.

| Sitzung | wo | Kacheln | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |
|---|---|---|---|---|---|---|
| 3 | Kachel 120–130 | 127,61–129,27 | 19 | 60 | treffer:ball-flanke (18×) | Zelle `129|20|b|13|1`: Pokal 32 → 32, x 129.27 → 129.27 |
| 3 | Kanal 292–331 | 292,71–295,49 | 12 | 18 | tod:wasser (7×) | `291|21|l|26|3` endet fertig bei 295.49 |
| 4 | Kachel 110–120 | 116,67–116,67 | 1 | 2 | treffer:fuchs (1×) | Zelle `108|20|l|13|1`: Pokal 41 → 27, x 108.18 → 116.67 |
| 4 | Kachel 120–130 | 120,8–126,6 | 6 | 15 | treffer:fuchs (6×) | Zelle `114|26|b|14|1`: Pokal 42 → 27, x 114.03 → 121.56 |
| 5 | Kanal 56–77 | 61,15–61,15 | 1333 | 4297 | fortschritt:ball-getreten (1333×) | Zelle `61|24|b|8|1`: Pokal 21 → 21, x 61.15 → 61.15 |
| 5 | Kachel 120–130 | 126,6–126,6 | 1 | 0 | tod:gegner (1×) | `430|19|l|37|3` endet gestorben bei 126.6 |
| 6 | Kachel 40–50 | 47,61–48,08 | 2 | 2 | fortschritt:ball-getreten (1×) | Zelle `47|18|l|7|1`: Pokal 20 → 20, x 47.39 → 48.08 |
| 6 | Kachel 50–60 | 52,41–54,45 | 24 | 53 | fortschritt:ball-getreten (24×) | Zelle `53|23|l|9|1`: Pokal 22 → 21, x 53.2 → 53.11 |
| 6 | Kanal 56–77 | 54,51–64,61 | 10 | 31 | fortschritt:ball-getreten (6×) | Zelle `53|23|l|4|0`: Pokal 12 → 12, x 53.71 → 56.82 |
| 7 | Kanal 36–41 | 35,33–35,33 | 1 | 1 | fortschritt:ball-getreten (1×) | Zelle `35|25|l|4|0`: Pokal 12 → 13, x 35.33 → 35.33 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 7, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 35: 1

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-19T21:19:48","versuche":108176,"beispiel":false,"bestwert":491.52,"stellen":{"kanal-15-24":{"durch":true,"loesungen":13,"fehlschlaege":785,"gewaehlt":1144},"kanal-36-41":{"durch":true,"loesungen":29,"fehlschlaege":694,"gewaehlt":1168},"kanal-56-77":{"durch":true,"loesungen":14,"fehlschlaege":1261,"gewaehlt":1772},"kante-82":{"durch":true,"loesungen":5,"fehlschlaege":1,"gewaehlt":88},"kanal-95-113":{"durch":true,"loesungen":22,"fehlschlaege":107,"gewaehlt":1340},"kanal-140-148":{"durch":true,"loesungen":9,"fehlschlaege":2404,"gewaehlt":896},"steg-155-161":{"durch":true,"loesungen":7,"fehlschlaege":29,"gewaehlt":624},"kante-164":{"durch":true,"loesungen":13,"fehlschlaege":8,"gewaehlt":400},"kanal-178-186":{"durch":true,"loesungen":5,"fehlschlaege":887,"gewaehlt":424},"kanal-214-232":{"durch":true,"loesungen":8,"fehlschlaege":1778,"gewaehlt":1648},"kante-240":{"durch":true,"loesungen":2,"fehlschlaege":89,"gewaehlt":872},"steg-247-252":{"durch":true,"loesungen":15,"fehlschlaege":286,"gewaehlt":1608},"kanal-262-278":{"durch":true,"loesungen":15,"fehlschlaege":2160,"gewaehlt":1200},"kanal-292-331":{"durch":true,"loesungen":7,"fehlschlaege":5322,"gewaehlt":3784},"kante-340":{"durch":true,"loesungen":2,"fehlschlaege":11,"gewaehlt":416},"kante-348":{"durch":true,"loesungen":1,"fehlschlaege":9,"gewaehlt":476},"steg-362-368":{"durch":true,"loesungen":22,"fehlschlaege":29,"gewaehlt":1648},"kante-374":{"durch":true,"loesungen":6,"fehlschlaege":107,"gewaehlt":660},"kante-379":{"durch":true,"loesungen":2,"fehlschlaege":109,"gewaehlt":224},"kante-384":{"durch":true,"loesungen":1,"fehlschlaege":170,"gewaehlt":224},"kanal-410-428":{"durch":true,"loesungen":17,"fehlschlaege":5975,"gewaehlt":6364},"steg-436-441":{"durch":true,"loesungen":7,"fehlschlaege":350,"gewaehlt":2776},"haeufung-448-452":{"durch":true,"loesungen":8,"fehlschlaege":281,"gewaehlt":376},"kanal-452-470":{"durch":true,"loesungen":6,"fehlschlaege":1280,"gewaehlt":984},"haeufung-476-480":{"durch":true,"loesungen":5,"fehlschlaege":57,"gewaehlt":24}}}
-->
