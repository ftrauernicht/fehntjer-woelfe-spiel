# Erkenntnisse des Lerners: probe · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-sammler.json`, Stand des Archivs 2026-12-19T14:22:44 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 295,6** (Zelle `281|26|b|19|3`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 76 (Tor braucht 26, dazu 5 getretene Bälle — hier 19) — Zielweg 3316 Bilder = 55,3 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 4463 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 140–148 (1,1) · 2. Häufung 40–44 (Fuchs 42,5) (0,56) · 3. Kanal 36–41 (0,53) |
| Gesammelt | höchstens **20 von 26 Bällen** (bei Kachel 272,1); lückenlos bis Kachel **157,3** (18 Bälle) — so weit trägt der Weg zu Platin |
| Sitzungen | 1: #1 frisch, 11004 Versuche in 8 min |
| Stichproben „geladen = am Stück" | 7 gut, 0 schlecht |
| Umfang | 11004 Versuche, 14155 Zellen, 5000 Ereignisse plus 3909 verdichtete |
| Seit dem letzten Bericht | nicht vergleichbar (Archiv neu begonnen) |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **26 im Pokal** und **5 getretenen Bällen** auf (`TOR_BRAUCHT`, `TOR_BAELLE`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 278): 54 Zellen, nach getretenen Bällen 19: 54.
- **Woher der Pokal auf dem Zielweg kam** (112 Archivzellen auf dem Weg, 3316 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 6,7 | 36 | 0 → 1 | 0 |
| 11,2 | 66 | 1 → 2 | 0 |
| 21 | 132 | 2 → 4 | 0 |
| 31,6 | 372 | 4 → 10 | 1 |
| 69,1 | 792 | 10 → 18 | 1 |
| 78,8 | 870 | 18 → 19 | 1 |
| 84,9 | 918 | 19 → 24 | 1 |
| 107,6 | 1194 | 24 → 26 | 1 |
| 133,5 | 1440 | 26 → 34 | 1 |
| 157,5 | 1776 | 34 → 36 | 1 |
| 167,9 | 1920 | 36 → 40 | 1 |
| 179,1 | 2088 | 40 → 50 | 1 |
| 189,5 | 2232 | 50 → 45 | 2 |
| 193,7 | 2310 | 45 → 49 | 2 |
| 199,3 | 2370 | 49 → 52 | 2 |
| 210,3 | 2478 | 52 → 53 | 2 |
| 243,9 | 2748 | 53 → 54 | 2 |
| 244,3 | 2766 | 54 → 58 | 2 |
| 248,9 | 2862 | 58 → 72 | 2 |
| 254,8 | 2928 | 72 → 76 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 59× | 9 | **0,34** (59 in 176) | GUT 317 ms | — |
| Häufung 28–32 (Fuchs 32,9) | 28–32 | ja | dritter Treffer (Tod) 17× | 8 | **0,06** (17 in 280) | — | neu |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 172× | 17 | **0,53** (185 in 352) | keine Hürde | — |
| Häufung 40–44 (Fuchs 42,5) | 40–44 | ja | dritter Treffer (Tod) 59× | 16 | **0,56** (112 in 200) | keine Hürde | — |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 547× | 11 | **0,51** (547 in 1080) | LASCH 417 ms | — |
| Kante bei 82 | 79–82,5 | ja | Wand (steckt) 1× | 8 | **0,01** (1 in 192) | — | — |
| Häufung 84–88 (Fuchs 90) | 84–88 | ja | dritter Treffer (Tod) 19× | 6 | **0,14** (19 in 136) | — | neu |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 38× | 21 | **0,03** (40 in 1396) | keine Hürde | — |
| Häufung 124–136 (Fuchs 125, Keiler 133) | 124–136 | ja | dritter Treffer (Tod) 214× | 33 | **0,14** (216 in 1556) | — | neu |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 713× | 9 | **1,1** (715 in 652) | GUT 183 ms | — |
| Niedriger Steg 155–161 | 154–161 | ja | dritter Treffer (Tod) 8× | 6 | **0,04** (10 in 268) | — | — |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 30× | 9 | **0,28** (30 in 108) | — | — |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 225× | 9 | **0,51** (225 in 440) | LASCH 650 ms | — |
| Häufung 192–212 (Fuchs 196, Keiler 205) | 192–212 | ja | dritter Treffer (Tod) 193× | 20 | **0,52** (193 in 368) | — | — |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 46× | 6 | **0,55** (51 in 92) | GUT 317 ms | — |
| Kante bei 240 | 237–240,5 | ja | — | 2 | **0** (0 in 8) | — | — |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 2× | 2 | **0,25** (2 in 8) | — | — |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 26× | 4 | **0,72** (26 in 36) | GUT 267 ms | — |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 59×
- **Lösungen:** 9 verschiedene
  - pfahl 21,5 *(45 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-gross 18,6 *(39 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(18 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - ohne Tritt in der Stelle *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → pfahl 21,5 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,8 → buelte-gross 18,6 *(2 Zellen dahinter, Tasten: Springen)*
  - pfahl 21,5 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - buelte-gross 18,6 → pfahl 21,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden → dalben 16,3 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 176× gewählt in 196 Zellen, 59 Fehlschläge, 30 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** —

### Häufung 28–32 (Fuchs 32,9)

*Kachel 28–32 · Revier von Fuchs 32,9*

- **Grund:** dritter Treffer (Tod) 17×
- **Treffer:** Fuchs 54×, Ball flach 18×, Ball als Flanke 6×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(93 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torf-2 26,2 *(39 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - torf-3 30,4 *(26 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 8,8 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 9,5 → torf-3 30,4 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 8,8 → Höhe 8,6 *(2 Zellen dahinter, Tasten: Springen)*
  - torf-2 26,2 → torf-3 30,4 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,9 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 280× gewählt in 209 Zellen, 17 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 172×, dritter Treffer (Tod) 13×
- **Treffer:** Fuchs 24×, Ball als Flanke 1×
- **Lösungen:** 17 verschiedene
  - ohne Tritt in der Stelle *(106 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torf-3 30,4 *(23 Zellen dahinter, Tasten: Springen, Schießen)*
  - torf-3 30,4 → torfsode 38,3 *(14 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 10,3 *(9 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 13 *(8 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 9,7 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,3 *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 8,4 → Höhe 10,8 → Höhe 13 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - torfsode 38,3 *(5 Zellen dahinter, Tasten: Schießen, Ducken, Springen)*
  - Höhe 12,4 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,1 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,6 → Höhe 10,5 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 10,3 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - torfsode 38,3 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,8 → Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Boden *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 352× gewählt in 505 Zellen, 185 Fehlschläge, 90 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** —

### Häufung 40–44 (Fuchs 42,5)

*Kachel 40–44 · Revier von Fuchs 42,5*

- **Grund:** dritter Treffer (Tod) 59×, ins Wasser (Tod) 53×
- **Treffer:** Fuchs 97×
- **Lösungen:** 16 verschiedene
  - ohne Tritt in der Stelle *(121 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,5 *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,9 *(11 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12 *(10 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Boden *(7 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,8 → Boden *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,7 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 → Höhe 11,7 → Boden *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,2 *(3 Zellen dahinter, Tasten: Schießen)*
  - Höhe 12 → Boden → Höhe 13 *(3 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 12,3 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 11,5 → Höhe 12,4 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,6 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 200× gewählt in 271 Zellen, 112 Fehlschläge, 16 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 1 Lücke ohne Hürde
- **Veränderung:** —

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 1 Tritt (seerose)*

- **Grund:** ins Wasser (Tod) 547×
- **Lösungen:** 11 verschiedene
  - Kahn *(94 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(62 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,1 *(13 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Klappbruecke → Kahn *(11 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,1 → Höhe 11,6 *(7 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Klappbruecke → Höhe 13 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kahn → Höhe 13 *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13,2 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Kahn → Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Klappbruecke → seerose 63 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 1080× gewählt in 1328 Zellen, 547 Fehlschläge, 441 Versuche bzw. 19 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 73,77–76 LASCH 417 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** Wand (steckt) 1×
- **Treffer:** Ball flach 36×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(99 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torf-1 78,5 *(54 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,6 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,4 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - torf-1 78,5 → Höhe 10 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 → Höhe 10 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 10 → torf-1 78,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 192× gewählt in 210 Zellen, 1 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Häufung 84–88 (Fuchs 90)

*Kachel 84–88 · Revier von Fuchs 90*

- **Grund:** dritter Treffer (Tod) 19×
- **Treffer:** Ball flach 93×, Fuchs 42×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(119 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kante 82 *(53 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 8,5 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,6 *(3 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 9,3 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 8,6 → Höhe 9,2 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 136× gewählt in 233 Zellen, 19 Fehlschläge, 229 Versuche bzw. 9 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 38×, Wand (steckt) 2×
- **Treffer:** Ball flach 3×, Ball als Flanke 1×
- **Lösungen:** 21 verschiedene
  - ohne Tritt in der Stelle *(94 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - bohlen-kurz 108 *(30 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Kante 82 *(29 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kante 82 → bohlen-kurz 108 *(20 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Kante 82 → bohlen-kurz 102,5 → bohlen-kurz 108 *(14 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 8,6 → Höhe 8,5 → Höhe 9,1 → bohlen-kurz 97 *(11 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Kante 82 → bohlen-kurz 102,5 *(10 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 *(10 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 9,9 → bohlen-kurz 102,5 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - bohlen-kurz 97 *(6 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - bohlen-kurz 97 → bohlen-kurz 108 *(5 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → bohlen-kurz 108 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 9,9 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - bohlen-kurz 102,5 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 102,5 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 9,1 → Höhe 10,5 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,5 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → torfsode 111 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 1396× gewählt in 1420 Zellen, 40 Fehlschläge, 192 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** —

### Häufung 124–136 (Fuchs 125, Keiler 133)

*Kachel 124–136 · Revier von Fuchs 125 und Keiler 133*

- **Grund:** dritter Treffer (Tod) 214×, Wand (steckt) 2×
- **Treffer:** Keiler 465×, Ball als Flanke 266×, Fuchs 148×, +1 weitere
- **Lösungen:** 33 verschiedene
  - ohne Tritt in der Stelle *(67 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,5 → Höhe 10,7 → Höhe 11,1 *(31 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 11,3 → Höhe 11,9 → heuballen-stapel 131,5 *(24 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,6 → Boden → Höhe 11,6 → Höhe 11,5 *(24 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen-stapel 131,5 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,2 *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,3 → Höhe 12,2 → heuballen-stapel 131,5 → Höhe 10,7 *(11 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,3 → Höhe 12,2 → heuballen-stapel 131,5 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,3 *(7 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 11,6 → Boden → Höhe 11,6 → Höhe 11,5 → heuballen-stapel 131,5 *(5 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,1 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,5 → Höhe 10,7 → Höhe 10,9 *(4 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - heuballen-stapel 131,5 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: Ducken, Springen, Zurück)*
  - Höhe 11,5 → Höhe 10,7 → Höhe 11,1 → heuballen-stapel 131,5 *(3 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 9,9 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,3 → Höhe 11,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 → Höhe 10,7 → Höhe 12,4 → Boden *(2 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 11 → Höhe 11,9 → Boden *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 11 → Boden *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Boden → Höhe 11,8 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,1 → Höhe 11 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,7 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,3 → Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,9 → Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,7 → Höhe 11,7 → Höhe 12,5 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 10,3 → Boden *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 11,3 → Höhe 11,9 → heuballen-stapel 131,5 → Boden *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,5 → Höhe 10,7 → Höhe 10,9 → Boden *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 11,6 → Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 11,6 → Boden → Höhe 11,6 → Höhe 11,5 → heuballen-stapel 131,5 → Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1556× gewählt in 1324 Zellen, 216 Fehlschläge, 333 Versuche bzw. 13 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 713×, dritter Treffer (Tod) 2×
- **Treffer:** Ball als Flanke 12×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(153 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-klein 145 *(17 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,9 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 142,5 → buelte-klein 145 *(16 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden *(13 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 13 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - pfahl 142,5 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Boden → Höhe 13 → Höhe 12,5 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 652× gewählt in 721 Zellen, 715 Fehlschläge, 727 Versuche bzw. 31 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** —

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 8×, Wand (steckt) 1×, Decke (steckt) 1×
- **Treffer:** Ball flach 36×, Fuchs 6×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(166 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Steg oben *(108 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben → Höhe 8,8 *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Steg oben → Höhe 8,8 → Steg oben *(5 Zellen dahinter, Tasten: Schießen, Ducken, Zurück, Springen)*
  - Boden *(1 Zelle dahinter, Tasten: Ducken, Schießen)*
  - Höhe 8,8 *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 268× gewählt in 444 Zellen, 10 Fehlschläge, 664 Versuche bzw. 26 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 30×
- **Treffer:** Fuchs 56×, Ball als Flanke 18×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(125 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - heuballen 162 *(9 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 10 *(9 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 8,8 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - heuballen 162 → Höhe 10 *(6 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,3 *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 → Höhe 10,6 → heuballen 162 *(1 Zelle dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,5 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 108× gewählt in 287 Zellen, 30 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 225×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(134 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Kante 164 *(29 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - seerose 180,5 *(24 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kante 164 → seerose 180,5 *(9 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,4 *(8 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 10 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10 → pfahl 183 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 13 *(2 Zellen dahinter, Tasten: Springen)*
  - pfahl 183 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 440× gewählt in 945 Zellen, 225 Fehlschläge, 79 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Häufung 192–212 (Fuchs 196, Keiler 205)

*Kachel 192–212 · Revier von Fuchs 196 und Keiler 205*

- **Grund:** dritter Treffer (Tod) 193×
- **Treffer:** Keiler 178×, Fuchs 119×, Ball als Flanke 60×, +1 weitere
- **Lösungen:** 20 verschiedene
  - Höhe 10,6 → heuballen-stapel 208,5 *(22 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10 → Höhe 10,3 *(8 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 10,2 → Höhe 11,7 → Höhe 11,4 → Höhe 9,5 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,8 → Höhe 11,7 → heuballen 205 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 → Höhe 10,3 → heuballen-stapel 208,5 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,3 → Höhe 11,4 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → heuballen-stapel 208,5 → Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen)*
  - buelte-gross 194 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,3 → Höhe 11,8 → Höhe 12,6 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,5 → Höhe 10,9 → Höhe 11,6 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 → heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,8 → buelte-gross 194 → Höhe 10,9 → Höhe 11,7 → Boden → heuballen 205 → Boden → heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - heuballen-stapel 208,5 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,8 → Höhe 11,7 → heuballen 205 → heuballen-stapel 208,5 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - ohne Tritt in der Stelle *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,5 → Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,6 → Höhe 12,2 → Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10 → Höhe 10,3 → Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 368× gewählt in 1087 Zellen, 193 Fehlschläge, 2037 Versuche bzw. 80 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 46×, dritter Treffer (Tod) 5×
- **Treffer:** Ball als Flanke 5×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 → pfahl 220,5 → buelte-klein 223 → seerose 225,5 *(5 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - buelte-klein 223 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - pfahl 215,5 → Höhe 12,9 → buelte-klein 223 → seerose 225,5 *(3 Zellen dahinter, Tasten: Springen)*
  - pfahl 215,5 → seerose 225,5 → torfsode 230,5 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - pfahl 215,5 → pfahl 220,5 → buelte-klein 223 → pfahl 228 → torfsode 230,5 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 92× gewählt in 397 Zellen, 51 Fehlschläge, 1435 Versuche bzw. 64 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

> **Datenlage dünn:** 30 Zellen, 0 Ereignisse, 8× gewählt. Was hier steht, ist vorläufig.

- **Grund:** —
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(21 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen-stapel 236,7 *(4 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 8× gewählt in 30 Zellen, 0 Fehlschläge, 56 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

> **Datenlage dünn:** 47 Zellen, 4 Ereignisse, 8× gewählt. Was hier steht, ist vorläufig.

- **Grund:** dritter Treffer (Tod) 2×
- **Treffer:** Fuchs 1×, Ball flach 1×
- **Lösungen:** 2 verschiedene
  - Steg oben *(26 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - ohne Tritt in der Stelle *(8 Zellen dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken; verzichtbar: Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 8× gewählt in 47 Zellen, 2 Fehlschläge, 243 Versuche bzw. 13 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 26×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - torflore 258,4 → seerose 270 → torfsode 276 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - torflore 258,4 *(2 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → buelte-gross 267 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 36× gewählt in 120 Zellen, 26 Fehlschläge, 333 Versuche bzw. 19 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 262–264 LASCH 700 ms · 264,77–267 GUT 342 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
- **Veränderung:** —

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-19T14:22:44","versuche":11004,"beispiel":false,"bestwert":295.6,"stellen":{"kanal-15-24":{"durch":true,"loesungen":9,"fehlschlaege":59,"gewaehlt":176},"haeufung-28-32":{"durch":true,"loesungen":8,"fehlschlaege":17,"gewaehlt":280},"kanal-36-41":{"durch":true,"loesungen":17,"fehlschlaege":185,"gewaehlt":352},"haeufung-40-44":{"durch":true,"loesungen":16,"fehlschlaege":112,"gewaehlt":200},"kanal-56-77":{"durch":true,"loesungen":11,"fehlschlaege":547,"gewaehlt":1080},"kante-82":{"durch":true,"loesungen":8,"fehlschlaege":1,"gewaehlt":192},"haeufung-84-88":{"durch":true,"loesungen":6,"fehlschlaege":19,"gewaehlt":136},"kanal-95-113":{"durch":true,"loesungen":21,"fehlschlaege":40,"gewaehlt":1396},"haeufung-124-136":{"durch":true,"loesungen":33,"fehlschlaege":216,"gewaehlt":1556},"kanal-140-148":{"durch":true,"loesungen":9,"fehlschlaege":715,"gewaehlt":652},"steg-155-161":{"durch":true,"loesungen":6,"fehlschlaege":10,"gewaehlt":268},"kante-164":{"durch":true,"loesungen":9,"fehlschlaege":30,"gewaehlt":108},"kanal-178-186":{"durch":true,"loesungen":9,"fehlschlaege":225,"gewaehlt":440},"haeufung-192-212":{"durch":true,"loesungen":20,"fehlschlaege":193,"gewaehlt":368},"kanal-214-232":{"durch":true,"loesungen":6,"fehlschlaege":51,"gewaehlt":92},"kante-240":{"durch":true,"loesungen":2,"fehlschlaege":0,"gewaehlt":8},"steg-247-252":{"durch":true,"loesungen":2,"fehlschlaege":2,"gewaehlt":8},"kanal-262-278":{"durch":true,"loesungen":4,"fehlschlaege":26,"gewaehlt":36}}}
-->
