# Erkenntnisse des Lerners: probe · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-sammler.json`, Stand des Archivs 2026-12-19T14:01:48 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 295,56** (Zelle `286|23|l|0|1`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 47 (Tor braucht 26) — Zielweg 2565 Bilder = 42,8 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 3 von 30065 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (**verfehlt**, siehe unten) |
| Schwerste Stellen | 1. Kanal 56–77 · 2. Kanal 95–113 · 3. Häufung 192–212 (Fuchs 196, Keiler 205) |
| Sitzungen | 6: #1 frisch, 808 Versuche in 26 s · #2 aus Archiv, 5396 Versuche in 3 min · #3 aus Archiv, 7104 Versuche · #4 aus Archiv, 268 Versuche in 30 s · #5 aus Archiv, 35444 Versuche in 30 min · #6 aus Archiv, 25860 Versuche in 30 min |
| Stichproben „geladen = am Stück" | 65 gut, 0 schlecht |
| Umfang | 74880 Versuche, 53854 Zellen, 5000 Ereignisse plus 61539 verdichtete |
| Seit dem letzten Bericht | Bestwert 170,14 → 295,56, Versuche 6204 → 74880, Stand vorher 2026-12-18T13:40:32 |

Die Reihenfolge der schwersten Stellen geht nach **Suchaufwand**: wie oft der Lerner dort ansetzen musste, plus Fehlschläge. Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **26 im Pokal** auf (`TOR_BRAUCHT`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 278): 1044 Zellen, nach getretenen Bällen 0: 261, 1: 133, 2: 152, 3: 160, 4: 104, 5: 228, 6: 6.
- **Woher der Pokal auf dem Zielweg kam** (67 Archivzellen auf dem Weg, 2565 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 128,8 | 1230 | 0 → 19 | 2 |
| 205,5 | 1926 | 19 → 36 | 2 |
| 206,4 | 1932 | 36 → 39 | 2 |
| 249,2 | 2238 | 39 → 43 | 2 |
| 256,7 | 2292 | 43 → 47 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Suchaufwand | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 700× | 11 | 1216× gewählt, 700 Fehlschl. | GUT 317 ms | Fehlschläge +436 |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 1539× | 37 | 3152× gewählt, 1550 Fehlschl. | keine Hürde | Lösungen 18 → 37; Fehlschläge +1093 |
| Häufung 40–44 (Fuchs 42,5) | 40–44 | ja | ins Wasser (Tod) 720× | 27 | 1664× gewählt, 795 Fehlschl. | keine Hürde | Lösungen 16 → 27; Fehlschläge +526 |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 4322× | 25 | 7644× gewählt, 4322 Fehlschl. | LASCH 417 ms | Lösungen 28 → 25; Fehlschläge +3593 |
| Kante bei 82 | 79–82,5 | ja | dritter Treffer (Tod) 2× | 8 | 1104× gewählt, 4 Fehlschl. | — | Lösungen 5 → 8; Fehlschläge +2 |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 289× | 61 | 8128× gewählt, 295 Fehlschl. | keine Hürde | Lösungen 18 → 61; Fehlschläge +287 |
| Häufung 124–132 (Fuchs 125, Keiler 133) | 124–132 | ja | dritter Treffer (Tod) 393× | 92 | 4556× gewählt, 395 Fehlschl. | — | Lösungen 9 → 92; Fehlschläge +318 |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 2960× | 15 | 2736× gewählt, 2962 Fehlschl. | GUT 183 ms | Lösungen 6 → 15; Fehlschläge +2890 |
| Niedriger Steg 155–161 | 154–161 | ja | dritter Treffer (Tod) 88× | 11 | 2040× gewählt, 131 Fehlschl. | — | Lösungen 2 → 11; Fehlschläge +129 |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 98× | 18 | 1560× gewählt, 99 Fehlschl. | — | Lösungen 4 → 18; Fehlschläge +97 |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 1984× | 18 | 4132× gewählt, 1984 Fehlschl. | LASCH 650 ms | neu |
| Häufung 192–212 (Fuchs 196, Keiler 205) | 192–212 | ja | dritter Treffer (Tod) 1963× | 138 | 6424× gewählt, 1963 Fehlschl. | — | neu |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 1607× | 61 | 3496× gewählt, 1711 Fehlschl. | GUT 317 ms | neu |
| Kante bei 240 | 237–240,5 | ja | Wand (steckt) 25× | 4 | 420× gewählt, 26 Fehlschl. | — | neu |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 185× | 26 | 444× gewählt, 187 Fehlschl. | — | neu |
| Häufung 252–256 (Fuchs 249,5, Fuchs 257,8) | 252–256 | ja | dritter Treffer (Tod) 116× | 31 | 408× gewählt, 116 Fehlschl. | — | neu |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 534× | 20 | 628× gewählt, 534 Fehlschl. | GUT 267 ms | neu |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 700×
- **Treffer:** Ball flach 4×
- **Lösungen:** 11 verschiedene
  - Höhe 11,9 *(110 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(102 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → pfahl 21,5 *(37 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-gross 18,6 *(26 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - pfahl 21,5 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - buelte-gross 18,6 → pfahl 21,5 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,1 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,1 → buelte-gross 18,6 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1216× gewählt in 497 Zellen, 700 Fehlschläge, 29 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** Fehlschläge +436

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 1539×, dritter Treffer (Tod) 11×
- **Treffer:** Fuchs 430×, Ball flach 12×, Ball als Flanke 6×
- **Lösungen:** 37 verschiedene
  - ohne Tritt in der Stelle *(305 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torf-3 30,4 *(26 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 13 *(24 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - torfsode 38,3 → Höhe 13 *(21 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 8,7 *(14 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 9,7 *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,1 → Höhe 10,3 *(14 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10,1 → torfsode 38,3 *(13 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 9,8 → Höhe 11,1 → Höhe 12,9 *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - torfsode 38,3 *(7 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - torfsode 38,3 → Höhe 12,9 *(7 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,1 *(7 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 9,7 → Höhe 11,8 → torfsode 38,3 *(7 Zellen dahinter, Tasten: Schießen, Springen)*
  - torf-3 30,4 → Höhe 12,3 *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,6 → Höhe 9,7 *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,6 → Höhe 12,8 *(5 Zellen dahinter, Tasten: Ducken, Schießen, Springen)*
  - Höhe 9,2 → Höhe 10,8 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,8 → Höhe 12,2 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,9 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,8 → Höhe 11,1 → Höhe 12,9 → Höhe 13 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 8,9 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,8 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,6 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,5 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,7 → Höhe 11,8 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - torf-3 30,4 → Höhe 10,5 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,9 → Höhe 12 *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 10,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 9,4 *(1 Zelle dahinter, Tasten: Schießen, Ducken, Springen)*
  - Höhe 9,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 9,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 9,8 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 8,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 9,1 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen)*
  - Höhe 10,1 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 3152× gewählt in 1324 Zellen, 1550 Fehlschläge, 36 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** Lösungen 18 → 37; Fehlschläge +1093

### Häufung 40–44 (Fuchs 42,5)

*Kachel 40–44 · Revier von Fuchs 42,5*

- **Grund:** ins Wasser (Tod) 720×, dritter Treffer (Tod) 74×, Wand (steckt) 1×
- **Treffer:** Fuchs 1113×, Ball als Flanke 9×, Ball flach 7×
- **Lösungen:** 27 verschiedene
  - ohne Tritt in der Stelle *(309 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 13 → Boden *(23 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 13 *(20 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11,4 *(17 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,5 *(11 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,2 *(8 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,9 *(8 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,9 → Boden *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,3 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,3 → Höhe 11,8 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,5 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,7 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,2 → Höhe 11,4 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 → Höhe 12 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,3 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 11,4 → Höhe 12,2 → Boden *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 13 → Höhe 12,6 → Boden *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,3 → Boden *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,4 → Höhe 12,1 → Boden → Höhe 13 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 13 → Boden → Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1664× gewählt in 699 Zellen, 795 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 1 Lücke ohne Hürde
- **Veränderung:** Lösungen 16 → 27; Fehlschläge +526

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 1 Tritt (seerose)*

- **Grund:** ins Wasser (Tod) 4322×
- **Lösungen:** 25 verschiedene
  - ohne Tritt in der Stelle *(183 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 63 → Kahn *(81 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Kahn *(60 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke *(41 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - seerose 63 *(40 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 13,2 → Kahn *(12 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Klappbruecke → Höhe 12,1 → seerose 63 → Kahn *(11 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Kahn → Höhe 13 *(9 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13,2 *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Klappbruecke → Kahn *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,5 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 63 → Höhe 13,2 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - seerose 63 → Höhe 12 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,1 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke → Kahn → Höhe 13 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Klappbruecke → Höhe 12,1 → seerose 63 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Kahn → Höhe 12,5 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Klappbruecke → Kahn → Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Klappbruecke → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 63 → Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Klappbruecke → Höhe 13,2 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,2 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 7644× gewählt in 3471 Zellen, 4322 Fehlschläge, 125 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 73,77–76 LASCH 417 ms · 1 Lücke ohne Hürde
- **Veränderung:** Lösungen 28 → 25; Fehlschläge +3593

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 2×, Wand (steckt) 2×
- **Treffer:** Ball flach 25×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(351 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10 *(29 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torf-1 78,5 *(18 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,6 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,5 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 → torf-1 78,5 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1104× gewählt in 517 Zellen, 4 Fehlschläge, 282 Versuche bzw. 7 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 5 → 8; Fehlschläge +2

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 289×, Wand (steckt) 5×, an der Kante stehen geblieben (steckt) 1×
- **Treffer:** Ball flach 2×, Fuchs 1×, Ball als Flanke 1×
- **Lösungen:** 61 verschiedene
  - ohne Tritt in der Stelle *(202 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - bohlen-kurz 108 *(49 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - bohlen-kurz 97 *(47 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - bohlen-kurz 102,5 *(37 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,1 → bohlen-kurz 108 *(26 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 9 → Höhe 10,2 *(22 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 106,5 → bohlen-kurz 108 *(21 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - pfahl 96,5 → bohlen-kurz 108 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - bohlen-kurz 102,5 → bohlen-kurz 108 *(18 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - bohlen-kurz 97 → bohlen-kurz 108 *(15 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 *(13 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 9,4 → Kante 82 *(13 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 8,7 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 *(13 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 96,5 *(9 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,3 → Kante 82 → Höhe 10 → Höhe 10,2 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 *(9 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,5 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - seerose 106,5 *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 96,5 → Höhe 9,5 → buelte-klein 101,5 *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 8,4 → bohlen-kurz 108 *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Kante 82 *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Kante 82 → Höhe 9,6 → bohlen-kurz 102,5 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 9 → Höhe 9,6 → bohlen-kurz 102,5 → bohlen-kurz 108 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9 → Höhe 10,2 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kante 82 → bohlen-kurz 97 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,4 → Höhe 9,4 → bohlen-kurz 102,5 *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 8,8 *(5 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12 *(5 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 9,3 → Kante 82 → Höhe 10 → Höhe 10,2 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,5 → bohlen-kurz 102,5 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 9 → Höhe 10,2 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kante 82 → bohlen-kurz 97 → Höhe 9,3 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 9 → Höhe 9,6 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 → bohlen-kurz 97 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 8,4 → bohlen-kurz 97 → bohlen-kurz 102,5 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Kante 82 → bohlen-kurz 97 → Höhe 9,3 → bohlen-kurz 102,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,3 → Kante 82 → Höhe 10 → Höhe 10,2 → bohlen-kurz 108 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,6 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,4 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - buelte-klein 101,5 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 9 → Höhe 9,6 → bohlen-kurz 102,5 → bohlen-kurz 108 → torfsode 111 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Kante 82 → Höhe 10,7 → Höhe 11,8 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10,2 → Höhe 11 → bohlen-kurz 108 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9 → Höhe 10,2 → bohlen-kurz 102,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 8,4 → bohlen-kurz 97 → Höhe 10,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,4 → Höhe 9,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 8,4 → Höhe 9,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Kante 82 → bohlen-kurz 97 → Höhe 9,6 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Höhe 8,8 → bohlen-kurz 97 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 8,8 → bohlen-kurz 97 → bohlen-kurz 102,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 97 → Höhe 10,6 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Kante 82 → bohlen-kurz 102,5 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - bohlen-kurz 97 → buelte-klein 101,5 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12 → Höhe 9,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 → Höhe 9,5 → Höhe 10,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,5 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - seerose 106,5 → Höhe 11,1 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,1 *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 8128× gewählt in 4286 Zellen, 295 Fehlschläge, 17 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** Lösungen 18 → 61; Fehlschläge +287

### Häufung 124–132 (Fuchs 125, Keiler 133)

*Kachel 124–132 · Revier von Fuchs 125 und Keiler 133*

- **Grund:** dritter Treffer (Tod) 393×, Wand (steckt) 2×
- **Treffer:** Keiler 1387×, Ball als Flanke 756×, Fuchs 753×, +1 weitere
- **Lösungen:** 92 verschiedene
  - ohne Tritt in der Stelle *(275 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - heuballen-stapel 131,5 *(48 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - heuballen 127 *(35 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 10,7 *(33 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,2 *(24 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 9,5 *(20 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10,2 → Höhe 10,4 *(15 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10 → Höhe 10,7 → Höhe 11,3 → Höhe 12,5 *(12 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,2 → Höhe 10,6 → Höhe 11,3 → Höhe 10,8 *(11 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,4 → Boden *(11 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,8 → heuballen 127 *(11 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,4 *(10 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,3 → Boden *(10 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,2 → Höhe 12,1 → Boden *(9 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,8 *(9 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,2 *(8 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,4 → Höhe 12,5 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,9 → Höhe 11,1 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,2 → Höhe 12,1 → Boden → heuballen-stapel 131,5 *(7 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10,9 → Höhe 11,1 → Höhe 12,2 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,6 *(7 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Boden *(7 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10,3 *(7 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 10,9 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,4 → Höhe 12 → Boden *(6 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,2 → Höhe 11 *(5 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - heuballen 127 → Höhe 11,8 → Höhe 9,4 *(5 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,1 *(5 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 10,7 → heuballen-stapel 131,5 → Höhe 11,5 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,2 → Höhe 11 → heuballen-stapel 131,5 *(4 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Höhe 11,4 → heuballen-stapel 131,5 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,8 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,9 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,4 *(4 Zellen dahinter, Tasten: Zurück, Ducken, Springen)*
  - Höhe 11,4 → Höhe 12,5 → heuballen-stapel 131,5 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,7 → Boden *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,2 → Höhe 9 *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 11,9 → Höhe 11,7 → Höhe 12,3 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 10 → Höhe 9,3 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,9 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9,9 → Höhe 10,8 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 *(3 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 11,9 → Höhe 12,2 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9,6 → Höhe 10,5 → Höhe 11,4 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,6 → heuballen-stapel 131,5 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,1 → Höhe 11,6 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,6 → Höhe 12,1 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,7 → Höhe 11,4 → Höhe 12,7 → Höhe 11,9 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,5 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,7 → heuballen-stapel 131,5 → Höhe 11,5 → Höhe 11,9 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Boden → heuballen-stapel 131,5 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - heuballen 127 → Höhe 10,6 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,5 → Höhe 10,2 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,2 → Höhe 12,7 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 9,3 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,2 → Höhe 12,1 → Boden → Höhe 11,6 → Boden → Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,9 → Höhe 11,7 → Höhe 12,3 → Boden → heuballen-stapel 131,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,1 → Höhe 9,6 → Höhe 10,6 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 9,2 → Höhe 10,1 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - heuballen 127 → Höhe 11,8 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 11 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 10,9 → Höhe 11,2 → Boden *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,1 → Höhe 12 → Höhe 11,4 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 10,1 → Höhe 11,2 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 10,2 → Höhe 11,1 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 9,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,2 → Höhe 10,6 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,2 → Höhe 10,4 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,4 → Höhe 9,2 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 10,2 → Höhe 11 → Höhe 12,4 → Boden → Höhe 11,4 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 11,2 → Höhe 12,1 → Boden → Höhe 11,6 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,8 → Höhe 9,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Boden → Höhe 11,3 → Höhe 11,9 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,4 → Höhe 12 → Boden → Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,8 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,8 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,9 → Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Höhe 12 → Boden → Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 9,9 → Höhe 10,8 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 → Höhe 10,7 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,9 → Höhe 11,7 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - heuballen 127 → Boden *(1 Zelle dahinter, Tasten: Ducken, Springen, Zurück)*
  - Höhe 10,7 → Höhe 11,4 → Höhe 12,7 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,5 → Höhe 12,3 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Boden → Höhe 10,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,3 → Boden → heuballen 127 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 10,7 → Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 4556× gewählt in 2691 Zellen, 395 Fehlschläge, 1388 Versuche bzw. 65 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 9 → 92; Fehlschläge +318

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 2960×, dritter Treffer (Tod) 2×
- **Treffer:** Ball als Flanke 44×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(388 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - buelte-klein 145 *(38 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - pfahl 142,5 *(33 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(25 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 13 → pfahl 142,5 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 *(19 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden → Höhe 13 *(13 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - pfahl 142,5 → Höhe 12,9 *(10 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 12,3 *(9 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,9 *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 12,4 *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden → Höhe 13 → Höhe 12,9 → buelte-klein 145 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - buelte-klein 145 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 142,5 → buelte-klein 145 *(2 Zellen dahinter, Tasten: nur laufen)*
  - pfahl 142,5 → Höhe 12,9 → Höhe 13 *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2736× gewählt in 1783 Zellen, 2962 Fehlschläge, 999 Versuche bzw. 28 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** Lösungen 6 → 15; Fehlschläge +2890

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 88×, Decke (steckt) 23×, Wand (steckt) 18×, +1 weitere
- **Treffer:** Ball flach 236×, Fuchs 132×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(698 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben *(259 Zellen dahinter, Tasten: Schießen, Ducken, Springen, Zurück)*
  - Boden *(82 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 8,8 *(31 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 8,4 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,1 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,2 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,8 → Steg oben *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Steg oben → Höhe 8,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,3 → Boden *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2040× gewählt in 1418 Zellen, 131 Fehlschläge, 2142 Versuche bzw. 50 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 2 → 11; Fehlschläge +129

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 98×, Wand (steckt) 1×
- **Treffer:** Fuchs 397×, Ball als Flanke 32×, Ball flach 3×
- **Lösungen:** 18 verschiedene
  - ohne Tritt in der Stelle *(442 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 10 *(16 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11 → Höhe 11,2 *(12 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 9,9 → Höhe 10 *(11 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 10,3 *(9 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 11 → Höhe 9,6 → Höhe 9,8 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,8 *(6 Zellen dahinter, Tasten: Springen)*
  - Boden *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - heuballen 162 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 9,9 *(3 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 10,2 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,6 → Höhe 10,8 → Höhe 11,3 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 10,4 → Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,9 → heuballen 162 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,4 → heuballen 162 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 → heuballen 162 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Ducken, Zurück, Schießen, Springen)*
  - Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1560× gewählt in 1087 Zellen, 99 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** Lösungen 4 → 18; Fehlschläge +97

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 1984×
- **Lösungen:** 18 verschiedene
  - ohne Tritt in der Stelle *(477 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Kante 164 *(69 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - seerose 180,5 *(67 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,4 *(47 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 13 *(31 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 183 *(31 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Kante 164 → Höhe 10 *(25 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10 *(17 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - seerose 180,5 → pfahl 183 *(11 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10 → seerose 180,5 *(7 Zellen dahinter, Tasten: Schießen, Springen)*
  - Kante 164 → Höhe 13 *(6 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Kante 164 → seerose 180,5 *(5 Zellen dahinter, Tasten: Schießen, Ducken, Springen)*
  - pfahl 183 → Höhe 12,4 → seerose 180,5 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 183 → Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 180,5 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - seerose 180,5 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Schießen, Ducken, Springen)*
  - Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Kante 164 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 4132× gewählt in 3167 Zellen, 1984 Fehlschläge, 669 Versuche bzw. 42 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 192–212 (Fuchs 196, Keiler 205)

*Kachel 192–212 · Revier von Fuchs 196 und Keiler 205*

- **Grund:** dritter Treffer (Tod) 1963×
- **Treffer:** Keiler 1898×, Fuchs 785×, Ball flach 771×, +1 weitere
- **Lösungen:** 138 verschiedene
  - ohne Tritt in der Stelle *(200 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(49 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 10,6 *(36 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - heuballen-stapel 208,5 *(31 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,7 *(26 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,4 *(25 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 10,9 *(21 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,6 *(20 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,1 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,1 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 12,2 *(17 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 12,1 → heuballen-stapel 208,5 *(15 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,8 *(14 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 10 *(14 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10,2 *(14 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 11,5 → heuballen 205 → Boden → Höhe 10,7 → Boden *(11 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,6 → Boden *(11 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 10,7 *(11 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,3 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,9 → heuballen-stapel 208,5 *(10 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 11,9 → Höhe 12,4 → Höhe 12 → Höhe 10,7 *(10 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,2 *(9 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,8 → Höhe 9,7 *(9 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,5 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9,9 → Höhe 10,2 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 → Höhe 11,5 → Höhe 12,5 → Boden → Höhe 10 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,7 → heuballen 205 → Höhe 9,7 *(8 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,3 → Höhe 12,1 *(8 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,8 → Höhe 11,3 → Höhe 12,6 → Boden *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10,6 → Höhe 12,4 → Höhe 10,1 → Höhe 10,4 → Höhe 11,8 → Höhe 11,7 → heuballen-stapel 208,5 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,1 → Höhe 10,4 *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10,3 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,1 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - heuballen 205 *(6 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 11 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 9,9 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,6 → Höhe 9,4 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,6 → heuballen-stapel 208,5 → Höhe 10,7 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 → heuballen-stapel 208,5 → Boden *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - buelte-gross 194 → Höhe 11,9 → Höhe 12,3 → Boden *(6 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,1 → Höhe 9,9 *(6 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,7 → Boden *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,9 → Höhe 12,7 → Boden → Höhe 10,3 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,9 → Höhe 12,4 → Höhe 10 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,6 → Höhe 12,4 → Höhe 10,1 → Höhe 10,4 → Höhe 11,4 → Höhe 10,1 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 9,6 *(4 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,8 → Höhe 11,5 → Höhe 12,5 → Boden → Höhe 10 → Höhe 10,2 → heuballen-stapel 208,5 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,6 → Höhe 12,4 → Höhe 10,1 → Höhe 10,4 → Höhe 11,8 → Höhe 11,7 → heuballen-stapel 208,5 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,6 → Höhe 12,4 → Höhe 10,1 → Höhe 10,4 → Höhe 11,8 → Höhe 11,7 → heuballen-stapel 208,5 → Boden *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → Höhe 10,1 → Höhe 10,9 → Höhe 12,2 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,7 → heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,7 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,6 → heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 11,1 → heuballen 205 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,5 → heuballen 205 → Boden → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - heuballen-stapel 208,5 → Boden *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,9 → Höhe 10 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,8 → Höhe 11,5 → Höhe 12,5 → Boden → Höhe 10 → Höhe 10,2 → heuballen-stapel 208,5 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,7 → Höhe 12,3 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,2 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12 *(3 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 12,4 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden → Höhe 9,9 → Höhe 10,9 → Höhe 12,2 → Boden → heuballen-stapel 208,5 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 10,7 → heuballen 205 → Höhe 9,7 → Boden *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,3 → Höhe 11,9 → heuballen 205 *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 11,8 → Höhe 12,4 → Höhe 11,3 → Höhe 11,9 → Boden → heuballen-stapel 208,5 → Höhe 10,7 → Boden *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10 → Höhe 10,3 → Höhe 11 → Boden → heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,5 → Boden → Höhe 12 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,5 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 → Boden → Höhe 10,3 → Höhe 11,3 *(3 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 9,8 → Höhe 10,1 → Höhe 10,9 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,7 → heuballen 205 → heuballen-stapel 208,5 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,7 → heuballen 205 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,3 → Höhe 10,6 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,9 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10,6 → Höhe 12,4 → Höhe 10,1 → Höhe 10,4 → Boden → heuballen-stapel 208,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9,8 → Höhe 9,7 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 9,8 → Höhe 9,7 → Höhe 10,1 → Höhe 11 → Höhe 11,8 → Höhe 12,5 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,9 → Höhe 12,6 → Höhe 11 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,5 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 10,2 → Höhe 10 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,8 → Höhe 11,5 → Höhe 12,5 → Boden → Höhe 10 → Höhe 10,2 → heuballen-stapel 208,5 → Boden *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,6 → Höhe 12,4 → Höhe 10,1 → Höhe 10,4 → Höhe 11,8 → Höhe 11,7 → heuballen-stapel 208,5 → Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 → Boden → Höhe 9,2 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 11,6 → Höhe 9,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 9,9 → Höhe 10,9 → Höhe 12,2 → Boden *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,8 → Höhe 11,5 → Höhe 12,5 → Boden → Höhe 11 → heuballen 205 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,2 → heuballen-stapel 208,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,9 → Boden *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,9 → Höhe 12,7 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 → Boden → Höhe 11,1 → Höhe 11,4 → Höhe 9,5 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - buelte-gross 194 → Höhe 11,9 → Höhe 12,3 → Höhe 9,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 10,2 → Höhe 10 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10,2 → Höhe 10,8 → Höhe 9,9 → Höhe 11 → heuballen-stapel 208,5 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,1 → Boden *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,5 → Höhe 10,7 → Höhe 11,3 → heuballen 205 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,5 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 → Höhe 12,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,1 → heuballen-stapel 208,5 → Boden *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden → Höhe 10,9 → Boden *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,8 → Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 → Höhe 12,2 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,1 → heuballen-stapel 208,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,3 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11 → Höhe 11,4 → Höhe 12,4 → Boden *(1 Zelle dahinter, Tasten: Ducken, Springen, Zurück)*
  - Höhe 12,2 → Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,9 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 10 → Höhe 10,2 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 → Höhe 11,6 → Boden *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 11,9 → Höhe 12,4 → Höhe 10 → Höhe 11,7 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,7 → Höhe 11 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 9,6 → Höhe 9,4 → Boden *(1 Zelle dahinter, Tasten: Zurück, Ducken, Schießen, Springen)*
  - Boden → heuballen 205 *(1 Zelle dahinter, Tasten: Ducken, Zurück, Schießen, Springen)*
  - Höhe 10,6 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - buelte-gross 194 → Höhe 11,8 → Höhe 12,3 → Höhe 9,6 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - buelte-gross 194 → Höhe 11,8 → Höhe 12,3 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken)*
  - heuballen-stapel 208,5 → Höhe 10,7 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,7 → Höhe 11 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,6 → Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 → Boden → Höhe 9,6 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 12,4 → Höhe 10 → heuballen-stapel 208,5 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,9 → Höhe 12,7 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,8 → Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,9 → heuballen-stapel 208,5 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - buelte-gross 194 → Höhe 11,9 → Höhe 12,3 → Boden → Höhe 9,7 → Boden *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 10,2 → Höhe 10,8 → Höhe 9,9 → Höhe 11 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,3 → Höhe 11,9 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10,2 → Höhe 10,8 → Boden *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10 → Höhe 10,3 → Höhe 11,1 → Höhe 12,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,3 → Boden → Höhe 10,3 → Höhe 12,5 → Boden → Höhe 12 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 11,1 → Höhe 12,1 → Boden → Höhe 11 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,1 → Boden → Höhe 11 → Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 10 → Höhe 10,3 → Höhe 11,1 → Höhe 12,5 → Höhe 10,8 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,1 → Höhe 12,1 → Boden → Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,1 → Höhe 12,1 → Boden → Höhe 11,8 → heuballen 205 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,8 → Höhe 12,6 → Höhe 11 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 6424× gewählt in 7082 Zellen, 1963 Fehlschläge, 3294 Versuche bzw. 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 1607×, dritter Treffer (Tod) 103×, Wand (steckt) 1×
- **Treffer:** Ball als Flanke 150×
- **Lösungen:** 61 verschiedene
  - ohne Tritt in der Stelle *(216 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - torfsode 230,5 *(39 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - pfahl 228 *(27 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 12,4 *(24 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 225,5 *(21 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 → seerose 218 → Höhe 13,2 *(21 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - pfahl 220,5 *(20 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - pfahl 220,5 → buelte-klein 223 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 228 → torfsode 230,5 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-klein 223 *(16 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13,2 *(16 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - pfahl 215,5 → seerose 218 → seerose 225,5 *(15 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - pfahl 215,5 → seerose 218 *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - pfahl 215,5 *(12 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - pfahl 228 → Höhe 12,4 → torfsode 230,5 *(12 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - pfahl 220,5 → torfsode 230,5 *(10 Zellen dahinter, Tasten: Springen)*
  - Höhe 13,2 → buelte-klein 223 → seerose 225,5 → Höhe 12,4 *(9 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → seerose 225,5 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 *(8 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - pfahl 220,5 → Höhe 12,9 → buelte-klein 223 → seerose 225,5 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 215,5 → seerose 218 → Höhe 13,2 → torfsode 230,5 *(7 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 13,2 → buelte-klein 223 *(7 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 → seerose 225,5 *(6 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,4 → pfahl 228 *(6 Zellen dahinter, Tasten: Springen)*
  - buelte-klein 223 → seerose 225,5 → torfsode 230,5 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → seerose 218 → pfahl 220,5 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - seerose 218 → torfsode 230,5 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,6 *(6 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 228 → Höhe 12,4 *(6 Zellen dahinter, Tasten: Springen)*
  - Boden → seerose 225,5 → torfsode 230,5 *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 12,4 → torfsode 230,5 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-klein 223 → Höhe 12,4 *(5 Zellen dahinter, Tasten: Springen)*
  - seerose 218 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 215,5 → seerose 218 → seerose 225,5 → torfsode 230,5 *(5 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 13,2 → torfsode 230,5 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 215,5 → seerose 218 → Höhe 13,2 → pfahl 228 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → pfahl 228 → Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 215,5 → seerose 225,5 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - pfahl 215,5 → pfahl 228 *(3 Zellen dahinter, Tasten: Springen)*
  - Boden → seerose 218 → buelte-klein 223 → seerose 225,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → pfahl 228 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 218 → Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - pfahl 215,5 → seerose 218 → pfahl 220,5 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - buelte-klein 223 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 215,5 → buelte-klein 223 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13,2 → buelte-klein 223 → seerose 225,5 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → seerose 218 → pfahl 220,5 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - seerose 218 → pfahl 228 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen)*
  - pfahl 215,5 → seerose 218 → Höhe 13,2 → pfahl 228 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 13,2 → buelte-klein 223 → pfahl 228 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 13,2 → buelte-klein 223 → seerose 225,5 → Höhe 12,4 → seerose 225,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 220,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 13,2 → seerose 225,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 220,5 → pfahl 228 *(1 Zelle dahinter, Tasten: Springen)*
  - pfahl 220,5 → seerose 225,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - pfahl 215,5 → torfsode 230,5 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - pfahl 215,5 → seerose 218 → pfahl 228 *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen)*
  - pfahl 215,5 → seerose 218 → Höhe 13,2 → seerose 225,5 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 3496× gewählt in 4634 Zellen, 1711 Fehlschläge, 10411 Versuche bzw. 22,7 h von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 25×, UNBEKANNT (steckt) 1×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(272 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen-stapel 236,7 *(53 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,8 *(26 Zellen dahinter, Tasten: Schießen, Ducken, Zurück, Springen)*
  - heuballen-stapel 236,7 → Höhe 8,8 *(2 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück, Schießen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 420× gewählt in 705 Zellen, 26 Fehlschläge, 7289 Versuche bzw. 6 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 185×, Decke (steckt) 2×
- **Treffer:** Fuchs 126×, Ball flach 115×
- **Lösungen:** 26 verschiedene
  - ohne Tritt in der Stelle *(384 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben *(103 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 7,5 *(34 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 6,9 *(29 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 7,7 → Steg oben *(23 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 8,4 *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Steg oben → Höhe 8,3 *(8 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 6,9 → Steg oben *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 7,7 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,2 *(6 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Steg oben → Höhe 7,2 *(6 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 7,3 *(5 Zellen dahinter, Tasten: Springen)*
  - Steg oben → Höhe 7,2 → Höhe 7,5 → Steg oben *(4 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 7,6 → Höhe 8,2 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,1 → Höhe 7,9 *(3 Zellen dahinter, Tasten: Schießen)*
  - Höhe 7,5 → Höhe 7,6 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,2 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 7,8 → Höhe 7,5 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,1 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,4 → Höhe 8,5 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Steg oben → Höhe 8,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,5 → Höhe 8,2 → Steg oben *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,8 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 7,6 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 444× gewählt in 945 Zellen, 187 Fehlschläge, 562 Versuche bzw. 28 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 252–256 (Fuchs 249,5, Fuchs 257,8)

*Kachel 252–256 · Revier von Fuchs 249,5 und Fuchs 257,8*

- **Grund:** dritter Treffer (Tod) 116×
- **Treffer:** Fuchs 122×, Ball flach 17×
- **Lösungen:** 31 verschiedene
  - ohne Tritt in der Stelle *(383 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 8,8 *(26 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 10,9 *(20 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Boden *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen 255,9 *(12 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 9,7 *(10 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,2 → Höhe 8,7 *(9 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 8,2 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,3 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,2 → Höhe 12,1 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden → Höhe 11,4 → Höhe 11,3 → heuballen 255,9 *(5 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 7,9 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,4 *(4 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,1 *(4 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,2 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,8 → Höhe 12 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 8,8 → Höhe 9,8 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,6 *(2 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 12,4 → Boden *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Boden → Höhe 11,4 → Höhe 11,3 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 11,2 → heuballen 255,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,3 *(2 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - heuballen 255,9 → Boden *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Höhe 9,8 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 8,6 → Höhe 10,8 → Höhe 11,7 → Boden *(1 Zelle dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,5 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,3 → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,5 → Boden *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 11,1 → Boden *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 10,9 → Höhe 11,5 → heuballen 255,9 *(1 Zelle dahinter, Tasten: Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 408× gewählt in 874 Zellen, 116 Fehlschläge, 3330 Versuche bzw. 3 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 534×
- **Lösungen:** 20 verschiedene
  - ohne Tritt in der Stelle *(80 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 270 *(18 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - torflore 258,4 *(13 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - torfsode 276 *(9 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - buelte-gross 267 → torfsode 276 *(9 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - pfahl 264 → buelte-gross 267 *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - buelte-gross 267 *(7 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 12,9 *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - pfahl 273 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - torflore 258,4 → seerose 270 *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,9 → torfsode 276 *(5 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - pfahl 264 → buelte-gross 267 → pfahl 273 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - torflore 258,4 → buelte-gross 267 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 → pfahl 273 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - buelte-gross 267 → torfsode 276 → Höhe 12,9 *(3 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - pfahl 264 → torfsode 276 *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - seerose 270 → torfsode 276 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - buelte-gross 267 → Höhe 12,5 → torfsode 276 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 264 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 628× gewählt in 1760 Zellen, 534 Fehlschläge, 8834 Versuche bzw. 8 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 262–264 LASCH 700 ms · 264,77–267 GUT 342 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Wo die Szene keinen Grund kennt

Jeder Eintrag hier ist ein Mangel der Szene, nicht des Levels: Dort weiß das Spiel nicht, warum es endete, und der Lerner kann nicht gezielt anders probieren.

- Niedriger Steg 155–161 · steckt: 2× (Kachel 154,5–154,5)
- Kante bei 240 · steckt: 1× (Kachel 239,6–239,6)

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-19T14:01:48","versuche":74880,"beispiel":false,"bestwert":295.56,"stellen":{"kanal-15-24":{"durch":true,"loesungen":11,"fehlschlaege":700,"gewaehlt":1216},"kanal-36-41":{"durch":true,"loesungen":37,"fehlschlaege":1550,"gewaehlt":3152},"haeufung-40-44":{"durch":true,"loesungen":27,"fehlschlaege":795,"gewaehlt":1664},"kanal-56-77":{"durch":true,"loesungen":25,"fehlschlaege":4322,"gewaehlt":7644},"kante-82":{"durch":true,"loesungen":8,"fehlschlaege":4,"gewaehlt":1104},"kanal-95-113":{"durch":true,"loesungen":61,"fehlschlaege":295,"gewaehlt":8128},"haeufung-124-132":{"durch":true,"loesungen":92,"fehlschlaege":395,"gewaehlt":4556},"kanal-140-148":{"durch":true,"loesungen":15,"fehlschlaege":2962,"gewaehlt":2736},"steg-155-161":{"durch":true,"loesungen":11,"fehlschlaege":131,"gewaehlt":2040},"kante-164":{"durch":true,"loesungen":18,"fehlschlaege":99,"gewaehlt":1560},"kanal-178-186":{"durch":true,"loesungen":18,"fehlschlaege":1984,"gewaehlt":4132},"haeufung-192-212":{"durch":true,"loesungen":138,"fehlschlaege":1963,"gewaehlt":6424},"kanal-214-232":{"durch":true,"loesungen":61,"fehlschlaege":1711,"gewaehlt":3496},"kante-240":{"durch":true,"loesungen":4,"fehlschlaege":26,"gewaehlt":420},"steg-247-252":{"durch":true,"loesungen":26,"fehlschlaege":187,"gewaehlt":444},"haeufung-252-256":{"durch":true,"loesungen":31,"fehlschlaege":116,"gewaehlt":408},"kanal-262-278":{"durch":true,"loesungen":20,"fehlschlaege":534,"gewaehlt":628}}}
-->
