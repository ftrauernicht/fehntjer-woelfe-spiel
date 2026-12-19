# Erkenntnisse des Lerners: wieke · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/wieke-archiv-sammler.json`, Stand des Archivs 2026-12-19T18:35:33 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 191,46** (Zelle `178|20|l|19|3`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 57 (Tor braucht 17, dazu 5 getretene Bälle — hier 19) — Zielweg 2583 Bilder = 43 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 6139 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 166–172 (1,58) · 2. Kanal 66–74 (1) · 3. Kanal 18–26 (0,91) |
| Gesammelt | höchstens **19 von 19 Bällen** (bei Kachel 191,3); lückenlos bis Kachel **191,3** (19 Bälle) — so weit trägt der Weg zu Platin |
| Auf dem Zielweg liegen geblieben | **keiner — Platin** |
| Bälle, die noch kein Weg geholt hat | keine — jeder einzelne ist zu holen |
| Am seltensten geholt | 141 oben (in 37,7 % der Zellen dahinter) · 168,7 (in 44,5 % der Zellen dahinter) · 137,5 oben (in 50,6 % der Zellen dahinter) |
| Sitzungen | 1: #1 frisch, 25156 Versuche in 12 min |
| Stichproben „geladen = am Stück" | 12 gut, 0 schlecht |
| Umfang | 25156 Versuche, 18854 Zellen, 5000 Ereignisse plus 10141 verdichtete |
| Seit dem letzten Bericht | Bestwert 151,5 → 191,46, Versuche 13516 → 25156, Stand vorher 2026-12-19T17:38:17 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **17 im Pokal** und **5 getretenen Bällen** auf (`GRENZEN` in `level-wieke.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 174): 463 Zellen, nach getretenen Bällen 11: 60, 12: 14, 13: 77, 14: 50, 15: 8, 17: 18, 18: 70, 19: 166.
- **Woher der Pokal auf dem Zielweg kam** (104 Archivzellen auf dem Weg, 2583 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 8,5 | 48 | 0 → 1 | 0 |
| 11,3 | 168 | 1 → 2 | 0 |
| 23,4 | 318 | 2 → 3 | 0 |
| 35,6 | 402 | 3 → 8 | 0 |
| 58,4 | 606 | 8 → 13 | 0 |
| 69 | 750 | 13 → 14 | 0 |
| 85,1 | 894 | 14 → 22 | 0 |
| 84,6 | 966 | 22 → 23 | 0 |
| 97,1 | 1086 | 23 → 24 | 0 |
| 102,2 | 1134 | 24 → 25 | 0 |
| 111,4 | 1278 | 25 → 26 | 0 |
| 108 | 1344 | 26 → 30 | 0 |
| 126,2 | 1554 | 30 → 40 | 0 |
| 134,2 | 1692 | 40 → 41 | 0 |
| 137,7 | 1716 | 41 → 42 | 0 |
| 140,4 | 1764 | 42 → 43 | 0 |
| 151 | 2022 | 43 → 57 | 0 |
| 159,2 | 2292 | 57 → 58 | 0 |
| 168,7 | 2382 | 58 → 59 | 0 |
| 178,3 | 2472 | 59 → 57 | 1 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 18–26 | 16,5–26 | ja | ins Wasser (Tod) 276× | 3 | **0,91** (276 in 304) | — | Lösungen 8 → 3; Fehlschläge -111 |
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 396× | 5 | **0,73** (396 in 544) | — | Lösungen 8 → 5; Fehlschläge -35 |
| Kanal 66–74 | 64,5–74 | ja | ins Wasser (Tod) 1795× | 7 | **1** (1795 in 1792) | — | Fehlschläge +1093 |
| Niedriger Steg 81–86 | 80–86 | ja | Wand (steckt) 16× | 10 | **0,01** (28 in 2264) | — | Lösungen 5 → 10; Fehlschläge +9 |
| Kanal 92–108 | 90,5–108 | ja | ins Wasser (Tod) 3130× | 20 | **0,91** (3130 in 3452) | — | Lösungen 18 → 20; Fehlschläge +1671 |
| Häufung 136–144 (Fuchs 140) | 136–144 | ja | dritter Treffer (Tod) 1× | 14 | **0** (1 in 1036) | — | neu |
| Kanal 166–172 | 164,5–172 | ja | ins Wasser (Tod) 177× | 8 | **1,58** (177 in 112) | — | neu |

## Die Stellen einzeln

### Kanal 18–26

*Kachel 16,5–26 · 8 Kacheln Wasser, 2 Tritte (dalben, buelte-gross)*

- **Grund:** ins Wasser (Tod) 276×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(93 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - buelte-gross 22,5 *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 *(9 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 304× gewählt in 269 Zellen, 276 Fehlschläge, 30 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 8 → 3; Fehlschläge -111

### Kanal 44–52

*Kachel 42,5–52 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 396×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(107 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Klappbruecke *(14 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Boden *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke → Höhe 13 *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Klappbruecke → Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 544× gewählt in 384 Zellen, 396 Fehlschläge, 220 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 8 → 5; Fehlschläge -35

### Kanal 66–74

*Kachel 64,5–74 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1795×
- **Lösungen:** 7 verschiedene
  - Klappbruecke *(310 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - ohne Tritt in der Stelle *(50 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden *(19 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,5 → Klappbruecke *(16 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Klappbruecke *(9 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,5 *(9 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,6 → Höhe 12,1 *(1 Zelle dahinter, Tasten: Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1792× gewählt in 856 Zellen, 1795 Fehlschläge, 98 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +1093

### Niedriger Steg 81–86

*Kachel 80–86 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 16×, Decke (steckt) 12×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(276 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Steg oben *(160 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(59 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 8,8 → Boden *(18 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 8,8 → Steg oben *(9 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 8,8 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → Steg oben *(3 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Höhe 8,2 *(2 Zellen dahinter, Tasten: Ducken)*
  - Steg oben → Boden *(2 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 8,8 → Höhe 7,9 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2264× gewählt in 638 Zellen, 28 Fehlschläge, 557 Versuche bzw. 11 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 5 → 10; Fehlschläge +9

### Kanal 92–108

*Kachel 90,5–108 · 16 Kacheln Wasser, 5 Tritte (pfahl, seerose, buelte-gross, torfsode)*

- **Grund:** ins Wasser (Tod) 3130×
- **Lösungen:** 20 verschiedene
  - ohne Tritt in der Stelle *(263 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - seerose 96,6 *(74 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - buelte-gross 99,4 *(41 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - seerose 96,6 → pfahl 102,6 → torfsode 105,2 *(27 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - buelte-gross 99,4 → pfahl 102,6 → torfsode 105,2 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 102,6 → Höhe 12,9 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torfsode 105,2 *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden → Höhe 12,5 → seerose 96,6 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 102,6 → torfsode 105,2 → Höhe 13 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,6 → pfahl 102,6 → Höhe 12,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 → Höhe 12 *(2 Zellen dahinter, Tasten: Springen)*
  - seerose 96,6 → pfahl 102,6 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 96,6 → Höhe 13 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden → Höhe 12,5 → seerose 96,6 → torfsode 105,2 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - pfahl 94 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Boden → Höhe 12,5 → seerose 96,6 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Ducken, Schießen, Springen)*
  - pfahl 102,6 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
  - seerose 96,6 → buelte-gross 99,4 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 3452× gewählt in 2197 Zellen, 3130 Fehlschläge, 556 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 18 → 20; Fehlschläge +1671

### Häufung 136–144 (Fuchs 140)

*Kachel 136–144 · Revier von Fuchs 140*

- **Grund:** dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 91×, Fuchs 38×
- **Lösungen:** 14 verschiedene
  - ohne Tritt in der Stelle *(195 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 1,5 *(130 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(73 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 1,5 → Boden *(6 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 1,5 → Höhe 0,6 *(4 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Boden → Höhe 11,3 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,4 → Höhe 12,3 → Boden *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,5 → Boden *(3 Zellen dahinter, Tasten: Zurück, Schießen)*
  - Höhe 12,1 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 11,6 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,3 → Höhe 11,4 → Höhe 12,1 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1036× gewählt in 1257 Zellen, 1 Fehlschläge, 1769 Versuche bzw. 33 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 166–172

*Kachel 164,5–172 · 6 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 177×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(46 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torfsode 168,3 *(41 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → torfsode 168,3 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 13 → torfsode 168,3 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,9 *(2 Zellen dahinter, Tasten: Springen)*
  - torfsode 168,3 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 112× gewählt in 442 Zellen, 177 Fehlschläge, 3151 Versuche bzw. 81 s von der ersten Zelle hier bis zur ersten dahinter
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
{"stand":"2026-12-19T18:35:33","versuche":25156,"beispiel":false,"bestwert":191.46,"stellen":{"kanal-18-26":{"durch":true,"loesungen":3,"fehlschlaege":276,"gewaehlt":304},"kanal-44-52":{"durch":true,"loesungen":5,"fehlschlaege":396,"gewaehlt":544},"kanal-66-74":{"durch":true,"loesungen":7,"fehlschlaege":1795,"gewaehlt":1792},"steg-81-86":{"durch":true,"loesungen":10,"fehlschlaege":28,"gewaehlt":2264},"kanal-92-108":{"durch":true,"loesungen":20,"fehlschlaege":3130,"gewaehlt":3452},"haeufung-136-144":{"durch":true,"loesungen":14,"fehlschlaege":1,"gewaehlt":1036},"kanal-166-172":{"durch":true,"loesungen":8,"fehlschlaege":177,"gewaehlt":112}}}
-->
