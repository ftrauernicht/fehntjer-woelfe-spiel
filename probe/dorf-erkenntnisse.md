# Erkenntnisse des Lerners: dorf · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/dorf-archiv-durchkommer.json`, Stand des Archivs 2026-12-20T14:24:42 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 433,6** (Zelle `423|26|b|5`), Ende: ziel · Ziel — an der Stelle „Häufung 432–436" |
| Stadion erreicht | **ja** |
| Pokal am Tor | 34 (Tor braucht 29, dazu 0 getretene Bälle — hier 8) — Zielweg 4012 Bilder = 66,9 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 14083 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Häufung 432–436 (209, noch nicht durch) · 2. Häufung 396–428 (Keiler 400, Keiler 421) (12,25) · 3. Kanal 44–52 (1,11) |
| Sitzungen | 2: #1 frisch, 30432 Versuche in 10 min · #2 aus Archiv, 904 Versuche in 2 min |
| Stichproben „geladen = am Stück" | 10 gut, 0 schlecht |
| Umfang | 31336 Versuche, 8344 Zellen, 5000 Ereignisse plus 20541 verdichtete |
| Seit dem letzten Bericht | Bestwert 433,53 → 433,6, Versuche 30432 → 31336, Stand vorher 2026-12-20T13:32:44 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **29 im Pokal** und **0 getretenen Bällen** auf (`GRENZEN` in `level-dorf.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 416): 171 Zellen, nach Stufe 2: 76, 3: 25, 4: 6, 5: 64 — 6 davon mit geschlossenem Tor (weiteste bei 418,38): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (109 Archivzellen auf dem Weg, 4012 Bilder):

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
| 399,8 | 3744 | 27 → 30 | 2 |
| 415,4 | 3852 | 30 → 31 | 2 |
| 417,1 | 3882 | 31 → 34 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 111× | 1 | **1,11** (111 in 100) | — | unverändert |
| Kanal 66–92 | 64,5–92 | ja | ins Wasser (Tod) 169× | 4 | **0,67** (169 in 252) | — | unverändert |
| Kanal 124–132 | 122,5–132 | ja | ins Wasser (Tod) 93× | 4 | **0,78** (93 in 120) | — | unverändert |
| Häufung 232–236 (Fuchs 237) | 232–236 | ja | dritter Treffer (Tod) 177× | 4 | **0,83** (179 in 216) | — | Fehlschläge +8 |
| Häufung 252–260 | 252–260 | ja | dritter Treffer (Tod) 324× | 2 | **1,01** (324 in 320) | — | Fehlschläge +10 |
| Häufung 264–280 | 264–280 | ja | dritter Treffer (Tod) 553× | 4 | **0,73** (553 in 760) | — | Lösungen 5 → 4; Fehlschläge +11 |
| Kanal 284–302 | 282,5–302 | ja | ins Wasser (Tod) 585× | 3 | **0,64** (585 in 908) | — | Fehlschläge +12 |
| Häufung 304–308 (Fuchs 308) | 304–308 | ja | dritter Treffer (Tod) 108× | 5 | **0,71** (108 in 152) | — | Fehlschläge +4 |
| Häufung 336–340 (Fuchs 342) | 336–340 | ja | dritter Treffer (Tod) 143× | 4 | **0,53** (143 in 272) | — | neu |
| Häufung 356–360 (Fuchs 358) | 356–360 | ja | dritter Treffer (Tod) 125× | 5 | **0,39** (125 in 324) | — | neu |
| Häufung 396–428 (Keiler 400, Keiler 421) | 396–428 | ja | dritter Treffer (Tod) 3177× | 4 | **12,25** (3920 in 320) | — | 1 Zelle(n) nicht mehr erreicht |
| Häufung 432–436 | 432–436 | **nein** | dritter Treffer (Tod) 183× | — | **209** (209 in 0) | — | Fehlschläge +4 |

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
- **Veränderung:** unverändert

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
- **Veränderung:** unverändert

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
- **Veränderung:** unverändert

### Häufung 232–236 (Fuchs 237)

*Kachel 232–236 · Revier von Fuchs 237*

- **Grund:** dritter Treffer (Tod) 177×, vors Auto gelaufen (Tod) 2×
- **Treffer:** Ball flach 159×, Fuchs 18×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(75 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - dach *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,4 *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 216× gewählt in 137 Zellen, 179 Fehlschläge, 46 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +8

### Häufung 252–260

*Kachel 252–260 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 324×
- **Treffer:** Boßelkugel 324×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(51 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Boden *(27 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 320× gewählt in 139 Zellen, 324 Fehlschläge, 160 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +10

### Häufung 264–280

*Kachel 264–280 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 553×
- **Treffer:** Boßelkugel 553×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(38 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,2 → Boden *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 10,2 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken; verzichtbar: Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 760× gewählt in 335 Zellen, 553 Fehlschläge, 104 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 5 → 4; Fehlschläge +11

### Kanal 284–302

*Kachel 282,5–302 · 18 Kacheln Wasser, 2 Tritte (pfahl, seerose)*

- **Grund:** ins Wasser (Tod) 585×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(43 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - seerose 297,2 *(4 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Höhe 13,2 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 908× gewählt in 336 Zellen, 585 Fehlschläge, 141 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +12

### Häufung 304–308 (Fuchs 308)

*Kachel 304–308 · Revier von Fuchs 308*

- **Grund:** dritter Treffer (Tod) 108×
- **Treffer:** Ball flach 81×, Fuchs 27×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(44 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(17 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 12 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 → Höhe 11,7 *(3 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 152× gewählt in 69 Zellen, 108 Fehlschläge, 118 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +4

### Häufung 336–340 (Fuchs 342)

*Kachel 336–340 · Revier von Fuchs 342*

- **Grund:** dritter Treffer (Tod) 143×
- **Treffer:** Ball flach 134×, Fuchs 9×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(68 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Boden *(10 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,8 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,2 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 272× gewählt in 89 Zellen, 143 Fehlschläge, 2 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 356–360 (Fuchs 358)

*Kachel 356–360 · Revier von Fuchs 358*

- **Grund:** dritter Treffer (Tod) 125×
- **Treffer:** Ball flach 91×, Fuchs 34×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(89 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - regal *(16 Zellen dahinter, Tasten: Springen)*
  - Boden *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,1 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 → Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 324× gewählt in 125 Zellen, 125 Fehlschläge, 285 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 396–428 (Keiler 400, Keiler 421)

*Kachel 396–428 · Revier von Keiler 400 und Keiler 421*

- **Grund:** dritter Treffer (Tod) 3177×, vors Auto gelaufen (Tod) 743×
- **Treffer:** Keiler 2461×, Ball als Flanke 716×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 11,4 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,8 *(2 Zellen dahinter, Tasten: Ducken, Zurück, Schießen, Springen)*
  - Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 320× gewählt in 751 Zellen, 3920 Fehlschläge, 282 Versuche bzw. 43 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 1 Zelle(n) nicht mehr erreicht
  - bei 401,04: treffer:keiler (Pokal 49 → ?) — erste ungültige Zelle `389|23|l|2` nicht erreicht (Lauf endet gestorben bei 401.04), 3 Zellen dahinter (erkannt 2026-12-20T14:22:45)

### Häufung 432–436

*Kachel 432–436 · kein Gegner in der Nähe*

- **Grund:** dritter Treffer (Tod) 183×, Wand (steckt) 26×
- **Treffer:** Ball als Flanke 183×
- **Lösungen:** noch keine — der Lerner ist hier noch nicht vorbeigekommen.
- **Suchaufwand:** 0× gewählt in 9 Zellen, 209 Fehlschläge
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +4

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was sich am Level geändert hat (Nachprüfung)

Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht werden, fliegen aus dem Archiv und werden neu erschlossen.

Gruppiert nach Stelle; was in keiner Stelle liegt, je zehn Kacheln.

| Sitzung | wo | Kacheln | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |
|---|---|---|---|---|---|---|
| 2 | Häufung 396–428 (Keiler 400, Keiler 421) | 401,04–401,04 | 1 | 3 | treffer:keiler (1×) | Zelle `389|23|l|2`: Pokal 49 → ?, x 389.65 → 401.04 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 2, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 401: 1

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-20T14:24:42","versuche":31336,"beispiel":false,"bestwert":433.6,"stellen":{"kanal-44-52":{"durch":true,"loesungen":1,"fehlschlaege":111,"gewaehlt":100},"kanal-66-92":{"durch":true,"loesungen":4,"fehlschlaege":169,"gewaehlt":252},"kanal-124-132":{"durch":true,"loesungen":4,"fehlschlaege":93,"gewaehlt":120},"haeufung-232-236":{"durch":true,"loesungen":4,"fehlschlaege":179,"gewaehlt":216},"haeufung-252-260":{"durch":true,"loesungen":2,"fehlschlaege":324,"gewaehlt":320},"haeufung-264-280":{"durch":true,"loesungen":4,"fehlschlaege":553,"gewaehlt":760},"kanal-284-302":{"durch":true,"loesungen":3,"fehlschlaege":585,"gewaehlt":908},"haeufung-304-308":{"durch":true,"loesungen":5,"fehlschlaege":108,"gewaehlt":152},"haeufung-336-340":{"durch":true,"loesungen":4,"fehlschlaege":143,"gewaehlt":272},"haeufung-356-360":{"durch":true,"loesungen":5,"fehlschlaege":125,"gewaehlt":324},"haeufung-396-428":{"durch":true,"loesungen":4,"fehlschlaege":3920,"gewaehlt":320},"haeufung-432-436":{"durch":false,"loesungen":0,"fehlschlaege":209,"gewaehlt":0}}}
-->
