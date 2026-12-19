# Erkenntnisse des Lerners: wieke · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/wieke-archiv-durchkommer.json`, Stand des Archivs 2026-12-19T21:44:05 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 421,56** (Zelle `396|19|l|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 33 (Tor braucht 29, dazu 8 getretene Bälle — hier 8) — Zielweg 3478 Bilder = 58 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 1632 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 44–52 (1,41) · 2. Kanal 166–172 (1,11) · 3. Kanal 210–218 (0,88) |
| Sitzungen | 1: #1 frisch, 3792 Versuche in 2 min |
| Stichproben „geladen = am Stück" | 1 gut, 0 schlecht |
| Umfang | 3792 Versuche, 7223 Zellen, 1902 Ereignisse plus 1315 verdichtete |
| Seit dem letzten Bericht | nicht vergleichbar (Archiv neu begonnen) |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **29 im Pokal** und **8 getretenen Bällen** auf (`GRENZEN` in `level-wieke.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 404): 119 Zellen, nach Stufe 4: 77, 5: 42 — 77 davon mit geschlossenem Tor (weiteste bei 420,85): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (219 Archivzellen auf dem Weg, 3478 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 62,1 | 456 | 0 → 4 | 0 |
| 67,4 | 492 | 4 → 5 | 0 |
| 85 | 744 | 5 → 10 | 0 |
| 150,7 | 1206 | 10 → 14 | 0 |
| 152,4 | 1218 | 14 → 15 | 0 |
| 176,6 | 1380 | 15 → 18 | 0 |
| 200,2 | 1572 | 18 → 19 | 0 |
| 202,7 | 1590 | 19 → 23 | 0 |
| 221,5 | 1722 | 23 → 24 | 0 |
| 228,6 | 1782 | 24 → 25 | 0 |
| 261 | 2070 | 25 → 29 | 0 |
| 286,4 | 2304 | 29 → 19 | 2 |
| 325,3 | 2652 | 19 → 20 | 2 |
| 341,6 | 2832 | 20 → 21 | 2 |
| 355,9 | 2982 | 21 → 25 | 2 |
| 375,6 | 3114 | 25 → 29 | 2 |
| 385,4 | 3204 | 29 → 30 | 2 |
| 405,7 | 3354 | 30 → 33 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 18–26 | 16,5–26 | ja | ins Wasser (Tod) 49× | 3 | **0,82** (49 in 60) | — | — |
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 124× | 4 | **1,41** (124 in 88) | — | — |
| Kanal 66–74 | 64,5–74 | ja | ins Wasser (Tod) 31× | 8 | **0,78** (31 in 40) | — | — |
| Niedriger Steg 81–86 | 80–86 | ja | — | 3 | **0** (0 in 36) | — | — |
| Kanal 92–108 | 90,5–108 | ja | ins Wasser (Tod) 51× | 5 | **0,61** (51 in 84) | — | — |
| Häufung 140–148 (Fuchs 140) | 140–148 | ja | dritter Treffer (Tod) 2× | 11 | **0,01** (2 in 152) | — | neu |
| Kanal 166–172 | 164,5–172 | ja | ins Wasser (Tod) 138× | 6 | **1,11** (138 in 124) | — | — |
| Häufung 172–184 (Keiler 179) | 172–184 | ja | dritter Treffer (Tod) 4× | 11 | **0,02** (4 in 240) | — | neu |
| Kanal 188–196 | 186,5–196 | ja | ins Wasser (Tod) 40× | 6 | **0,25** (42 in 168) | — | neu |
| Häufung 200–208 (Fuchs 204,5) | 200–208 | ja | dritter Treffer (Tod) 22× | 13 | **0,08** (22 in 272) | — | neu |
| Kanal 210–218 | 208,5–218 | ja | ins Wasser (Tod) 280× | 7 | **0,88** (281 in 320) | — | neu |
| Niedriger Steg 225,5–230,5 | 224,5–230,5 | ja | Wand (steckt) 2× | 3 | **0,04** (2 in 52) | — | neu |
| Kanal 236–244 | 234,5–244 | ja | ins Wasser (Tod) 40× | 6 | **1,11** (40 in 36) | — | neu |
| Häufung 280–288 (Fuchs 290) | 280–288 | ja | dritter Treffer (Tod) 3× | 4 | **0,06** (3 in 48) | — | neu |
| Kanal 316–332 | 314,5–332 | ja | ins Wasser (Tod) 73× | 3 | **0,76** (73 in 96) | — | neu |
| Niedriger Steg 346,6–352,6 | 345,6–352,6 | ja | dritter Treffer (Tod) 22× | 5 | **0,5** (22 in 44) | — | neu |
| Kanal 356–364 | 354,5–364 | ja | ins Wasser (Tod) 1× | 5 | **0,01** (1 in 92) | — | neu |
| Kanal 382–400 | 380,5–400 | ja | ins Wasser (Tod) 100× | 7 | **0,6** (100 in 168) | — | neu |
| Häufung 400–404 (Keiler 408) | 400–404 | ja | dritter Treffer (Tod) 24× | 4 | **1,2** (24 in 20) | — | neu |

## Die Stellen einzeln

### Kanal 18–26

*Kachel 16,5–26 · 8 Kacheln Wasser, 2 Tritte (dalben, buelte-gross)*

- **Grund:** ins Wasser (Tod) 49×
- **Lösungen:** 3 verschiedene
  - buelte-gross 22,5 *(13 Zellen dahinter, Tasten: Springen, Schießen)*
  - ohne Tritt in der Stelle *(11 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - dalben 20 *(5 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 60× gewählt in 76 Zellen, 49 Fehlschläge, 57 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 44–52

*Kachel 42,5–52 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 124×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(20 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Auffahrt *(16 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 10,2 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Auffahrt *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 88× gewählt in 150 Zellen, 124 Fehlschläge, 32 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 66–74

*Kachel 64,5–74 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 31×
- **Lösungen:** 8 verschiedene
  - Klappbruecke *(30 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,6 → Auffahrt *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - ohne Tritt in der Stelle *(8 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → Klappbruecke *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden → Klappbruecke → Auffahrt *(4 Zellen dahinter, Tasten: Springen)*
  - Klappbruecke → Auffahrt *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Auffahrt *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 40× gewählt in 153 Zellen, 31 Fehlschläge, 81 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Niedriger Steg 81–86

*Kachel 80–86 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** —
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(31 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Steg oben *(10 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden *(3 Zellen dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 36× gewählt in 83 Zellen, 0 Fehlschläge, 12 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 92–108

*Kachel 90,5–108 · 16 Kacheln Wasser, 5 Tritte (pfahl, seerose, buelte-gross, torfsode)*

- **Grund:** ins Wasser (Tod) 51×
- **Lösungen:** 5 verschiedene
  - buelte-gross 99,4 → torfsode 105,2 *(9 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → seerose 96,6 → buelte-gross 99,4 → pfahl 102,6 *(8 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - buelte-gross 99,4 *(7 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - buelte-gross 99,4 → pfahl 102,6 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → seerose 96,6 → pfahl 102,6 → torfsode 105,2 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 84× gewählt in 204 Zellen, 51 Fehlschläge, 89 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Häufung 140–148 (Fuchs 140)

*Kachel 140–148 · Revier von Fuchs 140*

- **Grund:** dritter Treffer (Tod) 2×
- **Treffer:** Fuchs 54×, Ball flach 43×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(62 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12 *(11 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,2 → Höhe 11,8 → Boden *(10 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 12 → Boden *(9 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 11,8 *(2 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 11,6 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,6 → Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 12 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 152× gewählt in 261 Zellen, 2 Fehlschläge, 48 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 166–172

*Kachel 164,5–172 · 6 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 138×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(41 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(24 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,3 *(10 Zellen dahinter, Tasten: Springen, Ducken)*
  - torfsode 168,3 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 → torfsode 168,3 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 12,9 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 124× gewählt in 216 Zellen, 138 Fehlschläge, 146 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Häufung 172–184 (Keiler 179)

*Kachel 172–184 · Revier von Keiler 179*

- **Grund:** dritter Treffer (Tod) 4×
- **Treffer:** Keiler 92×, Ball als Flanke 47×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(41 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(18 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,6 → Boden *(10 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Höhe 11,5 → Höhe 12 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,2 → Höhe 12,3 → Boden *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 → Boden *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,5 → Höhe 12 → Boden *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,8 *(4 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,4 → Boden *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 → Höhe 11,5 → Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,9 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 240× gewählt in 436 Zellen, 4 Fehlschläge, 119 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 188–196

*Kachel 186,5–196 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 40×, dritter Treffer (Tod) 2×
- **Treffer:** Ball als Flanke 17×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(43 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Klappbruecke → Auffahrt *(25 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Boden → Klappbruecke *(14 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke *(9 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Klappbruecke → Auffahrt *(3 Zellen dahinter, Tasten: Springen)*
  - Auffahrt *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 168× gewählt in 336 Zellen, 42 Fehlschläge, 73 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 200–208 (Fuchs 204,5)

*Kachel 200–208 · Revier von Fuchs 204,5*

- **Grund:** dritter Treffer (Tod) 22×
- **Treffer:** Fuchs 62×, Ball flach 41×, Ball als Flanke 1×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(49 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(42 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - heuballen 200 → Boden *(12 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - heuballen 200 *(6 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12,4 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,1 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 → Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 11,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 11,1 → Höhe 11,7 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,2 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 11,2 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,9 → Höhe 12,7 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 272× gewählt in 385 Zellen, 22 Fehlschläge, 39 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 210–218

*Kachel 208,5–218 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 280×, dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 1×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(39 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Auffahrt *(17 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Klappbruecke *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 11,5 → Höhe 12,4 *(13 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,3 → Klappbruecke *(5 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Boden → Klappbruecke → Auffahrt *(3 Zellen dahinter, Tasten: Springen)*
  - Boden → Klappbruecke *(3 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 320× gewählt in 356 Zellen, 281 Fehlschläge, 255 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 225,5–230,5

*Kachel 224,5–230,5 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 2×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(36 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Steg oben *(24 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,7 → Boden *(24 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 52× gewählt in 148 Zellen, 2 Fehlschläge, 269 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 236–244

*Kachel 234,5–244 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 40×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(11 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Klappbruecke → Auffahrt *(9 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden *(9 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Klappbruecke *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Auffahrt *(4 Zellen dahinter, Tasten: Springen)*
  - Boden → Auffahrt *(4 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 36× gewählt in 170 Zellen, 40 Fehlschläge, 522 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 280–288 (Fuchs 290)

*Kachel 280–288 · Revier von Fuchs 290*

- **Grund:** dritter Treffer (Tod) 3×
- **Treffer:** Ball flach 32×, Fuchs 23×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(21 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(13 Zellen dahinter, Tasten: Ducken, Schießen, Springen)*
  - Höhe 11,1 *(5 Zellen dahinter, Tasten: Zurück)*
  - Höhe 12 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 48× gewählt in 120 Zellen, 3 Fehlschläge, 33 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 316–332

*Kachel 314,5–332 · 16 Kacheln Wasser, 2 Tritte (pfahl, torfsode)*

- **Grund:** ins Wasser (Tod) 73×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(14 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - torfsode 329,2 *(11 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Klappbruecke → Auffahrt → Höhe 12,9 → torfsode 329,2 → Höhe 13 *(7 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 96× gewählt in 228 Zellen, 73 Fehlschläge, 74 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 346,6–352,6

*Kachel 345,6–352,6 · unten nur geduckt (Unterkante 10,3), oben begehbar (7,8)*

- **Grund:** dritter Treffer (Tod) 22×
- **Treffer:** Fuchs 17×, Ball flach 5×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(19 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Steg oben *(6 Zellen dahinter, Tasten: Ducken, Springen, Zurück)*
  - Höhe 12,4 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Steg oben → Höhe 7,3 → Steg oben *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Boden *(1 Zelle dahinter, Tasten: Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 44× gewählt in 49 Zellen, 22 Fehlschläge, 108 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 356–364

*Kachel 354,5–364 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1×
- **Lösungen:** 5 verschiedene
  - Höhe 12,7 *(15 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Klappbruecke *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12,7 → Klappbruecke → Auffahrt *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,7 → Höhe 11,6 → Höhe 11,5 → Höhe 12 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,7 → Auffahrt *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 92× gewählt in 104 Zellen, 1 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 382–400

*Kachel 380,5–400 · 18 Kacheln Wasser, 2 Tritte (pfahl, seerose)*

- **Grund:** ins Wasser (Tod) 100×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(8 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,6 → Klappbruecke *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Klappbruecke → Auffahrt *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 392,8 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,1 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Klappbruecke → seerose 395,2 *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,6 → Klappbruecke → Höhe 13 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 168× gewählt in 283 Zellen, 100 Fehlschläge, 162 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 400–404 (Keiler 408)

*Kachel 400–404 · Revier von Keiler 408*

- **Grund:** dritter Treffer (Tod) 24×
- **Treffer:** Keiler 24×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(24 Zellen dahinter, Tasten: Springen)*
  - Boden *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,3 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,8 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 20× gewählt in 46 Zellen, 24 Fehlschläge, 23 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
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
{"stand":"2026-12-19T21:44:05","versuche":3792,"beispiel":false,"bestwert":421.56,"stellen":{"kanal-18-26":{"durch":true,"loesungen":3,"fehlschlaege":49,"gewaehlt":60},"kanal-44-52":{"durch":true,"loesungen":4,"fehlschlaege":124,"gewaehlt":88},"kanal-66-74":{"durch":true,"loesungen":8,"fehlschlaege":31,"gewaehlt":40},"steg-81-86":{"durch":true,"loesungen":3,"fehlschlaege":0,"gewaehlt":36},"kanal-92-108":{"durch":true,"loesungen":5,"fehlschlaege":51,"gewaehlt":84},"haeufung-140-148":{"durch":true,"loesungen":11,"fehlschlaege":2,"gewaehlt":152},"kanal-166-172":{"durch":true,"loesungen":6,"fehlschlaege":138,"gewaehlt":124},"haeufung-172-184":{"durch":true,"loesungen":11,"fehlschlaege":4,"gewaehlt":240},"kanal-188-196":{"durch":true,"loesungen":6,"fehlschlaege":42,"gewaehlt":168},"haeufung-200-208":{"durch":true,"loesungen":13,"fehlschlaege":22,"gewaehlt":272},"kanal-210-218":{"durch":true,"loesungen":7,"fehlschlaege":281,"gewaehlt":320},"steg-225.5-230.5":{"durch":true,"loesungen":3,"fehlschlaege":2,"gewaehlt":52},"kanal-236-244":{"durch":true,"loesungen":6,"fehlschlaege":40,"gewaehlt":36},"haeufung-280-288":{"durch":true,"loesungen":4,"fehlschlaege":3,"gewaehlt":48},"kanal-316-332":{"durch":true,"loesungen":3,"fehlschlaege":73,"gewaehlt":96},"steg-346.6-352.6":{"durch":true,"loesungen":5,"fehlschlaege":22,"gewaehlt":44},"kanal-356-364":{"durch":true,"loesungen":5,"fehlschlaege":1,"gewaehlt":92},"kanal-382-400":{"durch":true,"loesungen":7,"fehlschlaege":100,"gewaehlt":168},"haeufung-400-404":{"durch":true,"loesungen":4,"fehlschlaege":24,"gewaehlt":20}}}
-->
