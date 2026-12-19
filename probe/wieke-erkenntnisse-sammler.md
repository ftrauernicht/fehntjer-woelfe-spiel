# Erkenntnisse des Lerners: wieke · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/wieke-archiv-sammler.json`, Stand des Archivs 2026-12-19T17:38:17 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 151,5** (Zelle `139|22|l|14|2`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 40 (Tor braucht 13, dazu 3 getretene Bälle — hier 14) — Zielweg 1608 Bilder = 26,8 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 4690 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 126–132 (1,53) · 2. Kanal 92–108 (1,03) · 3. Kanal 44–52 (0,95) |
| Gesammelt | höchstens **14 von 14 Bällen** (bei Kachel 151,4); lückenlos bis Kachel **151,4** (14 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | **keiner — Platin** |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 128,7 (in 40,0 % der Zellen dahinter) · 115,59 (in 61,5 % der Zellen dahinter) · 83 unten (in 71,8 % der Zellen dahinter) |
| Sitzungen | 1: #1 frisch, 13516 Versuche in 5 min |
| Stichproben „geladen = am Stück" | 4 gut, 0 schlecht |
| Umfang | 13516 Versuche, 10072 Zellen, 5000 Ereignisse plus 5062 verdichtete |
| Seit dem letzten Bericht | erster Bericht — nichts zu vergleichen |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **13 im Pokal** und **3 getretenen Bällen** auf (`GRENZEN` in `level-wieke.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 134): 906 Zellen, nach getretenen Bällen 9: 2, 11: 52, 12: 233, 13: 367, 14: 252.
- **Woher der Pokal auf dem Zielweg kam** (59 Archivzellen auf dem Weg, 1608 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 13,1 | 150 | 0 → 2 | 0 |
| 29,3 | 342 | 2 → 3 | 0 |
| 22,3 | 450 | 3 → 4 | 0 |
| 44 | 654 | 4 → 8 | 0 |
| 48 | 714 | 8 → 9 | 0 |
| 57,1 | 798 | 9 → 14 | 0 |
| 76,6 | 954 | 14 → 16 | 0 |
| 84,4 | 1008 | 16 → 17 | 0 |
| 83,8 | 1032 | 17 → 22 | 0 |
| 85,2 | 1128 | 22 → 23 | 0 |
| 100,5 | 1236 | 23 → 24 | 0 |
| 100,6 | 1242 | 24 → 25 | 0 |
| 114,8 | 1356 | 25 → 26 | 0 |
| 116,6 | 1374 | 26 → 39 | 0 |
| 128,2 | 1452 | 39 → 40 | 0 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 18–26 | 16,5–26 | ja | ins Wasser (Tod) 387× | 8 | **0,75** (387 in 516) | — | neu |
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 431× | 8 | **0,95** (431 in 452) | — | neu |
| Kanal 66–74 | 64,5–74 | ja | ins Wasser (Tod) 702× | 7 | **0,74** (702 in 944) | — | neu |
| Niedriger Steg 81–86 | 80–86 | ja | Wand (steckt) 10× | 5 | **0,01** (19 in 1556) | — | neu |
| Kanal 92–108 | 90,5–108 | ja | ins Wasser (Tod) 1459× | 18 | **1,03** (1459 in 1416) | — | neu |
| Häufung 116–124 (Fuchs 120) | 116–124 | ja | dritter Treffer (Tod) 3× | 14 | **0** (3 in 1396) | — | neu |
| Kanal 126–132 | 124,5–132 | ja | ins Wasser (Tod) 749× | 10 | **1,53** (749 in 488) | — | neu |
| Häufung 132–140 (Keiler 139) | 132–140 | ja | dritter Treffer (Tod) 4× | 18 | **0,01** (4 in 444) | — | neu |

## Die Stellen einzeln

### Kanal 18–26

*Kachel 16,5–26 · 8 Kacheln Wasser, 2 Tritte (dalben, buelte-gross)*

- **Grund:** ins Wasser (Tod) 387×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(91 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-gross 22,5 *(40 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - dalben 20 → Höhe 13 → Boden → buelte-gross 22,5 *(6 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - dalben 20 → Höhe 13 → Boden *(5 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden → dalben 20 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - dalben 20 → buelte-gross 22,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-gross 22,5 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 516× gewählt in 371 Zellen, 387 Fehlschläge, 2 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 44–52

*Kachel 42,5–52 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 431×
- **Lösungen:** 8 verschiedene
  - Höhe 12,1 *(56 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - ohne Tritt in der Stelle *(29 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke *(7 Zellen dahinter, Tasten: Schießen, Springen)*
  - Klappbruecke → Höhe 12,1 → Höhe 13 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,9 → Klappbruecke *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,6 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,1 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 452× gewählt in 370 Zellen, 431 Fehlschläge, 474 Versuche bzw. 12 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 66–74

*Kachel 64,5–74 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 702×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(295 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Klappbruecke *(87 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,4 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Klappbruecke → Höhe 13 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,1 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 944× gewählt in 599 Zellen, 702 Fehlschläge, 54 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 81–86

*Kachel 80–86 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 10×, Decke (steckt) 9×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(282 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Steg oben *(128 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Steg oben → Boden *(41 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Boden *(30 Zellen dahinter, Tasten: Ducken, Schießen, Springen, Zurück)*
  - Höhe 8,8 *(18 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 1556× gewählt in 695 Zellen, 19 Fehlschläge, 468 Versuche bzw. 11 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 92–108

*Kachel 90,5–108 · 16 Kacheln Wasser, 5 Tritte (pfahl, seerose, buelte-gross, torfsode)*

- **Grund:** ins Wasser (Tod) 1459×
- **Lösungen:** 18 verschiedene
  - ohne Tritt in der Stelle *(91 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - buelte-gross 99,4 *(64 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-gross 99,4 → torfsode 105,2 *(28 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 96,6 *(27 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torfsode 105,2 *(10 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - seerose 96,6 → buelte-gross 99,4 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - pfahl 102,6 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 96,6 → buelte-gross 99,4 → torfsode 105,2 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 94 → seerose 96,6 → pfahl 102,6 → torfsode 105,2 → Höhe 12,9 *(5 Zellen dahinter, Tasten: Springen)*
  - pfahl 94 → torfsode 105,2 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,9 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 102,6 → Höhe 12,9 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 94 → Höhe 12,4 → Höhe 12,9 *(3 Zellen dahinter, Tasten: Springen)*
  - seerose 96,6 → Höhe 12,9 *(3 Zellen dahinter, Tasten: Springen)*
  - pfahl 102,6 → Höhe 12,9 → torfsode 105,2 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 94 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - buelte-gross 99,4 → pfahl 102,6 → torfsode 105,2 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1416× gewählt in 1822 Zellen, 1459 Fehlschläge, 2240 Versuche bzw. 46 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 116–124 (Fuchs 120)

*Kachel 116–124 · Revier von Fuchs 120*

- **Grund:** dritter Treffer (Tod) 3×
- **Treffer:** Ball flach 148×, Fuchs 108×, Ball als Flanke 6×
- **Lösungen:** 14 verschiedene
  - ohne Tritt in der Stelle *(107 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(75 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,3 *(18 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Boden → Höhe 11,4 *(8 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,8 → Boden *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 11,6 *(7 Zellen dahinter, Tasten: Ducken, Springen, Zurück)*
  - Höhe 10 *(5 Zellen dahinter, Tasten: Zurück, Springen)*
  - heuballen-stapel 115,2 → Boden *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,2 → Boden *(4 Zellen dahinter, Tasten: Zurück, Schießen, Ducken)*
  - Höhe 11,9 → Höhe 12,5 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,2 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,4 → Höhe 12,1 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1396× gewählt in 809 Zellen, 3 Fehlschläge, 699 Versuche bzw. 13 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 126–132

*Kachel 124,5–132 · 6 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 749×
- **Treffer:** Ball als Flanke 2×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(115 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torfsode 128,3 *(24 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,6 → torfsode 128,3 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → torfsode 128,3 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Ducken, Springen, Zurück)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - torfsode 128,3 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 488× gewählt in 549 Zellen, 749 Fehlschläge, 683 Versuche bzw. 13 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 132–140 (Keiler 139)

*Kachel 132–140 · Revier von Keiler 139*

- **Grund:** dritter Treffer (Tod) 4×
- **Treffer:** Keiler 191×, Ball als Flanke 56×
- **Lösungen:** 18 verschiedene
  - ohne Tritt in der Stelle *(63 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(25 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 11,8 *(19 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 11,8 → Höhe 11,4 → Höhe 10,9 *(9 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,2 → Boden *(9 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 → Höhe 11,4 → Höhe 12,7 *(8 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,9 → Boden *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,6 → Höhe 12 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,6 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,8 → Höhe 11,4 → Höhe 12,7 → Boden *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,9 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 → Boden → Höhe 11,7 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,8 → Höhe 11,4 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,8 → Boden → Höhe 10,9 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,2 → Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 11,9 *(1 Zelle dahinter, Tasten: Zurück, Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 444× gewählt in 485 Zellen, 4 Fehlschläge, 141 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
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
{"stand":"2026-12-19T17:38:17","versuche":13516,"beispiel":false,"bestwert":151.5,"stellen":{"kanal-18-26":{"durch":true,"loesungen":8,"fehlschlaege":387,"gewaehlt":516},"kanal-44-52":{"durch":true,"loesungen":8,"fehlschlaege":431,"gewaehlt":452},"kanal-66-74":{"durch":true,"loesungen":7,"fehlschlaege":702,"gewaehlt":944},"steg-81-86":{"durch":true,"loesungen":5,"fehlschlaege":19,"gewaehlt":1556},"kanal-92-108":{"durch":true,"loesungen":18,"fehlschlaege":1459,"gewaehlt":1416},"haeufung-116-124":{"durch":true,"loesungen":14,"fehlschlaege":3,"gewaehlt":1396},"kanal-126-132":{"durch":true,"loesungen":10,"fehlschlaege":749,"gewaehlt":488},"haeufung-132-140":{"durch":true,"loesungen":18,"fehlschlaege":4,"gewaehlt":444}}}
-->
