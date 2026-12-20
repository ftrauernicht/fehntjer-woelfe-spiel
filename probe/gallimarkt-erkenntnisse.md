# Erkenntnisse des Lerners: gallimarkt · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/gallimarkt-archiv-durchkommer.json`, Stand des Archivs 2026-12-20T17:03:50 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 453,63** (Zelle `442|25|l|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 52 (Tor braucht 30, dazu 10 getretene Bälle — hier 13) — Zielweg 3581 Bilder = 59,7 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 11144 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 399–424 (1,4) · 2. Kanal 366–389 (1,19) · 3. Kanal 62–72 (1,07) |
| Sitzungen | 2: #1 frisch, 27912 Versuche in 10 min · #2 aus Archiv, 5724 Versuche in 6 min |
| Stichproben „geladen = am Stück" | 15 gut, 0 schlecht |
| Umfang | 33636 Versuche, 13821 Zellen, 5000 Ereignisse plus 16215 verdichtete |
| Seit dem letzten Bericht | erster Bericht — nichts zu vergleichen |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **30 im Pokal** und **10 getretenen Bällen** auf (`GRENZEN` in `level-gallimarkt.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 436): 274 Zellen, nach Stufe 4: 185, 5: 89.
- **Woher der Pokal auf dem Zielweg kam** (90 Archivzellen auf dem Weg, 3581 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 31,5 | 318 | 0 → 4 | 0 |
| 41,4 | 384 | 4 → 5 | 0 |
| 51,3 | 450 | 5 → 9 | 0 |
| 74,9 | 624 | 9 → 10 | 0 |
| 82,8 | 690 | 10 → 11 | 0 |
| 110,4 | 948 | 11 → 12 | 0 |
| 130,5 | 1104 | 12 → 16 | 0 |
| 204,4 | 1638 | 16 → 28 | 0 |
| 236,9 | 1872 | 28 → 32 | 0 |
| 263,1 | 2052 | 32 → 39 | 0 |
| 276,7 | 2220 | 39 → 40 | 0 |
| 295 | 2448 | 40 → 41 | 0 |
| 310,8 | 2568 | 41 → 46 | 0 |
| 335,6 | 2730 | 46 → 50 | 0 |
| 385,2 | 3066 | 50 → 52 | 0 |
| 393,3 | 3120 | 52 → 53 | 0 |
| 395,1 | 3132 | 53 → 57 | 0 |
| 437 | 3432 | 57 → 52 | 1 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 62–72 | 60,5–72 | ja | ins Wasser (Tod) 111× | 5 | **1,07** (111 in 104) | — | neu |
| Kanal 130–138 | 128,5–138 | ja | ins Wasser (Tod) 1× | 7 | **0** (1 in 204) | — | neu |
| Häufung 228–232 (Fuchs 236) | 228–232 | ja | dritter Treffer (Tod) 25× | 6 | **0,1** (25 in 260) | — | neu |
| Häufung 240–244 (Fuchs 236, Keiler 247) | 240–244 | ja | dritter Treffer (Tod) 45× | 9 | **0,17** (45 in 264) | — | neu |
| Häufung 256–264 (Fuchs 259) | 256–264 | ja | dritter Treffer (Tod) 190× | 12 | **0,41** (190 in 468) | — | neu |
| Häufung 328–340 (Fuchs 335) | 328–340 | ja | dritter Treffer (Tod) 62× | 15 | **0,07** (62 in 920) | — | neu |
| Kanal 366–389 | 364,5–389 | ja | ins Wasser (Tod) 3192× | 2 | **1,19** (3192 in 2688) | — | 141 Zelle(n) nicht mehr erreicht |
| Häufung 396–400 (Fuchs 396) | 396–400 | ja | ins Wasser (Tod) 109× | 4 | **0,4** (113 in 284) | — | neu |
| Kanal 399–424 | 397,5–424 | ja | ins Wasser (Tod) 2787× | 2 | **1,4** (2789 in 1992) | — | neu |

## Die Stellen einzeln

### Kanal 62–72

*Kachel 60,5–72 · 10 Kacheln Wasser, 3 Tritte (dalben, pfahl)*

- **Grund:** ins Wasser (Tod) 111×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(31 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 12,4 → Höhe 11,8 → pfahl 66,6 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - pfahl 66,6 *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 104× gewählt in 193 Zellen, 111 Fehlschläge, 58 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 130–138

*Kachel 128,5–138 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(63 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke → Auffahrt *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Auffahrt *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden → Klappbruecke *(7 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Boden *(5 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Auffahrt *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Klappbruecke *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 204× gewählt in 312 Zellen, 1 Fehlschläge, 42 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 228–232 (Fuchs 236)

*Kachel 228–232 · Revier von Fuchs 236*

- **Grund:** dritter Treffer (Tod) 25×
- **Treffer:** Ball flach 303×, Fuchs 57×, Ball als Flanke 10×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(148 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(20 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,6 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12 → Höhe 11,7 *(1 Zelle dahinter, Tasten: Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 260× gewählt in 241 Zellen, 25 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 240–244 (Fuchs 236, Keiler 247)

*Kachel 240–244 · Revier von Fuchs 236 und Keiler 247*

- **Grund:** dritter Treffer (Tod) 45×
- **Treffer:** Keiler 224×, Ball als Flanke 4×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(116 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,7 *(8 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,5 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Boden *(4 Zellen dahinter, Tasten: Schießen)*
  - Höhe 11,8 *(4 Zellen dahinter, Tasten: Springen)*
  - Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,1 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 264× gewählt in 197 Zellen, 45 Fehlschläge, 2 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 256–264 (Fuchs 259)

*Kachel 256–264 · Revier von Fuchs 259*

- **Grund:** dritter Treffer (Tod) 190×
- **Treffer:** Ball flach 268×, Fuchs 233×, Ball als Flanke 40×
- **Lösungen:** 12 verschiedene
  - ohne Tritt in der Stelle *(67 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,1 *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 12,7 *(12 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,4 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12 → Höhe 11,8 → Höhe 12,2 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,2 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 12 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,2 → Boden *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 468× gewählt in 256 Zellen, 190 Fehlschläge, 220 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 328–340 (Fuchs 335)

*Kachel 328–340 · Revier von Fuchs 335*

- **Grund:** dritter Treffer (Tod) 62×
- **Treffer:** Ball flach 447×, Fuchs 306×, Ball als Flanke 1×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(61 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(25 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,5 → Höhe 11,6 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 8,7 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,8 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 6,6 *(2 Zellen dahinter, Tasten: Schießen, Zurück)*
  - Höhe 4,7 *(2 Zellen dahinter, Tasten: Schießen)*
  - Höhe 8 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 3,8 *(1 Zelle dahinter, Tasten: Ducken)*
  - Höhe 3,8 → Höhe 5,2 *(1 Zelle dahinter, Tasten: Ducken, Schießen, Springen)*
  - Höhe 8,7 → Höhe 9,4 *(1 Zelle dahinter, Tasten: Schießen)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 6,8 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 6,8 → Höhe 7,5 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 6,1 → Höhe 6,8 → Höhe 7,5 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 920× gewählt in 516 Zellen, 62 Fehlschläge, 66 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 366–389

*Kachel 364,5–389 · 23 Kacheln Wasser, 1 Tritt (pfahl)*

- **Grund:** ins Wasser (Tod) 3192×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(34 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 2688× gewählt in 397 Zellen, 3192 Fehlschläge, 2105 Versuche bzw. 35 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 141 Zelle(n) nicht mehr erreicht
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `368|19|l|4` landet in 368|19|l|5, 3 Zellen dahinter (erkannt 2026-12-20T16:58:03)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `393|26|b|4` landet in 393|26|b|5, 11 Zellen dahinter (erkannt 2026-12-20T16:58:15)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `418|22|l|4` landet in 418|22|l|5, 10 Zellen dahinter (erkannt 2026-12-20T16:58:17)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `420|19|l|4` landet in 420|19|l|5, 3 Zellen dahinter (erkannt 2026-12-20T16:58:17)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `438|21|b|4` landet in 438|21|b|5, 2 Zellen dahinter (erkannt 2026-12-20T16:58:18)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `434|21|b|4` landet in 434|21|b|5, 16 Zellen dahinter (erkannt 2026-12-20T16:58:19)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `388|24|l|4` landet in 388|24|l|5, 9 Zellen dahinter (erkannt 2026-12-20T16:58:24)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `425|26|b|4` landet in 425|26|b|5, 7 Zellen dahinter (erkannt 2026-12-20T16:58:26)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `432|22|l|4` landet in 432|22|l|5, 4 Zellen dahinter (erkannt 2026-12-20T16:58:29)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `429|24|l|4` landet in 429|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:30)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `434|22|b|4` landet in 434|22|b|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:30)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `421|26|l|4` landet in 421|26|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:30)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `416|26|l|4` landet in 416|26|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:34)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `419|20|l|4` landet in 419|20|l|5, 4 Zellen dahinter (erkannt 2026-12-20T16:58:35)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `427|24|l|4` landet in 427|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:35)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `433|22|b|4` landet in 433|22|b|5, 8 Zellen dahinter (erkannt 2026-12-20T16:58:35)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `420|18|l|4` landet in 420|18|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:36)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `432|24|l|4` landet in 432|24|l|5, 8 Zellen dahinter (erkannt 2026-12-20T16:58:39)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `434|23|b|4` landet in 434|23|b|5, 6 Zellen dahinter (erkannt 2026-12-20T16:58:43)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `426|24|l|4` landet in 426|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:45)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `437|17|l|4` landet in 437|17|l|5, 3 Zellen dahinter (erkannt 2026-12-20T16:58:46)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `432|26|b|4` landet in 432|26|b|5, 7 Zellen dahinter (erkannt 2026-12-20T16:58:46)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `418|21|l|4` landet in 418|21|l|5, 3 Zellen dahinter (erkannt 2026-12-20T16:58:46)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `441|15|l|4` landet in 441|15|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:48)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `414|23|l|4` landet in 414|23|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:48)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `434|19|l|4` landet in 434|19|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:58:49)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `436|23|l|4` landet in 436|23|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:58:49)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `426|25|l|4` landet in 426|25|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:58:52)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `431|15|l|4` landet in 431|15|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:58:52)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `387|18|l|4` landet in 387|18|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:55)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `417|19|l|4` landet in 417|19|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:58:57)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `436|22|b|4` landet in 436|22|b|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:58)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `437|16|l|4` landet in 437|16|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:58:59)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `411|24|b|4` landet in 411|24|b|5, 4 Zellen dahinter (erkannt 2026-12-20T16:59:02)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `388|19|l|4` landet in 388|19|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:59:06)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `429|25|b|4` landet in 429|25|b|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:09)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `396|25|l|4` landet in 396|25|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:59:19)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `423|26|l|4` landet in 423|26|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:20)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `431|23|l|4` landet in 431|23|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:24)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `438|25|l|4` landet in 438|25|l|5, 3 Zellen dahinter (erkannt 2026-12-20T16:59:24)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `436|23|b|4` landet in 436|23|b|5, 3 Zellen dahinter (erkannt 2026-12-20T16:59:26)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `414|18|l|4` landet in 414|18|l|5, 3 Zellen dahinter (erkannt 2026-12-20T16:59:28)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `439|23|b|4` landet in 439|23|b|5, 1 Zellen dahinter (erkannt 2026-12-20T16:59:29)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `396|20|l|4` landet in 396|20|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:31)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `427|25|b|4` landet in 427|25|b|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:35)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `414|17|l|4` landet in 414|17|l|5, 3 Zellen dahinter (erkannt 2026-12-20T16:59:36)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `417|21|l|4` landet in 417|21|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:37)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `432|22|b|4` landet in 432|22|b|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:39)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `418|19|l|4` landet in 418|19|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:59:40)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `391|24|l|4` landet in 391|24|l|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:40)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `442|22|b|4` landet in 442|22|b|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:43)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `437|23|b|4` landet in 437|23|b|5, 2 Zellen dahinter (erkannt 2026-12-20T16:59:46)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `431|26|b|4` landet in 431|26|b|5, 1 Zellen dahinter (erkannt 2026-12-20T16:59:55)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `412|24|l|4` landet in 412|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T16:59:59)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `422|24|l|4` landet in 422|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:00)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `435|24|b|4` landet in 435|24|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:04)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `436|16|l|4` landet in 436|16|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:11)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `438|19|l|4` landet in 438|19|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:12)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `433|24|b|4` landet in 433|24|b|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:14)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `421|23|l|4` landet in 421|23|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:17)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `397|17|l|4` landet in 397|17|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:20)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `419|21|l|4` landet in 419|21|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:24)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `439|17|l|4` landet in 439|17|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:24)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `396|25|b|4` landet in 396|25|b|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:31)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `436|12|l|4` landet in 436|12|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:32)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `438|18|l|4` landet in 438|18|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:32)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `416|22|l|4` landet in 416|22|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:00:35)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `415|22|l|4` landet in 415|22|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:40)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `431|19|l|4` landet in 431|19|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:40)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `413|17|l|4` landet in 413|17|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:41)
  - bei 384,06: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `384|24|b|4` landet in 384|24|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:54)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `421|24|l|4` landet in 421|24|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:00:55)
  - bei 370,77: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `370|24|b|4` landet in 370|24|b|5, 3 Zellen dahinter (erkannt 2026-12-20T17:00:56)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `412|20|l|4` landet in 412|20|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:00:58)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `443|23|b|4` landet in 443|23|b|5, 2 Zellen dahinter (erkannt 2026-12-20T17:01:02)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `433|22|l|4` landet in 433|22|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:01:04)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `439|22|l|4` landet in 439|22|l|5, 6 Zellen dahinter (erkannt 2026-12-20T17:01:09)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `398|19|l|4` landet in 398|19|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:01:12)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `442|15|l|4` landet in 442|15|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:01:13)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `433|24|l|4` landet in 433|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:01:27)
  - bei 370,77: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `394|25|b|4` landet in 394|25|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:01:38)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `434|25|l|4` landet in 434|25|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:01:39)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `408|22|l|4` landet in 408|22|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:01:42)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `400|23|b|4` landet in 400|23|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:01:45)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `431|13|l|4` landet in 431|13|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:01:52)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `441|21|l|4` landet in 441|21|l|5, 5 Zellen dahinter (erkannt 2026-12-20T17:01:52)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `437|23|l|4` landet in 437|23|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:01:53)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `444|18|l|4` landet in 444|18|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:01:56)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `388|26|b|4` landet in 388|26|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:02)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `425|24|l|4` landet in 425|24|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:02:04)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `423|23|l|4` landet in 423|23|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:05)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `409|22|l|4` landet in 409|22|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:02:11)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `397|22|l|4` landet in 397|22|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:02:12)
  - bei 379,26: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `379|17|l|4` landet in 379|17|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:02:12)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `440|24|l|4` landet in 440|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:16)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `393|19|l|4` landet in 393|19|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:18)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `441|22|b|4` landet in 441|22|b|5, 2 Zellen dahinter (erkannt 2026-12-20T17:02:23)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `421|22|l|4` landet in 421|22|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:02:32)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `427|23|l|4` landet in 427|23|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:02:35)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `397|23|l|4` landet in 397|23|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:38)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `433|25|b|4` landet in 433|25|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:39)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `421|25|b|4` landet in 421|25|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:40)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `439|25|l|4` landet in 439|25|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:41)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `428|24|l|4` landet in 428|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:42)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `395|25|l|4` landet in 395|25|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:42)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `430|18|l|4` landet in 430|18|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:46)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `449|23|b|4` landet in 449|23|b|5, 2 Zellen dahinter (erkannt 2026-12-20T17:02:47)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `421|25|l|4` landet in 421|25|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:02:48)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `440|26|l|4` landet in 440|26|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:48)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `427|25|l|4` landet in 427|25|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:51)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `429|22|l|4` landet in 429|22|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:02:51)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `441|24|l|4` landet in 441|24|l|5, 4 Zellen dahinter (erkannt 2026-12-20T17:02:53)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `437|26|l|4` landet in 437|26|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:53)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `427|22|l|4` landet in 427|22|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:02:56)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `440|22|b|4` landet in 440|22|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:02:56)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `426|22|l|4` landet in 426|22|l|5, 6 Zellen dahinter (erkannt 2026-12-20T17:02:57)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `416|23|l|4` landet in 416|23|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:00)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `438|26|b|4` landet in 438|26|b|5, 3 Zellen dahinter (erkannt 2026-12-20T17:03:03)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `442|20|l|4` landet in 442|20|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:03:08)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `433|25|l|4` landet in 433|25|l|5, 4 Zellen dahinter (erkannt 2026-12-20T17:03:10)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `417|22|l|4` landet in 417|22|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:03:17)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `442|24|b|4` landet in 442|24|b|5, 3 Zellen dahinter (erkannt 2026-12-20T17:03:19)
  - bei 374,35: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `374|24|l|4` landet in 374|24|l|5, 2 Zellen dahinter (erkannt 2026-12-20T17:03:19)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `437|25|l|4` landet in 437|25|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:21)
  - bei 381,15: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `381|25|l|4` landet in 381|25|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:22)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `446|19|l|4` landet in 446|19|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:25)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `420|20|l|4` landet in 420|20|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:26)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `425|25|b|4` landet in 425|25|b|5, 2 Zellen dahinter (erkannt 2026-12-20T17:03:28)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `398|26|l|4` landet in 398|26|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:28)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `425|26|l|4` landet in 425|26|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:28)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `443|16|l|4` landet in 443|16|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:31)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `433|19|l|4` landet in 433|19|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:32)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `425|25|l|4` landet in 425|25|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:34)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `451|23|b|4` landet in 451|23|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:36)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `445|25|b|4` landet in 445|25|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:42)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `439|24|l|4` landet in 439|24|l|5, 3 Zellen dahinter (erkannt 2026-12-20T17:03:43)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `422|26|l|4` landet in 422|26|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:47)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `423|24|l|4` landet in 423|24|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:49)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `443|22|l|4` landet in 443|22|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:49)
  - bei 388,63: fortschritt:ball-getreten (Pokal 46 → 46) — erste ungültige Zelle `399|23|b|4` landet in 399|23|b|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:50)
  - bei 368,42: fortschritt:ball-getreten (Pokal 45 → 45) — erste ungültige Zelle `437|22|l|4` landet in 437|22|l|5, 1 Zellen dahinter (erkannt 2026-12-20T17:03:50)

### Häufung 396–400 (Fuchs 396)

*Kachel 396–400 · Revier von Fuchs 396*

- **Grund:** ins Wasser (Tod) 109×, dritter Treffer (Tod) 4×
- **Treffer:** Fuchs 79×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(45 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,4 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,8 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 284× gewählt in 77 Zellen, 113 Fehlschläge, 31 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 399–424

*Kachel 397,5–424 · 25 Kacheln Wasser, 2 Tritte (pfahl)*

- **Grund:** ins Wasser (Tod) 2787×, dritter Treffer (Tod) 2×
- **Treffer:** Fuchs 4×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(28 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kahn → Höhe 11,9 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 1992× gewählt in 360 Zellen, 2789 Fehlschläge, 960 Versuche bzw. 15 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was sich am Level geändert hat (Nachprüfung)

Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht werden, fliegen aus dem Archiv und werden neu erschlossen.

Gruppiert nach Stelle; was in keiner Stelle liegt, je zehn Kacheln.

| Sitzung | wo | Kacheln | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |
|---|---|---|---|---|---|---|
| 2 | Kachel 300–310 | 300,03–309,36 | 94 | 401 | fortschritt:rettung (91×) | Zelle `302|25|l|4`: Pokal 46 → 46, x 302.76 → 302.76 |
| 2 | Kachel 310–320 | 313,88–315,23 | 44 | 137 | fortschritt:rettung (44×) | Zelle `314|21|l|4`: Pokal 50 → 50, x 314.46 → 314.46 |
| 2 | Kachel 350–360 | 355,41–355,41 | 1 | 1 | fortschritt:ball-getreten (1×) | Zelle `355|25|b|4`: Pokal 45 → 45, x 355.41 → 355.41 |
| 2 | Kanal 366–389 | 368,42–388,63 | 141 | 320 | fortschritt:ball-getreten (141×) | Zelle `368|19|l|4`: Pokal 45 → 45, x 368.42 → 368.42 |
| 2 | Kachel 390–400 | 391,99–394,7 | 8 | 28 | fortschritt:ball-getreten (7×) | Zelle `394|22|l|4`: Pokal 50 → 50, x 394.7 → 394.7 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 2, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 300: 9, 301: 3, 302: 60, 304: 4, 305: 2, 307: 2, 308: 9, 309: 9, 313: 1, 314: 20, 315: 27, 355: 1, 368: 110, 370: 2, 374: 1, 379: 1, 381: 1, 384: 1, 388: 31, 391: 1, 394: 7

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-20T17:03:50","versuche":33636,"beispiel":false,"bestwert":453.63,"stellen":{"kanal-62-72":{"durch":true,"loesungen":5,"fehlschlaege":111,"gewaehlt":104},"kanal-130-138":{"durch":true,"loesungen":7,"fehlschlaege":1,"gewaehlt":204},"haeufung-228-232":{"durch":true,"loesungen":6,"fehlschlaege":25,"gewaehlt":260},"haeufung-240-244":{"durch":true,"loesungen":9,"fehlschlaege":45,"gewaehlt":264},"haeufung-256-264":{"durch":true,"loesungen":12,"fehlschlaege":190,"gewaehlt":468},"haeufung-328-340":{"durch":true,"loesungen":15,"fehlschlaege":62,"gewaehlt":920},"kanal-366-389":{"durch":true,"loesungen":2,"fehlschlaege":3192,"gewaehlt":2688},"haeufung-396-400":{"durch":true,"loesungen":4,"fehlschlaege":113,"gewaehlt":284},"kanal-399-424":{"durch":true,"loesungen":2,"fehlschlaege":2789,"gewaehlt":1992}}}
-->
