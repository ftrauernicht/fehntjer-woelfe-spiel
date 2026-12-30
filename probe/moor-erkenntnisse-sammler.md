# Erkenntnisse des Lerners: moor · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/moor-archiv-sammler.json`, Stand des Archivs 2026-12-30T23:04:04 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 447,55** (Zelle `436|22|b|50|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 144 (Tor braucht 30, dazu 10 getretene Bälle — hier 51) — Zielweg 5273 Bilder = 87,9 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 1 von 22173 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (**verfehlt**, siehe unten) |
| Schwerste Stellen | 1. Kanal 262–280 (1,49) · 2. Kanal 400–406 (1,43) · 3. Kanal 345–372 (1,03) |
| Gesammelt | höchstens **51 von 52 Bällen** (bei Kachel 447,2); lückenlos bis Kachel **324,5** (42 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | Ball 324,5 unten |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 324,5 unten (in 2,8 % der Zellen dahinter) · 438 (in 36,1 % der Zellen dahinter) · 424,9 (in 48,6 % der Zellen dahinter) |
| Sitzungen | 3: #1 frisch, 58232 Versuche in 60 min · #2 aus Archiv, 32848 Versuche in 45 min · #3 aus Archiv, 24176 Versuche in 40 min |
| Stichproben „geladen = am Stück" | 140 gut, 0 schlecht |
| Umfang | 115256 Versuche, 47536 Zellen, 5000 Ereignisse plus 64859 verdichtete |
| Seit dem letzten Bericht | Bestwert 372,42 → 447,55, Versuche 53212 → 115256, Stand vorher 2026-12-30T21:24:57 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **30 im Pokal** und **10 getretenen Bällen** auf (`GRENZEN` in `level-moor.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 430): 715 Zellen, nach getretenen Bällen 45: 9, 46: 87, 47: 115, 48: 150, 49: 182, 50: 146, 51: 26.
- **Woher der Pokal auf dem Zielweg kam** (151 Archivzellen auf dem Weg, 5273 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 4 | 18 | 0 → 1 | 0 |
| 16,4 | 150 | 1 → 3 | 0 |
| 21,2 | 276 | 3 → 4 | 0 |
| 29,9 | 378 | 4 → 5 | 0 |
| 48,2 | 564 | 5 → 7 | 0 |
| 56 | 858 | 7 → 13 | 0 |
| 75,7 | 1080 | 13 → 13 | 1 |
| 91 | 1290 | 13 → 21 | 1 |
| 104 | 1410 | 21 → 23 | 1 |
| 111,8 | 1548 | 23 → 29 | 1 |
| 133,5 | 1698 | 29 → 31 | 1 |
| 161,9 | 1920 | 31 → 37 | 1 |
| 168,2 | 1962 | 37 → 46 | 1 |
| 220 | 2568 | 46 → 57 | 1 |
| 238,4 | 2700 | 57 → 58 | 1 |
| 242 | 2724 | 58 → 59 | 1 |
| 246,7 | 2766 | 59 → 60 | 1 |
| 254,7 | 2844 | 60 → 71 | 1 |
| 259,2 | 2874 | 71 → 72 | 1 |
| 290,6 | 3186 | 72 → 76 | 1 |
| 321,6 | 3510 | 76 → 86 | 1 |
| 327,9 | 3552 | 86 → 100 | 1 |
| 346,3 | 3942 | 100 → 109 | 1 |
| 358,4 | 4032 | 109 → 110 | 1 |
| 381,6 | 4200 | 110 → 111 | 1 |
| 385,8 | 4236 | 111 → 114 | 1 |
| 389,3 | 4410 | 114 → 124 | 1 |
| 409,8 | 4614 | 124 → 129 | 1 |
| 421,5 | 4824 | 129 → 130 | 1 |
| 428,7 | 4992 | 130 → 133 | 1 |
| 420,9 | 5046 | 133 → 134 | 1 |
| 428,2 | 5124 | 134 → 143 | 1 |
| 437,9 | 5208 | 143 → 144 | 1 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 30–35 | 28,5–35 | ja | ins Wasser (Tod) 307× | 5 | **1** (307 in 308) | — | Fehlschläge +42 |
| Kanal 60–68 | 58,5–68 | ja | ins Wasser (Tod) 350× | 8 | **0,88** (350 in 400) | — | Lösungen 7 → 8; Fehlschläge +63 |
| Kante bei 78 | 75–78,5 | ja | dritter Treffer (Tod) 4× | 13 | **0,01** (4 in 360) | — | Lösungen 9 → 13 |
| Kanal 96–118 | 94,5–118 | ja | ins Wasser (Tod) 972× | 18 | **0,37** (972 in 2612) | — | Lösungen 19 → 18; Fehlschläge +92 |
| Kanal 132–160 | 130,5–160 | ja | ins Wasser (Tod) 2254× | 8 | **0,55** (2255 in 4084) | — | Lösungen 9 → 8; Fehlschläge +403 |
| Kanal 178–200 | 176,5–200 | ja | ins Wasser (Tod) 1528× | 15 | **0,54** (1528 in 2812) | — | Lösungen 12 → 15; Fehlschläge +401 |
| Kanal 222–236 | 220,5–236 | ja | ins Wasser (Tod) 3303× | 4 | **0,88** (3305 in 3752) | — | Fehlschläge +852 |
| Kante bei 244 | 241–244,5 | ja | Wand (steckt) 5× | 4 | **0** (5 in 3744) | — | unverändert |
| Kanal 262–280 | 260,5–280 | ja | ins Wasser (Tod) 6035× | 4 | **1,49** (6035 in 4044) | — | Lösungen 2 → 4; Fehlschläge +1114 |
| Kanal 300–310 | 298,5–310 | ja | ins Wasser (Tod) 3784× | 6 | **0,47** (3784 in 8008) | — | Lösungen 5 → 6; Fehlschläge +3248 |
| Kanal 345–372 | 343,5–372 | ja | ins Wasser (Tod) 1180× | 8 | **1,03** (1180 in 1148) | — | Lösungen 1 → 8; Fehlschläge +1080 |
| Kanal 400–406 | 398,5–406 | ja | ins Wasser (Tod) 338× | 5 | **1,43** (343 in 240) | — | neu |
| Häufung 412–416 (Fuchs 414) | 412–416 | ja | dritter Treffer (Tod) 23× | 11 | **0,16** (23 in 144) | — | neu |
| Häufung 428–432 (Keiler 432) | 428–432 | ja | dritter Treffer (Tod) 21× | 13 | **0,2** (21 in 104) | — | neu |

## Die Stellen einzeln

### Kanal 30–35

*Kachel 28,5–35 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 307×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(69 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(53 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden → Höhe 13 *(17 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 13 *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 308× gewählt in 401 Zellen, 307 Fehlschläge, 106 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +42

### Kanal 60–68

*Kachel 58,5–68 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 350×
- **Treffer:** Ball flach 1×
- **Lösungen:** 8 verschiedene
  - Höhe 12,3 *(83 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - ohne Tritt in der Stelle *(51 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,3 → Höhe 11,8 *(17 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden → Höhe 13 *(11 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 13 *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13,1 *(3 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 12,3 → Höhe 13 *(3 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 400× gewählt in 431 Zellen, 350 Fehlschläge, 115 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 7 → 8; Fehlschläge +63

### Kante bei 78

*Kachel 75–78,5 · 2 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 4×
- **Treffer:** Fuchs 22×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(154 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,6 *(27 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,5 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,3 → Höhe 12,1 *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,3 → Höhe 12,2 → Höhe 11 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,8 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11 → Boden → Höhe 11,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11 → Boden *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 11 *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 11,6 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 360× gewählt in 309 Zellen, 4 Fehlschläge, 34 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 9 → 13

### Kanal 96–118

*Kachel 94,5–118 · 22 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 972×
- **Lösungen:** 18 verschiedene
  - ohne Tritt in der Stelle *(79 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - bohlenweg *(49 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,2 *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,4 *(11 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 13 → bohlenweg *(10 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 13 → Höhe 13,1 → Höhe 13 → bohlenweg *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 13 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13 → Höhe 12,3 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,9 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → bohlenweg → Höhe 13 → bohlenweg *(5 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12,3 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - bohlenweg → Höhe 13,1 → bohlenweg *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,2 → bohlenweg *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - bohlenweg → Höhe 13 → Höhe 13,1 → bohlenweg *(3 Zellen dahinter, Tasten: Springen)*
  - bohlenweg → Boden → bohlenweg *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 → Höhe 12,3 → bohlenweg *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2612× gewählt in 2491 Zellen, 972 Fehlschläge, 371 Versuche bzw. 17 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 19 → 18; Fehlschläge +92

### Kanal 132–160

*Kachel 130,5–160 · 28 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 2254×, dritter Treffer (Tod) 1×
- **Treffer:** Ball als Flanke 1×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(273 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 12,4 *(26 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 13 *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - bohlenweg *(4 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13,1 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13,2 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13,2 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13,3 *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 4084× gewählt in 2217 Zellen, 2255 Fehlschläge, 3727 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 9 → 8; Fehlschläge +403

### Kanal 178–200

*Kachel 176,5–200 · 22 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1528×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(214 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - bohlenweg *(53 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 13 *(36 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13 → bohlenweg *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - bohlenweg → Höhe 12,2 *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - bohlenweg → Höhe 13 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,3 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → Höhe 13,1 → Höhe 13 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - bohlenweg → Höhe 13 → Höhe 13,1 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - bohlenweg → Höhe 13 → bohlenweg *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 13,1 → Höhe 13 → Höhe 13,1 → bohlenweg *(2 Zellen dahinter, Tasten: Springen)*
  - bohlenweg → Höhe 12,2 → bohlenweg *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,3 → bohlenweg *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Boden → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13 → Höhe 13,1 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2812× gewählt in 2264 Zellen, 1528 Fehlschläge, 1653 Versuche bzw. 41 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 12 → 15; Fehlschläge +401

### Kanal 222–236

*Kachel 220,5–236 · 14 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 3303×, dritter Treffer (Tod) 2×
- **Treffer:** Fuchs 3×, Ball flach 1×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(467 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 12,2 *(19 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 13 *(11 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 3752× gewählt in 1398 Zellen, 3305 Fehlschläge, 3329 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +852

### Kante bei 244

*Kachel 241–244,5 · 2 Kacheln hoch*

- **Grund:** Wand (steckt) 5×
- **Lösungen:** 4 verschiedene
  - Boden *(274 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(257 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden → Höhe 11 *(22 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 3744× gewählt in 639 Zellen, 5 Fehlschläge, 110 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Kanal 262–280

*Kachel 260,5–280 · 18 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 6035×
- **Lösungen:** 4 verschiedene
  - Höhe 12,2 *(145 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(34 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 12,2 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,2 → Höhe 13 → Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 4044× gewählt in 1706 Zellen, 6035 Fehlschläge, 18464 Versuche bzw. 18 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 2 → 4; Fehlschläge +1114

### Kanal 300–310

*Kachel 298,5–310 · 10 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 3784×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(542 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13 *(21 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 13 → Höhe 13,1 *(7 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 13 → Höhe 13,1 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13,3 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 8008× gewählt in 2002 Zellen, 3784 Fehlschläge, 9 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 5 → 6; Fehlschläge +3248

### Kanal 345–372

*Kachel 343,5–372 · 27 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1180×
- **Treffer:** Ball als Flanke 1×
- **Lösungen:** 8 verschiedene
  - Höhe 13 → bohlenweg *(70 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 *(33 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(11 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - bohlenweg → Höhe 13 *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 13 → Höhe 13,1 → Höhe 13 *(6 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 13 → bohlenweg → Höhe 13 *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 → bohlenweg → Höhe 13 → Höhe 13,1 → Höhe 13 → Höhe 13,1 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 → Höhe 13,1 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 1148× gewählt in 3390 Zellen, 1180 Fehlschläge, 3732 Versuche bzw. 5 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 1 → 8; Fehlschläge +1080

### Kanal 400–406

*Kachel 398,5–406 · 6 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 338×, dritter Treffer (Tod) 5×
- **Treffer:** Ball als Flanke 24×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(63 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(23 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13,1 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Boden → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 240× gewählt in 244 Zellen, 343 Fehlschläge, 1402 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 412–416 (Fuchs 414)

*Kachel 412–416 · Revier von Fuchs 414*

- **Grund:** dritter Treffer (Tod) 23×
- **Treffer:** Fuchs 53×, Ball flach 6×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(108 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,3 → Höhe 11,7 → Boden *(25 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Boden *(9 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 11,2 *(8 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,9 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,4 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 → Boden *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,3 → Höhe 12,1 *(1 Zelle dahinter, Tasten: Schießen)*
  - Höhe 11,3 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 11,6 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 144× gewählt in 178 Zellen, 23 Fehlschläge, 8797 Versuche bzw. 12 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 428–432 (Keiler 432)

*Kachel 428–432 · Revier von Keiler 432*

- **Grund:** dritter Treffer (Tod) 21×
- **Treffer:** Keiler 70×, Ball als Flanke 6×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(125 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 10,6 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,2 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11 *(3 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 10,6 → Höhe 11,3 → Höhe 12,4 → Boden *(2 Zellen dahinter, Tasten: Ducken, Schießen)*
  - Höhe 12,1 → Boden → Höhe 11,6 → Höhe 12,5 *(2 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 11,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,3 → Höhe 12,4 → Boden *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,6 → Höhe 10,9 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 11,6 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 11 → Höhe 12 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 104× gewählt in 283 Zellen, 21 Fehlschläge, 4271 Versuche bzw. 9 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Wo die Szene keinen Grund kennt

Jeder Eintrag hier ist ein Mangel der Szene, nicht des Levels: Dort weiß das Spiel nicht, warum es endete, und der Lerner kann nicht gezielt anders probieren.

- Kachel 248 · steckt: 1× (Kachel 248,5–248,5)

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-30T23:04:04","versuche":115256,"beispiel":false,"bestwert":447.55,"stellen":{"kanal-30-35":{"durch":true,"loesungen":5,"fehlschlaege":307,"gewaehlt":308},"kanal-60-68":{"durch":true,"loesungen":8,"fehlschlaege":350,"gewaehlt":400},"kante-78":{"durch":true,"loesungen":13,"fehlschlaege":4,"gewaehlt":360},"kanal-96-118":{"durch":true,"loesungen":18,"fehlschlaege":972,"gewaehlt":2612},"kanal-132-160":{"durch":true,"loesungen":8,"fehlschlaege":2255,"gewaehlt":4084},"kanal-178-200":{"durch":true,"loesungen":15,"fehlschlaege":1528,"gewaehlt":2812},"kanal-222-236":{"durch":true,"loesungen":4,"fehlschlaege":3305,"gewaehlt":3752},"kante-244":{"durch":true,"loesungen":4,"fehlschlaege":5,"gewaehlt":3744},"kanal-262-280":{"durch":true,"loesungen":4,"fehlschlaege":6035,"gewaehlt":4044},"kanal-300-310":{"durch":true,"loesungen":6,"fehlschlaege":3784,"gewaehlt":8008},"kanal-345-372":{"durch":true,"loesungen":8,"fehlschlaege":1180,"gewaehlt":1148},"kanal-400-406":{"durch":true,"loesungen":5,"fehlschlaege":343,"gewaehlt":240},"haeufung-412-416":{"durch":true,"loesungen":11,"fehlschlaege":23,"gewaehlt":144},"haeufung-428-432":{"durch":true,"loesungen":13,"fehlschlaege":21,"gewaehlt":104}}}
-->
