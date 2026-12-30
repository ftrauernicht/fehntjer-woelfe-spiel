# Erkenntnisse des Lerners: bosseln · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/bosseln-archiv-sammler.json`, Stand des Archivs 2026-12-30T19:07:29 (Lerner lief noch). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 447,51** (Zelle `436|20|l|52|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 131 (Tor braucht 30, dazu 10 getretene Bälle — hier 52) — Zielweg 6491 Bilder = 108,2 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 22074 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 205–209 (17,91) · 2. Kanal 351–355 (9,01) · 3. Kanal 260–264 (4,69) |
| Gesammelt | höchstens **52 von 52 Bällen** (bei Kachel 447,6); lückenlos bis Kachel **447,6** (52 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | **keiner — Platin** |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 412 oben (in 54,0 % der Zellen dahinter) · 418 (in 68,6 % der Zellen dahinter) · 407 (in 73,9 % der Zellen dahinter) |
| Sitzungen | 5: #1 frisch, 9860 Versuche · #2 aus Archiv, 11184 Versuche · #3 aus Archiv, 16336 Versuche · #4 aus Archiv, 23136 Versuche · #5 aus Archiv, 26724 Versuche |
| Stichproben „geladen = am Stück" | 98 gut, 2 schlecht — **dann sind Folgen keine Beweise** |
| Umfang | 87240 Versuche, 41131 Zellen, 5000 Ereignisse plus 55455 verdichtete |
| Seit dem letzten Bericht | Bestwert 447,56 → 447,51, Versuche 60516 → 87240, Stand vorher 2026-12-30T17:40:12 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **30 im Pokal** und **10 getretenen Bällen** auf (`GRENZEN` in `level-bosseln.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 430): 519 Zellen, nach getretenen Bällen 48: 9, 49: 68, 50: 106, 51: 143, 52: 193.
- **Woher der Pokal auf dem Zielweg kam** (140 Archivzellen auf dem Weg, 6491 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 21,5 | 360 | 0 → 7 | 0 |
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
| 171,9 | 3006 | 58 → 61 | 0 |
| 218,6 | 3546 | 61 → 65 | 0 |
| 223,7 | 3858 | 65 → 66 | 0 |
| 243,3 | 4074 | 66 → 68 | 0 |
| 248,3 | 4128 | 68 → 77 | 0 |
| 268,1 | 4320 | 77 → 83 | 0 |
| 286,8 | 4518 | 83 → 83 | 1 |
| 300,4 | 4878 | 83 → 100 | 1 |
| 307,1 | 4938 | 100 → 101 | 1 |
| 328 | 5160 | 101 → 103 | 1 |
| 344,6 | 5424 | 103 → 118 | 1 |
| 337,9 | 5520 | 118 → 119 | 1 |
| 347,4 | 5664 | 119 → 120 | 1 |
| 355,2 | 5730 | 120 → 115 | 2 |
| 358,6 | 5784 | 115 → 119 | 2 |
| 359,4 | 5808 | 119 → 120 | 2 |
| 401,5 | 6120 | 120 → 121 | 2 |
| 417,9 | 6246 | 121 → 126 | 2 |
| 416,6 | 6258 | 126 → 127 | 2 |
| 417,2 | 6288 | 127 → 128 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 40–44 | 38,5–44 | ja | ins Wasser (Tod) 303× | 3 | **1,61** (303 in 188) | — | Fehlschläge +29 |
| Kanal 70–78 | 68,5–78 | ja | ins Wasser (Tod) 574× | 12 | **0,61** (574 in 940) | — | Lösungen 9 → 12; Fehlschläge +80 |
| Kanal 160–165 | 158,5–165 | ja | ins Wasser (Tod) 2961× | 4 | **1,96** (2961 in 1512) | — | 6 Zelle(n) nicht mehr erreicht; Fehlschläge +431 |
| Kanal 205–209 | 203,5–209 | ja | ins Wasser (Tod) 2650× | 4 | **17,91** (2650 in 148) | — | Lösungen 6 → 4; Fehlschläge +316 |
| Niedriger Steg 221–226 | 220–226 | ja | Wand (steckt) 18× | 2 | **0,37** (34 in 92) | — | Fehlschläge +10 |
| Kanal 260–264 | 258,5–264 | ja | ins Wasser (Tod) 1968× | 3 | **4,69** (1968 in 420) | — | Lösungen 2 → 3; Fehlschläge +711 |
| Häufung 276–284 (Keiler 281) | 276–284 | ja | dritter Treffer (Tod) 40× | 30 | **0,03** (40 in 1504) | — | neu |
| Niedriger Steg 289–294 | 288–294 | ja | dritter Treffer (Tod) 28× | 6 | **0,08** (55 in 716) | — | Fehlschläge +38 |
| Kanal 300–305 | 298,5–305 | ja | ins Wasser (Tod) 1565× | 4 | **3,06** (1565 in 512) | — | Lösungen 3 → 4; Fehlschläge +946 |
| Häufung 328–332 | 328–332 | ja | — | 8 | **0** (0 in 852) | — | neu |
| Häufung 336–348 | 336–348 | ja | — | 13 | **0** (0 in 1424) | — | neu |
| Kanal 351–355 | 349,5–355 | ja | ins Wasser (Tod) 829× | 4 | **9,01** (829 in 92) | — | Fehlschläge +338 |
| Häufung 356–360 (Fuchs 358,5) | 356–360 | ja | dritter Treffer (Tod) 11× | 13 | **0,14** (11 in 76) | — | Lösungen 8 → 13; Fehlschläge +11 |
| Kanal 400–404 | 398,5–404 | ja | ins Wasser (Tod) 372× | 2 | **3,58** (372 in 104) | — | Lösungen 4 → 2; Fehlschläge +208 |
| Häufung 408–420 (Fuchs 416) | 408–420 | ja | dritter Treffer (Tod) 124× | 10 | **0,12** (124 in 1060) | — | neu |
| Häufung 432–440 (Keiler 436) | 432–440 | ja | dritter Treffer (Tod) 232× | 9 | **1,18** (232 in 196) | — | neu |

## Die Stellen einzeln

### Kanal 40–44

*Kachel 38,5–44 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 303×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(153 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(35 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden → Höhe 13 *(8 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 188× gewählt in 196 Zellen, 303 Fehlschläge, 284 Versuche bzw. 28 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +29

### Kanal 70–78

*Kachel 68,5–78 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 574×
- **Lösungen:** 12 verschiedene
  - ohne Tritt in der Stelle *(115 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Klappbruecke → Auffahrt *(98 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Klappbruecke *(44 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Auffahrt *(7 Zellen dahinter, Tasten: Springen, Ducken)*
  - Boden *(6 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden → Auffahrt *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,8 → Klappbruecke *(3 Zellen dahinter, Tasten: Springen)*
  - Boden → Klappbruecke *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10,4 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,4 → Auffahrt *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,3 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,4 → Klappbruecke *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 940× gewählt in 1239 Zellen, 574 Fehlschläge, 51 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 9 → 12; Fehlschläge +80

### Kanal 160–165

*Kachel 158,5–165 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 2961×
- **Treffer:** Ball flach 55×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(313 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 13 *(12 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 *(12 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 1512× gewählt in 830 Zellen, 2961 Fehlschläge, 15783 Versuche bzw. 16 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 6 Zelle(n) nicht mehr erreicht; Fehlschläge +431
  - bei 159,9: treffer:kloot (Pokal 58 → 58) — erste ungültige Zelle `158|23|l|24|2` landet in 159|23|l|24|2, 1 Zellen dahinter (erkannt 2026-12-30T16:57:04)
  - bei 160,14: treffer:kloot (Pokal 58 → 58) — erste ungültige Zelle `158|26|b|24|2` landet in 160|26|b|24|2, 2 Zellen dahinter (erkannt 2026-12-30T16:57:16)
  - bei 160,14: treffer:kloot (Pokal 58 → 58) — erste ungültige Zelle `158|24|l|24|2` landet in 160|24|l|24|2, 1 Zellen dahinter (erkannt 2026-12-30T16:59:06)
  - bei 163,76: treffer:fuchs (Pokal 44 → ?) — erste ungültige Zelle `158|26|l|24|2` nicht erreicht (Lauf endet gestorben bei 163.76), 1 Zellen dahinter (erkannt 2026-12-30T17:00:15)
  - bei 164,65: fortschritt:ball-getreten (Pokal 59 → 59) — erste ungültige Zelle `165|26|b|25|2` landet in 164|26|b|25|2, 3 Zellen dahinter (erkannt 2026-12-30T18:30:56)
  - bei 164,81: fortschritt:ball-getreten (Pokal 59 → 59) — erste ungültige Zelle `165|24|l|25|2` landet in 164|24|l|25|2, 4 Zellen dahinter (erkannt 2026-12-30T18:32:27)

### Kanal 205–209

*Kachel 203,5–209 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 2650×
- **Treffer:** Ball flach 5×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(81 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(34 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Boden → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 148× gewählt in 234 Zellen, 2650 Fehlschläge, 183 Versuche bzw. 38 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 6 → 4; Fehlschläge +316

### Niedriger Steg 221–226

*Kachel 220–226 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 18×, Decke (steckt) 16×
- **Lösungen:** 2 verschiedene
  - Boden *(87 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(58 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 92× gewählt in 75 Zellen, 34 Fehlschläge, 1516 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +10

### Kanal 260–264

*Kachel 258,5–264 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1968×
- **Treffer:** Ball flach 44×, Ball als Flanke 19×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(296 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 13 *(35 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(9 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 420× gewählt in 399 Zellen, 1968 Fehlschläge, 53 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 2 → 3; Fehlschläge +711

### Häufung 276–284 (Keiler 281)

*Kachel 276–284 · Revier von Keiler 281*

- **Grund:** dritter Treffer (Tod) 40×
- **Treffer:** Ball als Flanke 774×, Keiler 632×, Ball flach 7×
- **Lösungen:** 30 verschiedene
  - ohne Tritt in der Stelle *(236 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 10,8 → Höhe 11,5 *(34 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 11,2 → Höhe 11,8 *(33 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - fehnhaus *(20 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,4 *(13 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Höhe 11,2 → Höhe 11,8 → Boden *(13 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 10,8 *(11 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,8 *(9 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10,4 → fehnhaus *(8 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,1 *(8 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 11,1 → Höhe 10,4 *(6 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 11 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,1 → Höhe 10,4 → fehnhaus *(5 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 10,4 → Boden *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,8 → Höhe 12,6 → Boden *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,1 → Höhe 10,6 → Höhe 11,2 → Höhe 12,4 → Boden *(3 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11,2 → Höhe 11,8 → fehnhaus *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10,8 → Höhe 11,5 → fehnhaus *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,1 → Boden *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 9,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,2 → Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 → fehnhaus *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 11,1 → Höhe 10,6 → Höhe 11,2 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11,5 → Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,1 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Höhe 12 *(1 Zelle dahinter, Tasten: Ducken, Schießen)*
  - Höhe 10,8 → Höhe 11,6 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1504× gewählt in 1129 Zellen, 40 Fehlschläge, 348 Versuche bzw. 17 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 289–294

*Kachel 288–294 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 28×, Decke (steckt) 15×, Wand (steckt) 12×
- **Treffer:** Ball als Flanke 237×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(170 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(74 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden → Steg oben *(54 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Boden *(50 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Höhe 8,8 *(11 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 12,3 → Boden *(8 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 716× gewählt in 485 Zellen, 55 Fehlschläge, 654 Versuche bzw. 37 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +38

### Kanal 300–305

*Kachel 298,5–305 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1565×
- **Treffer:** Ball als Flanke 9×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(103 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 13 *(68 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(15 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,4 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 512× gewählt in 490 Zellen, 1565 Fehlschläge, 1844 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 3 → 4; Fehlschläge +946

### Häufung 328–332

*Kachel 328–332 · kein Gegner in der Nähe*

- **Grund:** —
- **Treffer:** kloot 158×, Kugel stößt 61×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(309 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - scheune *(66 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(46 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 7,8 *(41 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 10,4 → Boden *(30 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,8 → scheune *(21 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 10,4 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 852× gewählt in 726 Zellen, 0 Fehlschläge, 387 Versuche bzw. 27 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 336–348

*Kachel 336–348 · kein Gegner in der Nähe*

- **Grund:** —
- **Treffer:** kloot 444×, Kugel stößt 335×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(118 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(89 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - taubenschlag *(24 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,6 *(16 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - scheune *(7 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,3 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 5,2 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - taubenschlag → Boden *(4 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 12,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,8 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - taubenschlag → Höhe 5,2 *(2 Zellen dahinter, Tasten: Springen)*
  - taubenschlag → scheune → Höhe 7,8 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1424× gewählt in 2189 Zellen, 0 Fehlschläge, 2212 Versuche bzw. 3 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 351–355

*Kachel 349,5–355 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 829×
- **Treffer:** Ball flach 41×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(189 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 13 *(4 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 92× gewählt in 430 Zellen, 829 Fehlschläge, 1188 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +338

### Häufung 356–360 (Fuchs 358,5)

*Kachel 356–360 · Revier von Fuchs 358,5*

- **Grund:** dritter Treffer (Tod) 11×
- **Treffer:** Fuchs 131×, Ball flach 46×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(84 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(35 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 12,1 *(12 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,6 *(6 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 12,4 → Boden *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,9 → Höhe 12,3 *(5 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 11,2 *(3 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 12 *(3 Zellen dahinter, Tasten: nur laufen)*
  - Boden → Höhe 11,9 → Höhe 12,4 → Boden *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,5 *(2 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,6 → Höhe 12,7 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 76× gewählt in 253 Zellen, 11 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 8 → 13; Fehlschläge +11

### Kanal 400–404

*Kachel 398,5–404 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 372×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(91 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 13 *(7 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 104× gewählt in 136 Zellen, 372 Fehlschläge, 16 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 4 → 2; Fehlschläge +208

### Häufung 408–420 (Fuchs 416)

*Kachel 408–420 · Revier von Fuchs 416*

- **Grund:** dritter Treffer (Tod) 124×
- **Treffer:** Ball flach 131×, Fuchs 69×, Ball als Flanke 20×
- **Lösungen:** 10 verschiedene
  - Boden *(63 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - ohne Tritt in der Stelle *(42 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,3 → Höhe 12,1 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,6 *(3 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,5 → Höhe 11,9 → Boden *(2 Zellen dahinter, Tasten: Ducken)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Boden → kiste *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Boden → Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1060× gewählt in 653 Zellen, 124 Fehlschläge, 194 Versuche bzw. 16 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 432–440 (Keiler 436)

*Kachel 432–440 · Revier von Keiler 436*

- **Grund:** dritter Treffer (Tod) 232×
- **Treffer:** Keiler 246×, Ball als Flanke 136×
- **Lösungen:** 9 verschiedene
  - Boden *(31 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - ohne Tritt in der Stelle *(29 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,3 *(9 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,3 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10,6 → Boden *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,2 → Höhe 11,8 → Boden *(3 Zellen dahinter, Tasten: Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 196× gewählt in 262 Zellen, 232 Fehlschläge, 567 Versuche bzw. 48 s von der ersten Zelle hier bis zur ersten dahinter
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
| 5 | Kanal 160–165 | 164,65–164,81 | 2 | 7 | fortschritt:ball-getreten (2×) | Zelle `165|26|b|25|2`: Pokal 59 → 59, x 165.24 → 164.65 |
| 5 | Kachel 170–180 | 174,25–179,92 | 191 | 399 | fortschritt:ball-verloren (135×) | Zelle `171|23|l|23|2`: Pokal 57 → 53, x 171.1 → 176.79 |
| 5 | Kachel 180–190 | 182,82–183,32 | 2 | 15 | fortschritt:ball-verloren (1×) | Zelle `182|26|l|22|2`: Pokal 56 → 56, x 182.49 → 182.82 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 5, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 164: 2, 174: 2, 175: 154, 176: 30, 177: 2, 178: 3, 179: 2, 182: 1, 183: 1

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-30T19:07:29","versuche":87240,"beispiel":false,"bestwert":447.51,"stellen":{"kanal-40-44":{"durch":true,"loesungen":3,"fehlschlaege":303,"gewaehlt":188},"kanal-70-78":{"durch":true,"loesungen":12,"fehlschlaege":574,"gewaehlt":940},"kanal-160-165":{"durch":true,"loesungen":4,"fehlschlaege":2961,"gewaehlt":1512},"kanal-205-209":{"durch":true,"loesungen":4,"fehlschlaege":2650,"gewaehlt":148},"steg-221-226":{"durch":true,"loesungen":2,"fehlschlaege":34,"gewaehlt":92},"kanal-260-264":{"durch":true,"loesungen":3,"fehlschlaege":1968,"gewaehlt":420},"haeufung-276-284":{"durch":true,"loesungen":30,"fehlschlaege":40,"gewaehlt":1504},"steg-289-294":{"durch":true,"loesungen":6,"fehlschlaege":55,"gewaehlt":716},"kanal-300-305":{"durch":true,"loesungen":4,"fehlschlaege":1565,"gewaehlt":512},"haeufung-328-332":{"durch":true,"loesungen":8,"fehlschlaege":0,"gewaehlt":852},"haeufung-336-348":{"durch":true,"loesungen":13,"fehlschlaege":0,"gewaehlt":1424},"kanal-351-355":{"durch":true,"loesungen":4,"fehlschlaege":829,"gewaehlt":92},"haeufung-356-360":{"durch":true,"loesungen":13,"fehlschlaege":11,"gewaehlt":76},"kanal-400-404":{"durch":true,"loesungen":2,"fehlschlaege":372,"gewaehlt":104},"haeufung-408-420":{"durch":true,"loesungen":10,"fehlschlaege":124,"gewaehlt":1060},"haeufung-432-440":{"durch":true,"loesungen":9,"fehlschlaege":232,"gewaehlt":196}}}
-->
