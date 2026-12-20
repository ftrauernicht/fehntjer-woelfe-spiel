# Erkenntnisse des Lerners: dorf · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/dorf-archiv-sammler.json`, Stand des Archivs 2026-12-20T15:41:13 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 433,42** (Zelle `433|26|b|49|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 91 (Tor braucht 29, dazu 0 getretene Bälle — hier 49) — Zielweg 6552 Bilder = 109,2 s Spielzeit, nachgespielt 2026-12-20T15:40:31 |
| Gründe „unbekannt" | 0 von 18788 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Häufung 300–304 (Fuchs 308) (1,24) · 2. Kanal 124–132 (1,01) · 3. Häufung 252–284 (0,66) |
| Gesammelt | höchstens **49 von 49 Bällen** (bei Kachel 433,4); lückenlos bis Kachel **433,4** (49 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | **keiner — Platin** |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 355 oben (in 0,7 % der Zellen dahinter) · 361 oben (in 1,8 % der Zellen dahinter) · 379,5 (in 12,9 % der Zellen dahinter) |
| Sitzungen | 4: #1 frisch, 45704 Versuche in 45 min · #2 aus Archiv, 284 Versuche in 2 min · #3 aus Archiv, 33552 Versuche in 60 min · #4 aus Archiv, 12 Versuche in 61 s |
| Stichproben „geladen = am Stück" | 101 gut, 0 schlecht |
| Umfang | 79552 Versuche, 48458 Zellen, 5000 Ereignisse plus 43518 verdichtete |
| Seit dem letzten Bericht | Bestwert 402,44 → 433,42, Versuche 79540 → 79552, Stand vorher 2026-12-20T15:24:46 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **29 im Pokal** und **0 getretenen Bällen** auf (`GRENZEN` in `level-dorf.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 416): 2 Zellen, nach getretenen Bällen 49: 2.
- **Woher der Pokal auf dem Zielweg kam** (107 Archivzellen auf dem Weg, 6552 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 10,4 | 84 | 0 → 1 | 0 |
| 42,2 | 438 | 1 → 1 | 1 |
| 67,3 | 870 | 1 → 14 | 1 |
| 67,6 | 876 | 14 → 15 | 1 |
| 84,8 | 1752 | 15 → 28 | 1 |
| 101,3 | 1908 | 28 → 34 | 1 |
| 106,7 | 1944 | 34 → 35 | 1 |
| 117,5 | 2016 | 35 → 36 | 1 |
| 135,4 | 2136 | 36 → 38 | 1 |
| 192,9 | 2748 | 38 → 39 | 2 |
| 216,4 | 3288 | 39 → 46 | 2 |
| 214,3 | 3402 | 46 → 51 | 2 |
| 217,1 | 3444 | 51 → 52 | 2 |
| 211,3 | 3486 | 52 → 53 | 2 |
| 228,7 | 3642 | 53 → 58 | 2 |
| 235,9 | 3690 | 58 → 59 | 2 |
| 218,9 | 3882 | 59 → 60 | 2 |
| 235,4 | 4062 | 60 → 61 | 2 |
| 254,1 | 4200 | 61 → 62 | 2 |
| 261,3 | 4302 | 62 → 63 | 2 |
| 283,8 | 4470 | 63 → 64 | 2 |
| 288,3 | 4500 | 64 → 65 | 2 |
| 301,1 | 4638 | 65 → 70 | 2 |
| 312,8 | 4716 | 70 → 71 | 2 |
| 334,1 | 4890 | 71 → 77 | 2 |
| 333,6 | 5046 | 77 → 81 | 2 |
| 323,1 | 5340 | 81 → 82 | 2 |
| 342,7 | 5520 | 82 → 83 | 2 |
| 363,6 | 5670 | 83 → 84 | 2 |
| 360,4 | 5946 | 84 → 86 | 2 |
| 379,2 | 6078 | 86 → 87 | 2 |
| 387,6 | 6204 | 87 → 88 | 2 |
| 405,6 | 6354 | 88 → 90 | 2 |
| 418,4 | 6450 | 90 → 91 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 317× | 12 | **0,3** (318 in 1064) | — | unverändert |
| Kanal 66–92 | 64,5–92 | ja | ins Wasser (Tod) 6280× | 17 | **0,55** (6280 in 11424) | — | unverändert |
| Kanal 124–132 | 122,5–132 | ja | ins Wasser (Tod) 578× | 16 | **1,01** (579 in 572) | — | unverändert |
| Häufung 224–232 | 224–232 | ja | vors Auto gelaufen (Tod) 794× | 9 | **0,36** (835 in 2288) | — | unverändert |
| Häufung 252–284 | 252–284 | ja | dritter Treffer (Tod) 1562× | 7 | **0,66** (1562 in 2384) | — | unverändert |
| Kanal 284–302 | 282,5–302 | ja | ins Wasser (Tod) 780× | 7 | **0,62** (787 in 1264) | — | unverändert |
| Häufung 300–304 (Fuchs 308) | 300–304 | ja | ins Wasser (Tod) 262× | 2 | **1,24** (322 in 260) | — | unverändert |
| Häufung 328–340 (Fuchs 342) | 328–340 | ja | dritter Treffer (Tod) 423× | 15 | **0,09** (423 in 4556) | — | unverändert |
| Häufung 348–356 (Fuchs 342, Fuchs 358) | 348–356 | ja | dritter Treffer (Tod) 247× | 12 | **0,34** (247 in 728) | — | Fehlschläge +1 |

## Die Stellen einzeln

### Kanal 44–52

*Kachel 42,5–52 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 317×, dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 36×
- **Lösungen:** 12 verschiedene
  - ohne Tritt in der Stelle *(122 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Klappbruecke *(25 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Auffahrt *(13 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Klappbruecke → Auffahrt *(9 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden → Klappbruecke *(5 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11,6 *(5 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 12 → Höhe 11,9 *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 12,2 *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 10,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 12,1 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 12,7 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1064× gewählt in 710 Zellen, 318 Fehlschläge, 362 Versuche bzw. 12 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Kanal 66–92

*Kachel 64,5–92 · 26 Kacheln Wasser, 2 Tritte (pfahl, tjalk)*

- **Grund:** ins Wasser (Tod) 6280×
- **Treffer:** Ball als Flanke 3×, Fuchs 2×
- **Lösungen:** 17 verschiedene
  - rah *(501 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(246 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - tjalk 72 *(65 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - rah → korb *(20 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 6,5 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13 *(14 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - tjalk 72 → Höhe 11,9 *(12 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,3 → Höhe 11,9 *(11 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 5,5 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - rah → tjalk 72 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - korb *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 13 → tjalk 72 → rah *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - pfahl 68,6 *(3 Zellen dahinter, Tasten: Springen)*
  - rah → Höhe 3,7 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 3,7 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 8,2 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 11424× gewählt in 5497 Zellen, 6280 Fehlschläge, 580 Versuche bzw. 20 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Kanal 124–132

*Kachel 122,5–132 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 578×, dritter Treffer (Tod) 1×
- **Treffer:** Fuchs 1×
- **Lösungen:** 16 verschiedene
  - ohne Tritt in der Stelle *(84 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Klappbruecke *(55 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(19 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Klappbruecke → Auffahrt *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Auffahrt *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,5 → Boden → Klappbruecke *(10 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,5 → Klappbruecke → Auffahrt *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 → Auffahrt *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,1 → Boden → Klappbruecke *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke → Höhe 11,8 → Höhe 12,4 → Klappbruecke → Auffahrt *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 → Klappbruecke *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12 → Klappbruecke → Auffahrt *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,5 → Boden → Klappbruecke → Auffahrt *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 572× gewählt in 1066 Zellen, 579 Fehlschläge, 1928 Versuche bzw. 52 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Häufung 224–232

*Kachel 224–232 · kein Gegner in der Nähe*

- **Grund:** vors Auto gelaufen (Tod) 794×, dritter Treffer (Tod) 41×
- **Treffer:** Ball flach 206×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(456 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - ampel *(167 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Boden *(132 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 12,5 *(8 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,6 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen)*
  - ampel → Boden *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 12,5 → Boden *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2288× gewählt in 2093 Zellen, 835 Fehlschläge, 1318 Versuche bzw. 58 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Häufung 252–284

*Kachel 252–284 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 1562×
- **Treffer:** Boßelkugel 1573×
- **Lösungen:** 7 verschiedene
  - wartehaus → Höhe 10,2 → Boden *(46 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(43 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - ohne Tritt in der Stelle *(24 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Höhe 12,5 *(4 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 12,5 → Boden *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,3 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - wartehaus → Höhe 10,2 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2384× gewählt in 2282 Zellen, 1562 Fehlschläge, 24388 Versuche bzw. 44 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Kanal 284–302

*Kachel 282,5–302 · 18 Kacheln Wasser, 2 Tritte (pfahl, seerose)*

- **Grund:** ins Wasser (Tod) 780×, dritter Treffer (Tod) 7×
- **Treffer:** Ball flach 7×
- **Lösungen:** 7 verschiedene
  - Boden → Klappbruecke *(84 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Boden → Klappbruecke → Auffahrt *(15 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden *(11 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Klappbruecke → Höhe 13 *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Klappbruecke → pfahl 294,8 *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden → Klappbruecke → Höhe 12,6 *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Klappbruecke *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 1264× gewählt in 798 Zellen, 787 Fehlschläge, 3153 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Häufung 300–304 (Fuchs 308)

*Kachel 300–304 · Revier von Fuchs 308*

- **Grund:** ins Wasser (Tod) 262×, dritter Treffer (Tod) 60×
- **Treffer:** Ball flach 57×, Fuchs 3×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(111 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 260× gewählt in 160 Zellen, 322 Fehlschläge, 1074 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Häufung 328–340 (Fuchs 342)

*Kachel 328–340 · Revier von Fuchs 342*

- **Grund:** dritter Treffer (Tod) 423×
- **Treffer:** Ball flach 305×, Fuchs 113×, Ball als Flanke 5×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(161 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,8 *(48 Zellen dahinter, Tasten: Ducken, Schießen, Springen, Zurück)*
  - Boden *(38 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11,8 → regal *(36 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,9 *(25 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,8 → regal → Boden *(14 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,6 → Boden *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12 → Höhe 12,7 *(8 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,3 *(7 Zellen dahinter, Tasten: Springen, Zurück)*
  - regal *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 11,4 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 12 → Höhe 12,7 → Boden *(3 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Höhe 11,7 → Höhe 12,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 → Höhe 11,3 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,6 *(2 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 4556× gewählt in 1384 Zellen, 423 Fehlschläge, 549 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Häufung 348–356 (Fuchs 342, Fuchs 358)

*Kachel 348–356 · Revier von Fuchs 342 und Fuchs 358*

- **Grund:** dritter Treffer (Tod) 247×
- **Treffer:** Ball flach 194×, Fuchs 53×
- **Lösungen:** 12 verschiedene
  - ohne Tritt in der Stelle *(190 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - regal *(56 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(28 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - regal → luke *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - luke *(7 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - luke → marktdach *(6 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 11,5 *(3 Zellen dahinter, Tasten: nur laufen)*
  - regal → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,5 → Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,1 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 728× gewählt in 997 Zellen, 247 Fehlschläge, 224 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +1

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-20T15:41:13","versuche":79552,"beispiel":false,"bestwert":433.4232703993118,"stellen":{"kanal-44-52":{"durch":true,"loesungen":12,"fehlschlaege":318,"gewaehlt":1064},"kanal-66-92":{"durch":true,"loesungen":17,"fehlschlaege":6280,"gewaehlt":11424},"kanal-124-132":{"durch":true,"loesungen":16,"fehlschlaege":579,"gewaehlt":572},"haeufung-224-232":{"durch":true,"loesungen":9,"fehlschlaege":835,"gewaehlt":2288},"haeufung-252-284":{"durch":true,"loesungen":7,"fehlschlaege":1562,"gewaehlt":2384},"kanal-284-302":{"durch":true,"loesungen":7,"fehlschlaege":787,"gewaehlt":1264},"haeufung-300-304":{"durch":true,"loesungen":2,"fehlschlaege":322,"gewaehlt":260},"haeufung-328-340":{"durch":true,"loesungen":15,"fehlschlaege":423,"gewaehlt":4556},"haeufung-348-356":{"durch":true,"loesungen":12,"fehlschlaege":247,"gewaehlt":728}}}
-->
