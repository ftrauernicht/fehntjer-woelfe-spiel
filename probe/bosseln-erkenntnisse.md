# Erkenntnisse des Lerners: bosseln · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/bosseln-archiv-durchkommer.json`, Stand des Archivs 2026-12-30T18:31:14 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 447,53** (Zelle `431|20|l|5`), Ende: ziel · Ziel — an der Stelle „Häufung 444–448" |
| Stadion erreicht | **ja** |
| Pokal am Tor | 50 (Tor braucht 30, dazu 10 getretene Bälle — hier 10) — Zielweg 4018 Bilder = 67 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 11020 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Häufung 444–448 (126, noch nicht durch) · 2. Häufung 412–440 (Fuchs 416, Keiler 436) (6,35) · 3. Kanal 351–355 (22,18) |
| Sitzungen | 5: #1 frisch, 9220 Versuche in 8 min · #2 aus Archiv, 7356 Versuche in 7 min · #3 aus Archiv, 1800 Versuche in 2 min · #4 aus Archiv, 2220 Versuche in 3 min · #5 aus Archiv, 2608 Versuche in 2 min |
| Stichproben „geladen = am Stück" | 19 gut, 0 schlecht |
| Umfang | 23204 Versuche, 7625 Zellen, 5000 Ereignisse plus 18766 verdichtete |
| Seit dem letzten Bericht | Bestwert 447,61 → 447,53, Versuche 20596 → 23204, Stand vorher 2026-12-30T17:13:05 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **30 im Pokal** und **10 getretenen Bällen** auf (`GRENZEN` in `level-bosseln.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 430): 316 Zellen, nach Stufe 4: 214, 5: 102 — 214 davon mit geschlossenem Tor (weiteste bei 446,85): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (176 Archivzellen auf dem Weg, 4018 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 13,8 | 84 | 0 → 1 | 0 |
| 17,4 | 108 | 1 → 2 | 0 |
| 25,8 | 168 | 2 → 6 | 0 |
| 92,8 | 726 | 6 → 10 | 0 |
| 105,8 | 816 | 10 → 14 | 0 |
| 166,9 | 1470 | 14 → 32 | 0 |
| 248,1 | 2172 | 32 → 41 | 0 |
| 267,6 | 2430 | 41 → 46 | 0 |
| 272,8 | 2472 | 46 → 47 | 0 |
| 276 | 2532 | 47 → 42 | 1 |
| 306,7 | 2760 | 42 → 43 | 1 |
| 331,5 | 2928 | 43 → 44 | 1 |
| 357,5 | 3102 | 44 → 48 | 1 |
| 395,7 | 3552 | 48 → 49 | 1 |
| 406,7 | 3648 | 49 → 50 | 1 |
| 411 | 3708 | 50 → 54 | 1 |
| 418,1 | 3756 | 54 → 55 | 1 |
| 439,4 | 3960 | 55 → 50 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 40–44 | 38,5–44 | ja | ins Wasser (Tod) 18× | 1 | **1,13** (18 in 16) | — | unverändert |
| Kanal 70–78 | 68,5–78 | ja | — | 3 | **0** (0 in 36) | — | unverändert |
| Häufung 144–148 (Fuchs 151) | 144–148 | ja | dritter Treffer (Tod) 2× | 10 | **0,01** (2 in 240) | — | neu |
| Kanal 160–165 | 158,5–165 | ja | ins Wasser (Tod) 527× | 4 | **2,44** (528 in 216) | — | Lösungen 6 → 4; Fehlschläge +48 |
| Kanal 205–209 | 203,5–209 | ja | ins Wasser (Tod) 481× | 2 | **13,61** (490 in 36) | — | Lösungen 3 → 2; Fehlschläge +67 |
| Niedriger Steg 221–226 | 220–226 | ja | Wand (steckt) 4× | 1 | **0,67** (8 in 12) | — | Lösungen 2 → 1; Fehlschläge +3 |
| Kanal 260–264 | 258,5–264 | ja | ins Wasser (Tod) 264× | 3 | **13,2** (264 in 20) | — | Lösungen 1 → 3; Fehlschläge +38 |
| Niedriger Steg 289–294 | 288–294 | ja | Wand (steckt) 8× | 3 | **0,68** (19 in 28) | — | Fehlschläge +2 |
| Kanal 300–305 | 298,5–305 | ja | ins Wasser (Tod) 319× | 3 | **10,19** (326 in 32) | — | Lösungen 2 → 3; Fehlschläge +39 |
| Kanal 351–355 | 349,5–355 | ja | ins Wasser (Tod) 591× | 1 | **22,18** (621 in 28) | — | Fehlschläge +40 |
| Häufung 356–360 (Fuchs 358,5) | 356–360 | ja | dritter Treffer (Tod) 39× | 3 | **9,75** (39 in 4) | — | Lösungen 5 → 3; Fehlschläge -1 |
| Kanal 400–404 | 398,5–404 | ja | ins Wasser (Tod) 500× | 1 | **20,83** (500 in 24) | — | Fehlschläge +62 |
| Häufung 412–440 (Fuchs 416, Keiler 436) | 412–440 | ja | dritter Treffer (Tod) 2592× | 11 | **6,35** (2592 in 408) | — | Lösungen 4 → 11; Fehlschläge +63 |
| Häufung 444–448 | 444–448 | **nein** | dritter Treffer (Tod) 123× | — | **126** (126 in 0) | — | Fehlschläge +4 |

## Die Stellen einzeln

### Kanal 40–44

*Kachel 38,5–44 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 18×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(9 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Schießen
- **Suchaufwand:** 16× gewählt in 31 Zellen, 18 Fehlschläge, 6 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Kanal 70–78

*Kachel 68,5–78 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** —
- **Lösungen:** 3 verschiedene
  - Boden *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(8 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Klappbruecke → Auffahrt *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 36× gewählt in 77 Zellen, 0 Fehlschläge, 3 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** unverändert

### Häufung 144–148 (Fuchs 151)

*Kachel 144–148 · Revier von Fuchs 151*

- **Grund:** dritter Treffer (Tod) 2×
- **Treffer:** Fuchs 80×, Ball flach 67×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(148 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(21 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 7,8 → Boden *(7 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 7,8 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 *(3 Zellen dahinter, Tasten: Schießen, Ducken)*
  - Höhe 11,5 *(3 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,8 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Schießen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 240× gewählt in 239 Zellen, 2 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 160–165

*Kachel 158,5–165 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 527×, dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 18×, Fuchs 2×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(85 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 13 *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 12,5 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 216× gewählt in 204 Zellen, 528 Fehlschläge, 16468 Versuche bzw. 21 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 6 → 4; Fehlschläge +48

### Kanal 205–209

*Kachel 203,5–209 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 481×, dritter Treffer (Tod) 9×
- **Treffer:** Ball flach 17×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(35 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 *(18 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 36× gewählt in 117 Zellen, 490 Fehlschläge, 42 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 3 → 2; Fehlschläge +67

### Niedriger Steg 221–226

*Kachel 220–226 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 4×, Decke (steckt) 4×
- **Lösungen:** eine — nur ein Weg bekannt
  - Boden *(5 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 12× gewählt in 32 Zellen, 8 Fehlschläge, 415 Versuche bzw. 30 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 2 → 1; Fehlschläge +3

### Kanal 260–264

*Kachel 258,5–264 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 264×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(14 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden *(6 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden → Höhe 13 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 20× gewählt in 39 Zellen, 264 Fehlschläge, 48 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 1 → 3; Fehlschläge +38

### Niedriger Steg 289–294

*Kachel 288–294 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 8×, Decke (steckt) 6×, dritter Treffer (Tod) 5×
- **Treffer:** Ball als Flanke 44×, Keiler 5×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(26 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(4 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Boden *(3 Zellen dahinter, Tasten: Schießen)*
- **Mechanik:** in allen Lösungen: Schießen; verzichtbar: Springen, Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 28× gewählt in 48 Zellen, 19 Fehlschläge, 98 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +2

### Kanal 300–305

*Kachel 298,5–305 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 319×, dritter Treffer (Tod) 7×
- **Treffer:** Keiler 5×, Ball als Flanke 3×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(11 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 32× gewählt in 44 Zellen, 326 Fehlschläge, 20 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 2 → 3; Fehlschläge +39

### Kanal 351–355

*Kachel 349,5–355 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 591×, dritter Treffer (Tod) 30×
- **Treffer:** Ball flach 41×, Fuchs 3×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(18 Zellen dahinter, Tasten: Ducken, Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Schießen
- **Suchaufwand:** 28× gewählt in 34 Zellen, 621 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +40

### Häufung 356–360 (Fuchs 358,5)

*Kachel 356–360 · Revier von Fuchs 358,5*

- **Grund:** dritter Treffer (Tod) 39×
- **Treffer:** Fuchs 36×, Ball flach 26×
- **Lösungen:** 3 verschiedene
  - Höhe 11,5 → Höhe 12,2 *(11 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 *(5 Zellen dahinter, Tasten: Springen)*
  - Boden *(4 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 4× gewählt in 20 Zellen, 39 Fehlschläge, 115 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 5 → 3; Fehlschläge -1

### Kanal 400–404

*Kachel 398,5–404 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 500×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(20 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen
- **Suchaufwand:** 24× gewählt in 40 Zellen, 500 Fehlschläge, 103 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +62

### Häufung 412–440 (Fuchs 416, Keiler 436)

*Kachel 412–440 · Revier von Fuchs 416 und Keiler 436*

- **Grund:** dritter Treffer (Tod) 2592×
- **Treffer:** Ball als Flanke 1519×, Keiler 1026×, Fuchs 154×, +1 weitere
- **Lösungen:** 11 verschiedene
  - Boden → Höhe 11,6 → Boden *(10 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden *(10 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Boden → Höhe 10,9 *(6 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Boden → Höhe 11,4 → Höhe 12,7 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 10,8 → Höhe 10,9 *(3 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 10,6 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - ohne Tritt in der Stelle *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → Höhe 11,1 *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken)*
  - Boden → Höhe 10,8 → Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 → Höhe 11,7 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 408× gewählt in 519 Zellen, 2592 Fehlschläge, 230 Versuche bzw. 9 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 4 → 11; Fehlschläge +63

### Häufung 444–448

*Kachel 444–448 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 123×, Wand (steckt) 3×
- **Treffer:** Ball als Flanke 131×
- **Lösungen:** noch keine — der Lerner ist hier noch nicht vorbeigekommen.
- **Suchaufwand:** 0× gewählt in 33 Zellen, 126 Fehlschläge
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +4

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was sich am Level geändert hat (Nachprüfung)

Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht werden, fliegen aus dem Archiv und werden neu erschlossen.

Gruppiert nach Stelle; was in keiner Stelle liegt, je zehn Kacheln.

| Sitzung | wo | Kacheln | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |
|---|---|---|---|---|---|---|
| 5 | Kachel 170–180 | 173,64–179,63 | 16 | 57 | anderer Weg (10×) | Zelle `171|22|l|1`: Pokal 9 → 9, x 171.62 → 173.64 |
| 5 | Kachel 180–190 | 181,92–185,48 | 4 | 12 | anderer Weg (3×) | Zelle `176|23|l|2`: Pokal 10 → 10, x 176.79 → 182.05 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 5, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 173: 7, 176: 5, 177: 1, 178: 1, 179: 2, 181: 1, 182: 1, 184: 1, 185: 1

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-30T18:31:14","versuche":23204,"beispiel":false,"bestwert":447.53,"stellen":{"kanal-40-44":{"durch":true,"loesungen":1,"fehlschlaege":18,"gewaehlt":16},"kanal-70-78":{"durch":true,"loesungen":3,"fehlschlaege":0,"gewaehlt":36},"haeufung-144-148":{"durch":true,"loesungen":10,"fehlschlaege":2,"gewaehlt":240},"kanal-160-165":{"durch":true,"loesungen":4,"fehlschlaege":528,"gewaehlt":216},"kanal-205-209":{"durch":true,"loesungen":2,"fehlschlaege":490,"gewaehlt":36},"steg-221-226":{"durch":true,"loesungen":1,"fehlschlaege":8,"gewaehlt":12},"kanal-260-264":{"durch":true,"loesungen":3,"fehlschlaege":264,"gewaehlt":20},"steg-289-294":{"durch":true,"loesungen":3,"fehlschlaege":19,"gewaehlt":28},"kanal-300-305":{"durch":true,"loesungen":3,"fehlschlaege":326,"gewaehlt":32},"kanal-351-355":{"durch":true,"loesungen":1,"fehlschlaege":621,"gewaehlt":28},"haeufung-356-360":{"durch":true,"loesungen":3,"fehlschlaege":39,"gewaehlt":4},"kanal-400-404":{"durch":true,"loesungen":1,"fehlschlaege":500,"gewaehlt":24},"haeufung-412-440":{"durch":true,"loesungen":11,"fehlschlaege":2592,"gewaehlt":408},"haeufung-444-448":{"durch":false,"loesungen":0,"fehlschlaege":126,"gewaehlt":0}}}
-->
