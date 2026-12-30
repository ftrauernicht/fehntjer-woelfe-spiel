# Erkenntnisse des Lerners: bosseln · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/bosseln-archiv-durchkommer.json`, Stand des Archivs 2026-12-30T17:13:05 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 447,61** (Zelle `431|21|b|5`), Ende: ziel · Ziel — an der Stelle „Häufung 444–448" |
| Stadion erreicht | **ja** |
| Pokal am Tor | 54 (Tor braucht 30, dazu 10 getretene Bälle — hier 10) — Zielweg 3841 Bilder = 64 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 10157 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Häufung 444–448 (122, noch nicht durch) · 2. Häufung 412–440 (Fuchs 416, Keiler 436) (52,69) · 3. Kanal 351–355 (36,31) |
| Sitzungen | 4: #1 frisch, 9220 Versuche in 8 min · #2 aus Archiv, 7356 Versuche in 7 min · #3 aus Archiv, 1800 Versuche in 2 min · #4 aus Archiv, 2220 Versuche in 3 min |
| Stichproben „geladen = am Stück" | 17 gut, 0 schlecht |
| Umfang | 20596 Versuche, 7416 Zellen, 5000 Ereignisse plus 15948 verdichtete |
| Seit dem letzten Bericht | Bestwert 447,6 → 447,61, Versuche 9220 → 20596, Stand vorher 2026-12-30T16:40:02 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **30 im Pokal** und **10 getretenen Bällen** auf (`GRENZEN` in `level-bosseln.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 430): 127 Zellen, nach Stufe 4: 50, 5: 77 — 50 davon mit geschlossenem Tor (weiteste bei 443,99): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (250 Archivzellen auf dem Weg, 3841 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 13,8 | 84 | 0 → 1 | 0 |
| 17,4 | 108 | 1 → 2 | 0 |
| 25,8 | 168 | 2 → 6 | 0 |
| 92,8 | 726 | 6 → 10 | 0 |
| 105,8 | 816 | 10 → 14 | 0 |
| 165,4 | 1452 | 14 → 27 | 0 |
| 166,9 | 1470 | 27 → 32 | 0 |
| 204,1 | 1848 | 32 → 34 | 0 |
| 244,6 | 2124 | 34 → 43 | 0 |
| 255,1 | 2208 | 43 → 44 | 0 |
| 292,2 | 2538 | 44 → 49 | 0 |
| 308,2 | 2670 | 49 → 50 | 0 |
| 326,2 | 2802 | 50 → 51 | 0 |
| 360,2 | 3030 | 51 → 55 | 0 |
| 385 | 3264 | 55 → 56 | 0 |
| 420,8 | 3546 | 56 → 61 | 0 |
| 431,9 | 3648 | 61 → 56 | 1 |
| 431,6 | 3678 | 56 → 59 | 1 |
| 439,8 | 3756 | 59 → 54 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 40–44 | 38,5–44 | ja | ins Wasser (Tod) 18× | 1 | **1,13** (18 in 16) | — | Fehlschläge +10 |
| Kanal 70–78 | 68,5–78 | ja | — | 3 | **0** (0 in 36) | — | unverändert |
| Kanal 160–165 | 158,5–165 | ja | ins Wasser (Tod) 479× | 6 | **2,67** (480 in 180) | — | Lösungen 4 → 6; Fehlschläge +240 |
| Kanal 205–209 | 203,5–209 | ja | ins Wasser (Tod) 415× | 3 | **2,46** (423 in 172) | — | Lösungen 2 → 3; Fehlschläge +306 |
| Niedriger Steg 221–226 | 220–226 | ja | Wand (steckt) 3× | 2 | **0,14** (5 in 36) | — | Lösungen 5 → 2; Fehlschläge +2 |
| Kanal 260–264 | 258,5–264 | ja | ins Wasser (Tod) 226× | 1 | **6,28** (226 in 36) | — | Lösungen 2 → 1; Fehlschläge +106 |
| Niedriger Steg 289–294 | 288–294 | ja | Wand (steckt) 7× | 3 | **0,3** (17 in 56) | — | Fehlschläge +13 |
| Kanal 300–305 | 298,5–305 | ja | ins Wasser (Tod) 281× | 2 | **8,97** (287 in 32) | — | Fehlschläge +192 |
| Kanal 351–355 | 349,5–355 | ja | ins Wasser (Tod) 552× | 1 | **36,31** (581 in 16) | — | neu |
| Häufung 356–360 (Fuchs 358,5) | 356–360 | ja | dritter Treffer (Tod) 40× | 5 | **2,5** (40 in 16) | — | neu |
| Kanal 400–404 | 398,5–404 | ja | ins Wasser (Tod) 438× | 1 | **21,9** (438 in 20) | — | Lösungen 3 → 1; Fehlschläge +300 |
| Häufung 412–440 (Fuchs 416, Keiler 436) | 412–440 | ja | dritter Treffer (Tod) 2529× | 4 | **52,69** (2529 in 48) | — | Lösungen 10 → 4; Fehlschläge +1290 |
| Häufung 444–448 | 444–448 | **nein** | dritter Treffer (Tod) 119× | — | **122** (122 in 0) | — | Fehlschläge +88 |

## Die Stellen einzeln

### Kanal 40–44

*Kachel 38,5–44 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 18×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(9 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Schießen
- **Suchaufwand:** 16× gewählt in 31 Zellen, 18 Fehlschläge, 6 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +10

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

### Kanal 160–165

*Kachel 158,5–165 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 479×, dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 18×, Fuchs 2×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(54 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → Höhe 13 *(11 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,5 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 180× gewählt in 193 Zellen, 480 Fehlschläge, 16468 Versuche bzw. 21 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 4 → 6; Fehlschläge +240

### Kanal 205–209

*Kachel 203,5–209 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 415×, dritter Treffer (Tod) 8×
- **Treffer:** Ball flach 16×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(71 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Ducken, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 172× gewählt in 186 Zellen, 423 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 2 → 3; Fehlschläge +306

### Niedriger Steg 221–226

*Kachel 220–226 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 3×, Decke (steckt) 2×
- **Lösungen:** 2 verschiedene
  - Boden *(21 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(2 Zellen dahinter, Tasten: Schießen, Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Schießen; verzichtbar: Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 36× gewählt in 71 Zellen, 5 Fehlschläge, 265 Versuche bzw. 35 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 5 → 2; Fehlschläge +2

### Kanal 260–264

*Kachel 258,5–264 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 226×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(25 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 36× gewählt in 37 Zellen, 226 Fehlschläge, 20 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 2 → 1; Fehlschläge +106

### Niedriger Steg 289–294

*Kachel 288–294 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 7×, Decke (steckt) 6×, dritter Treffer (Tod) 4×
- **Treffer:** Ball als Flanke 34×, Keiler 5×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(30 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden *(8 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Steg oben *(6 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 56× gewählt in 61 Zellen, 17 Fehlschläge, 36 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +13

### Kanal 300–305

*Kachel 298,5–305 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 281×, dritter Treffer (Tod) 6×
- **Treffer:** Keiler 4×, Ball als Flanke 3×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(13 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(5 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 32× gewählt in 60 Zellen, 287 Fehlschläge, 306 Versuche bzw. 14 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +192

### Kanal 351–355

*Kachel 349,5–355 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 552×, dritter Treffer (Tod) 29×
- **Treffer:** Ball flach 30×, Fuchs 3×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(26 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen
- **Suchaufwand:** 16× gewählt in 57 Zellen, 581 Fehlschläge, 67 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 356–360 (Fuchs 358,5)

*Kachel 356–360 · Revier von Fuchs 358,5*

- **Grund:** dritter Treffer (Tod) 40×
- **Treffer:** Fuchs 29×, Ball flach 27×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(8 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,6 → Boden *(8 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,6 → Boden → Höhe 11,1 → Höhe 11,8 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,6 → Boden → Höhe 11,1 → Höhe 11,8 → Boden *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden *(4 Zellen dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 16× gewählt in 38 Zellen, 40 Fehlschläge, 11 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 400–404

*Kachel 398,5–404 · 4 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 438×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen
- **Suchaufwand:** 20× gewählt in 37 Zellen, 438 Fehlschläge, 30 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 3 → 1; Fehlschläge +300

### Häufung 412–440 (Fuchs 416, Keiler 436)

*Kachel 412–440 · Revier von Fuchs 416 und Keiler 436*

- **Grund:** dritter Treffer (Tod) 2529×
- **Treffer:** Ball als Flanke 1477×, Keiler 913×, Fuchs 121×, +1 weitere
- **Lösungen:** 4 verschiedene
  - kiste → Boden → Höhe 12,6 → Höhe 10,8 *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - kiste → Boden *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,4 → Boden → Höhe 11,8 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 48× gewählt in 274 Zellen, 2529 Fehlschläge, 198 Versuche bzw. 7 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 10 → 4; Fehlschläge +1290

### Häufung 444–448

*Kachel 444–448 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 119×, Wand (steckt) 3×
- **Treffer:** Ball als Flanke 119×
- **Lösungen:** noch keine — der Lerner ist hier noch nicht vorbeigekommen.
- **Suchaufwand:** 0× gewählt in 4 Zellen, 122 Fehlschläge
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +88

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-30T17:13:05","versuche":20596,"beispiel":false,"bestwert":447.61,"stellen":{"kanal-40-44":{"durch":true,"loesungen":1,"fehlschlaege":18,"gewaehlt":16},"kanal-70-78":{"durch":true,"loesungen":3,"fehlschlaege":0,"gewaehlt":36},"kanal-160-165":{"durch":true,"loesungen":6,"fehlschlaege":480,"gewaehlt":180},"kanal-205-209":{"durch":true,"loesungen":3,"fehlschlaege":423,"gewaehlt":172},"steg-221-226":{"durch":true,"loesungen":2,"fehlschlaege":5,"gewaehlt":36},"kanal-260-264":{"durch":true,"loesungen":1,"fehlschlaege":226,"gewaehlt":36},"steg-289-294":{"durch":true,"loesungen":3,"fehlschlaege":17,"gewaehlt":56},"kanal-300-305":{"durch":true,"loesungen":2,"fehlschlaege":287,"gewaehlt":32},"kanal-351-355":{"durch":true,"loesungen":1,"fehlschlaege":581,"gewaehlt":16},"haeufung-356-360":{"durch":true,"loesungen":5,"fehlschlaege":40,"gewaehlt":16},"kanal-400-404":{"durch":true,"loesungen":1,"fehlschlaege":438,"gewaehlt":20},"haeufung-412-440":{"durch":true,"loesungen":4,"fehlschlaege":2529,"gewaehlt":48},"haeufung-444-448":{"durch":false,"loesungen":0,"fehlschlaege":122,"gewaehlt":0}}}
-->
