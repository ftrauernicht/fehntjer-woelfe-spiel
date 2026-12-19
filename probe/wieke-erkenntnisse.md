# Erkenntnisse des Lerners: wieke · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/wieke-archiv-durchkommer.json`, Stand des Archivs 2026-12-19T18:25:18 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 191,5** (Zelle `179|20|l|5`), Ende: ziel · Ziel — an der Stelle „Häufung 176–192 (Keiler 179)" |
| Stadion erreicht | **ja** |
| Pokal am Tor | 31 (Tor braucht 17, dazu 5 getretene Bälle — hier 5) — Zielweg 1906 Bilder = 31,8 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 3151 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 44–52 (1,37) · 2. Kanal 166–172 (1,18) · 3. Kanal 66–74 (1,16) |
| Sitzungen | 1: #1 frisch, 5460 Versuche in 2 min |
| Stichproben „geladen = am Stück" | 1 gut, 0 schlecht |
| Umfang | 5460 Versuche, 5092 Zellen, 3351 Ereignisse plus 1365 verdichtete |
| Seit dem letzten Bericht | Bestwert 151,56 → 191,5, Versuche 736 → 5460, Stand vorher 2026-12-19T17:32:57 |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **17 im Pokal** und **5 getretenen Bällen** auf (`GRENZEN` in `level-wieke.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 174): 747 Zellen, nach Stufe 0: 6, 1: 101, 2: 162, 3: 199, 4: 255, 5: 24 — 723 davon mit geschlossenem Tor (weiteste bei 199,69): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (120 Archivzellen auf dem Weg, 1906 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 36 | 258 | 0 → 0 | 1 |
| 36,4 | 348 | 0 → 4 | 1 |
| 63 | 696 | 4 → 0 | 2 |
| 67,6 | 792 | 0 → 1 | 2 |
| 83,2 | 1002 | 1 → 2 | 2 |
| 98,1 | 1122 | 2 → 3 | 2 |
| 116 | 1242 | 3 → 12 | 2 |
| 141,8 | 1476 | 12 → 13 | 2 |
| 148,3 | 1542 | 13 → 27 | 2 |
| 169,9 | 1734 | 27 → 28 | 2 |
| 183,1 | 1848 | 28 → 31 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 18–26 | 16,5–26 | ja | ins Wasser (Tod) 39× | 3 | **1,08** (39 in 36) | — | Lösungen 4 → 3; Fehlschläge +18 |
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 339× | 3 | **1,37** (339 in 248) | — | Fehlschläge +255 |
| Kanal 66–74 | 64,5–74 | ja | ins Wasser (Tod) 223× | 4 | **1,16** (223 in 192) | — | Lösungen 3 → 4; Fehlschläge +140 |
| Niedriger Steg 81–86 | 80–86 | ja | Wand (steckt) 1× | 3 | **0,05** (2 in 40) | — | Fehlschläge +2 |
| Kanal 92–108 | 90,5–108 | ja | ins Wasser (Tod) 135× | 9 | **0,56** (135 in 240) | — | Lösungen 7 → 9; Fehlschläge +41 |
| Häufung 136–144 (Fuchs 140) | 136–144 | ja | dritter Treffer (Tod) 255× | 11 | **0,65** (255 in 392) | — | neu |
| Kanal 166–172 | 164,5–172 | ja | ins Wasser (Tod) 620× | 2 | **1,18** (620 in 524) | — | neu |
| Häufung 176–192 (Keiler 179) | 176–192 | ja | dritter Treffer (Tod) 602× | 3 | **0,78** (603 in 776) | — | neu |

## Die Stellen einzeln

### Kanal 18–26

*Kachel 16,5–26 · 8 Kacheln Wasser, 2 Tritte (dalben, buelte-gross)*

- **Grund:** ins Wasser (Tod) 39×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(14 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → buelte-gross 22,5 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden *(4 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 36× gewählt in 67 Zellen, 39 Fehlschläge, 14 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 4 → 3; Fehlschläge +18

### Kanal 44–52

*Kachel 42,5–52 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 339×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(16 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,1 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 248× gewählt in 152 Zellen, 339 Fehlschläge, 232 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +255

### Kanal 66–74

*Kachel 64,5–74 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 223×
- **Lösungen:** 4 verschiedene
  - Klappbruecke *(28 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(26 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke → Höhe 12,1 *(4 Zellen dahinter, Tasten: Springen, Ducken)*
  - Klappbruecke → Höhe 12,1 → Höhe 13 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 192× gewählt in 173 Zellen, 223 Fehlschläge, 108 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 3 → 4; Fehlschläge +140

### Niedriger Steg 81–86

*Kachel 80–86 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 1×, Decke (steckt) 1×
- **Lösungen:** 3 verschiedene
  - Steg oben *(43 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Boden *(10 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Steg oben → Höhe 8,2 *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 40× gewählt in 76 Zellen, 2 Fehlschläge, 204 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Fehlschläge +2

### Kanal 92–108

*Kachel 90,5–108 · 16 Kacheln Wasser, 5 Tritte (pfahl, seerose, buelte-gross, torfsode)*

- **Grund:** ins Wasser (Tod) 135×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(13 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Boden → seerose 96,6 → Höhe 12,9 *(8 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden → seerose 96,6 *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - buelte-gross 99,4 *(5 Zellen dahinter, Tasten: Springen)*
  - Boden → seerose 96,6 → torfsode 105,2 *(5 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - buelte-gross 99,4 → torfsode 105,2 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,9 *(4 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - buelte-gross 99,4 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 102,6 *(1 Zelle dahinter, Tasten: Ducken, Zurück, Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 240× gewählt in 313 Zellen, 135 Fehlschläge, 139 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 7 → 9; Fehlschläge +41

### Häufung 136–144 (Fuchs 140)

*Kachel 136–144 · Revier von Fuchs 140*

- **Grund:** dritter Treffer (Tod) 255×
- **Treffer:** Ball flach 177×, Fuchs 78×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(57 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Boden *(47 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 1,5 *(16 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,2 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,9 *(6 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,5 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,6 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,7 *(3 Zellen dahinter, Tasten: Zurück)*
  - Höhe 11,7 → Boden *(3 Zellen dahinter, Tasten: Zurück, Springen)*
  - Boden → Höhe 12,3 → Boden *(1 Zelle dahinter, Tasten: nur laufen)*
  - Boden → Höhe 11,4 → Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 392× gewählt in 328 Zellen, 255 Fehlschläge, 54 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 166–172

*Kachel 164,5–172 · 6 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 620×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(69 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torfsode 168,3 *(35 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 524× gewählt in 285 Zellen, 620 Fehlschläge, 74 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 176–192 (Keiler 179)

*Kachel 176–192 · Revier von Keiler 179*

- **Grund:** dritter Treffer (Tod) 602×, Wand (steckt) 1×
- **Treffer:** Keiler 391×, Ball als Flanke 211×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,8 *(3 Zellen dahinter, Tasten: Ducken, Springen, Zurück)*
  - Höhe 11,4 → Höhe 12,6 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 776× gewählt in 654 Zellen, 603 Fehlschläge, 977 Versuche bzw. 19 s von der ersten Zelle hier bis zur ersten dahinter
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
{"stand":"2026-12-19T18:25:18","versuche":5460,"beispiel":false,"bestwert":191.5,"stellen":{"kanal-18-26":{"durch":true,"loesungen":3,"fehlschlaege":39,"gewaehlt":36},"kanal-44-52":{"durch":true,"loesungen":3,"fehlschlaege":339,"gewaehlt":248},"kanal-66-74":{"durch":true,"loesungen":4,"fehlschlaege":223,"gewaehlt":192},"steg-81-86":{"durch":true,"loesungen":3,"fehlschlaege":2,"gewaehlt":40},"kanal-92-108":{"durch":true,"loesungen":9,"fehlschlaege":135,"gewaehlt":240},"haeufung-136-144":{"durch":true,"loesungen":11,"fehlschlaege":255,"gewaehlt":392},"kanal-166-172":{"durch":true,"loesungen":2,"fehlschlaege":620,"gewaehlt":524},"haeufung-176-192":{"durch":true,"loesungen":3,"fehlschlaege":603,"gewaehlt":776}}}
-->
