# Erkenntnisse des Lerners: dorf · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/dorf-archiv-durchkommer.json`, Stand des Archivs 2026-12-20T13:32:44 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 433,53** (Zelle `406|25|l|5`), Ende: ziel · Ziel — an der Stelle „Häufung 432–436" |
| Stadion erreicht | **ja** |
| Pokal am Tor | 32 (Tor braucht 29, dazu 0 getretene Bälle — hier 9) — Zielweg 3980 Bilder = 66,3 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 13599 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Häufung 432–436 (5,69, noch nicht durch) · 2. Kanal 44–52 (1,11) · 3. Häufung 252–260 (1,01) |
| Sitzungen | 1: #1 frisch, 30432 Versuche in 10 min |
| Stichproben „geladen = am Stück" | 9 gut, 0 schlecht |
| Umfang | 30432 Versuche, 8918 Zellen, 5000 Ereignisse plus 19683 verdichtete |
| Seit dem letzten Bericht | erster Bericht — nichts zu vergleichen |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **29 im Pokal** und **0 getretenen Bällen** auf (`GRENZEN` in `level-dorf.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 416): 598 Zellen, nach Stufe 2: 285, 3: 285, 4: 5, 5: 23 — 5 davon mit geschlossenem Tor (weiteste bei 420,15): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (121 Archivzellen auf dem Weg, 3980 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 61 | 570 | 0 → 0 | 2 |
| 93 | 846 | 0 → 1 | 2 |
| 118,9 | 1092 | 1 → 2 | 2 |
| 119,8 | 1098 | 2 → 6 | 2 |
| 170,8 | 1548 | 6 → 11 | 2 |
| 194 | 1794 | 11 → 12 | 2 |
| 201,6 | 1974 | 12 → 16 | 2 |
| 217,6 | 2088 | 16 → 17 | 2 |
| 238,6 | 2304 | 17 → 22 | 2 |
| 315,7 | 2898 | 22 → 27 | 2 |
| 389,9 | 3672 | 27 → 28 | 2 |
| 406,4 | 3798 | 28 → 29 | 2 |
| 416,2 | 3864 | 29 → 32 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 111× | 1 | **1,11** (111 in 100) | — | neu |
| Kanal 66–92 | 64,5–92 | ja | ins Wasser (Tod) 169× | 4 | **0,67** (169 in 252) | — | neu |
| Kanal 124–132 | 122,5–132 | ja | ins Wasser (Tod) 93× | 4 | **0,78** (93 in 120) | — | neu |
| Häufung 232–236 (Fuchs 237) | 232–236 | ja | dritter Treffer (Tod) 169× | 4 | **0,84** (171 in 204) | — | neu |
| Häufung 252–260 | 252–260 | ja | dritter Treffer (Tod) 314× | 2 | **1,01** (314 in 312) | — | neu |
| Häufung 264–280 | 264–280 | ja | dritter Treffer (Tod) 542× | 5 | **0,73** (542 in 744) | — | neu |
| Kanal 284–302 | 282,5–302 | ja | ins Wasser (Tod) 573× | 3 | **0,65** (573 in 888) | — | neu |
| Häufung 304–308 (Fuchs 308) | 304–308 | ja | dritter Treffer (Tod) 104× | 5 | **0,68** (104 in 152) | — | neu |
| Häufung 336–344 (Fuchs 342) | 336–344 | ja | dritter Treffer (Tod) 267× | 8 | **0,45** (267 in 600) | — | neu |
| Häufung 352–360 (Fuchs 358) | 352–360 | ja | dritter Treffer (Tod) 201× | 7 | **0,32** (201 in 624) | — | neu |
| Häufung 400–404 (Keiler 400) | 400–404 | ja | dritter Treffer (Tod) 341× | 6 | **0,18** (341 in 1932) | — | neu |
| Häufung 408–428 (Keiler 421) | 408–428 | ja | dritter Treffer (Tod) 2258× | 14 | **0,3** (2880 in 9740) | — | neu |
| Häufung 432–436 | 432–436 | **nein** | dritter Treffer (Tod) 179× | — | **5,69** (205 in 36) | — | neu |

## Die Stellen einzeln

### Kanal 44–52

*Kachel 42,5–52 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 111×
- **Treffer:** Ball flach 27×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(24 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 100× gewählt in 84 Zellen, 111 Fehlschläge, 61 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 66–92

*Kachel 64,5–92 · 26 Kacheln Wasser, 2 Tritte (pfahl, tjalk)*

- **Grund:** ins Wasser (Tod) 169×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(8 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - rah *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - tjalk 72 *(3 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 252× gewählt in 286 Zellen, 169 Fehlschläge, 245 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 124–132

*Kachel 122,5–132 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 93×
- **Lösungen:** 4 verschiedene
  - Klappbruecke → Auffahrt *(14 Zellen dahinter, Tasten: Springen, Schießen)*
  - ohne Tritt in der Stelle *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,1 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 120× gewählt in 90 Zellen, 93 Fehlschläge, 33 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 232–236 (Fuchs 237)

*Kachel 232–236 · Revier von Fuchs 237*

- **Grund:** dritter Treffer (Tod) 169×, vors Auto gelaufen (Tod) 2×
- **Treffer:** Ball flach 152×, Fuchs 17×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(75 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - dach *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,4 *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 204× gewählt in 131 Zellen, 171 Fehlschläge, 46 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 252–260

*Kachel 252–260 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 314×
- **Treffer:** Boßelkugel 314×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(51 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Boden *(27 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 312× gewählt in 139 Zellen, 314 Fehlschläge, 160 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 264–280

*Kachel 264–280 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 542×
- **Treffer:** Boßelkugel 542×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(24 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(16 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 10,2 → Boden *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - wartehaus *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,2 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 744× gewählt in 334 Zellen, 542 Fehlschläge, 104 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 284–302

*Kachel 282,5–302 · 18 Kacheln Wasser, 2 Tritte (pfahl, seerose)*

- **Grund:** ins Wasser (Tod) 573×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(43 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - seerose 297,2 *(4 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Höhe 13,2 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 888× gewählt in 336 Zellen, 573 Fehlschläge, 141 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 304–308 (Fuchs 308)

*Kachel 304–308 · Revier von Fuchs 308*

- **Grund:** dritter Treffer (Tod) 104×
- **Treffer:** Ball flach 77×, Fuchs 27×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(43 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(18 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 12 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 → Höhe 11,7 *(3 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 152× gewählt in 68 Zellen, 104 Fehlschläge, 118 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 336–344 (Fuchs 342)

*Kachel 336–344 · Revier von Fuchs 342*

- **Grund:** dritter Treffer (Tod) 267×
- **Treffer:** Ball flach 212×, Fuchs 55×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(66 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(13 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,6 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,3 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,2 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - regal *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 600× gewählt in 200 Zellen, 267 Fehlschläge, 48 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 352–360 (Fuchs 358)

*Kachel 352–360 · Revier von Fuchs 358*

- **Grund:** dritter Treffer (Tod) 201×
- **Treffer:** Ball flach 170×, Fuchs 31×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(46 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,3 *(23 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - regal *(10 Zellen dahinter, Tasten: Springen)*
  - Boden *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,1 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,3 → Boden *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 → Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 624× gewählt in 221 Zellen, 201 Fehlschläge, 326 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 400–404 (Keiler 400)

*Kachel 400–404 · Revier von Keiler 400*

- **Grund:** dritter Treffer (Tod) 341×
- **Treffer:** Keiler 277×, Ball als Flanke 64×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(95 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(22 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,7 *(6 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 10,9 *(6 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,2 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1932× gewählt in 184 Zellen, 341 Fehlschläge, 71 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 408–428 (Keiler 421)

*Kachel 408–428 · Revier von Keiler 421*

- **Grund:** dritter Treffer (Tod) 2258×, vors Auto gelaufen (Tod) 622×
- **Treffer:** Keiler 1804×, Ball als Flanke 454×
- **Lösungen:** 14 verschiedene
  - Boden *(43 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12,5 → Boden *(24 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - ohne Tritt in der Stelle *(13 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,6 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,6 → Höhe 11 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,3 → Höhe 11,9 → Boden *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,8 → Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,4 → Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Boden → Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 9740× gewählt in 752 Zellen, 2880 Fehlschläge, 508 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 432–436

*Kachel 432–436 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 179×, Wand (steckt) 26×
- **Treffer:** Ball als Flanke 179×
- **Lösungen:** noch keine — der Lerner ist hier noch nicht vorbeigekommen.
- **Suchaufwand:** 36× gewählt in 34 Zellen, 205 Fehlschläge
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-20T13:32:44","versuche":30432,"beispiel":false,"bestwert":433.53,"stellen":{"kanal-44-52":{"durch":true,"loesungen":1,"fehlschlaege":111,"gewaehlt":100},"kanal-66-92":{"durch":true,"loesungen":4,"fehlschlaege":169,"gewaehlt":252},"kanal-124-132":{"durch":true,"loesungen":4,"fehlschlaege":93,"gewaehlt":120},"haeufung-232-236":{"durch":true,"loesungen":4,"fehlschlaege":171,"gewaehlt":204},"haeufung-252-260":{"durch":true,"loesungen":2,"fehlschlaege":314,"gewaehlt":312},"haeufung-264-280":{"durch":true,"loesungen":5,"fehlschlaege":542,"gewaehlt":744},"kanal-284-302":{"durch":true,"loesungen":3,"fehlschlaege":573,"gewaehlt":888},"haeufung-304-308":{"durch":true,"loesungen":5,"fehlschlaege":104,"gewaehlt":152},"haeufung-336-344":{"durch":true,"loesungen":8,"fehlschlaege":267,"gewaehlt":600},"haeufung-352-360":{"durch":true,"loesungen":7,"fehlschlaege":201,"gewaehlt":624},"haeufung-400-404":{"durch":true,"loesungen":6,"fehlschlaege":341,"gewaehlt":1932},"haeufung-408-428":{"durch":true,"loesungen":14,"fehlschlaege":2880,"gewaehlt":9740},"haeufung-432-436":{"durch":false,"loesungen":0,"fehlschlaege":205,"gewaehlt":36}}}
-->
