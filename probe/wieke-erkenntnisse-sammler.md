# Erkenntnisse des Lerners: wieke · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/wieke-archiv-sammler.json`, Stand des Archivs 2026-12-19T21:35:39 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 421,52** (Zelle `405|26|b|39|3`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 109 (Tor braucht 29, dazu 8 getretene Bälle — hier 39) — Zielweg 5535 Bilder = 92,3 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 1 von 20720 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (**verfehlt**, siehe unten) |
| Schwerste Stellen | 1. Kanal 166–172 (2,9) · 2. Kanal 92–108 (2,74) · 3. Kanal 66–74 (1,46) |
| Gesammelt | höchstens **39 von 39 Bällen** (bei Kachel 421,1); lückenlos bis Kachel **421,1** (39 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | **keiner — Platin** |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 395,83 (in 56,2 % der Zellen dahinter) · 350,2 oben (in 58,1 % der Zellen dahinter) · 384,2 (in 62,6 % der Zellen dahinter) |
| Sitzungen | 8: #1 frisch, 25156 Versuche in 12 min · #2 aus Archiv, 1992 Versuche in 9 min · #3 aus Archiv, 364 Versuche in 25 min · #4 aus Archiv, 16516 Versuche in 18 min · #5 aus Archiv, 3672 Versuche in 6 min · #6 aus Archiv, 0 Versuche in 11 min · #7 aus Archiv, 52960 Versuche in 28 min · #8 aus Archiv, 10920 Versuche in 15 min |
| Stichproben „geladen = am Stück" | 79 gut, 4 schlecht — **dann sind Folgen keine Beweise** |
| Umfang | 111580 Versuche, 42028 Zellen, 5000 Ereignisse plus 48364 verdichtete |
| Seit dem letzten Bericht | Bestwert 191,46 → 421,52, Versuche 25156 → 111580, Stand vorher 2026-12-19T18:35:33 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **29 im Pokal** und **8 getretenen Bällen** auf (`GRENZEN` in `level-wieke.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 404): 174 Zellen, nach getretenen Bällen 36: 9, 37: 39, 38: 40, 39: 86.
- **Woher der Pokal auf dem Zielweg kam** (137 Archivzellen auf dem Weg, 5535 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 8,5 | 48 | 0 → 1 | 0 |
| 23,4 | 318 | 1 → 3 | 0 |
| 36,7 | 426 | 3 → 8 | 0 |
| 57,3 | 588 | 8 → 14 | 0 |
| 66,2 | 666 | 14 → 15 | 0 |
| 77,8 | 750 | 15 → 16 | 0 |
| 83 | 846 | 16 → 22 | 0 |
| 99,5 | 1116 | 22 → 25 | 0 |
| 121,5 | 1422 | 25 → 31 | 0 |
| 162,8 | 2154 | 31 → 44 | 0 |
| 176,8 | 2268 | 44 → 47 | 0 |
| 169 | 2352 | 47 → 48 | 0 |
| 177,6 | 2418 | 48 → 57 | 0 |
| 204,8 | 2652 | 57 → 63 | 0 |
| 216,2 | 2742 | 63 → 64 | 0 |
| 221,6 | 2778 | 64 → 65 | 0 |
| 226,5 | 3066 | 65 → 67 | 0 |
| 276,5 | 3708 | 67 → 77 | 0 |
| 276,1 | 3768 | 77 → 78 | 0 |
| 347,5 | 4788 | 78 → 102 | 0 |
| 351,4 | 4818 | 102 → 103 | 0 |
| 357,2 | 4878 | 103 → 104 | 0 |
| 373,8 | 5052 | 104 → 109 | 0 |
| 384,4 | 5214 | 109 → 110 | 0 |
| 396 | 5292 | 110 → 111 | 0 |
| 411,2 | 5466 | 111 → 109 | 1 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 18–26 | 16,5–26 | ja | ins Wasser (Tod) 538× | 4 | **1,04** (538 in 516) | — | Lösungen 3 → 4; Fehlschläge +262 |
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 1041× | 9 | **1,08** (1041 in 964) | — | 1 Zelle(n) nicht mehr erreicht; Lösungen 5 → 9; Fehlschläge +645 |
| Kanal 66–74 | 64,5–74 | ja | ins Wasser (Tod) 3456× | 11 | **1,46** (3456 in 2372) | — | 1443 Zelle(n) nicht mehr erreicht; Lösungen 7 → 11; Fehlschläge +1661 |
| Niedriger Steg 81–86 | 80–86 | ja | Wand (steckt) 45× | 10 | **0,03** (80 in 2392) | — | Fehlschläge +52 |
| Kanal 92–108 | 90,5–108 | ja | ins Wasser (Tod) 7190× | 24 | **2,74** (7190 in 2628) | — | 114 Zelle(n) nicht mehr erreicht; Lösungen 20 → 24; Fehlschläge +4060 |
| Kanal 166–172 | 164,5–172 | ja | ins Wasser (Tod) 1624× | 8 | **2,9** (1624 in 560) | — | 41 Zelle(n) nicht mehr erreicht; Fehlschläge +1447 |
| Kanal 188–196 | 186,5–196 | ja | ins Wasser (Tod) 474× | 10 | **0,48** (477 in 984) | — | 7 Zelle(n) nicht mehr erreicht |
| Kanal 210–218 | 208,5–218 | ja | ins Wasser (Tod) 935× | 9 | **0,57** (935 in 1640) | — | neu |
| Niedriger Steg 225,5–230,5 | 224,5–230,5 | ja | Wand (steckt) 17× | 5 | **0,02** (28 in 1232) | — | neu |
| Kanal 236–244 | 234,5–244 | ja | ins Wasser (Tod) 683× | 4 | **0,72** (683 in 944) | — | neu |
| Häufung 264–268 (Fuchs 265) | 264–268 | ja | dritter Treffer (Tod) 1× | 7 | **0** (1 in 848) | — | neu |
| Häufung 280–284 (Fuchs 290) | 280–284 | ja | dritter Treffer (Tod) 4× | 20 | **0** (4 in 1428) | — | neu |
| Kanal 316–332 | 314,5–332 | ja | ins Wasser (Tod) 907× | 11 | **0,84** (907 in 1080) | — | neu |
| Häufung 344–348 (Fuchs 349,5) | 344–348 | ja | dritter Treffer (Tod) 1× | 5 | **0** (1 in 812) | — | neu |
| Niedriger Steg 346,6–352,6 | 345,6–352,6 | ja | dritter Treffer (Tod) 7× | 10 | **0,01** (7 in 936) | — | neu |
| Kanal 356–364 | 354,5–364 | ja | ins Wasser (Tod) 669× | 10 | **0,7** (669 in 960) | — | neu |
| Kanal 382–400 | 380,5–400 | ja | ins Wasser (Tod) 269× | 5 | **0,99** (269 in 272) | — | neu |

## Die Stellen einzeln

### Kanal 18–26

*Kachel 16,5–26 · 8 Kacheln Wasser, 2 Tritte (dalben, buelte-gross)*

- **Grund:** ins Wasser (Tod) 538×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(163 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 13 *(11 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden → Höhe 13 *(1 Zelle dahinter, Tasten: Springen)*
  - buelte-gross 22,5 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 516× gewählt in 312 Zellen, 538 Fehlschläge, 30 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 3 → 4; Fehlschläge +262

### Kanal 44–52

*Kachel 42,5–52 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1041×
- **Treffer:** Ball als Flanke 1×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(110 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 10,7 *(14 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Auffahrt *(12 Zellen dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke *(9 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,5 → Klappbruecke *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 10,6 *(3 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 10,6 → Auffahrt *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,7 → Klappbruecke *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 964× gewählt in 502 Zellen, 1041 Fehlschläge, 9 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 1 Zelle(n) nicht mehr erreicht; Lösungen 5 → 9; Fehlschläge +645
  - bei 43,28: fortschritt:ball-getreten (Pokal 7 → 7) — erste ungültige Zelle `39|18|l|3|0` landet in 43|20|l|3|0, 1 Zellen dahinter (erkannt 2026-12-19T20:49:54)

### Kanal 66–74

*Kachel 64,5–74 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 3456×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(359 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Auffahrt *(59 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 8,7 → Höhe 10,2 → Auffahrt *(5 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 9,2 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Klappbruecke → Auffahrt *(3 Zellen dahinter, Tasten: Springen)*
  - Klappbruecke *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Auffahrt → Klappbruecke *(1 Zelle dahinter, Tasten: Springen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2372× gewählt in 1144 Zellen, 3456 Fehlschläge, 326 Versuche bzw. 7 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 1443 Zelle(n) nicht mehr erreicht; Lösungen 7 → 11; Fehlschläge +1661
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `69|24|b|6|0` landet in 69|26|b|6|0, 40 Zellen dahinter (erkannt 2026-12-19T19:46:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `195|20|l|18|2` landet in 195|20|l|17|2, 3 Zellen dahinter (erkannt 2026-12-19T19:46:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `193|26|l|18|2` landet in 193|26|l|17|2, 2 Zellen dahinter (erkannt 2026-12-19T19:46:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `194|25|l|18|2` landet in 194|26|l|17|2, 1 Zellen dahinter (erkannt 2026-12-19T19:46:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `206|24|l|17|2` landet in 206|24|l|16|2, 9 Zellen dahinter (erkannt 2026-12-19T19:46:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `204|19|l|17|2` landet in 204|19|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:46:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `208|21|l|17|2` landet in 208|21|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:46:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `209|21|l|17|2` landet in 209|21|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:46:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `202|19|l|17|2` landet in 199|21|l|18|2, 3 Zellen dahinter (erkannt 2026-12-19T19:46:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `207|24|l|17|2` landet in 207|24|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:46:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `200|22|b|17|2` landet in 199|22|l|18|2, 5 Zellen dahinter (erkannt 2026-12-19T19:46:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `202|25|l|17|2` landet in 202|25|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:46:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `207|25|l|17|2` landet in 207|25|l|16|2, 4 Zellen dahinter (erkannt 2026-12-19T19:46:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `199|24|b|17|2` landet in 199|24|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:46:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `205|23|l|17|2` landet in 205|23|l|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:46:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `205|25|l|17|2` landet in 205|25|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:46:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `207|24|b|17|2` landet in 207|24|b|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:46:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `202|23|l|17|2` landet in 202|23|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:46:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `203|19|l|17|2` landet in 203|19|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:46:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `199|18|l|17|2` landet in 197|25|l|18|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `207|23|l|17|2` landet in 207|23|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `199|17|l|17|2` landet in 198|23|l|18|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|8|b|13|1` landet in 126|8|b|12|1, 98 Zellen dahinter (erkannt 2026-12-19T19:47:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `224|19|l|19|2` landet in 224|19|l|16|2, 23 Zellen dahinter (erkannt 2026-12-19T19:47:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `226|18|b|19|2` landet in 226|18|b|16|2, 0 Zellen dahinter (erkannt 2026-12-19T19:47:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|21|l|15|2` landet in 149|21|l|14|2, 21 Zellen dahinter (erkannt 2026-12-19T19:47:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|21|l|17|2` landet in 158|21|l|15|2, 37 Zellen dahinter (erkannt 2026-12-19T19:47:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `226|17|l|19|2` landet in 226|17|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `211|22|l|17|2` landet in 213|22|l|15|2, 13 Zellen dahinter (erkannt 2026-12-19T19:47:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|26|l|15|2` landet in 126|26|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:47:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|23|l|15|2` landet in 123|23|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `212|24|b|19|2` landet in 214|26|l|16|2, 12 Zellen dahinter (erkannt 2026-12-19T19:47:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `212|24|l|19|2` landet in 215|26|l|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `189|26|l|17|2` landet in 189|27|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `210|22|l|19|2` landet in 212|24|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|22|l|15|2` landet in 118|22|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `212|24|b|17|2` landet in 214|24|l|15|2, 16 Zellen dahinter (erkannt 2026-12-19T19:47:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `212|24|b|18|2` landet in 214|26|b|15|2, 15 Zellen dahinter (erkannt 2026-12-19T19:47:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|19|l|17|2` landet in 178|20|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `211|23|l|19|2` landet in 213|23|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|23|l|15|2` landet in 118|23|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|21|l|15|2` landet in 118|21|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:47:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|25|l|17|2` landet in 188|25|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|24|l|15|2` landet in 122|24|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:47:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|24|l|15|2` landet in 124|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|24|l|15|2` landet in 120|24|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|25|l|15|2` landet in 123|25|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|20|l|15|2` landet in 122|20|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|26|l|17|2` landet in 175|26|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|23|l|15|2` landet in 138|23|l|14|2, 12 Zellen dahinter (erkannt 2026-12-19T19:47:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `213|22|l|17|2` landet in 215|24|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:47:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|25|l|18|2` landet in 173|25|l|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:47:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `212|24|l|18|2` landet in 214|25|l|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `215|24|l|17|2` landet in 218|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `215|24|b|17|2` landet in 217|26|b|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|22|l|15|2` landet in 121|22|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:47:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|26|l|15|2` landet in 174|26|l|14|2, 16 Zellen dahinter (erkannt 2026-12-19T19:47:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `211|20|l|17|2` landet in 213|20|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:47:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|23|l|17|2` landet in 171|23|l|15|2, 19 Zellen dahinter (erkannt 2026-12-19T19:47:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|22|l|17|2` landet in 180|22|l|15|2, 13 Zellen dahinter (erkannt 2026-12-19T19:47:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|22|l|15|2` landet in 138|22|l|14|2, 21 Zellen dahinter (erkannt 2026-12-19T19:47:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|25|l|18|2` nicht erreicht (Lauf endet gestorben bei 192.27), 3 Zellen dahinter (erkannt 2026-12-19T19:47:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|24|l|15|2` landet in 127|24|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|26|b|18|2` landet in 192|27|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:47:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|22|l|17|2` landet in 177|22|l|15|2, 14 Zellen dahinter (erkannt 2026-12-19T19:47:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|21|l|15|2` landet in 188|21|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:47:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|22|l|15|2` landet in 188|22|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:47:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|23|l|15|2` landet in 174|23|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:47:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `200|22|l|17|2` landet in 200|22|l|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|20|l|15|2` landet in 188|20|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `201|22|l|17|2` landet in 201|22|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:47:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|20|l|17|2` landet in 187|20|l|15|2, 11 Zellen dahinter (erkannt 2026-12-19T19:47:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `202|22|b|17|2` landet in 202|22|b|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `200|24|b|18|2` landet in 200|24|b|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:47:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|26|b|15|2` landet in 188|26|b|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `198|21|l|18|2` landet in 198|21|l|16|2, 11 Zellen dahinter (erkannt 2026-12-19T19:47:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|25|l|18|2` landet in 174|25|l|16|2, 18 Zellen dahinter (erkannt 2026-12-19T19:47:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|24|l|15|2` landet in 181|24|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:47:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|19|l|15|2` landet in 177|19|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:47:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `189|25|l|18|2` landet in 189|25|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `197|25|l|18|2` landet in 197|25|l|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `203|24|l|17|2` landet in 203|24|l|15|2, 8 Zellen dahinter (erkannt 2026-12-19T19:47:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|25|l|15|2` landet in 185|25|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|20|l|18|2` landet in 175|20|l|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:47:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|19|l|18|2` landet in 176|26|b|16|2, 16 Zellen dahinter (erkannt 2026-12-19T19:47:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `198|26|l|18|2` landet in 197|26|l|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|20|l|15|2` landet in 136|20|l|14|2, 9 Zellen dahinter (erkannt 2026-12-19T19:47:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|16|l|18|2` landet in 179|17|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|23|b|18|2` landet in 177|25|b|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|3|b|16|1` landet in 141|3|b|14|1, 43 Zellen dahinter (erkannt 2026-12-19T19:47:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|24|l|18|2` landet in 181|24|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:47:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|26|l|15|2` landet in 140|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|26|b|15|2` landet in 187|26|b|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `198|22|l|18|2` landet in 198|22|l|16|2, 7 Zellen dahinter (erkannt 2026-12-19T19:47:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|9|b|13|1` landet in 126|9|b|12|1, 31 Zellen dahinter (erkannt 2026-12-19T19:47:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|25|l|15|2` landet in 136|25|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:47:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|22|l|15|2` landet in 180|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|17|l|18|2` landet in 176|23|l|16|2, 8 Zellen dahinter (erkannt 2026-12-19T19:47:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|24|l|18|2` nicht erreicht (Lauf endet gestorben bei 189.48), 1 Zellen dahinter (erkannt 2026-12-19T19:47:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|21|l|15|2` landet in 176|21|l|14|2, 11 Zellen dahinter (erkannt 2026-12-19T19:47:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|20|l|15|2` landet in 183|20|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:47:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|24|l|18|2` landet in 169|24|l|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:47:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `200|22|l|18|2` landet in 200|22|l|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:47:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `186|21|l|18|2` landet in 184|21|l|16|2, 4 Zellen dahinter (erkannt 2026-12-19T19:47:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|25|l|15|2` landet in 137|25|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|25|l|18|2` landet in 188|25|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|19|l|15|2` landet in 175|19|l|14|2, 11 Zellen dahinter (erkannt 2026-12-19T19:47:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `203|22|l|17|2` landet in 203|22|l|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:47:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `199|26|b|18|2` landet in 198|26|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:47:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|22|l|18|2` landet in 181|24|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|25|l|15|2` landet in 179|25|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:47:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `202|22|l|17|2` landet in 202|22|l|15|2, 6 Zellen dahinter (erkannt 2026-12-19T19:47:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|19|l|18|2` landet in 190|21|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:47:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|23|l|18|2` landet in 180|24|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:47:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `205|22|l|17|2` landet in 205|23|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:47:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|21|l|18|2` landet in 170|21|l|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:48:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|18|l|17|2` landet in 194|20|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|25|l|17|2` landet in 184|25|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|26|l|15|2` landet in 187|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|24|l|15|2` landet in 126|24|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|18|l|18|2` landet in 190|20|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|21|l|17|2` landet in 179|21|l|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:48:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `192|19|l|18|2` landet in 193|21|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `194|21|l|17|2` landet in 197|21|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|21|l|18|2` landet in 180|25|l|16|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `192|22|l|18|2` landet in 191|24|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|25|l|18|2` landet in 181|25|l|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:48:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|23|l|15|2` landet in 142|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|22|l|15|2` landet in 184|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `191|22|l|18|2` landet in 192|26|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `204|21|l|17|2` landet in 204|21|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `200|18|l|17|2` landet in 200|18|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|23|l|18|2` landet in 177|26|b|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|22|l|15|2` landet in 142|22|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|26|b|15|2` landet in 126|26|b|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `192|22|l|17|2` landet in 192|26|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|24|l|17|2` landet in 190|25|l|15|2, 9 Zellen dahinter (erkannt 2026-12-19T19:48:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|1|l|14|1` landet in 136|1|l|13|1, 38 Zellen dahinter (erkannt 2026-12-19T19:48:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `198|24|l|18|2` landet in 198|24|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|21|l|15|2` landet in 175|21|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:48:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|22|l|15|2` landet in 181|22|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|22|b|15|2` landet in 176|22|b|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|22|l|18|2` landet in 190|25|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|17|l|18|2` landet in 181|17|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|2|l|13|2` landet in 142|2|l|12|2, 18 Zellen dahinter (erkannt 2026-12-19T19:48:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|25|l|15|2` landet in 132|25|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:48:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `189|23|l|18|2` landet in 188|23|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|20|l|18|2` landet in 185|20|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|5|b|16|2` landet in 149|5|b|14|2, 18 Zellen dahinter (erkannt 2026-12-19T19:48:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `189|22|l|19|2` landet in 189|22|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|20|l|18|2` landet in 186|21|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|22|l|15|2` landet in 145|22|l|14|2, 11 Zellen dahinter (erkannt 2026-12-19T19:48:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|21|b|18|2` landet in 181|21|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|26|l|18|2` landet in 183|26|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `186|25|l|18|2` landet in 185|25|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|26|l|17|2` landet in 179|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `198|24|l|17|2` landet in 197|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|22|l|15|2` landet in 177|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `197|23|l|17|2` landet in 197|23|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `195|26|l|17|2` landet in 195|26|b|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:48:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|-4|l|15|2` landet in 147|-4|l|14|2, 9 Zellen dahinter (erkannt 2026-12-19T19:48:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|25|b|15|2` landet in 175|25|b|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|22|b|15|2` landet in 174|22|b|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|-2|l|13|2` landet in 139|-2|l|12|2, 14 Zellen dahinter (erkannt 2026-12-19T19:48:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|26|l|15|2` landet in 137|26|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|18|l|17|2` landet in 189|21|l|16|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `196|20|l|17|2` landet in 196|20|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `197|20|l|17|2` landet in 196|20|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|25|l|18|2` landet in 186|25|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|22|l|18|2` landet in 185|22|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `197|22|l|17|2` landet in 196|22|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|26|l|18|2` landet in 185|26|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|18|l|18|2` landet in 176|18|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|20|l|15|2` landet in 138|20|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `191|24|b|18|2` landet in 191|26|b|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:48:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|21|l|18|2` landet in 190|23|l|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:48:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|24|b|18|2` landet in 180|26|b|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|20|l|15|2` landet in 129|20|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `186|24|l|17|2` landet in 186|24|l|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:48:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `186|26|l|17|2` landet in 190|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `193|24|b|18|2` landet in 193|26|b|16|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|26|l|18|2` landet in 178|26|b|16|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|25|l|15|2` landet in 131|25|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|-1|l|13|2` landet in 137|-1|l|12|2, 15 Zellen dahinter (erkannt 2026-12-19T19:48:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|26|l|18|2` landet in 170|26|l|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:48:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `196|24|l|16|2` landet in 196|24|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|20|l|15|2` landet in 133|20|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|10|l|13|2` landet in 132|10|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `196|22|l|17|2` landet in 196|24|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|25|l|15|2` landet in 134|25|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|23|l|18|2` landet in 181|23|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|24|l|18|2` landet in 180|24|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|23|l|17|2` landet in 182|23|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `193|19|l|17|2` landet in 195|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `195|23|l|16|2` landet in 194|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|-3|l|13|2` landet in 148|-3|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|21|l|15|2` landet in 134|21|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|24|l|15|2` landet in 132|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `192|21|l|17|2` landet in 192|21|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|20|l|17|2` landet in 179|20|l|15|2, 8 Zellen dahinter (erkannt 2026-12-19T19:48:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|26|l|18|2` landet in 182|26|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|22|l|18|2` landet in 180|22|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `194|24|b|17|2` landet in 193|26|b|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|23|l|17|2` landet in 178|26|b|15|2, 17 Zellen dahinter (erkannt 2026-12-19T19:48:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `194|24|l|17|2` landet in 194|26|b|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|25|l|18|2` landet in 179|25|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|20|l|18|2` landet in 179|20|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|22|l|18|2` landet in 179|22|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|23|l|15|2` landet in 136|23|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `192|24|l|17|2` landet in 192|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|23|b|18|2` landet in 177|23|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|4|b|13|2` landet in 126|4|b|12|2, 11 Zellen dahinter (erkannt 2026-12-19T19:48:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|19|l|18|2` landet in 179|20|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `195|18|l|17|2` landet in 195|20|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `191|22|l|17|2` landet in 191|24|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|23|l|15|2` landet in 145|23|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:48:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|24|l|15|2` landet in 141|24|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:48:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|23|b|18|2` landet in 176|26|b|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|2|l|16|2` landet in 149|2|l|14|2, 13 Zellen dahinter (erkannt 2026-12-19T19:48:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|22|b|17|2` landet in 179|22|b|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|20|l|17|2` landet in 181|20|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `81|26|b|10|0` landet in 81|26|b|9|0, 14 Zellen dahinter (erkannt 2026-12-19T19:48:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `194|19|l|17|2` landet in 194|23|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|25|b|17|2` landet in 179|25|b|15|2, 7 Zellen dahinter (erkannt 2026-12-19T19:48:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|21|l|18|2` landet in 168|21|l|16|2, 6 Zellen dahinter (erkannt 2026-12-19T19:48:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|24|l|18|2` landet in 176|24|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|22|l|15|2` landet in 137|22|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `191|20|l|17|2` landet in 191|23|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `191|19|l|17|2` landet in 191|23|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|2|l|14|2` landet in 135|2|l|13|2, 11 Zellen dahinter (erkannt 2026-12-19T19:48:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|23|l|15|2` landet in 135|23|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:48:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|22|b|17|2` landet in 177|22|b|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:48:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|18|l|18|2` landet in 177|22|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|25|b|18|2` landet in 179|26|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:48:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|21|l|13|2` landet in 152|21|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:48:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|22|l|15|2` landet in 139|22|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:48:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|22|l|18|2` landet in 175|22|l|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:48:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|25|l|16|2` landet in 175|25|l|14|2, 21 Zellen dahinter (erkannt 2026-12-19T19:48:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|3|l|15|1` landet in 135|1|l|14|1, 19 Zellen dahinter (erkannt 2026-12-19T19:48:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|14|l|13|2` landet in 122|14|l|12|2, 8 Zellen dahinter (erkannt 2026-12-19T19:48:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|-2|l|13|1` landet in 137|-2|l|12|1, 11 Zellen dahinter (erkannt 2026-12-19T19:49:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|22|l|15|2` landet in 134|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|24|l|13|2` landet in 131|24|l|12|2, 8 Zellen dahinter (erkannt 2026-12-19T19:49:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|21|l|18|2` landet in 179|21|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|19|l|17|2` landet in 190|22|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|24|l|17|2` landet in 154|24|l|15|2, 10 Zellen dahinter (erkannt 2026-12-19T19:49:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|20|l|17|2` landet in 172|20|l|15|2, 17 Zellen dahinter (erkannt 2026-12-19T19:49:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|21|l|13|2` landet in 121|21|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|24|l|15|2` landet in 139|24|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|19|l|15|2` landet in 174|19|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|3|b|16|1` landet in 144|3|b|14|1, 20 Zellen dahinter (erkannt 2026-12-19T19:49:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|23|l|13|2` landet in 118|23|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|24|l|16|1` landet in 173|24|l|14|1, 23 Zellen dahinter (erkannt 2026-12-19T19:49:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|22|b|18|2` landet in 177|26|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|25|l|16|2` landet in 182|25|l|14|2, 18 Zellen dahinter (erkannt 2026-12-19T19:49:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|26|l|17|2` landet in 187|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|21|l|15|2` landet in 137|21|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|24|l|13|2` landet in 132|24|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|26|l|15|2` landet in 175|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|4|l|13|2` landet in 134|4|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `186|25|l|16|1` landet in 186|25|l|14|1, 5 Zellen dahinter (erkannt 2026-12-19T19:49:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|22|l|17|2` landet in 188|22|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|2|l|13|2` landet in 125|2|l|12|2, 19 Zellen dahinter (erkannt 2026-12-19T19:49:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|22|l|15|2` landet in 153|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|22|l|13|2` landet in 125|22|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `110|17|l|13|2` landet in 110|17|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:49:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|10|l|16|1` landet in 157|10|l|14|1, 11 Zellen dahinter (erkannt 2026-12-19T19:49:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|22|l|13|2` landet in 151|22|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|3|l|13|2` landet in 137|3|l|12|2, 12 Zellen dahinter (erkannt 2026-12-19T19:49:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|21|b|17|2` landet in 177|21|b|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|24|l|17|2` landet in 181|24|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `112|22|l|15|1` landet in 112|22|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:49:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|4|b|14|1` landet in 128|4|b|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:49:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|26|l|15|2` landet in 139|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|22|l|17|2` landet in 179|22|l|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:49:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|20|l|14|2` landet in 148|20|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|26|b|17|2` landet in 181|26|b|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `186|23|l|16|1` landet in 186|23|l|14|1, 8 Zellen dahinter (erkannt 2026-12-19T19:49:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|18|l|18|2` landet in 176|17|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|23|b|16|2` landet in 190|23|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|-2|b|14|1` landet in 119|-2|b|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:49:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|22|l|16|1` landet in 187|22|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:49:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|26|l|13|2` landet in 124|26|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|23|l|15|2` landet in 156|23|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:49:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|7|l|16|2` landet in 157|7|l|14|2, 21 Zellen dahinter (erkannt 2026-12-19T19:49:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|3|b|14|1` landet in 126|3|b|13|1, 9 Zellen dahinter (erkannt 2026-12-19T19:49:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|24|l|13|2` landet in 126|24|l|12|2, 7 Zellen dahinter (erkannt 2026-12-19T19:49:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|-2|l|13|2` landet in 127|-2|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:49:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|24|l|16|1` landet in 152|24|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:49:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|21|l|18|2` landet in 175|21|l|16|2, 7 Zellen dahinter (erkannt 2026-12-19T19:49:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|16|l|17|2` landet in 184|16|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|0|l|16|2` landet in 149|0|l|14|2, 24 Zellen dahinter (erkannt 2026-12-19T19:49:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|23|l|13|2` landet in 133|23|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|24|l|17|2` landet in 185|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|23|l|18|2` landet in 170|23|l|16|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|11|b|13|2` landet in 129|11|b|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|22|l|15|2` nicht erreicht (Lauf endet gestorben bei 171.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|26|l|17|2` landet in 183|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|2|l|13|2` landet in 128|2|l|12|2, 14 Zellen dahinter (erkannt 2026-12-19T19:49:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|22|l|17|2` landet in 185|22|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|4|l|13|2` landet in 132|4|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:49:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|18|l|13|2` landet in 132|18|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|25|l|17|2` landet in 183|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|18|l|17|2` landet in 181|18|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|19|l|13|2` landet in 136|19|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|15|l|17|2` landet in 183|15|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|20|l|18|2` landet in 176|19|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|26|l|18|2` landet in 174|26|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|21|l|16|1` landet in 185|21|l|14|1, 10 Zellen dahinter (erkannt 2026-12-19T19:49:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|20|l|17|2` landet in 178|20|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|26|l|17|2` landet in 178|26|b|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `109|24|l|15|1` landet in 109|24|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:49:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|26|b|17|2` landet in 184|26|b|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|24|l|15|2` landet in 150|24|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `112|24|l|15|1` landet in 112|24|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:49:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|7|b|13|2` landet in 129|7|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|24|l|14|2` landet in 137|24|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|-3|l|15|1` landet in 132|-3|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:49:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `112|21|l|13|2` landet in 112|21|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|16|l|17|2` landet in 181|16|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|6|l|13|2` landet in 132|6|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|5|l|14|2` landet in 130|5|l|13|2, 15 Zellen dahinter (erkannt 2026-12-19T19:49:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|22|l|17|2` landet in 182|22|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|26|l|17|2` landet in 181|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|13|l|13|2` landet in 131|13|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|24|b|17|2` landet in 177|24|b|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|23|l|17|2` landet in 177|23|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|17|l|17|2` landet in 181|17|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|26|l|16|2` landet in 181|26|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|24|l|15|2` landet in 147|24|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|1|l|15|1` landet in 127|1|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:49:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|25|l|15|2` landet in 147|25|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|1|l|14|1` landet in 129|1|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:49:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|20|l|15|2` landet in 144|20|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `113|16|l|13|2` landet in 113|16|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:49:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|13|l|13|2` landet in 120|13|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:49:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|25|l|17|2` landet in 180|25|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|-1|l|14|2` landet in 130|-1|l|13|2, 6 Zellen dahinter (erkannt 2026-12-19T19:49:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|9|l|16|2` landet in 155|9|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:49:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|20|l|14|2` landet in 147|20|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `110|25|l|13|2` landet in 110|25|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|8|l|13|2` landet in 130|8|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|23|l|18|2` landet in 176|23|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|21|l|17|2` landet in 181|21|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|25|l|18|2` landet in 170|25|l|16|2, 5 Zellen dahinter (erkannt 2026-12-19T19:49:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|25|b|17|2` landet in 178|25|b|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|24|l|17|2` landet in 182|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `189|20|l|16|2` landet in 190|22|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|25|l|14|0` landet in 166|25|l|13|0, 1 Zellen dahinter (erkannt 2026-12-19T19:49:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|23|l|16|2` landet in 173|23|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:49:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|0|l|14|1` landet in 149|0|l|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:49:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `109|23|l|15|1` landet in 109|23|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:49:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|24|l|17|2` landet in 179|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|15|l|13|2` landet in 134|15|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|18|l|13|2` landet in 121|18|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:49:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|12|l|13|2` landet in 132|12|l|12|2, 13 Zellen dahinter (erkannt 2026-12-19T19:49:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|23|l|16|2` landet in 175|23|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|26|l|15|2` nicht erreicht (Lauf endet gestorben bei 171.6), 1 Zellen dahinter (erkannt 2026-12-19T19:49:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|24|l|18|2` landet in 177|24|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|23|l|18|2` landet in 175|23|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|24|l|17|2` landet in 153|24|l|15|2, 9 Zellen dahinter (erkannt 2026-12-19T19:49:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|21|l|16|2` landet in 192|23|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:49:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|26|b|14|0` landet in 165|26|b|13|0, 1 Zellen dahinter (erkannt 2026-12-19T19:49:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|-2|l|14|2` landet in 132|-2|l|13|2, 8 Zellen dahinter (erkannt 2026-12-19T19:49:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `110|20|l|15|1` landet in 110|20|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:49:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|25|l|13|2` landet in 122|25|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|1|l|14|2` landet in 138|1|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:49:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|16|l|13|2` landet in 132|16|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|23|l|15|2` landet in 168|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `108|23|l|13|2` landet in 108|23|l|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:49:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `110|21|l|13|2` landet in 110|21|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:49:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|12|l|15|1` landet in 154|12|l|14|1, 17 Zellen dahinter (erkannt 2026-12-19T19:49:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|20|l|18|2` landet in 169|20|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:49:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|24|l|16|2` landet in 185|24|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:49:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|6|l|13|2` landet in 121|6|l|12|2, 8 Zellen dahinter (erkannt 2026-12-19T19:49:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|26|b|17|2` landet in 160|26|b|15|2, 14 Zellen dahinter (erkannt 2026-12-19T19:49:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|26|l|18|2` landet in 169|26|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|23|l|15|2` landet in 178|23|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|12|l|13|2` landet in 131|12|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:50:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|24|l|13|2` landet in 123|24|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:50:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|24|l|13|2` landet in 119|24|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|10|b|13|2` landet in 128|10|b|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|20|l|18|2` landet in 173|20|l|16|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|22|l|14|2` landet in 145|22|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|26|l|17|2` landet in 176|26|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `190|24|b|16|2` landet in 192|26|b|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|20|l|16|2` landet in 148|20|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|-5|l|14|1` landet in 117|-5|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:50:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|12|l|15|1` landet in 117|12|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:50:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `108|24|l|15|1` landet in 108|24|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:50:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `113|19|l|15|1` landet in 113|19|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:50:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|22|l|13|2` landet in 149|22|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|3|l|14|2` landet in 135|3|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|26|l|15|2` landet in 153|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|9|l|14|2` landet in 151|9|l|13|2, 12 Zellen dahinter (erkannt 2026-12-19T19:50:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|11|l|13|2` landet in 119|11|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:50:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|18|l|16|2` landet in 181|18|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|23|b|17|2` landet in 177|23|b|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|26|l|14|2` landet in 139|26|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|26|l|17|2` landet in 177|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|20|l|16|1` landet in 180|20|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:50:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|17|l|16|2` landet in 184|17|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:50:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|21|l|18|2` landet in 171|21|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|12|l|15|1` landet in 133|12|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:50:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|12|l|13|2` landet in 123|12|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:50:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|14|l|13|2` landet in 120|14|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|2|l|14|2` landet in 142|2|l|13|2, 7 Zellen dahinter (erkannt 2026-12-19T19:50:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|0|l|14|1` landet in 129|0|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:50:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|26|b|14|2` landet in 141|26|b|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|22|b|17|2` landet in 178|22|b|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|-1|l|15|1` landet in 137|-1|l|14|1, 39 Zellen dahinter (erkannt 2026-12-19T19:50:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|17|l|14|2` landet in 155|17|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|3|b|15|1` landet in 137|3|b|14|1, 12 Zellen dahinter (erkannt 2026-12-19T19:50:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|-1|l|15|1` landet in 145|-1|l|14|1, 26 Zellen dahinter (erkannt 2026-12-19T19:50:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|23|l|16|2` landet in 184|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|24|l|18|2` landet in 172|24|l|16|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|8|b|13|2` landet in 126|8|b|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|15|l|15|2` landet in 161|15|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|23|l|18|2` landet in 173|23|l|16|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|25|l|13|2` landet in 119|25|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|15|l|16|2` landet in 154|15|l|14|2, 15 Zellen dahinter (erkannt 2026-12-19T19:50:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|26|b|16|1` landet in 184|26|b|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:50:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|22|l|16|2` landet in 177|22|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:50:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|-6|l|14|1` landet in 117|-6|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:50:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|18|l|13|2` landet in 120|18|l|12|2, 17 Zellen dahinter (erkannt 2026-12-19T19:50:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|25|l|16|2` landet in 184|25|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:50:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|26|b|14|2` landet in 137|26|b|13|2, 8 Zellen dahinter (erkannt 2026-12-19T19:50:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|4|b|14|1` landet in 149|4|b|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:50:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `191|24|b|16|2` landet in 192|26|b|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|26|l|17|2` landet in 172|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|24|l|14|2` landet in 156|24|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|23|l|17|2` landet in 178|23|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|26|l|17|2` landet in 178|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|23|l|18|2` landet in 172|23|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|22|l|16|1` landet in 177|22|l|14|1, 8 Zellen dahinter (erkannt 2026-12-19T19:50:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|6|l|14|2` landet in 127|6|l|13|2, 8 Zellen dahinter (erkannt 2026-12-19T19:50:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|25|l|16|2` landet in 183|25|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|24|l|14|2` landet in 141|24|l|13|2, 7 Zellen dahinter (erkannt 2026-12-19T19:50:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|1|l|13|1` landet in 141|1|l|12|1, 3 Zellen dahinter (erkannt 2026-12-19T19:50:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|16|l|15|1` landet in 132|16|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:50:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|5|b|15|1` landet in 127|5|b|13|1, 7 Zellen dahinter (erkannt 2026-12-19T19:50:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|10|l|15|1` landet in 127|10|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:50:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|-4|l|14|1` landet in 122|-4|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:50:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|23|l|13|2` landet in 125|23|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|2|l|14|2` landet in 141|2|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|15|l|13|2` landet in 118|15|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|5|l|15|1` landet in 125|5|b|13|1, 15 Zellen dahinter (erkannt 2026-12-19T19:50:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|5|l|16|2` landet in 152|5|l|14|2, 21 Zellen dahinter (erkannt 2026-12-19T19:50:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|15|l|14|1` landet in 160|15|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:50:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|26|l|17|2` landet in 171|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|22|l|15|2` landet in 171|22|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:50:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|24|l|16|2` landet in 177|24|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:50:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|11|l|16|2` landet in 156|11|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `184|26|b|16|2` landet in 184|26|b|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|-3|l|16|2` landet in 150|-3|l|14|2, 9 Zellen dahinter (erkannt 2026-12-19T19:50:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `114|4|l|15|1` landet in 114|19|l|13|1, 9 Zellen dahinter (erkannt 2026-12-19T19:50:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|17|l|15|1` landet in 128|17|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:50:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|9|l|15|1` landet in 127|9|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:50:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|3|l|15|1` landet in 126|3|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:50:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|22|l|13|2` landet in 140|22|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:50:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|25|l|13|2` landet in 147|25|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `116|15|l|13|2` landet in 116|15|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|13|l|13|2` landet in 129|13|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:50:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|-1|l|14|2` landet in 133|-1|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|20|l|14|2` landet in 143|20|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|12|l|14|2` landet in 155|12|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|24|l|17|2` landet in 176|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|16|b|16|2` landet in 155|16|b|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|24|b|16|2` landet in 181|24|b|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:50:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|10|l|14|2` landet in 128|10|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|5|l|13|2` landet in 120|5|l|12|2, 7 Zellen dahinter (erkannt 2026-12-19T19:50:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|18|l|15|1` landet in 119|18|l|13|1, 11 Zellen dahinter (erkannt 2026-12-19T19:50:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|5|l|15|1` landet in 124|5|l|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:50:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|16|l|13|2` landet in 124|16|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|1|l|14|1` landet in 139|1|l|13|1, 6 Zellen dahinter (erkannt 2026-12-19T19:50:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|-6|l|14|2` landet in 149|-6|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|0|l|13|2` landet in 128|0|l|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:50:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|20|l|17|2` landet in 173|20|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|17|l|13|2` landet in 118|17|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|25|l|13|2` landet in 153|25|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `115|20|l|13|2` landet in 115|20|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|16|b|15|1` landet in 125|16|b|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:50:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|2|b|13|2` landet in 138|2|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|24|l|14|2` landet in 129|24|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|20|l|14|2` landet in 134|20|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|13|l|14|2` landet in 155|13|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:50:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `109|26|b|15|1` landet in 109|26|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:50:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|24|l|17|2` landet in 175|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|13|l|16|1` landet in 155|13|l|14|1, 25 Zellen dahinter (erkannt 2026-12-19T19:50:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|12|b|14|2` landet in 127|12|b|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `115|13|l|15|1` landet in 115|13|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:50:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|13|b|15|1` landet in 128|13|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:50:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|25|l|14|2` landet in 144|25|l|13|2, 8 Zellen dahinter (erkannt 2026-12-19T19:50:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|18|l|13|2` landet in 129|18|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|17|l|13|2` landet in 128|17|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|17|l|15|1` landet in 131|17|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:50:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|20|l|13|2` landet in 148|20|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|-3|l|14|2` landet in 142|-3|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:50:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `146|20|l|13|2` landet in 146|20|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|3|l|15|1` landet in 129|5|l|13|1, 17 Zellen dahinter (erkannt 2026-12-19T19:50:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|-1|l|13|2` landet in 136|-1|l|12|2, 7 Zellen dahinter (erkannt 2026-12-19T19:50:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|23|l|16|2` landet in 140|23|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:50:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|8|l|14|2` landet in 128|8|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:50:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|26|b|18|2` landet in 168|26|b|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|25|l|18|2` landet in 168|25|l|16|2, 1 Zellen dahinter (erkannt 2026-12-19T19:50:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|22|l|14|2` landet in 141|22|l|13|2, 12 Zellen dahinter (erkannt 2026-12-19T19:50:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|25|l|15|2` landet in 174|25|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|21|l|16|2` landet in 174|21|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|1|l|14|2` landet in 134|1|l|13|2, 7 Zellen dahinter (erkannt 2026-12-19T19:51:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|22|l|17|2` landet in 175|22|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|23|l|17|2` landet in 175|23|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|12|b|13|2` landet in 128|12|b|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:51:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|25|l|17|2` landet in 173|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|19|l|17|2` landet in 172|19|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:51:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|25|l|17|2` landet in 179|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|24|l|16|1` landet in 177|24|l|14|1, 7 Zellen dahinter (erkannt 2026-12-19T19:51:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|-2|l|14|1` landet in 123|-2|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:51:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|24|l|13|2` landet in 147|24|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|20|l|14|2` landet in 172|20|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|1|b|13|2` landet in 126|1|b|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|14|l|13|2` landet in 117|14|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|16|l|13|2` landet in 117|16|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|7|b|16|2` landet in 150|7|b|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:51:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|-1|l|16|1` landet in 143|-1|l|14|1, 22 Zellen dahinter (erkannt 2026-12-19T19:51:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|22|l|16|2` landet in 176|22|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|22|l|16|2` landet in 183|22|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:51:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|23|l|17|2` landet in 155|23|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|1|l|15|1` landet in 139|1|l|14|1, 19 Zellen dahinter (erkannt 2026-12-19T19:51:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|-2|l|13|2` landet in 137|-2|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:51:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|20|l|16|2` landet in 183|20|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:51:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|13|l|13|2` landet in 118|13|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|26|b|17|2` landet in 143|26|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|1|l|15|1` landet in 140|1|l|14|1, 19 Zellen dahinter (erkannt 2026-12-19T19:51:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|26|b|17|2` landet in 143|26|l|15|2, 7 Zellen dahinter (erkannt 2026-12-19T19:51:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|21|l|17|2` landet in 170|21|l|15|2, 7 Zellen dahinter (erkannt 2026-12-19T19:51:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|25|l|16|1` landet in 148|25|l|14|1, 8 Zellen dahinter (erkannt 2026-12-19T19:51:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|21|l|14|0` landet in 159|21|l|13|0, 1 Zellen dahinter (erkannt 2026-12-19T19:51:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|13|l|15|1` landet in 118|13|l|14|1, 5 Zellen dahinter (erkannt 2026-12-19T19:51:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|8|l|14|1` landet in 120|8|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|-3|l|14|1` landet in 124|-3|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|25|l|13|2` landet in 126|25|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `167|26|l|17|2` landet in 167|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|25|l|16|1` landet in 150|25|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `186|24|l|16|2` landet in 186|24|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:51:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|23|l|14|2` landet in 148|23|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:51:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|20|l|16|2` landet in 187|20|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|4|l|15|2` landet in 128|4|l|14|2, 9 Zellen dahinter (erkannt 2026-12-19T19:51:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `146|24|l|17|2` landet in 145|24|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|10|l|14|1` landet in 119|10|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:51:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `112|24|b|15|1` landet in 112|24|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:51:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `110|24|l|15|1` landet in 110|24|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:51:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `114|26|b|15|1` landet in 114|26|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:51:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|20|l|15|2` landet in 151|20|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:51:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `100|22|l|12|0` landet in 100|22|l|11|0, 17 Zellen dahinter (erkannt 2026-12-19T19:51:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|22|l|15|2` landet in 151|22|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|26|l|13|2` landet in 133|26|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|19|l|13|2` landet in 117|19|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|-3|l|13|2` landet in 125|-3|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|7|l|13|2` landet in 130|7|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|24|l|17|2` landet in 162|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|7|b|15|1` landet in 120|25|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|20|l|16|2` landet in 142|20|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:51:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|2|l|14|1` landet in 132|2|l|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:51:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|-4|l|15|2` landet in 145|-4|l|14|2, 27 Zellen dahinter (erkannt 2026-12-19T19:51:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `116|20|l|13|2` landet in 116|20|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `185|19|l|16|2` landet in 185|19|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|24|l|15|2` landet in 151|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|23|l|17|2` landet in 170|23|l|15|2, 8 Zellen dahinter (erkannt 2026-12-19T19:51:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|26|l|17|2` landet in 168|26|l|15|2, 6 Zellen dahinter (erkannt 2026-12-19T19:51:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|25|l|17|2` landet in 176|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|15|l|13|2` landet in 129|15|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|20|l|17|2` landet in 156|20|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:51:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|12|l|12|0` landet in 130|12|l|11|0, 43 Zellen dahinter (erkannt 2026-12-19T19:51:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|9|l|14|1` landet in 118|9|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:51:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|10|l|14|1` landet in 159|10|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:51:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `113|24|b|15|1` landet in 113|24|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:51:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|11|l|14|1` landet in 119|11|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|12|l|15|1` landet in 158|12|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|2|l|15|1` landet in 125|2|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:51:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|23|l|13|2` landet in 140|23|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:51:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|25|l|13|2` landet in 149|25|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|26|l|13|2` landet in 144|26|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|11|l|13|2` landet in 128|11|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|13|l|13|2` landet in 124|13|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:51:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|13|l|15|1` landet in 130|14|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|19|l|14|2` landet in 158|19|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|26|l|15|2` landet in 154|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|23|l|14|2` landet in 149|23|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:51:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|-2|l|15|2` landet in 140|-2|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:51:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|25|b|17|2` landet in 169|25|b|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|20|l|17|2` landet in 175|20|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|25|l|17|2` landet in 145|25|l|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:51:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|24|l|17|2` landet in 147|24|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|23|l|17|2` landet in 150|23|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|25|l|16|1` landet in 171|25|l|14|1, 5 Zellen dahinter (erkannt 2026-12-19T19:51:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|25|b|16|2` landet in 182|25|b|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|1|l|16|2` landet in 142|1|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:51:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|8|l|15|1` landet in 121|8|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:51:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|11|l|14|1` landet in 118|11|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:51:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `111|21|l|15|1` landet in 111|21|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|22|l|15|1` landet in 176|22|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `116|20|l|15|1` landet in 117|20|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:51:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|19|l|13|2` landet in 131|19|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|14|l|13|2` landet in 127|14|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|20|l|13|2` landet in 128|20|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:51:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|23|l|15|2` landet in 152|23|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:51:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|20|l|13|2` landet in 142|20|l|12|2, 7 Zellen dahinter (erkannt 2026-12-19T19:51:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|21|l|13|2` landet in 142|21|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:51:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|22|l|14|2` landet in 164|22|l|13|2, 9 Zellen dahinter (erkannt 2026-12-19T19:51:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|2|b|15|1` landet in 143|2|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:51:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|-6|l|15|1` landet in 147|-6|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|22|l|13|2` landet in 137|22|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|13|l|14|2` landet in 153|13|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|23|l|16|1` landet in 153|23|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:52:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|20|l|16|2` landet in 144|20|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `146|20|l|14|2` landet in 146|20|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|24|l|14|2` landet in 170|24|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:52:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|2|l|13|2` landet in 138|2|l|12|2, 8 Zellen dahinter (erkannt 2026-12-19T19:52:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|26|l|14|2` landet in 138|26|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|3|b|16|1` landet in 148|3|b|14|1, 10 Zellen dahinter (erkannt 2026-12-19T19:52:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|17|l|15|1` landet in 121|17|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:52:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `183|24|l|16|2` landet in 183|24|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:52:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|25|l|17|2` landet in 170|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|26|b|15|2` landet in 133|26|b|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|26|l|17|2` landet in 170|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|10|b|13|2` landet in 120|10|b|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|10|l|14|1` landet in 117|10|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|3|l|14|1` landet in 120|3|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|17|l|15|1` landet in 125|17|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|10|l|14|1` landet in 118|10|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|24|l|15|2` landet in 154|24|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|17|l|15|2` landet in 160|17|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|15|l|15|1` landet in 129|15|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|11|l|13|2` landet in 126|11|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|2|b|13|2` landet in 126|2|b|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:52:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|22|l|13|2` landet in 147|22|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|13|b|15|2` landet in 153|13|b|14|2, 20 Zellen dahinter (erkannt 2026-12-19T19:52:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|25|l|16|2` landet in 144|25|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:52:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|21|l|13|2` landet in 118|21|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `115|16|l|15|1` landet in 115|16|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|22|l|17|2` landet in 165|22|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|25|b|16|2` landet in 181|25|b|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|24|l|16|1` landet in 148|24|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|3|b|13|2` landet in 141|3|b|12|2, 17 Zellen dahinter (erkannt 2026-12-19T19:52:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|22|l|16|1` landet in 173|22|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|25|l|17|2` landet in 169|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|23|l|17|1` landet in 151|23|l|15|1, 4 Zellen dahinter (erkannt 2026-12-19T19:52:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|21|l|14|2` landet in 145|21|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|20|l|17|2` landet in 162|20|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|14|l|15|1` landet in 130|14|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|25|l|17|2` landet in 172|25|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|24|l|17|2` landet in 170|24|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|2|l|15|1` landet in 140|2|l|14|1, 13 Zellen dahinter (erkannt 2026-12-19T19:52:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|-1|l|15|1` landet in 136|-1|l|14|1, 6 Zellen dahinter (erkannt 2026-12-19T19:52:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|24|l|17|2` landet in 155|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `167|20|l|16|1` landet in 167|20|l|14|1, 9 Zellen dahinter (erkannt 2026-12-19T19:52:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|26|l|17|2` landet in 169|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|26|l|17|2` landet in 160|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|25|l|16|1` landet in 177|25|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|26|b|17|1` landet in 149|26|b|15|1, 7 Zellen dahinter (erkannt 2026-12-19T19:52:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|2|l|14|2` landet in 153|2|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|14|l|13|2` landet in 124|14|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|16|b|13|2` landet in 128|16|b|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|1|l|13|2` landet in 123|1|l|12|2, 13 Zellen dahinter (erkannt 2026-12-19T19:52:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|12|l|13|2` landet in 121|12|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|3|l|13|2` landet in 142|3|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|26|l|13|2` landet in 143|26|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|11|l|15|1` landet in 131|11|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|4|b|14|2` landet in 149|4|b|13|2, 13 Zellen dahinter (erkannt 2026-12-19T19:52:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|20|l|15|2` landet in 156|20|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|23|l|15|2` landet in 173|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|25|l|14|2` landet in 145|25|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|25|l|16|1` landet in 144|25|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `167|22|l|17|2` landet in 167|22|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|-1|l|16|2` landet in 144|-1|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|22|l|14|2` landet in 147|22|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|24|l|16|2` landet in 142|24|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|26|b|14|2` landet in 156|26|b|13|2, 10 Zellen dahinter (erkannt 2026-12-19T19:52:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|4|l|14|2` landet in 130|4|l|13|2, 12 Zellen dahinter (erkannt 2026-12-19T19:52:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|25|l|16|2` landet in 178|25|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|21|l|17|2` landet in 171|21|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|21|b|16|2` landet in 181|21|b|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|21|l|16|1` landet in 173|21|l|14|1, 5 Zellen dahinter (erkannt 2026-12-19T19:52:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|14|l|14|2` landet in 158|14|l|13|2, 6 Zellen dahinter (erkannt 2026-12-19T19:52:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|14|l|15|1` landet in 120|14|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `115|18|l|15|1` landet in 115|18|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|-1|l|13|2` landet in 135|-1|l|12|2, 7 Zellen dahinter (erkannt 2026-12-19T19:52:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|16|l|13|2` landet in 129|16|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|2|b|13|1` landet in 119|2|b|12|1, 12 Zellen dahinter (erkannt 2026-12-19T19:52:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|4|b|13|2` landet in 129|4|b|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|26|b|13|2` landet in 126|26|b|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:52:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|26|b|13|2` landet in 156|26|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|6|l|14|2` landet in 152|6|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|18|l|13|2` landet in 117|18|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|26|l|15|2` landet in 161|26|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `146|24|l|13|2` landet in 146|24|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `116|13|l|15|1` landet in 116|13|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:52:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|26|l|14|2` landet in 164|26|l|13|2, 11 Zellen dahinter (erkannt 2026-12-19T19:52:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|16|l|13|2` landet in 119|16|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|25|l|16|2` landet in 141|25|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|22|l|16|2` landet in 141|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|17|l|13|2` landet in 120|17|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|25|b|16|1` landet in 153|25|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|23|l|17|2` landet in 165|23|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|20|l|16|1` landet in 155|20|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|4|b|16|2` landet in 149|4|b|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|23|l|16|1` landet in 176|23|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|2|b|15|1` landet in 136|1|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|20|l|17|2` landet in 161|20|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|12|l|13|2` landet in 126|12|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|20|l|17|2` landet in 154|20|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:52:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|13|l|15|1` landet in 125|13|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|20|l|16|1` landet in 145|20|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|21|l|16|1` landet in 144|21|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|21|l|16|1` landet in 174|21|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|23|l|14|2` landet in 152|23|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:52:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|17|l|15|1` landet in 117|17|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|2|b|14|1` landet in 126|2|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|8|l|15|1` landet in 122|18|l|13|1, 7 Zellen dahinter (erkannt 2026-12-19T19:52:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|24|l|13|2` landet in 140|24|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:52:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|14|l|13|2` landet in 158|14|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:52:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|20|l|13|2` landet in 117|20|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|13|l|13|2` landet in 127|13|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|4|l|13|2` landet in 126|4|l|12|2, 11 Zellen dahinter (erkannt 2026-12-19T19:52:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|19|b|13|2` landet in 156|19|b|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|25|l|15|2` landet in 154|25|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|22|l|16|1` landet in 175|22|l|14|1, 5 Zellen dahinter (erkannt 2026-12-19T19:52:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|-2|l|15|1` landet in 152|-2|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|20|l|17|2` landet in 158|20|l|15|2, 10 Zellen dahinter (erkannt 2026-12-19T19:52:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|22|l|16|2` landet in 142|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|25|b|16|2` landet in 149|25|b|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|-1|l|15|1` landet in 140|-1|l|14|1, 10 Zellen dahinter (erkannt 2026-12-19T19:52:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|22|l|16|1` landet in 151|22|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:52:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|22|l|16|1` landet in 149|22|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|25|l|16|1` landet in 178|25|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|-1|l|13|1` landet in 136|-1|l|12|1, 7 Zellen dahinter (erkannt 2026-12-19T19:52:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|26|l|17|2` landet in 156|26|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|20|l|17|2` landet in 170|20|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:52:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|21|l|16|2` landet in 173|21|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|24|l|17|2` landet in 159|24|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:52:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|25|l|16|1` landet in 175|25|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:52:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|26|b|17|1` landet in 151|26|b|15|1, 5 Zellen dahinter (erkannt 2026-12-19T19:52:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|7|l|14|1` landet in 122|7|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|12|l|15|1` landet in 126|12|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:52:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|23|l|15|2` landet in 162|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|17|l|13|2` landet in 125|17|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:52:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|0|l|13|2` landet in 137|0|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:52:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|25|l|13|2` landet in 139|25|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|24|l|15|2` landet in 161|24|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|12|l|13|2` landet in 122|12|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|24|l|13|2` landet in 143|24|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|0|l|13|2` landet in 135|0|l|12|2, 19 Zellen dahinter (erkannt 2026-12-19T19:53:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|15|l|13|2` landet in 123|15|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|-6|l|14|2` landet in 150|-6|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|25|l|15|2` landet in 173|25|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|22|l|13|2` landet in 132|22|l|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:53:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|20|l|16|2` landet in 173|20|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|22|l|16|1` landet in 156|22|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|26|l|16|2` landet in 142|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|20|l|16|2` landet in 145|20|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|23|l|17|2` landet in 166|23|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|22|l|17|2` landet in 163|22|l|15|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|24|l|16|2` landet in 178|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|14|l|13|2` landet in 155|14|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|22|l|14|2` landet in 135|22|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|20|l|14|2` landet in 139|20|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `146|24|l|14|2` landet in 146|24|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|-3|l|14|1` landet in 139|-3|l|13|1, 10 Zellen dahinter (erkannt 2026-12-19T19:53:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|5|l|15|2` landet in 125|5|b|14|2, 13 Zellen dahinter (erkannt 2026-12-19T19:53:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|25|l|17|2` landet in 154|25|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `173|22|l|16|2` landet in 173|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|20|l|17|2` landet in 166|20|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|25|l|17|2` landet in 163|25|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|26|b|14|2` landet in 151|26|b|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:53:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `116|19|l|15|1` landet in 116|19|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:53:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|23|l|15|2` landet in 165|23|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:53:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|26|l|16|1` landet in 144|26|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|1|b|13|2` landet in 128|1|b|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|26|b|17|2` landet in 150|26|b|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|22|l|17|1` landet in 150|22|l|15|1, 4 Zellen dahinter (erkannt 2026-12-19T19:53:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|7|l|15|1` landet in 123|14|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:53:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|17|l|13|2` landet in 124|17|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|26|l|13|2` landet in 138|26|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|5|l|13|2` landet in 125|5|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|22|l|13|2` landet in 141|22|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|7|l|15|1` landet in 128|7|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|23|l|13|2` landet in 127|23|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:53:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|24|l|13|2` landet in 135|24|l|12|2, 15 Zellen dahinter (erkannt 2026-12-19T19:53:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|26|l|13|2` landet in 140|26|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|-1|l|15|1` landet in 123|-1|l|13|1, 6 Zellen dahinter (erkannt 2026-12-19T19:53:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|26|b|14|2` landet in 169|26|b|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|-1|l|14|1` landet in 127|-1|l|13|1, 10 Zellen dahinter (erkannt 2026-12-19T19:53:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|22|l|16|2` landet in 144|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|24|l|13|2` landet in 129|24|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|26|b|16|1` landet in 144|26|b|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|21|l|17|2` landet in 163|21|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|23|l|16|2` landet in 177|23|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|20|l|14|2` landet in 141|20|l|13|2, 7 Zellen dahinter (erkannt 2026-12-19T19:53:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|23|l|16|1` landet in 152|23|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|20|l|14|2` landet in 140|20|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:53:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|25|l|17|2` landet in 165|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|24|l|17|2` landet in 164|24|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|8|l|15|2` landet in 130|8|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|13|b|16|2` landet in 154|13|b|14|2, 10 Zellen dahinter (erkannt 2026-12-19T19:53:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|12|l|15|2` landet in 158|12|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|22|l|16|1` landet in 147|22|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|21|l|17|2` landet in 162|21|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|-3|l|15|2` landet in 149|-3|l|14|2, 19 Zellen dahinter (erkannt 2026-12-19T19:53:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|21|l|16|2` landet in 152|21|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:53:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|20|l|16|2` landet in 175|20|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|25|l|17|2` landet in 157|25|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|16|l|15|1` landet in 128|16|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|-5|l|13|2` landet in 129|-5|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|3|b|14|1` landet in 127|3|b|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:53:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|9|l|15|1` landet in 123|14|l|13|1, 7 Zellen dahinter (erkannt 2026-12-19T19:53:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|17|l|13|2` landet in 132|17|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|23|l|13|2` landet in 141|23|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|24|l|13|2` landet in 142|24|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|9|l|15|1` landet in 128|9|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|15|l|15|1` landet in 120|15|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|16|l|15|1` landet in 126|16|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|9|l|14|2` landet in 155|9|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:53:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|26|b|14|2` landet in 166|26|b|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|3|l|13|2` landet in 134|3|l|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:53:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|0|l|13|2` landet in 126|0|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|11|l|15|2` landet in 159|11|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|22|l|17|2` landet in 157|22|l|15|2, 5 Zellen dahinter (erkannt 2026-12-19T19:53:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|20|l|16|2` landet in 176|20|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|26|l|16|2` landet in 144|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|24|l|16|1` landet in 170|24|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:53:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|24|l|13|2` landet in 160|24|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|0|l|16|2` landet in 144|0|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|4|l|15|1` landet in 125|4|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:53:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|24|l|17|2` landet in 152|24|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|22|l|15|2` landet in 172|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|23|l|15|2` landet in 166|23|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|15|l|15|2` landet in 159|26|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|26|l|17|2` landet in 157|26|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|25|l|16|2` landet in 157|25|l|14|2, 22 Zellen dahinter (erkannt 2026-12-19T19:53:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|2|l|15|1` landet in 133|2|l|14|1, 20 Zellen dahinter (erkannt 2026-12-19T19:53:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|16|l|15|1` landet in 119|16|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|18|l|15|1` landet in 124|18|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|18|l|15|1` landet in 125|18|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|-4|l|14|2` landet in 142|-4|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|25|l|13|2` landet in 141|25|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|5|l|14|2` landet in 152|5|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|2|l|13|2` landet in 126|2|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|1|l|15|1` landet in 123|1|l|13|1, 6 Zellen dahinter (erkannt 2026-12-19T19:53:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|-4|l|14|1` landet in 131|-4|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|24|l|16|2` landet in 145|24|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|0|l|16|2` landet in 151|0|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:53:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|2|l|16|2` landet in 151|2|l|14|2, 12 Zellen dahinter (erkannt 2026-12-19T19:53:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `178|23|l|16|2` landet in 178|23|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|-3|l|16|2` landet in 149|-3|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|-4|l|15|1` landet in 132|-4|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|19|l|13|2` landet in 160|19|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|24|l|14|2` landet in 139|24|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|4|b|15|1` landet in 125|4|b|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:53:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|22|l|15|1` landet in 151|22|l|13|1, 20 Zellen dahinter (erkannt 2026-12-19T19:53:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|22|l|15|2` landet in 170|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `146|0|b|16|1` landet in 146|0|b|14|1, 16 Zellen dahinter (erkannt 2026-12-19T19:53:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|21|l|14|2` landet in 138|21|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|23|l|14|2` landet in 138|23|l|13|2, 6 Zellen dahinter (erkannt 2026-12-19T19:53:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|26|b|14|2` landet in 130|26|b|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:53:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|8|b|15|2` landet in 151|8|b|14|2, 10 Zellen dahinter (erkannt 2026-12-19T19:53:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|20|l|14|2` landet in 144|20|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|-2|l|13|1` landet in 129|-2|l|12|1, 6 Zellen dahinter (erkannt 2026-12-19T19:53:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|25|l|16|1` landet in 147|25|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:53:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|19|l|14|1` landet in 160|19|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|-1|l|13|2` landet in 140|-1|l|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:53:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `179|20|l|15|1` landet in 179|20|l|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:53:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|18|b|15|1` landet in 123|18|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|3|l|13|2` landet in 125|3|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|25|l|13|2` landet in 157|25|l|12|2, 8 Zellen dahinter (erkannt 2026-12-19T19:53:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|26|b|15|2` landet in 170|26|b|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|-3|l|15|2` landet in 144|-3|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:53:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|-3|l|13|1` landet in 133|-3|l|12|1, 9 Zellen dahinter (erkannt 2026-12-19T19:53:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|-4|l|15|1` landet in 127|-4|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:53:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|11|l|14|2` landet in 128|11|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `170|26|l|16|2` landet in 170|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|3|l|13|2` landet in 131|3|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:53:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|22|l|17|2` landet in 159|22|l|15|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|24|l|14|2` landet in 143|24|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|23|l|17|2` landet in 168|23|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|6|b|15|2` landet in 125|6|b|14|2, 11 Zellen dahinter (erkannt 2026-12-19T19:53:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `114|17|l|13|0` landet in 114|17|l|12|0, 29 Zellen dahinter (erkannt 2026-12-19T19:53:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|0|l|15|2` landet in 151|0|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|21|l|17|2` landet in 155|21|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|24|l|16|1` landet in 150|24|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|7|l|13|2` landet in 155|7|l|12|2, 15 Zellen dahinter (erkannt 2026-12-19T19:53:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|0|l|14|2` landet in 130|0|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:53:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|24|l|17|2` landet in 156|24|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:53:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|17|l|15|1` landet in 119|17|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:53:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|1|l|16|2` landet in 141|1|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:53:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `167|23|l|15|2` landet in 167|23|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|18|l|13|2` landet in 158|18|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|22|l|17|2` landet in 155|22|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|14|l|15|1` landet in 121|14|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|6|b|15|1` landet in 126|6|b|13|1, 10 Zellen dahinter (erkannt 2026-12-19T19:54:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|18|l|13|2` landet in 122|18|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|16|l|13|2` landet in 122|16|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|20|l|13|2` landet in 137|20|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|-2|l|14|1` landet in 136|-2|l|13|1, 6 Zellen dahinter (erkannt 2026-12-19T19:54:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `146|26|b|15|0` landet in 146|26|b|14|0, 2 Zellen dahinter (erkannt 2026-12-19T19:54:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|24|l|13|2` landet in 139|24|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|2|l|13|2` landet in 124|2|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:54:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|25|l|15|1` landet in 181|25|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:54:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|1|l|13|1` landet in 140|1|l|12|1, 12 Zellen dahinter (erkannt 2026-12-19T19:54:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|22|l|13|2` landet in 133|22|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:54:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|18|l|13|2` landet in 156|18|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|23|b|13|2` landet in 129|23|b|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|26|b|17|2` landet in 159|26|b|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|15|l|15|1` landet in 127|15|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|1|l|14|1` landet in 120|1|l|13|1, 9 Zellen dahinter (erkannt 2026-12-19T19:54:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|23|l|16|1` landet in 151|23|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|4|l|16|2` landet in 152|4|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:54:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|2|b|15|1` landet in 127|2|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|26|l|16|1` landet in 148|26|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|22|l|16|1` landet in 148|22|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|18|l|15|1` landet in 121|18|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|21|l|17|2` landet in 154|21|l|15|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|26|l|14|0` landet in 153|26|l|13|0, 11 Zellen dahinter (erkannt 2026-12-19T19:54:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|5|l|16|1` landet in 156|5|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:54:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|1|l|14|2` landet in 136|1|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|22|b|13|0` landet in 137|22|b|12|0, 7 Zellen dahinter (erkannt 2026-12-19T19:54:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|0|l|16|2` landet in 143|0|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|11|l|13|2` landet in 152|11|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|-1|l|14|1` landet in 125|-1|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|26|b|13|2` landet in 162|26|b|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:54:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|14|l|15|1` landet in 127|14|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|9|l|13|2` landet in 132|9|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|20|l|13|2` landet in 135|20|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|5|l|13|2` landet in 152|5|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|3|l|13|2` landet in 123|3|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|1|b|13|2` landet in 129|1|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|10|l|14|2` landet in 157|10|l|13|2, 6 Zellen dahinter (erkannt 2026-12-19T19:54:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|1|l|14|2` landet in 147|1|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:54:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `180|22|l|15|1` landet in 180|22|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:54:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|22|l|15|0` landet in 149|22|l|14|0, 4 Zellen dahinter (erkannt 2026-12-19T19:54:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|13|l|13|2` landet in 133|13|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|16|l|14|2` landet in 129|16|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|18|l|14|2` landet in 159|18|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|8|l|13|2` landet in 132|8|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|20|l|17|2` landet in 152|20|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|25|l|14|1` landet in 142|25|l|13|1, 25 Zellen dahinter (erkannt 2026-12-19T19:54:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|13|l|15|1` landet in 125|18|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|4|l|13|2` landet in 150|4|l|12|2, 5 Zellen dahinter (erkannt 2026-12-19T19:54:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|22|l|16|2` landet in 161|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|25|l|16|1` landet in 168|25|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|21|l|17|2` landet in 152|21|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|3|b|13|2` landet in 135|3|b|12|2, 19 Zellen dahinter (erkannt 2026-12-19T19:54:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|2|l|14|2` landet in 137|2|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:54:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `172|25|l|16|1` landet in 172|25|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|22|l|16|1` landet in 164|22|l|14|1, 11 Zellen dahinter (erkannt 2026-12-19T19:54:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|15|l|15|2` landet in 163|24|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:54:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|2|l|15|1` landet in 127|2|l|13|1, 7 Zellen dahinter (erkannt 2026-12-19T19:54:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|23|l|14|2` landet in 161|23|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|19|b|13|1` landet in 157|19|b|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|-2|l|15|1` landet in 125|-2|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|3|b|15|1` landet in 129|3|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|16|l|15|1` landet in 122|16|l|14|1, 8 Zellen dahinter (erkannt 2026-12-19T19:54:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|14|l|13|2` landet in 132|14|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|20|l|15|2` landet in 166|20|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|25|l|13|2` landet in 134|25|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:54:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|25|l|13|2` landet in 136|25|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|26|l|13|2` landet in 135|26|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|25|l|13|2` landet in 138|25|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|3|l|15|1` landet in 123|3|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|1|l|13|2` landet in 125|1|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:54:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|25|l|14|2` landet in 160|25|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|1|l|14|2` landet in 132|1|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|3|b|13|2` landet in 126|3|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|22|l|15|0` landet in 148|22|l|14|0, 3 Zellen dahinter (erkannt 2026-12-19T19:54:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|3|l|13|2` landet in 133|3|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|3|b|15|1` landet in 125|4|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|24|l|13|2` landet in 164|24|l|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:54:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|26|b|16|1` landet in 150|26|b|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|24|l|16|1` landet in 171|24|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|20|l|16|1` landet in 150|20|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|14|l|14|2` landet in 131|14|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:54:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|22|l|14|2` landet in 140|22|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|14|l|15|1` landet in 133|14|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|26|l|15|1` landet in 188|26|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|24|l|16|2` landet in 163|24|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:54:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|25|l|17|2` landet in 153|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|22|l|12|0` landet in 138|22|l|11|0, 13 Zellen dahinter (erkannt 2026-12-19T19:54:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|11|l|15|2` landet in 153|11|l|14|2, 10 Zellen dahinter (erkannt 2026-12-19T19:54:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|7|b|14|2` landet in 150|7|b|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|-1|l|14|1` landet in 124|-1|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|14|l|13|2` landet in 157|14|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:54:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|11|l|15|1` landet in 124|11|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|15|l|15|1` landet in 123|15|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|13|l|15|1` landet in 124|13|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|2|l|15|1` landet in 128|2|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|17|l|15|1` landet in 124|17|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|3|b|15|1` landet in 128|3|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|2|b|15|1` landet in 128|3|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|4|b|13|1` landet in 118|4|b|12|1, 11 Zellen dahinter (erkannt 2026-12-19T19:54:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|23|l|13|2` landet in 132|23|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|23|l|13|2` landet in 131|23|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|-1|l|13|2` landet in 148|-1|l|12|2, 7 Zellen dahinter (erkannt 2026-12-19T19:54:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|26|b|13|2` landet in 155|26|b|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|2|b|13|2` landet in 128|2|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|20|l|15|1` landet in 150|20|l|13|1, 20 Zellen dahinter (erkannt 2026-12-19T19:54:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|26|l|14|2` landet in 165|26|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|20|l|16|1` landet in 168|20|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|2|l|14|1` landet in 120|2|l|13|1, 6 Zellen dahinter (erkannt 2026-12-19T19:54:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|1|l|14|1` landet in 123|1|l|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:54:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|25|b|16|1` landet in 151|25|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|1|l|16|2` landet in 132|1|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:54:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|-2|l|14|2` landet in 134|-2|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|-2|l|15|1` landet in 127|5|l|13|1, 9 Zellen dahinter (erkannt 2026-12-19T19:54:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|26|b|14|2` landet in 133|26|b|13|2, 7 Zellen dahinter (erkannt 2026-12-19T19:54:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|25|l|14|2` landet in 135|25|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:54:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|18|b|13|2` landet in 123|18|b|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:54:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|26|l|16|2` landet in 164|26|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|4|l|15|1` landet in 131|6|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|4|b|14|1` landet in 125|4|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|22|l|16|1` landet in 169|22|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|3|b|14|1` landet in 132|3|b|13|1, 17 Zellen dahinter (erkannt 2026-12-19T19:54:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|-2|l|13|1` landet in 145|-2|l|12|1, 14 Zellen dahinter (erkannt 2026-12-19T19:54:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|5|l|15|1` landet in 124|17|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|4|b|15|1` landet in 129|4|b|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|24|l|14|1` landet in 166|24|l|13|1, 7 Zellen dahinter (erkannt 2026-12-19T19:54:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `116|20|l|13|0` landet in 116|20|l|12|0, 10 Zellen dahinter (erkannt 2026-12-19T19:54:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|8|l|15|1` landet in 131|8|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:54:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|3|b|14|2` landet in 144|3|b|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|15|l|15|1` landet in 161|15|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:54:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|24|l|13|2` landet in 136|24|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|25|l|15|2` landet in 162|25|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:54:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|24|l|15|1` landet in 140|24|l|13|1, 11 Zellen dahinter (erkannt 2026-12-19T19:54:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|10|l|15|1` landet in 122|18|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|2|b|13|2` landet in 129|2|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|2|l|14|2` landet in 140|2|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:54:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|3|b|15|1` landet in 149|3|b|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|5|l|14|2` landet in 154|5|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:54:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|3|b|15|1` landet in 127|3|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|1|l|15|2` landet in 153|1|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|25|l|17|2` landet in 150|25|l|15|2, 1 Zellen dahinter (erkannt 2026-12-19T19:54:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|24|l|15|0` landet in 148|24|l|14|0, 5 Zellen dahinter (erkannt 2026-12-19T19:54:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|1|l|15|1` landet in 130|1|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `188|22|l|15|1` landet in 188|22|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:54:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|26|l|16|2` landet in 148|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|-5|l|15|2` landet in 140|-5|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `167|25|l|13|0` landet in 167|25|l|12|0, 4 Zellen dahinter (erkannt 2026-12-19T19:55:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|3|b|13|2` landet in 128|3|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|26|b|15|2` landet in 169|26|b|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|-1|l|16|2` landet in 150|-1|l|14|2, 14 Zellen dahinter (erkannt 2026-12-19T19:55:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|-2|l|16|1` landet in 153|-2|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|2|l|14|1` landet in 137|2|l|13|1, 20 Zellen dahinter (erkannt 2026-12-19T19:55:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|11|l|16|2` landet in 157|11|l|14|2, 13 Zellen dahinter (erkannt 2026-12-19T19:55:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|-5|l|15|2` landet in 145|-5|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:55:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|13|l|11|1` landet in 119|13|l|10|1, 18 Zellen dahinter (erkannt 2026-12-19T19:55:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|11|l|13|2` landet in 154|11|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:55:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|3|b|14|1` landet in 128|3|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|-2|l|14|1` landet in 127|-2|l|13|1, 9 Zellen dahinter (erkannt 2026-12-19T19:55:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|4|l|14|2` landet in 151|4|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|22|l|15|1` landet in 138|22|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|6|l|15|1` landet in 127|6|l|14|1, 18 Zellen dahinter (erkannt 2026-12-19T19:55:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|7|l|15|1` landet in 131|6|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|21|l|15|2` landet in 159|21|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|25|l|15|1` landet in 118|25|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|22|l|13|2` landet in 161|22|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|18|b|15|1` landet in 121|18|b|14|1, 6 Zellen dahinter (erkannt 2026-12-19T19:55:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|-1|l|14|2` landet in 142|-1|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|-1|l|14|1` landet in 118|-1|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|2|l|14|2` landet in 133|2|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:55:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|-2|l|13|2` landet in 128|-2|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:55:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|26|l|15|1` landet in 162|26|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|3|l|13|2` landet in 153|3|l|12|2, 7 Zellen dahinter (erkannt 2026-12-19T19:55:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|10|l|14|2` landet in 131|10|l|13|2, 9 Zellen dahinter (erkannt 2026-12-19T19:55:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|0|l|14|1` landet in 122|0|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|22|l|16|1` landet in 155|22|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|3|l|14|1` landet in 131|3|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|24|l|15|1` landet in 175|24|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|22|l|16|2` landet in 148|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `187|23|l|15|1` landet in 187|23|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|-4|l|15|1` landet in 136|-4|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|26|b|16|2` landet in 151|26|b|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:55:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|24|l|13|2` landet in 163|24|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|23|l|13|2` landet in 160|23|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|5|b|14|1` landet in 126|5|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|23|l|16|2` landet in 147|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|3|l|16|2` landet in 150|3|l|14|2, 10 Zellen dahinter (erkannt 2026-12-19T19:55:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|3|l|14|1` landet in 119|3|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|2|l|14|1` landet in 118|2|l|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:55:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|18|l|15|1` landet in 133|3|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|0|b|13|1` landet in 126|0|b|12|1, 6 Zellen dahinter (erkannt 2026-12-19T19:55:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|22|l|12|0` landet in 132|22|l|11|0, 6 Zellen dahinter (erkannt 2026-12-19T19:55:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|-1|l|14|1` landet in 129|-1|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|0|l|14|2` landet in 151|0|l|13|2, 6 Zellen dahinter (erkannt 2026-12-19T19:55:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|4|b|14|1` landet in 126|4|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|13|l|15|1` landet in 122|13|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|8|l|15|1` landet in 123|8|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|7|l|15|1` landet in 131|7|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|2|b|13|1` landet in 142|2|b|12|1, 7 Zellen dahinter (erkannt 2026-12-19T19:55:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|7|l|15|1` landet in 124|7|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|2|l|15|2` landet in 152|2|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|13|b|13|1` landet in 154|13|b|12|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|22|l|15|2` landet in 158|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|13|l|15|2` landet in 159|13|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:55:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|24|l|15|1` landet in 118|24|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|25|l|15|1` landet in 121|25|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|0|l|15|1` landet in 131|0|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|15|l|15|1` landet in 160|15|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|2|b|15|1` landet in 144|2|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|11|l|13|2` landet in 132|11|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|24|l|14|1` landet in 175|24|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|10|l|13|2` landet in 130|10|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|18|b|14|2` landet in 156|18|b|13|2, 7 Zellen dahinter (erkannt 2026-12-19T19:55:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `176|25|l|14|1` landet in 176|25|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|20|l|14|2` landet in 156|20|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|1|l|13|2` landet in 129|1|l|12|2, 10 Zellen dahinter (erkannt 2026-12-19T19:55:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|22|l|13|2` landet in 131|22|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|4|l|15|1` landet in 128|4|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|6|l|15|1` landet in 156|6|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|-3|l|14|1` landet in 117|-3|l|13|1, 7 Zellen dahinter (erkannt 2026-12-19T19:55:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|25|l|16|1` landet in 159|25|l|14|1, 11 Zellen dahinter (erkannt 2026-12-19T19:55:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|0|l|14|1` landet in 118|0|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|2|l|15|2` landet in 131|2|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|2|l|15|2` landet in 133|2|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|24|l|13|2` landet in 162|24|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:55:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|23|l|16|2` landet in 171|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|22|l|16|2` landet in 171|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `146|23|l|16|2` landet in 146|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|-2|l|16|1` landet in 150|-2|l|14|1, 13 Zellen dahinter (erkannt 2026-12-19T19:55:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|24|l|16|2` landet in 166|24|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:55:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|24|l|16|2` landet in 150|24|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|22|l|12|0` landet in 121|22|l|11|0, 6 Zellen dahinter (erkannt 2026-12-19T19:55:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|10|l|16|2` landet in 158|10|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|2|l|14|1` landet in 149|2|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|26|l|11|1` landet in 160|26|l|10|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|4|b|14|1` landet in 127|4|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|4|b|14|1` landet in 122|4|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `167|20|l|11|1` landet in 167|20|l|10|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|-3|l|14|1` landet in 118|-3|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `117|3|b|14|1` landet in 117|3|b|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|25|l|12|0` landet in 133|25|l|11|0, 5 Zellen dahinter (erkannt 2026-12-19T19:55:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|4|b|15|1` landet in 128|4|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `171|26|b|14|1` landet in 171|26|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `116|6|l|14|1` landet in 116|6|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|16|l|15|2` landet in 157|16|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|20|l|15|2` landet in 159|20|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|-1|l|15|1` landet in 128|6|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|21|l|15|1` landet in 137|21|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|26|b|13|2` landet in 131|26|b|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `145|0|l|15|2` landet in 145|0|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:55:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|21|l|15|1` landet in 122|21|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|15|b|14|2` landet in 155|15|b|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|22|l|13|2` landet in 157|22|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|26|l|14|2` landet in 158|26|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|12|l|16|1` landet in 158|12|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|9|l|14|1` landet in 125|9|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|2|l|16|1` landet in 150|2|l|14|1, 6 Zellen dahinter (erkannt 2026-12-19T19:55:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|26|l|16|2` landet in 157|26|l|14|2, 10 Zellen dahinter (erkannt 2026-12-19T19:55:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|26|b|13|0` landet in 169|26|b|12|0, 1 Zellen dahinter (erkannt 2026-12-19T19:55:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|9|l|14|2` landet in 130|9|l|13|2, 7 Zellen dahinter (erkannt 2026-12-19T19:55:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|25|l|14|0` landet in 168|25|l|13|0, 2 Zellen dahinter (erkannt 2026-12-19T19:55:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|-1|l|16|1` landet in 141|-1|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|22|l|16|2` landet in 149|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|24|l|15|1` landet in 139|24|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:55:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|26|b|16|2` landet in 154|26|b|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:55:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|24|l|15|2` landet in 166|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|25|b|16|2` landet in 168|25|b|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|24|l|15|1` landet in 133|25|l|13|1, 9 Zellen dahinter (erkannt 2026-12-19T19:55:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|1|l|16|1` landet in 147|1|l|14|1, 10 Zellen dahinter (erkannt 2026-12-19T19:55:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|26|b|12|0` landet in 121|26|b|11|0, 1 Zellen dahinter (erkannt 2026-12-19T19:55:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|-3|l|13|1` landet in 141|-3|l|12|1, 5 Zellen dahinter (erkannt 2026-12-19T19:55:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|3|l|14|1` landet in 122|3|l|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:55:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|13|l|14|2` landet in 156|13|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:55:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|-1|l|15|1` landet in 130|2|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|1|l|14|1` landet in 124|1|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|0|l|15|1` landet in 137|0|l|14|1, 5 Zellen dahinter (erkannt 2026-12-19T19:55:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|23|l|15|1` landet in 121|23|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|22|l|15|1` landet in 136|22|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `119|26|b|15|1` landet in 119|26|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|0|l|14|2` landet in 135|0|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|20|l|15|1` landet in 134|20|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:55:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|10|l|15|1` landet in 157|10|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|16|l|15|1` landet in 158|16|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|1|l|15|1` landet in 153|1|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|24|l|13|2` landet in 134|24|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|26|b|15|2` landet in 158|26|b|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|22|l|15|2` landet in 161|22|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `141|-2|l|14|2` landet in 141|-2|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|-2|l|13|2` landet in 132|-2|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|-2|l|14|2` landet in 135|-2|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|0|l|14|2` landet in 153|0|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|-2|l|14|1` landet in 140|-2|l|13|1, 18 Zellen dahinter (erkannt 2026-12-19T19:55:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|21|l|15|2` landet in 155|21|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|3|l|14|2` landet in 139|3|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|2|l|15|1` landet in 126|2|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|0|l|14|1` landet in 124|0|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|9|l|15|1` landet in 131|6|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|26|l|13|2` landet in 159|26|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|23|l|16|2` landet in 168|23|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|24|l|14|2` landet in 135|24|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|25|l|16|2` landet in 169|25|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|-3|l|15|1` landet in 142|-3|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|21|l|16|2` landet in 159|21|l|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:55:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|25|l|16|2` landet in 168|25|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:55:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|5|b|15|2` landet in 125|5|b|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:55:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `116|4|l|14|1` landet in 116|4|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:55:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|4|b|16|2` landet in 148|4|b|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:55:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|4|b|14|2` landet in 129|4|b|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:55:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|3|b|13|1` landet in 134|3|b|12|1, 8 Zellen dahinter (erkannt 2026-12-19T19:55:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|0|l|14|1` landet in 129|0|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:55:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|26|l|15|1` landet in 174|26|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:55:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|20|l|14|2` landet in 158|20|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:55:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|3|l|15|1` landet in 128|3|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:55:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|20|l|15|1` landet in 136|20|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:55:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|5|l|13|2` landet in 127|5|l|12|2, 7 Zellen dahinter (erkannt 2026-12-19T19:55:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|8|l|15|2` landet in 155|8|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|0|l|13|2` landet in 129|0|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|-2|l|14|2` landet in 139|-2|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `175|25|l|14|1` landet in 175|25|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|-1|l|14|1` landet in 137|-1|l|13|1, 18 Zellen dahinter (erkannt 2026-12-19T19:56:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|21|l|15|2` landet in 157|21|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:56:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|17|l|15|1` landet in 159|17|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|15|l|14|2` landet in 157|15|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|3|l|14|2` landet in 137|3|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|19|l|14|2` landet in 157|19|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|-3|l|14|1` landet in 143|-3|l|13|1, 28 Zellen dahinter (erkannt 2026-12-19T19:56:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|21|l|16|1` landet in 161|21|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:56:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|23|l|16|2` landet in 169|23|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|25|l|16|2` landet in 152|25|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:56:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|2|l|13|1` landet in 123|2|l|12|1, 18 Zellen dahinter (erkannt 2026-12-19T19:56:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|21|l|16|2` landet in 169|21|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|24|l|16|2` landet in 149|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|3|l|15|2` landet in 142|3|l|14|2, 10 Zellen dahinter (erkannt 2026-12-19T19:56:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `169|26|l|16|2` landet in 169|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|25|l|14|2` landet in 159|25|l|13|2, 7 Zellen dahinter (erkannt 2026-12-19T19:56:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|15|l|15|2` landet in 157|15|l|14|2, 8 Zellen dahinter (erkannt 2026-12-19T19:56:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|16|b|15|2` landet in 155|16|b|14|2, 6 Zellen dahinter (erkannt 2026-12-19T19:56:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|15|l|14|2` landet in 129|15|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:56:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|25|l|15|0` landet in 150|25|l|13|0, 2 Zellen dahinter (erkannt 2026-12-19T19:56:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|3|l|14|2` landet in 136|3|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|5|b|14|1` landet in 128|5|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|5|b|15|1` landet in 128|5|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|26|b|14|2` landet in 162|26|b|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|1|l|15|1` landet in 128|4|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|6|l|15|1` landet in 124|6|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|13|l|14|2` landet in 158|13|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|24|l|15|1` landet in 121|24|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|4|b|14|1` landet in 118|4|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `177|26|l|14|1` landet in 177|26|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|17|l|15|2` landet in 157|17|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:56:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|24|l|15|1` landet in 138|24|l|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:56:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|-1|l|13|2` landet in 132|-1|l|12|2, 14 Zellen dahinter (erkannt 2026-12-19T19:56:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|3|l|13|2` landet in 128|3|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `121|20|l|15|1` landet in 121|20|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|21|l|13|2` landet in 157|21|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|6|b|14|2` landet in 129|6|b|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|26|l|15|1` landet in 123|26|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|8|l|13|2` landet in 152|8|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|26|b|15|2` landet in 155|26|b|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `182|20|l|15|1` landet in 182|20|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|3|l|13|2` landet in 127|3|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|26|l|13|2` landet in 158|26|l|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|8|l|16|1` landet in 153|8|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|5|b|13|2` landet in 129|5|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|11|b|13|2` landet in 153|11|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|21|l|16|2` landet in 165|21|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:56:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|25|l|11|1` landet in 154|25|l|10|1, 4 Zellen dahinter (erkannt 2026-12-19T19:56:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|2|l|15|1` landet in 152|2|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:56:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|0|l|13|2` landet in 142|0|l|12|2, 6 Zellen dahinter (erkannt 2026-12-19T19:56:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|26|l|16|2` landet in 154|26|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|-2|l|14|2` landet in 144|-2|l|13|2, 16 Zellen dahinter (erkannt 2026-12-19T19:56:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|22|l|16|2` landet in 164|22|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|4|l|14|1` landet in 118|4|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|14|l|16|1` landet in 159|14|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:56:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|25|l|16|1` landet in 157|25|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|7|b|14|1` landet in 128|7|b|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|11|l|14|2` landet in 154|11|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:56:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|3|l|15|2` landet in 131|3|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|26|l|16|2` landet in 150|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|23|l|16|1` landet in 158|23|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|26|l|15|2` landet in 157|26|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `162|22|l|14|2` landet in 162|22|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|3|b|14|2` landet in 143|3|b|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|1|l|15|1` landet in 147|1|l|14|1, 6 Zellen dahinter (erkannt 2026-12-19T19:56:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|14|l|13|2` landet in 156|14|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `168|24|l|16|2` landet in 168|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|1|l|14|1` landet in 148|1|l|13|1, 18 Zellen dahinter (erkannt 2026-12-19T19:56:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|23|l|16|1` landet in 166|23|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|-1|l|14|1` landet in 126|-1|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:23)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|2|l|14|2` landet in 152|2|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|-5|l|15|1` landet in 151|-5|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|12|l|14|2` landet in 153|12|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|23|l|15|1` landet in 136|23|l|13|1, 6 Zellen dahinter (erkannt 2026-12-19T19:56:24)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|5|b|15|1` landet in 126|5|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|25|l|15|1` landet in 123|25|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|-2|l|14|1` landet in 138|-2|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:56:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|3|l|14|1` landet in 126|3|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:25)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|0|l|14|2` landet in 137|0|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|22|l|15|1` landet in 122|22|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|8|l|15|1` landet in 154|8|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:26)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|16|l|13|2` landet in 156|16|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|13|b|13|2` landet in 154|13|b|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|10|l|14|2` landet in 130|10|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:56:27)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|20|l|16|2` landet in 158|20|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:56:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|24|l|16|2` landet in 152|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|6|b|13|2` landet in 127|6|b|12|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:28)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|26|l|16|2` landet in 165|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|23|l|16|1` landet in 160|23|l|14|1, 5 Zellen dahinter (erkannt 2026-12-19T19:56:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|26|b|15|1` landet in 132|26|b|13|1, 8 Zellen dahinter (erkannt 2026-12-19T19:56:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|22|l|16|2` landet in 155|22|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:29)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|23|l|14|2` landet in 159|23|l|13|2, 5 Zellen dahinter (erkannt 2026-12-19T19:56:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `167|26|l|16|2` landet in 167|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|3|l|14|2` landet in 142|3|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:30)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|26|b|16|1` landet in 166|26|b|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|21|l|14|2` landet in 158|21|l|13|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:31)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|-2|l|13|1` landet in 142|-2|l|12|1, 20 Zellen dahinter (erkannt 2026-12-19T19:56:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|22|l|12|0` landet in 122|22|l|11|0, 4 Zellen dahinter (erkannt 2026-12-19T19:56:32)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|11|l|14|1` landet in 153|11|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|24|l|15|1` landet in 134|24|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:56:33)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|25|l|15|1` landet in 137|25|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `118|3|b|14|1` landet in 118|3|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|23|l|15|1` landet in 134|23|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:34)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|24|l|15|1` landet in 125|24|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|20|l|15|1` landet in 123|20|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|4|l|14|1` landet in 133|4|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:35)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|26|b|13|2` landet in 132|26|b|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|20|l|13|2` landet in 132|20|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `137|-3|l|14|2` landet in 137|-3|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:36)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `174|22|l|15|1` landet in 174|22|l|14|1, 9 Zellen dahinter (erkannt 2026-12-19T19:56:37)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|3|l|13|2` landet in 129|3|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:56:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|24|l|15|2` landet in 158|24|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:38)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|-4|l|15|1` landet in 143|-4|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|25|l|16|2` landet in 164|25|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:39)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|14|l|16|2` landet in 158|14|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|-1|l|16|1` landet in 149|-1|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|13|l|16|1` landet in 160|13|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:40)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|11|l|14|2` landet in 129|11|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|3|l|15|1` landet in 147|3|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:41)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|25|l|16|1` landet in 163|25|l|14|1, 7 Zellen dahinter (erkannt 2026-12-19T19:56:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|15|l|16|1` landet in 163|24|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:42)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|5|l|13|2` landet in 129|5|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|1|l|13|2` landet in 149|1|l|12|2, 17 Zellen dahinter (erkannt 2026-12-19T19:56:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|15|l|16|2` landet in 158|15|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:43)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|-2|l|14|2` landet in 140|-2|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `148|0|l|15|2` landet in 148|0|l|14|2, 9 Zellen dahinter (erkannt 2026-12-19T19:56:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|12|l|16|2` landet in 153|12|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:44)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|3|b|16|1` landet in 139|3|b|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|-2|l|14|1` landet in 149|-2|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:56:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `115|19|l|13|0` landet in 115|19|l|12|0, 11 Zellen dahinter (erkannt 2026-12-19T19:56:45)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|3|l|15|1` landet in 151|3|l|14|1, 6 Zellen dahinter (erkannt 2026-12-19T19:56:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|-1|l|13|1` landet in 138|-1|l|12|1, 13 Zellen dahinter (erkannt 2026-12-19T19:56:46)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|-3|l|14|1` landet in 127|-3|l|13|1, 7 Zellen dahinter (erkannt 2026-12-19T19:56:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|-1|l|13|1` landet in 147|-1|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:47)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|3|l|15|1` landet in 129|3|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:56:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|-2|l|14|2` landet in 130|-2|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:56:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|22|l|15|0` landet in 151|22|l|13|0, 1 Zellen dahinter (erkannt 2026-12-19T19:56:48)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|17|l|16|2` landet in 156|17|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|1|l|13|2` landet in 126|1|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|10|l|16|1` landet in 152|10|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:49)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|17|l|14|0` landet in 120|17|l|13|0, 48 Zellen dahinter (erkannt 2026-12-19T19:56:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|20|l|16|1` landet in 161|20|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `165|22|l|16|2` landet in 165|22|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:50)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|1|l|14|2` landet in 143|1|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:56:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `124|4|l|14|1` landet in 124|4|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:56:51)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|-4|l|15|1` landet in 149|-4|l|14|1, 8 Zellen dahinter (erkannt 2026-12-19T19:56:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `166|26|l|16|1` landet in 166|26|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:56:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|26|l|16|2` landet in 155|26|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:52)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|20|l|15|2` landet in 158|20|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:56:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|24|l|16|2` landet in 154|24|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:56:53)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|2|l|15|2` landet in 138|1|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:56:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|23|l|15|1` landet in 135|23|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|3|b|14|2` landet in 131|3|b|13|2, 6 Zellen dahinter (erkannt 2026-12-19T19:56:54)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|12|l|16|2` landet in 157|12|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:56:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|20|l|16|2` landet in 156|20|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:56:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|24|l|15|0` landet in 151|24|l|13|0, 1 Zellen dahinter (erkannt 2026-12-19T19:56:55)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `161|26|l|16|1` landet in 161|26|l|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|-6|l|13|1` landet in 149|-6|l|12|1, 11 Zellen dahinter (erkannt 2026-12-19T19:56:56)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|3|b|14|2` landet in 130|3|b|13|2, 6 Zellen dahinter (erkannt 2026-12-19T19:56:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|4|l|13|2` landet in 152|4|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|12|l|13|2` landet in 155|12|l|12|2, 3 Zellen dahinter (erkannt 2026-12-19T19:56:57)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|11|l|14|2` landet in 156|11|l|13|2, 4 Zellen dahinter (erkannt 2026-12-19T19:56:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|4|l|15|1` landet in 129|4|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:56:58)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|6|l|14|1` landet in 130|6|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:56:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|26|l|15|1` landet in 129|26|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:56:59)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|6|l|14|1` landet in 133|6|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `126|26|l|15|1` landet in 126|26|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `120|9|l|14|1` landet in 120|9|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:00)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|19|b|15|2` landet in 156|19|b|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:57:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `129|7|b|14|1` landet in 129|7|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:57:01)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|-2|l|14|2` landet in 131|-2|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|-5|l|13|1` landet in 128|-5|l|12|1, 4 Zellen dahinter (erkannt 2026-12-19T19:57:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|3|l|14|2` landet in 133|3|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:02)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `135|1|l|13|1` landet in 135|1|l|12|1, 9 Zellen dahinter (erkannt 2026-12-19T19:57:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `149|-2|l|15|2` landet in 149|-2|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:57:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `147|0|l|16|1` landet in 147|0|l|14|1, 15 Zellen dahinter (erkannt 2026-12-19T19:57:03)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `164|26|l|16|1` landet in 164|26|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|21|l|16|1` landet in 163|21|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|13|b|16|1` landet in 153|13|b|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:57:04)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|-3|l|15|2` landet in 134|-3|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:57:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|9|l|16|2` landet in 157|9|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:57:05)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|3|b|16|2` landet in 132|3|b|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:57:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|-1|l|16|2` landet in 132|-1|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:57:06)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|25|b|15|1` landet in 134|25|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:57:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `150|6|l|16|2` landet in 150|6|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:57:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|20|l|16|2` landet in 163|20|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:07)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `151|7|l|14|1` landet in 151|7|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `123|24|l|12|0` landet in 123|24|l|11|0, 2 Zellen dahinter (erkannt 2026-12-19T19:57:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `127|7|b|14|1` landet in 127|7|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:57:08)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|26|b|15|1` landet in 133|26|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:57:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|26|l|15|1` landet in 125|26|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|5|l|14|1` landet in 132|5|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:09)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|8|l|15|2` landet in 154|8|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `130|-3|l|13|2` landet in 130|-3|l|12|2, 4 Zellen dahinter (erkannt 2026-12-19T19:57:10)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `125|7|l|14|1` landet in 125|7|l|13|1, 4 Zellen dahinter (erkannt 2026-12-19T19:57:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|16|l|16|1` landet in 156|16|l|14|1, 10 Zellen dahinter (erkannt 2026-12-19T19:57:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `140|25|b|15|1` landet in 140|25|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T19:57:11)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `160|15|l|16|1` landet in 160|15|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|3|l|15|1` landet in 153|3|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:12)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|3|b|15|2` landet in 139|3|b|14|2, 13 Zellen dahinter (erkannt 2026-12-19T19:57:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `163|25|l|16|2` landet in 163|25|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|-2|l|15|2` landet in 134|-2|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:57:13)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|-2|l|15|2` landet in 144|-2|l|14|2, 3 Zellen dahinter (erkannt 2026-12-19T19:57:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `139|2|b|15|1` landet in 139|2|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `159|12|l|16|2` landet in 159|12|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:14)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `138|0|l|13|1` landet in 138|0|l|12|1, 3 Zellen dahinter (erkannt 2026-12-19T19:57:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `144|-5|l|15|2` landet in 140|-3|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:57:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|18|l|16|2` landet in 158|18|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:57:15)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `157|12|l|15|2` landet in 157|12|l|14|2, 4 Zellen dahinter (erkannt 2026-12-19T19:57:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `181|21|l|15|1` landet in 181|21|l|14|1, 4 Zellen dahinter (erkannt 2026-12-19T19:57:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `156|15|l|15|2` landet in 156|15|l|14|2, 2 Zellen dahinter (erkannt 2026-12-19T19:57:16)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|2|l|14|2` landet in 131|2|l|13|2, 3 Zellen dahinter (erkannt 2026-12-19T19:57:17)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `142|-2|l|15|2` landet in 142|-2|l|14|2, 7 Zellen dahinter (erkannt 2026-12-19T19:57:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `153|24|l|13|0` landet in 153|24|l|12|0, 1 Zellen dahinter (erkannt 2026-12-19T19:57:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `155|16|l|13|1` landet in 155|16|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:57:18)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `131|23|l|15|1` landet in 131|23|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:57:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `128|25|l|15|1` landet in 128|25|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:57:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `154|10|l|14|2` landet in 154|10|l|13|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:19)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|26|l|15|1` landet in 132|26|b|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:57:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `136|2|l|13|2` landet in 136|2|l|12|2, 8 Zellen dahinter (erkannt 2026-12-19T19:57:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `122|10|l|14|1` landet in 122|10|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:20)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `132|7|l|14|1` landet in 132|7|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:57:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `143|3|l|13|2` landet in 143|3|l|12|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `133|1|l|13|1` landet in 133|1|l|12|1, 4 Zellen dahinter (erkannt 2026-12-19T19:57:21)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `152|8|l|15|2` landet in 152|8|l|14|2, 1 Zellen dahinter (erkannt 2026-12-19T19:57:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `134|-1|l|13|1` landet in 134|-1|l|12|1, 18 Zellen dahinter (erkannt 2026-12-19T19:57:22)
  - bei 69,03: fortschritt:ball-getreten (Pokal 14 → 14) — erste ungültige Zelle `158|23|l|16|2` landet in 158|23|l|14|2, 5 Zellen dahinter (erkannt 2026-12-19T19:57:23)

### Niedriger Steg 81–86

*Kachel 80–86 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 45×, Decke (steckt) 34×, UNBEKANNT (steckt) 1×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(322 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben *(94 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 8,8 → Steg oben *(38 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden *(33 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Steg oben → Boden *(22 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Boden → Steg oben *(19 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Steg oben → Höhe 8,2 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,3 *(3 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 8,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,3 → Höhe 8,2 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2392× gewählt in 680 Zellen, 80 Fehlschläge, 561 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +52

### Kanal 92–108

*Kachel 90,5–108 · 16 Kacheln Wasser, 5 Tritte (pfahl, seerose, buelte-gross, torfsode)*

- **Grund:** ins Wasser (Tod) 7190×
- **Lösungen:** 24 verschiedene
  - ohne Tritt in der Stelle *(188 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - buelte-gross 99,4 *(90 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Boden → buelte-gross 99,4 *(21 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - seerose 96,6 → torfsode 105,2 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 102,6 *(7 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 13 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torfsode 105,2 → Höhe 13 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 96,6 → buelte-gross 99,4 → torfsode 105,2 *(6 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Boden → pfahl 102,6 *(4 Zellen dahinter, Tasten: Springen)*
  - seerose 96,6 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,9 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 94 → Höhe 12,4 *(3 Zellen dahinter, Tasten: Ducken, Zurück, Springen, Schießen)*
  - pfahl 94 *(3 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 12,4 → pfahl 94 → pfahl 102,6 *(3 Zellen dahinter, Tasten: Ducken, Springen, Zurück)*
  - buelte-gross 99,4 → torfsode 105,2 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Boden → buelte-gross 99,4 → torfsode 105,2 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 96,6 → pfahl 102,6 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - seerose 96,6 → buelte-gross 99,4 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden → Höhe 13 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - torfsode 105,2 *(1 Zelle dahinter, Tasten: Springen)*
  - pfahl 102,6 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Boden → buelte-gross 99,4 → torfsode 105,2 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - buelte-gross 99,4 → seerose 96,6 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2628× gewählt in 2054 Zellen, 7190 Fehlschläge, 658 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 114 Zelle(n) nicht mehr erreicht; Lösungen 20 → 24; Fehlschläge +4060
  - bei 106,97: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `106|18|l|11|2` landet in 106|18|l|11|1, 15 Zellen dahinter (erkannt 2026-12-19T18:45:35)
  - bei 104,3: fortschritt:ball-verloren (Pokal 35 → 26) — erste ungültige Zelle `104|23|l|13|2` landet in 104|23|l|13|1, 13 Zellen dahinter (erkannt 2026-12-19T18:47:04)
  - bei 107,11: anderer Weg (Pokal 39 → 30) — erste ungültige Zelle `107|20|l|13|2` landet in 107|20|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T18:47:32)
  - bei 107,11: anderer Weg (Pokal 39 → 30) — erste ungültige Zelle `106|25|l|13|2` landet in 106|25|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T18:47:58)
  - bei 107,95: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `107|26|b|11|2` landet in 107|26|b|11|1, 1 Zellen dahinter (erkannt 2026-12-19T18:49:50)
  - bei 106,97: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `88|26|b|11|2` landet in 88|26|b|11|1, 2 Zellen dahinter (erkannt 2026-12-19T18:51:28)
  - bei 106,97: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `99|21|l|11|2` landet in 99|21|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T18:51:41)
  - bei 106,97: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `106|20|l|11|2` landet in 106|20|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T18:52:05)
  - bei 101,68: fortschritt:rettung (Pokal 29 → 20) — erste ungültige Zelle `101|25|b|12|1` landet in 101|25|b|12|0, 1 Zellen dahinter (erkannt 2026-12-19T18:59:46)
  - bei 106,63: fortschritt:rettung (Pokal 29 → 20) — erste ungültige Zelle `106|26|l|12|1` landet in 106|26|l|12|0, 1 Zellen dahinter (erkannt 2026-12-19T19:00:04)
  - bei 105,34: fortschritt:rettung (Pokal 29 → 20) — erste ungültige Zelle `105|26|l|12|1` landet in 105|26|l|12|0, 1 Zellen dahinter (erkannt 2026-12-19T19:00:36)
  - bei 106,53: fortschritt:ball-verloren (Pokal 39 → 30) — erste ungültige Zelle `106|26|l|13|2` landet in 106|26|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:00:37)
  - bei 95,4: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `95|24|l|11|2` landet in 95|24|l|11|1, 12 Zellen dahinter (erkannt 2026-12-19T19:00:44)
  - bei 107,13: fortschritt:rettung (Pokal 29 → 20) — erste ungültige Zelle `107|18|l|12|1` landet in 107|18|l|12|0, 1 Zellen dahinter (erkannt 2026-12-19T19:00:50)
  - bei 94: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `93|20|l|12|2` landet in 93|20|l|12|1, 11 Zellen dahinter (erkannt 2026-12-19T19:00:50)
  - bei 105,3: fortschritt:rettung (Pokal 29 → 20) — erste ungültige Zelle `105|24|l|12|1` landet in 105|24|l|12|0, 1 Zellen dahinter (erkannt 2026-12-19T19:00:55)
  - bei 107,76: fortschritt:rettung (Pokal 29 → 20) — erste ungültige Zelle `107|25|l|12|1` landet in 107|25|l|12|0, 2 Zellen dahinter (erkannt 2026-12-19T19:01:03)
  - bei 95,4: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `102|25|l|11|2` landet in 102|25|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:01:05)
  - bei 105,39: fortschritt:rettung (Pokal 29 → 20) — erste ungültige Zelle `105|21|l|12|1` landet in 105|21|l|12|0, 1 Zellen dahinter (erkannt 2026-12-19T19:01:11)
  - bei 106,69: fortschritt:rettung (Pokal 29 → 20) — erste ungültige Zelle `106|21|l|12|1` landet in 106|21|l|12|0, 1 Zellen dahinter (erkannt 2026-12-19T19:01:11)
  - bei 107,22: anderer Weg (Pokal 39 → 30) — erste ungültige Zelle `107|21|l|13|2` landet in 107|21|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:01:14)
  - bei 105,93: anderer Weg (Pokal 39 → 30) — erste ungültige Zelle `105|24|l|13|2` landet in 105|24|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:01:14)
  - bei 105,92: anderer Weg (Pokal 39 → 30) — erste ungültige Zelle `105|21|l|13|2` landet in 105|21|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:01:20)
  - bei 106,91: fortschritt:ball-verloren (Pokal 28 → 19) — erste ungültige Zelle `106|26|b|11|1` landet in 106|26|b|11|0, 1 Zellen dahinter (erkannt 2026-12-19T19:01:33)
  - bei 105,23: fortschritt:ball-verloren (Pokal 39 → 30) — erste ungültige Zelle `105|25|l|13|2` landet in 105|25|l|13|1, 3 Zellen dahinter (erkannt 2026-12-19T19:01:36)
  - bei 104,28: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `104|22|l|12|2` landet in 104|22|l|12|1, 8 Zellen dahinter (erkannt 2026-12-19T19:01:39)
  - bei 107,78: fortschritt:ball-verloren (Pokal 38 → 29) — erste ungültige Zelle `107|18|l|12|2` landet in 107|18|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:01:51)
  - bei 106,76: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `106|22|l|12|2` landet in 106|22|l|12|1, 3 Zellen dahinter (erkannt 2026-12-19T19:01:53)
  - bei 95,4: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `90|26|b|11|2` landet in 90|26|b|11|1, 3 Zellen dahinter (erkannt 2026-12-19T19:01:57)
  - bei 95,4: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `92|24|l|11|2` landet in 92|24|l|11|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:01)
  - bei 98,15: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `98|19|l|12|2` landet in 98|19|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:02:08)
  - bei 95,74: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `95|21|l|12|2` landet in 95|21|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:15)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `102|21|l|12|2` landet in 102|21|l|12|1, 10 Zellen dahinter (erkannt 2026-12-19T19:02:18)
  - bei 102,44: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `102|19|l|12|2` landet in 102|19|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:26)
  - bei 98,46: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `98|26|b|12|2` landet in 98|26|b|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:26)
  - bei 107,91: fortschritt:ball-getreten (Pokal 40 → 31) — erste ungültige Zelle `107|26|b|14|2` landet in 107|26|b|14|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:28)
  - bei 103,04: fortschritt:rettung (Pokal 35 → 26) — erste ungültige Zelle `103|20|l|13|2` landet in 103|20|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:02:29)
  - bei 106,39: anderer Weg (Pokal 39 → 30) — erste ungültige Zelle `106|26|b|13|2` landet in 106|26|b|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:02:35)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `99|22|l|12|2` landet in 99|22|l|12|1, 6 Zellen dahinter (erkannt 2026-12-19T19:02:36)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `95|24|l|12|2` landet in 95|24|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:02:36)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `101|23|l|12|2` landet in 101|23|l|12|1, 3 Zellen dahinter (erkannt 2026-12-19T19:02:39)
  - bei 95,4: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `91|22|l|11|2` landet in 91|22|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:02:39)
  - bei 90,57: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `90|21|l|11|2` landet in 90|21|l|11|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:46)
  - bei 100,7: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `100|22|l|11|2` landet in 100|22|l|11|1, 7 Zellen dahinter (erkannt 2026-12-19T19:02:48)
  - bei 104,28: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `103|21|l|12|2` landet in 103|21|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:50)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `98|21|l|12|2` landet in 98|21|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:50)
  - bei 95,4: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `89|23|l|11|2` landet in 89|23|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:02:51)
  - bei 96,23: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `96|22|l|12|2` landet in 96|22|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:52)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `102|22|l|12|2` landet in 102|22|l|12|1, 3 Zellen dahinter (erkannt 2026-12-19T19:02:53)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `101|25|b|12|2` landet in 101|25|b|12|1, 5 Zellen dahinter (erkannt 2026-12-19T19:02:59)
  - bei 104,28: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `103|24|l|12|2` landet in 103|24|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:02:59)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `96|25|l|12|2` landet in 96|25|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:01)
  - bei 106,08: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `106|19|l|12|2` landet in 106|19|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:02)
  - bei 100,7: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `92|21|l|11|2` landet in 92|21|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:02)
  - bei 101,28: fortschritt:rettung (Pokal 35 → 26) — erste ungültige Zelle `101|21|l|13|2` landet in 101|21|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T19:03:03)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `99|21|l|12|2` landet in 99|21|l|12|1, 5 Zellen dahinter (erkannt 2026-12-19T19:03:04)
  - bei 95,4: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `93|23|l|11|2` landet in 93|23|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:12)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `97|26|b|12|2` landet in 97|26|b|12|1, 4 Zellen dahinter (erkannt 2026-12-19T19:03:14)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `105|19|l|12|2` landet in 105|19|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:15)
  - bei 101,28: fortschritt:rettung (Pokal 35 → 26) — erste ungültige Zelle `101|22|l|13|2` landet in 101|22|l|13|1, 6 Zellen dahinter (erkannt 2026-12-19T19:03:16)
  - bei 103,09: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `103|25|b|12|2` landet in 103|25|b|12|1, 5 Zellen dahinter (erkannt 2026-12-19T19:03:23)
  - bei 95,4: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `92|20|l|11|2` landet in 92|20|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:23)
  - bei 104,28: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `99|25|l|12|2` landet in 99|25|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:24)
  - bei 104,28: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `100|25|l|12|2` landet in 100|25|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:24)
  - bei 96,37: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `96|26|l|11|2` landet in 96|26|l|11|1, 3 Zellen dahinter (erkannt 2026-12-19T19:03:30)
  - bei 107,32: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `107|24|l|12|2` landet in 107|24|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:40)
  - bei 96,37: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `92|23|l|11|2` landet in 92|23|l|11|1, 2 Zellen dahinter (erkannt 2026-12-19T19:03:40)
  - bei 100,17: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `100|19|l|12|2` landet in 100|19|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:54)
  - bei 104,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `104|19|l|12|2` landet in 104|19|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:03:57)
  - bei 105,44: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `105|20|l|12|2` landet in 105|20|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:04:06)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `101|21|l|12|2` landet in 101|21|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:04:07)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `100|23|l|12|2` landet in 100|23|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:04:24)
  - bei 106,84: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `106|23|l|12|2` landet in 106|23|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:04:35)
  - bei 102,81: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `102|24|l|12|2` landet in 102|24|l|12|1, 2 Zellen dahinter (erkannt 2026-12-19T19:04:38)
  - bei 96,37: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `94|24|l|11|2` landet in 94|24|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:04:59)
  - bei 96,37: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `94|20|l|11|2` landet in 94|20|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:04:59)
  - bei 100,7: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `96|24|l|11|2` landet in 96|24|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:05:07)
  - bei 107,95: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `107|20|l|11|2` landet in 107|20|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:05:09)
  - bei 105,9: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `105|26|l|12|2` landet in 105|26|l|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:05:12)
  - bei 97,42: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `97|21|l|11|2` landet in 97|21|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:05:22)
  - bei 102,2: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `102|26|l|11|2` landet in 102|26|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:05:44)
  - bei 105,49: fortschritt:rettung (Pokal 38 → 29) — erste ungültige Zelle `105|26|b|12|2` landet in 105|26|b|12|1, 1 Zellen dahinter (erkannt 2026-12-19T19:05:57)
  - bei 106,97: fortschritt:rettung (Pokal 35 → 26) — erste ungültige Zelle `106|20|l|13|2` landet in 106|20|l|13|1, 6 Zellen dahinter (erkannt 2026-12-19T19:05:58)
  - bei 100,34: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `100|23|l|11|2` landet in 100|23|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:09)
  - bei 97,37: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `97|24|l|11|2` landet in 97|24|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:12)
  - bei 100,14: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `100|25|l|11|2` landet in 100|25|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:26)
  - bei 105,32: fortschritt:rettung (Pokal 35 → 26) — erste ungültige Zelle `105|26|l|13|2` landet in 105|26|l|13|1, 2 Zellen dahinter (erkannt 2026-12-19T19:06:27)
  - bei 93,29: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `93|22|l|11|2` landet in 93|22|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:28)
  - bei 104,67: fortschritt:rettung (Pokal 35 → 26) — erste ungültige Zelle `104|22|l|13|2` landet in 104|22|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:29)
  - bei 103,96: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `103|25|l|11|2` landet in 103|25|l|11|1, 2 Zellen dahinter (erkannt 2026-12-19T19:06:47)
  - bei 104,05: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `104|19|l|11|2` landet in 104|19|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:47)
  - bei 104,52: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `104|20|l|11|2` landet in 104|20|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:48)
  - bei 100,7: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `99|25|l|11|2` landet in 99|25|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:50)
  - bei 100,25: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `100|20|l|11|2` landet in 100|20|l|11|1, 9 Zellen dahinter (erkannt 2026-12-19T19:06:51)
  - bei 100,25: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `98|22|l|11|2` landet in 98|22|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:06:55)
  - bei 107,38: fortschritt:rettung (Pokal 35 → 26) — erste ungültige Zelle `107|19|l|13|2` landet in 107|19|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T19:07:14)
  - bei 100,25: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `97|25|l|11|2` landet in 97|25|l|11|1, 2 Zellen dahinter (erkannt 2026-12-19T19:07:15)
  - bei 103: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `103|20|l|11|2` landet in 103|20|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:07:15)
  - bei 100,25: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `97|26|b|11|2` landet in 97|26|b|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:07:20)
  - bei 99,56: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `99|23|l|11|2` landet in 99|23|l|11|1, 3 Zellen dahinter (erkannt 2026-12-19T19:07:29)
  - bei 100,86: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `100|25|b|11|2` landet in 100|25|b|11|1, 2 Zellen dahinter (erkannt 2026-12-19T19:07:31)
  - bei 104,86: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `104|21|l|11|2` landet in 104|21|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:07:34)
  - bei 106,28: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `106|26|l|11|2` landet in 106|26|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:07:37)
  - bei 103,07: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `103|24|l|11|2` landet in 103|24|l|11|1, 3 Zellen dahinter (erkannt 2026-12-19T19:07:38)
  - bei 100,45: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `100|24|l|11|2` landet in 100|24|l|11|1, 3 Zellen dahinter (erkannt 2026-12-19T19:07:51)
  - bei 107,74: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `107|24|l|11|2` landet in 107|24|l|11|1, 2 Zellen dahinter (erkannt 2026-12-19T19:07:52)
  - bei 102,25: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `102|22|l|11|2` landet in 102|22|l|11|1, 5 Zellen dahinter (erkannt 2026-12-19T19:07:54)
  - bei 106,08: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `106|23|l|11|2` landet in 106|23|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:07:54)
  - bei 102,24: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `102|20|l|11|2` landet in 102|20|l|11|1, 7 Zellen dahinter (erkannt 2026-12-19T19:08:01)
  - bei 101,81: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `101|19|l|11|2` landet in 101|19|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:08:03)
  - bei 107,13: fortschritt:ball-getreten (Pokal 33 → 24) — erste ungültige Zelle `107|22|l|11|2` landet in 107|22|l|11|1, 5 Zellen dahinter (erkannt 2026-12-19T19:08:28)
  - bei 105,54: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `105|24|l|11|2` landet in 105|24|l|11|1, 4 Zellen dahinter (erkannt 2026-12-19T19:08:30)
  - bei 105,54: fortschritt:rettung (Pokal 33 → 24) — erste ungültige Zelle `105|26|l|11|2` landet in 105|26|l|11|1, 1 Zellen dahinter (erkannt 2026-12-19T19:08:52)
  - bei 107,99: fortschritt:rettung (Pokal 32 → 23) — erste ungültige Zelle `107|18|l|10|2` landet in 107|18|l|10|1, 2 Zellen dahinter (erkannt 2026-12-19T19:09:40)

### Kanal 166–172

*Kachel 164,5–172 · 6 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 1624×
- **Treffer:** Ball als Flanke 15×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(182 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torfsode 168,3 *(27 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(7 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden → torfsode 168,3 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,3 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 12,9 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 560× gewählt in 706 Zellen, 1624 Fehlschläge, 7881 Versuche bzw. 3 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 41 Zelle(n) nicht mehr erreicht; Fehlschläge +1447
  - bei 170,68: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `170|23|l|18|3` landet in 170|23|l|18|2, 6 Zellen dahinter (erkannt 2026-12-19T18:54:34)
  - bei 168,17: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `168|25|l|18|3` landet in 168|25|l|18|2, 8 Zellen dahinter (erkannt 2026-12-19T18:54:36)
  - bei 170,68: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `170|24|l|18|3` landet in 170|24|l|18|2, 4 Zellen dahinter (erkannt 2026-12-19T18:54:37)
  - bei 170,61: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `170|20|l|18|3` landet in 170|20|l|18|2, 1 Zellen dahinter (erkannt 2026-12-19T18:54:38)
  - bei 171,45: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `171|21|l|18|3` landet in 171|21|l|18|2, 4 Zellen dahinter (erkannt 2026-12-19T18:54:39)
  - bei 168,17: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `168|23|l|18|3` landet in 168|23|l|18|2, 13 Zellen dahinter (erkannt 2026-12-19T18:54:40)
  - bei 169,94: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `169|26|b|18|3` landet in 169|26|b|18|2, 6 Zellen dahinter (erkannt 2026-12-19T18:54:40)
  - bei 169,63: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `169|25|l|18|3` landet in 169|25|l|18|2, 1 Zellen dahinter (erkannt 2026-12-19T18:54:43)
  - bei 171,76: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `171|19|l|18|3` landet in 171|19|l|18|2, 1 Zellen dahinter (erkannt 2026-12-19T18:54:44)
  - bei 167,86: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `167|26|l|18|3` landet in 167|26|l|18|2, 3 Zellen dahinter (erkannt 2026-12-19T18:54:44)
  - bei 168,17: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `168|22|l|18|3` landet in 168|22|l|18|2, 3 Zellen dahinter (erkannt 2026-12-19T18:54:46)
  - bei 168,09: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `168|20|l|18|3` landet in 168|20|l|18|2, 2 Zellen dahinter (erkannt 2026-12-19T18:54:46)
  - bei 164,78: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `164|26|b|18|3` landet in 164|26|b|18|2, 7 Zellen dahinter (erkannt 2026-12-19T18:54:48)
  - bei 164,56: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `164|22|l|18|3` landet in 164|22|l|18|2, 1 Zellen dahinter (erkannt 2026-12-19T18:54:48)
  - bei 165,96: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `165|21|l|18|3` landet in 165|21|l|18|2, 1 Zellen dahinter (erkannt 2026-12-19T18:54:50)
  - bei 164,5: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `164|24|l|18|3` landet in 164|24|l|18|2, 2 Zellen dahinter (erkannt 2026-12-19T18:54:51)
  - bei 165,13: fortschritt:ball-getreten (Pokal 58 → 44) — erste ungültige Zelle `165|22|l|18|3` landet in 165|22|l|18|2, 1 Zellen dahinter (erkannt 2026-12-19T18:54:52)
  - bei 170,84: fortschritt:ball-getreten (Pokal 43 → 34) — erste ungültige Zelle `170|26|l|17|2` landet in 170|26|l|17|1, 15 Zellen dahinter (erkannt 2026-12-19T18:54:54)
  - bei 166,31: fortschritt:ball-getreten (Pokal 43 → 34) — erste ungültige Zelle `166|24|l|17|2` landet in 166|24|l|17|1, 1 Zellen dahinter (erkannt 2026-12-19T18:55:02)
  - bei 165,37: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `165|21|l|17|3` landet in 165|21|l|17|2, 4 Zellen dahinter (erkannt 2026-12-19T18:55:05)
  - bei 168,44: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `168|25|b|17|3` landet in 168|25|b|17|2, 1 Zellen dahinter (erkannt 2026-12-19T18:55:12)
  - bei 165,45: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `165|24|l|17|3` landet in 165|24|l|17|2, 1 Zellen dahinter (erkannt 2026-12-19T18:55:12)
  - bei 168,67: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `168|26|b|17|3` landet in 168|26|b|17|2, 2 Zellen dahinter (erkannt 2026-12-19T18:55:24)
  - bei 166: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `166|26|b|17|3` landet in 166|26|b|17|2, 1 Zellen dahinter (erkannt 2026-12-19T18:55:26)
  - bei 165,48: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `165|23|l|17|3` landet in 165|23|l|17|2, 1 Zellen dahinter (erkannt 2026-12-19T18:55:26)
  - bei 164,58: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `164|22|l|17|3` landet in 164|22|l|17|2, 2 Zellen dahinter (erkannt 2026-12-19T18:55:27)
  - bei 166,65: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `166|24|l|17|3` landet in 166|24|l|17|2, 4 Zellen dahinter (erkannt 2026-12-19T18:55:28)
  - bei 165,11: fortschritt:ball-getreten (Pokal 43 → 34) — erste ungültige Zelle `165|22|l|17|2` landet in 165|22|l|17|1, 1 Zellen dahinter (erkannt 2026-12-19T18:55:29)
  - bei 165,75: fortschritt:ball-getreten (Pokal 57 → 43) — erste ungültige Zelle `165|26|l|17|3` landet in 165|26|l|17|2, 1 Zellen dahinter (erkannt 2026-12-19T18:55:39)
  - bei 165,48: fortschritt:ball-getreten (Pokal 42 → 33) — erste ungültige Zelle `165|25|l|16|2` landet in 165|25|l|16|1, 1 Zellen dahinter (erkannt 2026-12-19T18:57:18)
  - bei 166,16: fortschritt:ball-getreten (Pokal 40 → 31) — erste ungültige Zelle `166|22|l|14|2` landet in 166|22|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T18:57:52)
  - bei 165,95: fortschritt:ball-getreten (Pokal 41 → 32) — erste ungültige Zelle `165|23|l|15|2` landet in 165|23|l|15|1, 4 Zellen dahinter (erkannt 2026-12-19T18:58:13)
  - bei 166,13: fortschritt:ball-getreten (Pokal 39 → 30) — erste ungültige Zelle `166|24|l|13|2` landet in 166|24|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T18:58:26)
  - bei 168,09: fortschritt:ball-getreten (Pokal 40 → 31) — erste ungültige Zelle `168|24|l|14|2` landet in 168|24|l|14|1, 3 Zellen dahinter (erkannt 2026-12-19T18:58:27)
  - bei 165,41: fortschritt:ball-getreten (Pokal 40 → 31) — erste ungültige Zelle `165|22|l|14|2` landet in 165|22|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T18:58:30)
  - bei 165,2: fortschritt:ball-getreten (Pokal 40 → 31) — erste ungültige Zelle `165|25|l|14|2` landet in 165|25|l|14|1, 1 Zellen dahinter (erkannt 2026-12-19T18:58:39)
  - bei 166,45: fortschritt:ball-getreten (Pokal 39 → 30) — erste ungültige Zelle `166|26|l|13|2` landet in 166|26|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T18:58:44)
  - bei 171,38: fortschritt:rettung (Pokal 39 → 30) — erste ungültige Zelle `171|20|l|13|2` landet in 171|20|l|13|1, 5 Zellen dahinter (erkannt 2026-12-19T18:58:53)
  - bei 171,37: fortschritt:rettung (Pokal 39 → 30) — erste ungültige Zelle `171|22|l|13|2` landet in 171|22|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T18:59:12)
  - bei 168,87: fortschritt:rettung (Pokal 39 → 30) — erste ungültige Zelle `168|22|l|13|2` landet in 168|22|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T18:59:44)
  - bei 167,97: fortschritt:rettung (Pokal 39 → 30) — erste ungültige Zelle `167|21|l|13|2` landet in 167|21|l|13|1, 1 Zellen dahinter (erkannt 2026-12-19T18:59:49)

### Kanal 188–196

*Kachel 186,5–196 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 474×, dritter Treffer (Tod) 3×
- **Treffer:** Ball als Flanke 113×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(128 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,5 → Klappbruecke *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Klappbruecke *(8 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Auffahrt *(7 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,5 → Höhe 11,5 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,8 → Höhe 11,9 *(3 Zellen dahinter, Tasten: Ducken, Springen)*
  - Klappbruecke *(2 Zellen dahinter, Tasten: Springen)*
  - Auffahrt → Klappbruecke *(2 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 984× gewählt in 510 Zellen, 477 Fehlschläge, 2447 Versuche bzw. 72 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** 7 Zelle(n) nicht mehr erreicht
  - bei 189,23: treffer:ball-flanke — erste ungültige Zelle `178|20|l|19|3` endet fertig bei 189.23, 0 Zellen dahinter (erkannt 2026-12-19T18:45:33)
  - bei 193,07: fortschritt:ball-getreten (Pokal 56 → 44) — erste ungültige Zelle `189|26|b|18|3` landet in 193|24|b|18|2, 3 Zellen dahinter (erkannt 2026-12-19T18:54:19)
  - bei 187,99: treffer:ball-flanke (Pokal 57 → 43) — erste ungültige Zelle `190|21|l|19|3` landet in 187|21|l|19|2, 1 Zellen dahinter (erkannt 2026-12-19T18:54:20)
  - bei 188,91: treffer:ball-flanke (Pokal 57 → 43) — erste ungültige Zelle `191|20|l|19|3` landet in 188|20|l|19|2, 1 Zellen dahinter (erkannt 2026-12-19T18:54:20)
  - bei 189,68: treffer:keiler (Pokal 37 → ?) — erste ungültige Zelle `190|23|l|13|2` nicht erreicht (Lauf endet gestorben bei 189.68), 6 Zellen dahinter (erkannt 2026-12-19T18:55:38)
  - bei 186,8: treffer:keiler (Pokal 35 → 26) — erste ungültige Zelle `186|24|l|14|2` landet in 186|24|l|14|1, 6 Zellen dahinter (erkannt 2026-12-19T18:55:43)
  - bei 187,05: treffer:keiler (Pokal 35 → 26) — erste ungültige Zelle `187|26|b|14|2` landet in 187|26|b|14|1, 1 Zellen dahinter (erkannt 2026-12-19T18:55:48)

### Kanal 210–218

*Kachel 208,5–218 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 935×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(146 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,6 *(48 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Auffahrt *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Klappbruecke *(11 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Klappbruecke → Auffahrt *(9 Zellen dahinter, Tasten: Ducken, Schießen, Springen, Zurück)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: Ducken, Schießen, Springen)*
  - Höhe 11,6 → Auffahrt *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,8 *(2 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1640× gewählt in 685 Zellen, 935 Fehlschläge, 3046 Versuche bzw. 83 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 225,5–230,5

*Kachel 224,5–230,5 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 17×, Decke (steckt) 11×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(160 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 10,7 *(39 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Steg oben *(37 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(19 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 10,7 → Boden *(3 Zellen dahinter, Tasten: Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Ducken; verzichtbar: Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1232× gewählt in 396 Zellen, 28 Fehlschläge, 523 Versuche bzw. 15 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 236–244

*Kachel 234,5–244 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 683×
- **Lösungen:** 4 verschiedene
  - Klappbruecke *(84 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(83 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Klappbruecke → Auffahrt *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Auffahrt *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Schießen; verzichtbar: Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 944× gewählt in 655 Zellen, 683 Fehlschläge, 1329 Versuche bzw. 41 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 264–268 (Fuchs 265)

*Kachel 264–268 · Revier von Fuchs 265*

- **Grund:** dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 82×, Fuchs 66×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(263 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(35 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,2 *(11 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,1 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 → Höhe 12,7 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 848× gewählt in 385 Zellen, 1 Fehlschläge, 832 Versuche bzw. 27 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 280–284 (Fuchs 290)

*Kachel 280–284 · Revier von Fuchs 290*

- **Grund:** dritter Treffer (Tod) 4×
- **Treffer:** Ball flach 55×, Fuchs 35×
- **Lösungen:** 20 verschiedene
  - ohne Tritt in der Stelle *(320 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - First *(164 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(40 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 4,3 → Höhe 1,6 *(26 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 4,3 → Höhe 1,6 → Höhe 1,5 *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - First → Höhe 1,5 *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - First → Höhe 1,5 → Boden *(9 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 5,8 *(8 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - First → Boden *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 5,2 *(4 Zellen dahinter, Tasten: Springen)*
  - First → Höhe 6 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden → Höhe 12,1 *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 5,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 4,3 → Höhe 3,7 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - First → Höhe 5,5 → Höhe 5 → Höhe 2,5 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 4,3 → Höhe 1,6 → Höhe 1,5 → Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 1,1 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1428× gewählt in 987 Zellen, 4 Fehlschläge, 3790 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 316–332

*Kachel 314,5–332 · 16 Kacheln Wasser, 2 Tritte (pfahl, torfsode)*

- **Grund:** ins Wasser (Tod) 907×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(187 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Auffahrt → torfsode 329,2 *(27 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - torfsode 329,2 → Höhe 13 *(11 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torfsode 329,2 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,4 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Auffahrt → pfahl 326,8 → torfsode 329,2 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,3 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 12,9 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Klappbruecke *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - pfahl 326,8 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1080× gewählt in 1171 Zellen, 907 Fehlschläge, 15086 Versuche bzw. 17 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 344–348 (Fuchs 349,5)

*Kachel 344–348 · Revier von Fuchs 349,5*

- **Grund:** dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 155×, Fuchs 114×, Ball als Flanke 12×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(152 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Steg oben *(41 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(26 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,6 → Boden *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Steg oben → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 812× gewählt in 466 Zellen, 1 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 346,6–352,6

*Kachel 345,6–352,6 · unten nur geduckt (Unterkante 10,3), oben begehbar (7,8)*

- **Grund:** dritter Treffer (Tod) 7×
- **Treffer:** Fuchs 270×, Ball flach 87×, Ball als Flanke 19×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(163 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Steg oben *(120 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Steg oben *(28 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(23 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Steg oben → Boden *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,6 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,7 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 936× gewählt in 578 Zellen, 7 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 356–364

*Kachel 354,5–364 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 669×
- **Treffer:** Ball als Flanke 1×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(98 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Auffahrt *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Klappbruecke *(9 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Klappbruecke → Auffahrt *(8 Zellen dahinter, Tasten: Schießen, Ducken, Springen, Zurück)*
  - Boden → Klappbruecke → Auffahrt *(4 Zellen dahinter, Tasten: Schießen, Ducken, Springen)*
  - Klappbruecke *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,7 *(3 Zellen dahinter, Tasten: Springen)*
  - Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 → Höhe 12,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 960× gewählt in 804 Zellen, 669 Fehlschläge, 1604 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 382–400

*Kachel 380,5–400 · 18 Kacheln Wasser, 2 Tritte (pfahl, seerose)*

- **Grund:** ins Wasser (Tod) 269×
- **Lösungen:** 5 verschiedene
  - Klappbruecke → seerose 395,2 *(16 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Klappbruecke *(15 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - seerose 395,2 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 *(7 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 272× gewählt in 527 Zellen, 269 Fehlschläge, 6057 Versuche bzw. 7 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Wo die Szene keinen Grund kennt

Jeder Eintrag hier ist ein Mangel der Szene, nicht des Levels: Dort weiß das Spiel nicht, warum es endete, und der Lerner kann nicht gezielt anders probieren.

- Niedriger Steg 81–86 · steckt: 1× (Kachel 80,5–80,5)

## Was sich am Level geändert hat (Nachprüfung)

Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht werden, fliegen aus dem Archiv und werden neu erschlossen.

Gruppiert nach Stelle; was in keiner Stelle liegt, je zehn Kacheln.

| Sitzung | wo | Kacheln | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |
|---|---|---|---|---|---|---|
| 2 | Kanal 92–108 | 104,3–107,95 | 8 | 39 | fortschritt:ball-getreten (5×) | Zelle `106|18|l|11|2`: Pokal 33 → 24, x 106.97 → 106.97 |
| 2 | Kachel 100–110 | 109,65–109,97 | 3 | 6 | anderer Weg (2×) | Zelle `109|16|l|13|2`: Pokal 39 → 30, x 109.97 → 109.97 |
| 2 | Kachel 110–120 | 110,32–119,8 | 261 | 899 | fortschritt:ball-getreten (126×) | Zelle `115|18|l|12|1`: Pokal 29 → 20, x 115.75 → 115.75 |
| 2 | Kachel 120–130 | 120,04–128,82 | 627 | 2363 | fortschritt:ball-getreten (572×) | Zelle `126|10|b|14|2`: Pokal 40 → 31, x 126.19 → 126.19 |
| 2 | Kachel 130–140 | 131,56–132,69 | 2 | 5 | fortschritt:ball-getreten (1×) | Zelle `131|11|l|12|2`: Pokal 38 → 29, x 131.56 → 131.56 |
| 2 | Kachel 150–160 | 154,54–158,45 | 5 | 45 | fortschritt:ball-getreten (5×) | Zelle `154|24|l|15|2`: Pokal 41 → 32, x 154.54 → 154.54 |
| 2 | Kanal 188–196 | 189,23–189,23 | 1 | 0 | treffer:ball-flanke (1×) | `178|20|l|19|3` endet fertig bei 189.23 |
| 3 | Kachel 80–90 | 87,94–89,59 | 3 | 6 | fortschritt:ball-getreten (3×) | Zelle `89|20|l|11|2`: Pokal 33 → 24, x 89.59 → 89.59 |
| 3 | Kanal 92–108 | 90,57–107,99 | 106 | 251 | fortschritt:rettung (67×) | Zelle `101|25|b|12|1`: Pokal 29 → 20, x 101.68 → 101.68 |
| 3 | Kachel 100–110 | 108,16–109,91 | 34 | 62 | fortschritt:rettung (15×) | Zelle `108|23|l|12|1`: Pokal 29 → 20, x 108.97 → 108.97 |
| 3 | Kachel 110–120 | 110,01–119,96 | 295 | 807 | fortschritt:rettung (98×) | Zelle `118|7|l|14|2`: Pokal 40 → 31, x 118.56 → 118.56 |
| 3 | Kachel 120–130 | 120,02–129,97 | 501 | 1625 | fortschritt:ball-getreten (202×) | Zelle `128|24|l|15|2`: Pokal 41 → 32, x 128.44 → 128.44 |
| 3 | Kachel 130–140 | 130,02–139,98 | 324 | 896 | fortschritt:ball-getreten (211×) | Zelle `135|0|l|16|3`: Pokal 56 → 42, x 135.58 → 135.58 |
| 3 | Kachel 140–150 | 140–149,99 | 223 | 738 | fortschritt:ball-getreten (186×) | Zelle `143|25|l|17|3`: Pokal 57 → 43, x 143.76 → 143.76 |
| 3 | Kachel 150–160 | 150,01–159,99 | 189 | 643 | fortschritt:ball-getreten (184×) | Zelle `159|26|l|18|3`: Pokal 58 → 44, x 159.33 → 159.33 |
| 3 | Kachel 160–170 | 160,02–164,47 | 59 | 153 | fortschritt:ball-getreten (58×) | Zelle `163|26|l|18|3`: Pokal 58 → 44, x 163.67 → 163.67 |
| 3 | Kanal 166–172 | 164,5–171,76 | 41 | 119 | fortschritt:ball-getreten (37×) | Zelle `170|23|l|18|3`: Pokal 58 → 44, x 170.68 → 170.68 |
| 3 | Kachel 170–180 | 172,27–179,64 | 44 | 175 | fortschritt:ball-getreten (22×) | Zelle `176|23|l|19|3`: Pokal 57 → 43, x 176.67 → 177.4 |
| 3 | Kachel 180–190 | 180,8–186,2 | 8 | 28 | treffer:ball-flanke (4×) | Zelle `180|20|l|19|3`: Pokal 54 → 43, x 180.94 → 180.88 |
| 3 | Kanal 188–196 | 186,8–193,07 | 6 | 18 | treffer:keiler (3×) | Zelle `189|26|b|18|3`: Pokal 56 → 44, x 189.76 → 193.07 |
| 6 | Kanal 66–74 | 69,03–69,03 | 1443 | 6261 | fortschritt:ball-getreten (1443×) | Zelle `69|24|b|6|0`: Pokal 14 → 14, x 69.03 → 69.03 |
| 7 | Kachel 30–40 | 32,89–39,75 | 9 | 34 | anderer Weg (4×) | Zelle `32|22|b|4|0`: Pokal 12 → 12, x 32.83 → 32.89 |
| 7 | Kanal 44–52 | 43,28–43,28 | 1 | 1 | fortschritt:ball-getreten (1×) | Zelle `39|18|l|3|0`: Pokal 7 → 7, x 39.74 → 43.28 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 7, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 32: 2, 34: 2, 36: 2, 37: 1, 38: 3, 39: 6, 43: 1

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-19T21:35:39","versuche":111580,"beispiel":false,"bestwert":421.52,"stellen":{"kanal-18-26":{"durch":true,"loesungen":4,"fehlschlaege":538,"gewaehlt":516},"kanal-44-52":{"durch":true,"loesungen":9,"fehlschlaege":1041,"gewaehlt":964},"kanal-66-74":{"durch":true,"loesungen":11,"fehlschlaege":3456,"gewaehlt":2372},"steg-81-86":{"durch":true,"loesungen":10,"fehlschlaege":80,"gewaehlt":2392},"kanal-92-108":{"durch":true,"loesungen":24,"fehlschlaege":7190,"gewaehlt":2628},"kanal-166-172":{"durch":true,"loesungen":8,"fehlschlaege":1624,"gewaehlt":560},"kanal-188-196":{"durch":true,"loesungen":10,"fehlschlaege":477,"gewaehlt":984},"kanal-210-218":{"durch":true,"loesungen":9,"fehlschlaege":935,"gewaehlt":1640},"steg-225.5-230.5":{"durch":true,"loesungen":5,"fehlschlaege":28,"gewaehlt":1232},"kanal-236-244":{"durch":true,"loesungen":4,"fehlschlaege":683,"gewaehlt":944},"haeufung-264-268":{"durch":true,"loesungen":7,"fehlschlaege":1,"gewaehlt":848},"haeufung-280-284":{"durch":true,"loesungen":20,"fehlschlaege":4,"gewaehlt":1428},"kanal-316-332":{"durch":true,"loesungen":11,"fehlschlaege":907,"gewaehlt":1080},"haeufung-344-348":{"durch":true,"loesungen":5,"fehlschlaege":1,"gewaehlt":812},"steg-346.6-352.6":{"durch":true,"loesungen":10,"fehlschlaege":7,"gewaehlt":936},"kanal-356-364":{"durch":true,"loesungen":10,"fehlschlaege":669,"gewaehlt":960},"kanal-382-400":{"durch":true,"loesungen":5,"fehlschlaege":269,"gewaehlt":272}}}
-->
