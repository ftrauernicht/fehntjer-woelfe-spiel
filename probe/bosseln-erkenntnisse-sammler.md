# Erkenntnisse des Lerners: bosseln · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/bosseln-archiv-sammler.json`, Stand des Archivs 2026-12-30T17:40:12 (Lerner lief noch). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 447,56** (Zelle `430|25|l|52|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 129 (Tor braucht 30, dazu 10 getretene Bälle — hier 52) — Zielweg 5842 Bilder = 97,4 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 14626 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 351–355 (3,15) · 2. Kanal 260–264 (2,15) · 3. Kanal 160–165 (2,07) |
| Gesammelt | höchstens **52 von 52 Bällen** (bei Kachel 447,4); lückenlos bis Kachel **447,4** (52 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | **keiner — Platin** |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 412 oben (in 60,2 % der Zellen dahinter) · 407 (in 61,8 % der Zellen dahinter) · 418 (in 62,0 % der Zellen dahinter) |
| Sitzungen | 4: #1 frisch, 9860 Versuche · #2 aus Archiv, 11184 Versuche · #3 aus Archiv, 16336 Versuche · #4 aus Archiv, 23136 Versuche |
| Stichproben „geladen = am Stück" | 63 gut, 0 schlecht |
| Umfang | 60516 Versuche, 40346 Zellen, 5000 Ereignisse plus 37177 verdichtete |
| Seit dem letzten Bericht | Bestwert 295,62 → 447,56, Versuche 36032 → 60516, Stand vorher 2026-12-30T17:08:41 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **30 im Pokal** und **10 getretenen Bällen** auf (`GRENZEN` in `level-bosseln.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 430): 645 Zellen, nach getretenen Bällen 48: 88, 49: 47, 50: 152, 51: 142, 52: 216.
- **Woher der Pokal auf dem Zielweg kam** (158 Archivzellen auf dem Weg, 5842 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 3,8 | 126 | 0 → 1 | 0 |
| 21,5 | 360 | 1 → 7 | 0 |
| 16,4 | 558 | 7 → 8 | 0 |
| 35,5 | 720 | 8 → 9 | 0 |
| 51,6 | 828 | 9 → 10 | 0 |
| 62 | 960 | 10 → 16 | 0 |
| 56,2 | 1098 | 16 → 21 | 0 |
| 57,9 | 1128 | 21 → 22 | 0 |
| 82,7 | 1380 | 22 → 24 | 0 |
| 104,1 | 1590 | 24 → 30 | 0 |
| 128,9 | 2082 | 30 → 38 | 0 |
| 136,2 | 2148 | 38 → 40 | 0 |
| 140,5 | 2454 | 40 → 42 | 0 |
| 168,9 | 2778 | 42 → 58 | 0 |
| 173,7 | 2838 | 58 → 59 | 0 |
| 178,9 | 2892 | 59 → 60 | 0 |
| 183,1 | 2928 | 60 → 61 | 0 |
| 200,1 | 3042 | 61 → 62 | 0 |
| 203,7 | 3066 | 62 → 63 | 0 |
| 211,6 | 3126 | 63 → 64 | 0 |
| 219,7 | 3180 | 64 → 65 | 0 |
| 226,2 | 3264 | 65 → 66 | 0 |
| 233,4 | 3312 | 66 → 67 | 0 |
| 244,1 | 3384 | 67 → 76 | 0 |
| 271,3 | 3696 | 76 → 83 | 0 |
| 297,5 | 4182 | 83 → 93 | 0 |
| 321,1 | 4470 | 93 → 95 | 0 |
| 338 | 4710 | 95 → 111 | 0 |
| 346,2 | 4776 | 111 → 112 | 0 |
| 343,3 | 4800 | 112 → 113 | 0 |
| 371,1 | 5094 | 113 → 118 | 0 |
| 416,6 | 5622 | 118 → 124 | 0 |
| 417,3 | 5634 | 124 → 126 | 0 |
| 435,3 | 5760 | 126 → 129 | 0 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 40–44 | 38,5–44 | ja | ins Wasser (Tod) 274× | 3 | **1,71** (274 in 160) | — | Fehlschläge +25 |
| Kanal 70–78 | 68,5–78 | ja | ins Wasser (Tod) 494× | 9 | **0,59** (494 in 832) | — | Lösungen 8 → 9; Fehlschläge +58 |
| Kanal 160–165 | 158,5–165 | ja | ins Wasser (Tod) 2530× | 4 | **2,07** (2530 in 1224) | — | 4 Zelle(n) nicht mehr erreicht; Fehlschläge +244 |
| Kanal 205–209 | 203,5–209 | ja | ins Wasser (Tod) 2334× | 6 | **1,6** (2334 in 1460) | — | Lösungen 4 → 6; Fehlschläge +440 |
| Niedriger Steg 221–226 | 220–226 | ja | Wand (steckt) 13× | 2 | **0,11** (24 in 212) | — | Fehlschläge +11 |
| Kanal 260–264 | 258,5–264 | ja | ins Wasser (Tod) 1257× | 2 | **2,15** (1257 in 584) | — | Fehlschläge +1170 |
| Häufung 276–288 (Keiler 281) | 276–288 | ja | dritter Treffer (Tod) 25× | 25 | **0,02** (25 in 1460) | — | neu |
| Niedriger Steg 289–294 | 288–294 | ja | dritter Treffer (Tod) 7× | 6 | **0,05** (17 in 356) | — | Lösungen 1 → 6; Fehlschläge +17 |
| Kanal 300–305 | 298,5–305 | ja | ins Wasser (Tod) 619× | 3 | **1,76** (619 in 352) | — | neu |
| Häufung 328–348 | 328–348 | ja | — | 20 | **0** (0 in 3532) | — | neu |
| Kanal 351–355 | 349,5–355 | ja | ins Wasser (Tod) 491× | 4 | **3,15** (491 in 156) | — | neu |
| Häufung 356–360 (Fuchs 358,5) | 356–360 | ja | — | 8 | **0** (0 in 156) | — | neu |
| Kanal 400–404 | 398,5–404 | ja | ins Wasser (Tod) 164× | 4 | **5,13** (164 in 32) | — | neu |
| Häufung 416–420 (Fuchs 416) | 416–420 | ja | — | 9 | **0** (0 in 176) | — | neu |
| Häufung 432–436 (Keiler 436) | 432–436 | ja | dritter Treffer (Tod) 1× | 15 | **0,01** (1 in 96) | — | neu |

## Die Stellen einzeln

### Kanal 40–44

*Kachel 38,5–44 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 274×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(159 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(24 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden → Höhe 13 *(7 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 160× gewählt in 192 Zellen, 274 Fehlschläge, 284 Versuche bzw. 28 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +25

### Kanal 70–78

*Kachel 68,5–78 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 494×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(114 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Klappbruecke → Auffahrt *(97 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Klappbruecke *(38 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Auffahrt *(7 Zellen dahinter, Tasten: Springen, Ducken)*
  - Boden *(4 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Boden → Auffahrt *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Klappbruecke *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 12,3 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,4 → Klappbruecke → Auffahrt *(2 Zellen dahinter, Tasten: Ducken, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 832× gewählt in 1165 Zellen, 494 Fehlschläge, 51 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 8 → 9; Fehlschläge +58

### Kanal 160–165

*Kachel 158,5–165 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 2530×
- **Treffer:** Ball flach 51×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(237 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → Höhe 13 *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 1224× gewählt in 704 Zellen, 2530 Fehlschläge, 15783 Versuche bzw. 16 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 4 Zelle(n) nicht mehr erreicht; Fehlschläge +244
  - bei 159,9: treffer:kloot (Pokal 58 → 58) — erste ungültige Zelle `158|23|l|24|2` landet in 159|23|l|24|2, 1 Zellen dahinter (erkannt 2026-12-30T16:57:04)
  - bei 160,14: treffer:kloot (Pokal 58 → 58) — erste ungültige Zelle `158|26|b|24|2` landet in 160|26|b|24|2, 2 Zellen dahinter (erkannt 2026-12-30T16:57:16)
  - bei 160,14: treffer:kloot (Pokal 58 → 58) — erste ungültige Zelle `158|24|l|24|2` landet in 160|24|l|24|2, 1 Zellen dahinter (erkannt 2026-12-30T16:59:06)
  - bei 163,76: treffer:fuchs (Pokal 44 → ?) — erste ungültige Zelle `158|26|l|24|2` nicht erreicht (Lauf endet gestorben bei 163.76), 1 Zellen dahinter (erkannt 2026-12-30T17:00:15)

### Kanal 205–209

*Kachel 203,5–209 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 2334×
- **Treffer:** Ball flach 5×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(92 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden → Höhe 13 *(64 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,5 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,6 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1460× gewählt in 343 Zellen, 2334 Fehlschläge, 2010 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 4 → 6; Fehlschläge +440

### Niedriger Steg 221–226

*Kachel 220–226 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 13×, Decke (steckt) 11×
- **Lösungen:** 2 verschiedene
  - Boden *(122 Zellen dahinter, Tasten: Schießen, Ducken, Springen, Zurück)*
  - ohne Tritt in der Stelle *(69 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 212× gewählt in 119 Zellen, 24 Fehlschläge, 167 Versuche bzw. 24 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +11

### Kanal 260–264

*Kachel 258,5–264 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1257×
- **Treffer:** Ball flach 26×, Ball als Flanke 13×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(306 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 *(18 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 584× gewählt in 521 Zellen, 1257 Fehlschläge, 63 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +1170

### Häufung 276–288 (Keiler 281)

*Kachel 276–288 · Revier von Keiler 281*

- **Grund:** dritter Treffer (Tod) 25×
- **Treffer:** Keiler 380×, Ball als Flanke 308×, Ball flach 6×
- **Lösungen:** 25 verschiedene
  - ohne Tritt in der Stelle *(95 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,5 *(32 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,6 *(22 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - fehnhaus *(17 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,1 → Höhe 11,7 → Boden *(12 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - fehnhaus → Höhe 10,4 *(6 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12,5 → Höhe 11,6 → Höhe 12,1 → Boden *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 11,5 *(5 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden → Höhe 11,1 → Höhe 11,5 → fehnhaus *(5 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Boden → fehnhaus → Höhe 10,4 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,9 *(4 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Boden → Höhe 11,1 → Höhe 11,5 → Boden *(4 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Höhe 11,5 → Höhe 11,3 → Höhe 12,1 *(4 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,1 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,3 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,2 *(3 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 11,1 → Höhe 11,5 → Höhe 10,4 *(3 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 11,1 → Boden → fehnhaus *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 → Höhe 10,8 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 → Höhe 11 → Höhe 12 → Boden *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,4 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,2 → Höhe 11,3 *(1 Zelle dahinter, Tasten: Schießen)*
  - Höhe 11,2 → Höhe 11,3 → Höhe 12,3 *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1460× gewählt in 1518 Zellen, 25 Fehlschläge, 1191 Versuche bzw. 66 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 289–294

*Kachel 288–294 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 7×, Wand (steckt) 5×, Decke (steckt) 5×
- **Treffer:** Ball als Flanke 114×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(109 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben *(96 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 8,8 *(41 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(34 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 8,8 → Steg oben *(2 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 11,6 → Höhe 11 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 356× gewählt in 384 Zellen, 17 Fehlschläge, 199 Versuche bzw. 13 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 1 → 6; Fehlschläge +17

### Kanal 300–305

*Kachel 298,5–305 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 619×
- **Treffer:** Ball als Flanke 3×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(113 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13 *(13 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(4 Zellen dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken; verzichtbar: Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 352× gewählt in 396 Zellen, 619 Fehlschläge, 4875 Versuche bzw. 4 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 328–348

*Kachel 328–348 · kein Gegner in der Nähe*

- **Grund:** —
- **Treffer:** Kloot 762×
- **Lösungen:** 20 verschiedene
  - ohne Tritt in der Stelle *(125 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(89 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - scheune *(18 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - scheune → Höhe 5,2 *(12 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - scheune → Boden *(7 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - taubenschlag → Boden *(6 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - scheune → taubenschlag *(5 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 5,2 → Boden *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - taubenschlag → Höhe 5,2 → Boden *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - taubenschlag *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - scheune → Höhe 9,4 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 5,2 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - scheune → taubenschlag → Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 12,5 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - scheune → Höhe 7,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - scheune → Höhe 5,2 → Höhe 12,7 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
  - scheune → taubenschlag → Höhe 12,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - scheune → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 3532× gewählt in 3437 Zellen, 0 Fehlschläge, 1375 Versuche bzw. 86 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 351–355

*Kachel 349,5–355 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 491×
- **Treffer:** Ball flach 27×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(219 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(17 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 13 *(10 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(7 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 156× gewählt in 491 Zellen, 491 Fehlschläge, 1380 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 356–360 (Fuchs 358,5)

*Kachel 356–360 · Revier von Fuchs 358,5*

- **Grund:** —
- **Treffer:** Fuchs 84×, Ball flach 26×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(139 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Boden *(52 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12 *(10 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,6 *(4 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden → Höhe 11,8 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 156× gewählt in 322 Zellen, 0 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 400–404

*Kachel 398,5–404 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 164×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(87 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(18 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 32× gewählt in 191 Zellen, 164 Fehlschläge, 172 Versuche bzw. 19 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 416–420 (Fuchs 416)

*Kachel 416–420 · Revier von Fuchs 416*

- **Grund:** —
- **Treffer:** Ball flach 43×, Fuchs 26×, Ball als Flanke 16×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(91 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(31 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,3 *(13 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Höhe 11,2 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 12,1 → Boden *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,4 → Höhe 12,2 → Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,3 → Boden *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,3 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 176× gewählt in 229 Zellen, 0 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 432–436 (Keiler 436)

*Kachel 432–436 · Revier von Keiler 436*

- **Grund:** dritter Treffer (Tod) 1×
- **Treffer:** Keiler 113×, Ball als Flanke 19×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(47 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 12,2 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,3 *(10 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 10,6 *(6 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,5 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,5 → Höhe 12 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,8 *(4 Zellen dahinter, Tasten: Zurück)*
  - Höhe 10,8 → Höhe 11,4 → Höhe 12,6 → Höhe 11,1 → Höhe 11,9 *(4 Zellen dahinter, Tasten: Ducken, Springen, Zurück)*
  - Höhe 10,8 → Höhe 11,4 *(3 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,4 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,8 → Höhe 11,4 → Höhe 12,6 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,3 → Höhe 12 → Boden *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,7 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 96× gewählt in 198 Zellen, 1 Fehlschläge, 296 Versuche bzw. 40 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was sich am Level geändert hat (Nachprüfung)

Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht werden, fliegen aus dem Archiv und werden neu erschlossen.

Gruppiert nach Stelle; was in keiner Stelle liegt, je zehn Kacheln.

| Sitzung | wo | Kacheln | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |
|---|---|---|---|---|---|---|
| 3 | Kachel 150–160 | 157,46–157,46 | 2 | 9 | treffer:kloot (2×) | Zelle `156|26|b|24|2`: Pokal 58 → 58, x 156.18 → 157.46 |
| 3 | Kanal 160–165 | 159,9–163,76 | 4 | 5 | treffer:kloot (3×) | Zelle `158|23|l|24|2`: Pokal 58 → 58, x 158.62 → 159.9 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 3, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 155: 1, 156: 1, 157: 2, 159: 2, 160: 2, 163: 1

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-30T17:40:12","versuche":60516,"beispiel":false,"bestwert":447.56,"stellen":{"kanal-40-44":{"durch":true,"loesungen":3,"fehlschlaege":274,"gewaehlt":160},"kanal-70-78":{"durch":true,"loesungen":9,"fehlschlaege":494,"gewaehlt":832},"kanal-160-165":{"durch":true,"loesungen":4,"fehlschlaege":2530,"gewaehlt":1224},"kanal-205-209":{"durch":true,"loesungen":6,"fehlschlaege":2334,"gewaehlt":1460},"steg-221-226":{"durch":true,"loesungen":2,"fehlschlaege":24,"gewaehlt":212},"kanal-260-264":{"durch":true,"loesungen":2,"fehlschlaege":1257,"gewaehlt":584},"haeufung-276-288":{"durch":true,"loesungen":25,"fehlschlaege":25,"gewaehlt":1460},"steg-289-294":{"durch":true,"loesungen":6,"fehlschlaege":17,"gewaehlt":356},"kanal-300-305":{"durch":true,"loesungen":3,"fehlschlaege":619,"gewaehlt":352},"haeufung-328-348":{"durch":true,"loesungen":20,"fehlschlaege":0,"gewaehlt":3532},"kanal-351-355":{"durch":true,"loesungen":4,"fehlschlaege":491,"gewaehlt":156},"haeufung-356-360":{"durch":true,"loesungen":8,"fehlschlaege":0,"gewaehlt":156},"kanal-400-404":{"durch":true,"loesungen":4,"fehlschlaege":164,"gewaehlt":32},"haeufung-416-420":{"durch":true,"loesungen":9,"fehlschlaege":0,"gewaehlt":176},"haeufung-432-436":{"durch":true,"loesungen":15,"fehlschlaege":1,"gewaehlt":96}}}
-->
