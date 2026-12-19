# Erkenntnisse des Lerners: probe · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-durchkommer.json`, Stand des Archivs 2026-12-19T21:47:06 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 491,56** (Zelle `482|24|l|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 64 (Tor braucht 38, dazu 8 getretene Bälle — hier 11) — Zielweg 4423 Bilder = 73,7 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 3304 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 452–470 (1,02) · 2. Kanal 140–148 (0,99) · 3. Häufung 204–212 (Fuchs 196, Keiler 205) (0,9) |
| Für ein Kind am schwersten (A6) | 1. Kanal 15–24 (Erw. 88 % · Kind 68 %) · 2. Kanal 214–232 (Erw. 89 % · Kind 74 %) · 3. Kanal 262–278 (Erw. 98 % · Kind 76 %) — beste gemessene Lösung, σ sind Annahmen |
| Sitzungen | 1: #1 frisch, 7192 Versuche in 3 min |
| Stichproben „geladen = am Stück" | 2 gut, 0 schlecht |
| Umfang | 7192 Versuche, 8463 Zellen, 3907 Ereignisse plus 2573 verdichtete |
| Seit dem letzten Bericht | nicht vergleichbar (Archiv neu begonnen) |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **38 im Pokal** und **8 getretenen Bällen** auf (`GRENZEN` in `level-probe.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 474): 211 Zellen, nach Stufe 4: 147, 5: 64 — 147 davon mit geschlossenem Tor (weiteste bei 490,85): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (108 Archivzellen auf dem Weg, 4423 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 13,4 | 84 | 0 → 1 | 0 |
| 31,8 | 270 | 1 → 0 | 1 |
| 33,4 | 282 | 0 → 4 | 1 |
| 35,2 | 330 | 4 → 9 | 1 |
| 72 | 624 | 9 → 13 | 1 |
| 88,8 | 882 | 13 → 12 | 2 |
| 147,7 | 1398 | 12 → 20 | 2 |
| 196,2 | 1878 | 20 → 34 | 2 |
| 210,8 | 2004 | 34 → 37 | 2 |
| 266,3 | 2484 | 37 → 41 | 2 |
| 296,9 | 2760 | 41 → 43 | 2 |
| 317,6 | 2916 | 43 → 44 | 2 |
| 370,6 | 3330 | 44 → 48 | 2 |
| 402,9 | 3630 | 48 → 52 | 2 |
| 424 | 3816 | 52 → 53 | 2 |
| 426,8 | 3840 | 53 → 54 | 2 |
| 433,5 | 3906 | 54 → 55 | 2 |
| 450 | 4038 | 55 → 60 | 2 |
| 455,9 | 4080 | 60 → 61 | 2 |
| 482,4 | 4362 | 61 → 64 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 21× | 5 | **0,33** (21 in 64) | GUT 150 ms · Erw. 88 % · Kind 68 % (Lücke: GUT 317 ms) | — |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 36× | 10 | **0,65** (39 in 60) | KEINE HUERDE · Erw. 100 % · Kind 100 % (Lücke: keine Hürde) | — |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 145× | 5 | **0,64** (145 in 228) | LASCH ≥400 ms · Erw. 100 % · Kind 89 % (Lücke: LASCH 417 ms) | — |
| Kante bei 82 | 79–82,5 | ja | — | 2 | **0** (0 in 24) | LASCH ≥400 ms · Erw. 100 % · Kind 100 % | — |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 8× | 16 | **0,03** (8 in 300) | KEINE HUERDE · Erw. 100 % · Kind 100 % (Lücke: keine Hürde) | — |
| Häufung 128–132 (Fuchs 125, Keiler 133) | 128–132 | ja | dritter Treffer (Tod) 44× | 17 | **0,38** (44 in 116) | KEINE HUERDE · Erw. 100 % · Kind 100 % | — |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 154× | 6 | **0,99** (154 in 156) | GUT 167 ms · Erw. 84 % · Kind 86 % (Lücke: GUT 183 ms) | — |
| Niedriger Steg 155–161 | 154–161 | ja | dritter Treffer (Tod) 15× | 3 | **0,28** (18 in 64) | LASCH ≥400 ms · Erw. 100 % · Kind 100 % | — |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 14× | 5 | **0,16** (14 in 88) | KEINE HUERDE · Erw. 100 % · Kind 100 % | — |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 95× | 7 | **0,49** (95 in 192) | LASCH ≥400 ms · Erw. 100 % · Kind 99 % (Lücke: LASCH 650 ms) | — |
| Häufung 196–200 (Fuchs 196, Keiler 205) | 196–200 | ja | dritter Treffer (Tod) 39× | 7 | **0,7** (39 in 56) | — | neu |
| Häufung 204–212 (Fuchs 196, Keiler 205) | 204–212 | ja | dritter Treffer (Tod) 86× | 8 | **0,9** (86 in 96) | — | neu |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 88× | 6 | **0,48** (112 in 232) | GUT 133 ms · Erw. 89 % · Kind 74 % (Lücke: GUT 317 ms) | — |
| Kante bei 240 | 237–240,5 | ja | Wand (steckt) 2× | 1 | **0,04** (2 in 52) | LASCH ≥400 ms · Erw. 100 % · Kind 100 % | — |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 44× | 7 | **0,65** (44 in 68) | GUT 217 ms · Erw. 99 % · Kind 91 % | — |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 171× | 3 | **0,65** (171 in 264) | GUT 317 ms · Erw. 98 % · Kind 76 % (Lücke: GUT 267 ms) | — |
| Kanal 292–331 | 290,5–331 | ja | ins Wasser (Tod) 592× | 1 | **0,81** (592 in 732) | — | neu |
| Kante bei 340 | 337–340,5 | ja | Wand (steckt) 1× | 3 | **0,01** (1 in 84) | — | neu |
| Kante bei 348 | 345–348,5 | ja | dritter Treffer (Tod) 8× | 2 | **0,2** (8 in 40) | — | neu |
| Häufung 348–352 (Fuchs 355) | 348–352 | ja | dritter Treffer (Tod) 32× | 3 | **0,8** (32 in 40) | — | neu |
| Niedriger Steg 362–368 | 361–368 | ja | dritter Treffer (Tod) 1× | 4 | **0,01** (1 in 120) | — | neu |
| Kante bei 374 | 371–374,5 | ja | dritter Treffer (Tod) 7× | 2 | **0,06** (8 in 144) | — | neu |
| Kante bei 379 | 376–379,5 | ja | — | 3 | **0** (0 in 52) | — | neu |
| Kante bei 384 | 381–384,5 | ja | dritter Treffer (Tod) 12× | 2 | **0,25** (12 in 48) | — | neu |
| Kanal 410–428 | 408,5–428 | ja | ins Wasser (Tod) 226× | 5 | **0,75** (226 in 300) | — | neu |
| Niedriger Steg 436–441 | 435–441 | ja | Wand (steckt) 3× | 2 | **0,04** (5 in 132) | — | neu |
| Häufung 448–452 (Fuchs 450,2) | 448–452 | ja | dritter Treffer (Tod) 91× | 6 | **0,67** (91 in 136) | — | neu |
| Kanal 452–470 | 450,5–470 | ja | ins Wasser (Tod) 383× | 3 | **1,02** (383 in 376) | — | neu |
| Häufung 476–480 (Keiler 478) | 476–480 | ja | dritter Treffer (Tod) 27× | 3 | **1,13** (27 in 24) | — | neu |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 21×
- **Treffer:** Ball flach 1×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(17 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - dalben 16,3 → Höhe 11,8 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - dalben 16,3 *(2 Zellen dahinter, Tasten: Springen)*
  - dalben 16,3 → Höhe 11,8 → pfahl 21,5 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 64× gewählt in 87 Zellen, 21 Fehlschläge, 23 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „ohne Tritt in der Stelle" (geglättet) — Fenster GUT 150 ms (Druck J bei Bild 67), Erw. 88 % · Kind 68 %
  - Zielweg: Fenster SEHR ENG 17 ms (Richtung R→stehen bei Bild 108), Erw. 44 % · Kind 36 %; Kind scheitert meist tot bei 18 (43×), tot bei 23 (38×) · geglättet (8 Tasten weg): ENG 100 ms, Erw. 90 % · Kind 65 %; Kind scheitert meist tot bei 18 (29×), tot bei 15 (26×)
  - dalben 16,3: Fenster GUT 167 ms (Druck J bei Bild 65), Erw. 93 % · Kind 55 %; Kind scheitert meist tot bei 18 (41×), tot bei 15 (26×) · geglättet (3 Tasten weg): GUT 167 ms, Erw. 92 % · Kind 64 %; Kind scheitert meist tot bei 18 (32×), tot bei 15 (26×)
  - dalben 16,3 → pfahl 21,5: Fenster GUT 167 ms (Druck J bei Bild 65), Erw. 92 % · Kind 63 %; Kind scheitert meist tot bei 18 (42×), tot bei 15 (22×) · geglättet (3 Tasten weg): ENG 100 ms, Erw. 89 % · Kind 63 %; Kind scheitert meist tot bei 18 (36×), tot bei 15 (27×)
  - ohne Tritt in der Stelle: Fenster ENG 100 ms (Richtung R→L bei Bild 132), Erw. 84 % · Kind 64 %; Kind scheitert meist tot bei 15 (27×), tot bei 18 (19×) · geglättet (3 Tasten weg): GUT 150 ms, Erw. 88 % · Kind 68 %; Kind scheitert meist tot bei 15 (27×), tot bei 18 (21×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** —

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 36×, dritter Treffer (Tod) 3×
- **Treffer:** Fuchs 9×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(40 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,1 → Höhe 12,4 *(12 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,4 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,5 → torfsode 38,3 → Höhe 13 *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 13 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,5 → Höhe 10,5 → torfsode 38,3 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - torfsode 38,3 *(1 Zelle dahinter, Tasten: nur laufen)*
  - torf-3 30,4 → Höhe 10,2 → Höhe 10,9 *(1 Zelle dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 60× gewählt in 183 Zellen, 39 Fehlschläge, 65 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „ohne Tritt in der Stelle" (geglättet) — Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Loslassen S bei Bild 380), Erw. 100 % · Kind 99 %; Kind scheitert meist tot bei 40 (2×) · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 331), Erw. 100 % · Kind 99 %; Kind scheitert meist tot bei 40 (2×) · geglättet (2 Tasten weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - torf-3 30,4: Fenster LASCH ≥400 ms (Druck J bei Bild 337), Erw. 100 % · Kind 100 % · geglättet (1 Taste weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - torfsode 38,3: Fenster LASCH ≥400 ms (Loslassen S bei Bild 380), Erw. 100 % · Kind 100 % · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** —

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 145×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(36 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Kahn *(13 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Klappbruecke → Kahn *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(4 Zellen dahinter, Tasten: Springen)*
  - Klappbruecke *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 228× gewählt in 533 Zellen, 145 Fehlschläge, 102 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „seerose 63 → Kahn" — Fenster LASCH ≥400 ms (Druck J bei Bild 548), Erw. 100 % · Kind 89 %
  - Zielweg: Fenster SEHR ENG 50 ms (Druck J bei Bild 506), Erw. 84 % · Kind 67 %; Kind scheitert meist tot bei 76 (21×), tot bei 66 (14×) · geglättet (10 Tasten weg): LASCH ≥400 ms, Erw. 94 % · Kind 74 %; Kind scheitert meist tot bei 65 (50×), tot bei 62 (2×)
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 452), Erw. 96 % · Kind 78 %; Kind scheitert meist tot bei 65 (31×), tot bei 56 (11×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 98 % · Kind 80 %; Kind scheitert meist tot bei 65 (40×), tot bei 76 (1×)
  - Kahn: Fenster GUT 200 ms (Richtung R→L bei Bild 607), Erw. 62 % · Kind 40 %; Kind scheitert meist tot bei 75 (46×), tot bei 65 (37×) · geglättet (2 Tasten weg): GUT 200 ms, Erw. 70 % · Kind 52 %; Kind scheitert meist tot bei 75 (41×), tot bei 65 (30×)
  - seerose 63 → Kahn: Fenster LASCH ≥400 ms (Druck J bei Bild 548), Erw. 100 % · Kind 89 %; Kind scheitert meist tot bei 76 (11×), tot bei 65 (11×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 97 % · Kind 83 %; Kind scheitert meist tot bei 65 (31×), tot bei 76 (3×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 73,77–76 LASCH 417 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** —
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(62 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 11,4 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 24× gewählt in 66 Zellen, 0 Fehlschläge, 11 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" — Fenster LASCH ≥400 ms (Loslassen J bei Bild 791), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Loslassen J bei Bild 791), Erw. 100 % · Kind 100 % · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 653), Erw. 100 % · Kind 100 %
  - torf-1 78,5: Fenster LASCH ≥400 ms (Loslassen S bei Bild 655), Erw. 100 % · Kind 96 %; Kind scheitert meist hängt bei 81 (8×) · geglättet (2 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %; Kind scheitert meist hängt bei 81 (1×)
  - Höhe 10: Fenster LASCH ≥400 ms (Druck S bei Bild 636), Erw. 100 % · Kind 94 %; Kind scheitert meist hängt bei 81 (13×) · geglättet (5 Tasten weg): LASCH ≥400 ms, Erw. 99 % · Kind 89 %; Kind scheitert meist hängt bei 81 (23×)
- **Veränderung:** —

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 8×
- **Lösungen:** 16 verschiedene
  - Kante 82 → Höhe 10 → bohlen-kurz 97 → bohlen-kurz 102,5 → bohlen-kurz 108 *(20 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - ohne Tritt in der Stelle *(16 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 9,9 → bohlen-kurz 108 *(16 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 → bohlen-kurz 102,5 → bohlen-kurz 108 *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 9,9 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Kante 82 → Höhe 10 → bohlen-kurz 97 → Höhe 10,2 → bohlen-kurz 108 *(6 Zellen dahinter, Tasten: Springen)*
  - Kante 82 → Höhe 10 → bohlen-kurz 97 → bohlen-kurz 102,5 *(4 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 9,5 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - bohlen-kurz 97 → Höhe 11,9 → buelte-klein 101,5 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 10 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 → Höhe 10,5 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - bohlen-kurz 97 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,3 → Höhe 11,6 → buelte-klein 101,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 9,4 → buelte-klein 101,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 300× gewählt in 775 Zellen, 8 Fehlschläge, 118 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" (geglättet) — Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Druck J bei Bild 945), Erw. 91 % · Kind 92 %; Kind scheitert meist hängt bei 110 (16×) · geglättet (4 Tasten weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 833), Erw. 100 % · Kind 100 %; Kind scheitert meist hängt bei 107 (1×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %; Kind scheitert meist hängt bei 107 (1×)
  - Höhe 10 → Höhe 10,4 → bohlen-kurz 102,5 → Höhe 11,1: Fenster LASCH ≥400 ms (Druck J bei Bild 817), Erw. 98 % · Kind 92 %; Kind scheitert meist hängt bei 107 (14×), hängt bei 102 (3×) · geglättet (7 Tasten weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1: Fenster LASCH ≥400 ms (Loslassen S bei Bild 827), Erw. 100 % · Kind 95 %; Kind scheitert meist hängt bei 107 (10×) · geglättet (8 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** —

### Häufung 128–132 (Fuchs 125, Keiler 133)

*Kachel 128–132 · Revier von Fuchs 125 und Keiler 133*

- **Grund:** dritter Treffer (Tod) 44×
- **Treffer:** Keiler 76×, Fuchs 31×, Ball als Flanke 19×
- **Lösungen:** 17 verschiedene
  - ohne Tritt in der Stelle *(55 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10,1 *(21 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(6 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - heuballen-stapel 131,5 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,1 → heuballen-stapel 131,5 *(5 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,7 *(3 Zellen dahinter, Tasten: Ducken, Schießen)*
  - Höhe 10,2 *(3 Zellen dahinter, Tasten: Springen)*
  - heuballen 127 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,5 → Höhe 12 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 10,3 *(1 Zelle dahinter, Tasten: Springen)*
  - heuballen 127 → Höhe 9,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - heuballen 127 → Höhe 12,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Boden → Höhe 12,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,9 → Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 116× gewählt in 212 Zellen, 44 Fehlschläge, 124 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „heuballen-stapel 131,5" — Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Druck J bei Bild 1198), Erw. 98 % · Kind 96 %; Kind scheitert meist hängt bei 130 (3×), hängt bei 126 (2×) · geglättet (7 Tasten weg): LASCH ≥400 ms, Erw. 96 % · Kind 71 %; Kind scheitert meist tot bei 131 (58×)
  - ohne Tritt in der Stelle: Fenster GUT 183 ms (Druck J bei Bild 1082), Erw. 91 % · Kind 78 %; Kind scheitert meist tot bei 129 (23×), tot bei 131 (22×) · geglättet (1 Taste weg): GUT 183 ms, Erw. 92 % · Kind 75 %; Kind scheitert meist tot bei 129 (26×), tot bei 131 (25×)
  - heuballen-stapel 131,5: Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Höhe 9,5: Fenster SEHR ENG 33 ms (Loslassen J bei Bild 1209), Erw. 64 % · Kind 36 %; Kind scheitert meist hängt bei 131 (80×), hängt bei 125 (48×)
- **Veränderung:** —

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 154×
- **Treffer:** Ball als Flanke 2×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(39 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(12 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - buelte-klein 145 *(7 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - pfahl 142,5 *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 12,9 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 156× gewählt in 237 Zellen, 154 Fehlschläge, 14 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „buelte-klein 145" — Fenster GUT 167 ms (Druck J bei Bild 1364), Erw. 84 % · Kind 86 %
  - Zielweg: Fenster ENG 117 ms (Richtung R→L bei Bild 1387), Erw. 42 % · Kind 27 %; Kind scheitert meist tot bei 144 (92×), tot bei 147 (20×)
  - ohne Tritt in der Stelle: Fenster GUT 200 ms (Druck J bei Bild 1271), Erw. 97 % · Kind 71 %; Kind scheitert meist tot bei 147 (21×), tot bei 144 (15×) · geglättet (1 Taste weg): GUT 200 ms, Erw. 98 % · Kind 73 %; Kind scheitert meist tot bei 147 (19×), tot bei 140 (15×)
  - Höhe 12,3: Fenster ENG 67 ms (Loslassen J bei Bild 1362), Erw. 52 % · Kind 45 %; Kind scheitert meist tot bei 144 (68×), tot bei 147 (29×) · geglättet (2 Tasten weg): GUT 133 ms, Erw. 71 % · Kind 56 %; Kind scheitert meist tot bei 144 (55×), tot bei 142 (23×)
  - buelte-klein 145: Fenster GUT 167 ms (Druck J bei Bild 1364), Erw. 84 % · Kind 86 %; Kind scheitert meist tot bei 144 (21×), tot bei 141 (3×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** —

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 15×, Wand (steckt) 3×
- **Treffer:** Fuchs 8×, Ball flach 7×
- **Lösungen:** 3 verschiedene
  - Steg oben *(40 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(29 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 64× gewählt in 102 Zellen, 18 Fehlschläge, 164 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" — Fenster LASCH ≥400 ms (Druck J bei Bild 1459), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Druck J bei Bild 1459), Erw. 100 % · Kind 100 % · geglättet (2 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 1366), Erw. 99 % · Kind 84 %; Kind scheitert meist hängt bei 154 (33×) · geglättet (2 Tasten weg): LASCH ≥400 ms, Erw. 98 % · Kind 84 %; Kind scheitert meist hängt bei 154 (33×)
  - Steg oben: Fenster LASCH ≥400 ms (Druck J bei Bild 1366), Erw. 99 % · Kind 83 %; Kind scheitert meist hängt bei 153 (34×) · geglättet (3 Tasten weg): GUT 383 ms, Erw. 94 % · Kind 73 %; Kind scheitert meist hängt bei 153 (55×)
  - Boden: Fenster LASCH ≥400 ms (Druck D bei Bild 1416), Erw. 100 % · Kind 97 %; Kind scheitert meist hängt bei 154 (6×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 97 %; Kind scheitert meist hängt bei 154 (6×)
- **Veränderung:** —

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 14×
- **Treffer:** Fuchs 14×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(31 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 8,8 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,5 → Höhe 10,8 → heuballen 162 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,5 → Höhe 10,1 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 8,8 → Höhe 12,3 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 88× gewählt in 77 Zellen, 14 Fehlschläge, 134 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „ohne Tritt in der Stelle" (geglättet) — Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Druck J bei Bild 1510), Erw. 100 % · Kind 99 %; Kind scheitert meist hängt bei 163 (3×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 1423), Erw. 100 % · Kind 100 % · geglättet (2 Tasten weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - Höhe 10,1: Fenster LASCH ≥400 ms (Druck J bei Bild 1465), Erw. 90 % · Kind 76 %; Kind scheitert meist hängt bei 163 (49×) · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 77 % · Kind 67 %; Kind scheitert meist hängt bei 163 (66×)
  - Höhe 8,8: Fenster LASCH ≥400 ms (Druck J bei Bild 1492), Erw. 96 % · Kind 84 %; Kind scheitert meist hängt bei 163 (33×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 93 % · Kind 88 %; Kind scheitert meist hängt bei 163 (25×)
- **Veränderung:** —

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 95×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(18 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - seerose 180,5 *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 *(6 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - pfahl 183 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Kante 164 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 *(2 Zellen dahinter, Tasten: Springen)*
  - seerose 180,5 → pfahl 183 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 192× gewählt in 172 Zellen, 95 Fehlschläge, 79 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Kante 164 → Höhe 10" — Fenster LASCH ≥400 ms (Druck J bei Bild 1795), Erw. 100 % · Kind 99 %
  - Zielweg: Fenster ENG 67 ms (Loslassen J bei Bild 1638), Erw. 78 % · Kind 67 %; Kind scheitert meist tot bei 185 (53×), tot bei 184 (14×) · geglättet (3 Tasten weg): SEHR ENG 33 ms, Erw. 42 % · Kind 43 %; Kind scheitert meist tot bei 185 (108×), tot bei 184 (7×)
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 1534), Erw. 79 % · Kind 63 %; Kind scheitert meist tot bei 185 (57×), hängt bei 182 (10×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 82 % · Kind 82 %; Kind scheitert meist tot bei 185 (36×), hängt bei 182 (1×)
  - Kante 164 → Höhe 10: Fenster LASCH ≥400 ms (Druck J bei Bild 1795), Erw. 100 % · Kind 99 %; Kind scheitert meist tot bei 185 (2×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 100 % · Kind 98 %; Kind scheitert meist tot bei 185 (5×)
  - seerose 180,5: Fenster LASCH ≥400 ms (Druck J bei Bild 1534), Erw. 93 % · Kind 74 %; Kind scheitert meist tot bei 185 (34×), tot bei 184 (13×) · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 82 % · Kind 72 %; Kind scheitert meist tot bei 185 (41×), tot bei 184 (16×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Häufung 196–200 (Fuchs 196, Keiler 205)

*Kachel 196–200 · Revier von Fuchs 196 und Keiler 205*

- **Grund:** dritter Treffer (Tod) 39×
- **Treffer:** Fuchs 29×, Ball flach 10×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(32 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,7 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 11,9 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 56× gewählt in 64 Zellen, 39 Fehlschläge, 179 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 204–212 (Fuchs 196, Keiler 205)

*Kachel 204–212 · Revier von Fuchs 196 und Keiler 205*

- **Grund:** dritter Treffer (Tod) 86×
- **Treffer:** Keiler 84×, Ball als Flanke 2×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(16 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,1 → Höhe 12,2 → heuballen-stapel 208,5 *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 9,8 *(6 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,1 → Höhe 12,2 → heuballen-stapel 208,5 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,1 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 96× gewählt in 102 Zellen, 86 Fehlschläge, 127 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 88×, dritter Treffer (Tod) 24×
- **Treffer:** Ball als Flanke 24×
- **Lösungen:** 6 verschiedene
  - pfahl 215,5 *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-klein 223 → seerose 225,5 *(6 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - ohne Tritt in der Stelle *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 218 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - pfahl 215,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 228 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 232× gewählt in 187 Zellen, 112 Fehlschläge, 121 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „ohne Tritt in der Stelle" — Fenster GUT 133 ms (Druck J bei Bild 1927), Erw. 89 % · Kind 74 %
  - Zielweg: Fenster SEHR ENG 50 ms (Druck J bei Bild 1924), Erw. 48 % · Kind 43 %; Kind scheitert meist tot bei 225 (69×), tot bei 224 (25×) · geglättet (1 Taste weg): SEHR ENG 50 ms, Erw. 56 % · Kind 46 %; Kind scheitert meist tot bei 225 (74×), tot bei 224 (23×)
  - ohne Tritt in der Stelle: Fenster GUT 133 ms (Druck J bei Bild 1927), Erw. 89 % · Kind 74 %; Kind scheitert meist tot bei 225 (11×), tot bei 224 (11×) · geglättet (3 Tasten weg): GUT 133 ms, Erw. 88 % · Kind 70 %; Kind scheitert meist tot bei 225 (23×), hängt bei 227 (13×)
  - pfahl 215,5: Fenster GUT 133 ms (Loslassen J bei Bild 1891), Erw. 54 % · Kind 36 %; Kind scheitert meist tot bei 215 (50×), tot bei 217 (32×) · geglättet (2 Tasten weg): GUT 133 ms, Erw. 62 % · Kind 36 %; Kind scheitert meist tot bei 215 (36×), tot bei 217 (36×)
  - pfahl 215,5 → seerose 218 → seerose 225,5: Fenster ENG 100 ms (Loslassen J bei Bild 2048), Erw. 57 % · Kind 35 %; Kind scheitert meist tot bei 215 (83×), tot bei 217 (23×) · geglättet (4 Tasten weg): ENG 100 ms, Erw. 56 % · Kind 31 %; Kind scheitert meist tot bei 215 (103×), tot bei 225 (18×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** —

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 2×
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(22 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 52× gewählt in 36 Zellen, 2 Fehlschläge, 168 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Höhe 8,8" (geglättet) — Fenster LASCH ≥400 ms (Loslassen J bei Bild 2147), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster GUT 317 ms (Druck J bei Bild 2118), Erw. 87 % · Kind 57 %; Kind scheitert meist hängt bei 239 (86×) · geglättet (1 Taste weg): GUT 317 ms, Erw. 88 % · Kind 62 %; Kind scheitert meist hängt bei 239 (76×)
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Loslassen S bei Bild 2051), Erw. 100 % · Kind 93 %; Kind scheitert meist hängt bei 239 (15×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 100 % · Kind 93 %; Kind scheitert meist hängt bei 239 (15×)
  - Höhe 8,8: Fenster LASCH ≥400 ms (Loslassen J bei Bild 2147), Erw. 80 % · Kind 67 %; Kind scheitert meist hängt bei 239 (67×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - heuballen-stapel 236,7: Fenster GUT 233 ms (Loslassen J bei Bild 2270), Erw. 81 % · Kind 61 %; Kind scheitert meist hängt bei 239 (78×), hängt bei 236 (1×) · geglättet (1 Taste weg): GUT 233 ms, Erw. 62 % · Kind 48 %; Kind scheitert meist hängt bei 239 (105×)
- **Veränderung:** —

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 44×
- **Treffer:** Ball flach 29×, Fuchs 15×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(29 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 7,1 *(12 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - Höhe 8,8 → Höhe 7,4 → Höhe 7,2 → Höhe 7,7 *(8 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 8,8 → Höhe 7,4 → Höhe 7,2 → Höhe 7,7 → Steg oben *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 8,8 → Höhe 7,4 → Höhe 7,2 *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 8,8 → Höhe 7,4 → Höhe 7,2 → Steg oben *(2 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 8,3 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 68× gewählt in 68 Zellen, 44 Fehlschläge, 81 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Boden" — Fenster GUT 217 ms (Druck S bei Bild 2439), Erw. 99 % · Kind 91 %
  - Zielweg: Fenster LASCH ≥400 ms (Loslassen D bei Bild 2217), Erw. 99 % · Kind 87 %; Kind scheitert meist hängt bei 246 (27×) · geglättet (2 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 81 %; Kind scheitert meist hängt bei 246 (38×)
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 2128), Erw. 82 % · Kind 67 %; Kind scheitert meist tot bei 249 (48×), hängt bei 246 (10×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 83 % · Kind 70 %; Kind scheitert meist hängt bei 246 (58×), tot bei 250 (3×)
  - Steg oben: Fenster ENG 83 ms (Loslassen J bei Bild 2190), Erw. 81 % · Kind 71 %; Kind scheitert meist hängt bei 246 (37×), tot bei 250 (18×) · geglättet (4 Tasten weg): GUT 150 ms, Erw. 74 % · Kind 56 %; Kind scheitert meist hängt bei 246 (44×), tot bei 250 (41×)
  - Boden: Fenster GUT 217 ms (Druck S bei Bild 2439), Erw. 99 % · Kind 91 %; Kind scheitert meist hängt bei 246 (19×) · geglättet (4 Tasten weg): GUT 217 ms, Erw. 100 % · Kind 85 %; Kind scheitert meist hängt bei 246 (30×)
- **Veränderung:** —

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 171×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(17 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - buelte-gross 267 → Höhe 12,5 *(4 Zellen dahinter, Tasten: Ducken, Schießen, Springen)*
  - buelte-gross 267 → Höhe 12,5 → torfsode 276 *(3 Zellen dahinter, Tasten: Ducken, Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Schießen; verzichtbar: Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 264× gewählt in 177 Zellen, 171 Fehlschläge, 125 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" (geglättet) — Fenster GUT 317 ms (Druck J bei Bild 2365), Erw. 98 % · Kind 76 %
  - Zielweg: Fenster GUT 250 ms (Druck J bei Bild 2419), Erw. 71 % · Kind 72 %; Kind scheitert meist tot bei 272 (42×), tot bei 266 (10×) · geglättet (5 Tasten weg): GUT 317 ms, Erw. 98 % · Kind 76 %; Kind scheitert meist tot bei 272 (37×), tot bei 266 (12×)
  - ohne Tritt in der Stelle: Fenster SEHR ENG 0 ms (Druck J bei Bild 2455), Erw. 26 % · Kind 21 %; Kind scheitert meist tot bei 266 (55×), tot bei 272 (33×) · geglättet (1 Taste weg): SEHR ENG 0 ms, Erw. 20 % · Kind 26 %; Kind scheitert meist tot bei 266 (45×), tot bei 275 (31×)
  - torflore 258,4 → seerose 270: Fenster GUT 167 ms (Richtung R→stehen bei Bild 2559), Erw. 76 % · Kind 48 %; Kind scheitert meist tot bei 275 (44×), tot bei 272 (32×) · geglättet (4 Tasten weg): ENG 117 ms, Erw. 72 % · Kind 51 %; Kind scheitert meist tot bei 275 (46×), tot bei 272 (22×)
  - torflore 258,4 → seerose 270 → torfsode 276: Fenster GUT 167 ms (Richtung R→stehen bei Bild 2559), Erw. 77 % · Kind 55 %; Kind scheitert meist tot bei 275 (41×), tot bei 272 (23×) · geglättet (3 Tasten weg): ENG 117 ms, Erw. 69 % · Kind 44 %; Kind scheitert meist tot bei 275 (55×), tot bei 272 (21×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 262–264 LASCH 700 ms · 264,77–267 GUT 342 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
- **Veränderung:** —

### Kanal 292–331

*Kachel 290,5–331 · 39 Kacheln Wasser, 1 Tritt (buelte-gross)*

- **Grund:** ins Wasser (Tod) 592×
- **Lösungen:** eine — nur ein Weg bekannt
  - Kahn *(24 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 732× gewählt in 318 Zellen, 592 Fehlschläge, 1158 Versuche bzw. 21 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 340

*Kachel 337–340,5 · 3 Kacheln hoch*

- **Grund:** Wand (steckt) 1×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(18 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(4 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 84× gewählt in 32 Zellen, 1 Fehlschläge, 88 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 348

*Kachel 345–348,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 8×
- **Treffer:** Ball flach 8×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(15 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 7 *(7 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück; verzichtbar: Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 40× gewählt in 28 Zellen, 8 Fehlschläge, 109 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 348–352 (Fuchs 355)

*Kachel 348–352 · Revier von Fuchs 355*

- **Grund:** dritter Treffer (Tod) 32×
- **Treffer:** Ball flach 32×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(27 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 6 *(2 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Kante 348 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 40× gewählt in 29 Zellen, 32 Fehlschläge, 23 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 362–368

*Kachel 361–368 · unten nur geduckt (Unterkante 9,5), oben begehbar (7)*

- **Grund:** dritter Treffer (Tod) 1×
- **Treffer:** Ball flach 1×
- **Lösungen:** 4 verschiedene
  - Steg oben *(55 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(53 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(1 Zelle dahinter, Tasten: Schießen)*
  - Steg oben → Boden *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Schießen; verzichtbar: Springen, Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 120× gewählt in 122 Zellen, 1 Fehlschläge, 64 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 374

*Kachel 371–374,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 7×, Wand (steckt) 1×
- **Treffer:** Fuchs 7×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(51 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 144× gewählt in 104 Zellen, 8 Fehlschläge, 54 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 379

*Kachel 376–379,5 · 3 Kacheln hoch*

- **Grund:** —
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(32 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Kante 374 *(9 Zellen dahinter, Tasten: Springen, Zurück)*
  - heuballen 377,2 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 52× gewählt in 56 Zellen, 0 Fehlschläge, 77 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 384

*Kachel 381–384,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 12×
- **Treffer:** Ball flach 12×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(29 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen 381,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 48× gewählt in 51 Zellen, 12 Fehlschläge, 26 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 410–428

*Kachel 408,5–428 · 18 Kacheln Wasser, 2 Tritte (pfahl, torfsode)*

- **Grund:** ins Wasser (Tod) 226×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(31 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,9 → torfsode 425 *(8 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - torfsode 425 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 → torfsode 425 → Höhe 13 *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - torfsode 425 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 300× gewählt in 350 Zellen, 226 Fehlschläge, 419 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 436–441

*Kachel 435–441 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Wand (steckt) 3×, Decke (steckt) 2×
- **Lösungen:** 2 verschiedene
  - ohne Tritt in der Stelle *(41 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben *(30 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 132× gewählt in 111 Zellen, 5 Fehlschläge, 190 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 448–452 (Fuchs 450,2)

*Kachel 448–452 · Revier von Fuchs 450,2*

- **Grund:** dritter Treffer (Tod) 91×
- **Treffer:** Ball flach 47×, Fuchs 44×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(47 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 11,2 *(7 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden *(6 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,2 → Höhe 11,8 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,3 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 136× gewählt in 109 Zellen, 91 Fehlschläge, 67 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 452–470

*Kachel 450,5–470 · 18 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 383×
- **Lösungen:** 3 verschiedene
  - Kahn *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(12 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden → Kahn *(3 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 376× gewählt in 330 Zellen, 383 Fehlschläge, 728 Versuche bzw. 13 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 476–480 (Keiler 478)

*Kachel 476–480 · Revier von Keiler 478*

- **Grund:** dritter Treffer (Tod) 27×
- **Treffer:** Keiler 26×, Ball als Flanke 1×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(32 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 12 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 24× gewählt in 50 Zellen, 27 Fehlschläge, 440 Versuche bzw. 7 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Spielraum: Abgleich mit dem Lückenbericht

**Methodenprobe** = die feste Folge des Lückenberichts, mit dem Fenster von A6 gemessen (in Klammern ±21 Bilder wie dort). Stimmt sie, misst A6 dasselbe. **Zielweg** = der Sprung des Lerners über diese Lücke — eine andere Lösung, ein Unterschied dort ist ein Befund über die Lösung, nicht über die Messung.

**Nachbau** = die Rechnung des Lückenberichts selbst (1/120-s-Raster, längstes Stück irgendwo) auf dem heutigen Spiel.

| Lücke | Lückenbericht | Methodenprobe | gleich | Nachbau | Zielweg | gleich | Sprung des Lerners |
|---|---|---|---|---|---|---|---|
| 15–16,3 | LASCH 483 ms | LASCH 400 ms (LASCH 483 ms) | ja | LASCH 483 ms | LASCH 400 ms | ja | hält 20 Bilder, 9 Kacheln/s beim Absprung |
| 17,07–18,6 | GUT 317 ms | GUT 317 ms (GUT 317 ms) | ja | GUT 317 ms | GUT 250 ms | ja | hält 7 Bilder, 9 Kacheln/s beim Absprung, 6 Bilder ohne „rechts" in der Luft |
| 20,6–21,5 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | über die Lücke gelaufen (der Körper überbrückt sie) |
| 22,27–24 | KEINE HUERDE | KEINE HUERDE | ja | — | GUT 383 ms | **nein** | hält 7 Bilder, 0 Kacheln/s beim Absprung, 12 Bilder ohne „rechts" in der Luft, 13 Bilder Stand davor |
| 36–38,3 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | kein Sprung - von der Kante gefallen oder gelaufen |
| 39,8–41 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | hält 16 Bilder, 9 Kacheln/s beim Absprung |
| 61,73–63 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | hält 20 Bilder, 8,2 Kacheln/s beim Absprung |
| 73,77–76 | LASCH 417 ms | LASCH 400 ms (LASCH 450 ms) | ja | LASCH 458 ms | KEINE HUERDE | **nein** | kein Sprung - von der Kante gefallen oder gelaufen |
| 95–96,5 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | hält 4 Bilder, 8,9 Kacheln/s beim Absprung |
| 112,5–113 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | kein Sprung - von der Kante gefallen oder gelaufen |
| 140–142,5 | GUT 342 ms | GUT 317 ms (GUT 317 ms) | ja | GUT 325 ms | LASCH 400 ms | **nein** | hält 17 Bilder, 3,2 Kacheln/s beim Absprung |
| 143,27–145 | GUT 183 ms ¹ | ENG 100 ms (ENG 100 ms) | **nein** | GUT 183 ms ² | KEINE HUERDE | **nein** | kein Sprung - von der Kante gefallen oder gelaufen |
| 146,13–148 | GUT 308 ms | GUT 283 ms (GUT 283 ms) ³ | ja | GUT 300 ms | LASCH 400 ms | **nein** | hält 22 Bilder, 8,9 Kacheln/s beim Absprung |
| 178–180,5 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | hält 6 Bilder, 9 Kacheln/s beim Absprung |
| 182,46–183 | LASCH 700 ms | LASCH 400 ms (LASCH 700 ms) | ja | LASCH 700 ms | LASCH 400 ms | ja | hält 6 Bilder, 9 Kacheln/s beim Absprung |
| 183,77–186 | LASCH 650 ms | LASCH 400 ms (LASCH 650 ms) | ja | LASCH 650 ms | LASCH 400 ms | ja | hält 11 Bilder, 9 Kacheln/s beim Absprung |
| 214–215,5 | LASCH 408 ms | LASCH 400 ms (LASCH 400 ms) | ja | LASCH 408 ms | LASCH 400 ms | ja | hält 21 Bilder, 9 Kacheln/s beim Absprung |
| 216,27–218 | GUT 317 ms ¹ | GUT 300 ms (GUT 300 ms) | ja | GUT 317 ms | LASCH 400 ms | **nein** | hält 21 Bilder, 9 Kacheln/s beim Absprung |
| 219,96–220,5 | LASCH 700 ms | LASCH 400 ms (LASCH 700 ms) | ja | LASCH 700 ms | LASCH 400 ms | ja | hält 21 Bilder, 9 Kacheln/s beim Absprung |
| 221,27–223 | LASCH 617 ms ¹ | LASCH 400 ms (LASCH 617 ms) | ja | LASCH 617 ms | KEINE HUERDE | **nein** | kein Sprung - von der Kante gefallen oder gelaufen |
| 224,13–225,5 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | kein Sprung - von der Kante gefallen oder gelaufen |
| 227,46–228 | LASCH 700 ms | LASCH 400 ms (LASCH 700 ms) | ja | LASCH 700 ms | LASCH 400 ms | ja | hält 22 Bilder, 0 Kacheln/s beim Absprung |
| 228,77–230,5 | LASCH 700 ms | LASCH 400 ms (LASCH 700 ms) | ja | LASCH 700 ms | LASCH 400 ms | ja | hält 22 Bilder, 0 Kacheln/s beim Absprung |
| 262–264 | LASCH 700 ms | LASCH 400 ms (LASCH 700 ms) | ja | LASCH 700 ms | KEINE HUERDE | **nein** | kein Sprung - von der Kante gefallen oder gelaufen |
| 264,77–267 | GUT 342 ms | GUT 333 ms (GUT 333 ms) | ja | GUT 342 ms | LASCH 400 ms | **nein** | hält 8 Bilder, 9 Kacheln/s beim Absprung |
| 269–270 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | kein Sprung - von der Kante gefallen oder gelaufen |
| 271,96–273 | GUT 392 ms | GUT 383 ms (GUT 383 ms) ³ | ja | GUT 392 ms | KEINE HUERDE | **nein** | kein Sprung - von der Kante gefallen oder gelaufen |
| 273,77–276 | GUT 267 ms ¹ | GUT 250 ms (GUT 250 ms) | ja | GUT 267 ms | GUT 250 ms | ja | hält 23 Bilder, 9 Kacheln/s beim Absprung |
| 277,5–278 | KEINE HUERDE | KEINE HUERDE | ja | — | KEINE HUERDE | ja | hält 20 Bilder, 9 Kacheln/s beim Absprung |

¹ Der Lückenbericht sagt selbst, dass seine Fehlschläge hier meist schon vor der Lücke enden — seine Zahl misst dort etwas anderes. LASCH heißt bei A6 „mindestens 400 ms“ (weiter wird nicht gemessen).
² Sein längstes Stück enthält seinen eigenen Druck nicht — die Zahl gilt für einen anderen Zeitpunkt.
³ Am Einsetzen abgeschnitten: Früher drücken lässt die Folge nicht zu, das wahre Fenster ist mindestens so breit.

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was dieser Bericht nicht weiß

- **Spielraum für Menschen** (A6) ist ein Modell: Jeder Tastendruck der Passage streut normalverteilt (σ erwachsen 2 Bilder, kind 4 Bilder — **Annahmen**, nicht gemessen), und der Mensch drückt blind nach der Uhr: Er gleicht einen verpatzten Sprung nicht beim nächsten aus. Wo der Lerner anhält oder wendet, unterschätzt das den Menschen; darum wird jede Lösung auch geglättet gemessen. Gemessen am Archivstand 2026-12-18T12:29:33 — **das Archiv ist inzwischen 2026-12-19T21:47:06, die Werte können veraltet sein**.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-19T21:47:06","versuche":7192,"beispiel":false,"bestwert":491.56,"stellen":{"kanal-15-24":{"durch":true,"loesungen":5,"fehlschlaege":21,"gewaehlt":64,"mensch":{"erwachsen":0.88,"kind":0.675}},"kanal-36-41":{"durch":true,"loesungen":10,"fehlschlaege":39,"gewaehlt":60,"mensch":{"erwachsen":1,"kind":1}},"kanal-56-77":{"durch":true,"loesungen":5,"fehlschlaege":145,"gewaehlt":228,"mensch":{"erwachsen":0.995,"kind":0.89}},"kante-82":{"durch":true,"loesungen":2,"fehlschlaege":0,"gewaehlt":24,"mensch":{"erwachsen":1,"kind":1}},"kanal-95-113":{"durch":true,"loesungen":16,"fehlschlaege":8,"gewaehlt":300,"mensch":{"erwachsen":1,"kind":1}},"haeufung-128-132":{"durch":true,"loesungen":17,"fehlschlaege":44,"gewaehlt":116,"mensch":{"erwachsen":1,"kind":1}},"kanal-140-148":{"durch":true,"loesungen":6,"fehlschlaege":154,"gewaehlt":156,"mensch":{"erwachsen":0.835,"kind":0.855}},"steg-155-161":{"durch":true,"loesungen":3,"fehlschlaege":18,"gewaehlt":64,"mensch":{"erwachsen":1,"kind":1}},"kante-164":{"durch":true,"loesungen":5,"fehlschlaege":14,"gewaehlt":88,"mensch":{"erwachsen":1,"kind":1}},"kanal-178-186":{"durch":true,"loesungen":7,"fehlschlaege":95,"gewaehlt":192,"mensch":{"erwachsen":1,"kind":0.99}},"haeufung-196-200":{"durch":true,"loesungen":7,"fehlschlaege":39,"gewaehlt":56},"haeufung-204-212":{"durch":true,"loesungen":8,"fehlschlaege":86,"gewaehlt":96},"kanal-214-232":{"durch":true,"loesungen":6,"fehlschlaege":112,"gewaehlt":232,"mensch":{"erwachsen":0.885,"kind":0.735}},"kante-240":{"durch":true,"loesungen":1,"fehlschlaege":2,"gewaehlt":52,"mensch":{"erwachsen":1,"kind":1}},"steg-247-252":{"durch":true,"loesungen":7,"fehlschlaege":44,"gewaehlt":68,"mensch":{"erwachsen":0.99,"kind":0.905}},"kanal-262-278":{"durch":true,"loesungen":3,"fehlschlaege":171,"gewaehlt":264,"mensch":{"erwachsen":0.975,"kind":0.755}},"kanal-292-331":{"durch":true,"loesungen":1,"fehlschlaege":592,"gewaehlt":732},"kante-340":{"durch":true,"loesungen":3,"fehlschlaege":1,"gewaehlt":84},"kante-348":{"durch":true,"loesungen":2,"fehlschlaege":8,"gewaehlt":40},"haeufung-348-352":{"durch":true,"loesungen":3,"fehlschlaege":32,"gewaehlt":40},"steg-362-368":{"durch":true,"loesungen":4,"fehlschlaege":1,"gewaehlt":120},"kante-374":{"durch":true,"loesungen":2,"fehlschlaege":8,"gewaehlt":144},"kante-379":{"durch":true,"loesungen":3,"fehlschlaege":0,"gewaehlt":52},"kante-384":{"durch":true,"loesungen":2,"fehlschlaege":12,"gewaehlt":48},"kanal-410-428":{"durch":true,"loesungen":5,"fehlschlaege":226,"gewaehlt":300},"steg-436-441":{"durch":true,"loesungen":2,"fehlschlaege":5,"gewaehlt":132},"haeufung-448-452":{"durch":true,"loesungen":6,"fehlschlaege":91,"gewaehlt":136},"kanal-452-470":{"durch":true,"loesungen":3,"fehlschlaege":383,"gewaehlt":376},"haeufung-476-480":{"durch":true,"loesungen":3,"fehlschlaege":27,"gewaehlt":24}}}
-->
