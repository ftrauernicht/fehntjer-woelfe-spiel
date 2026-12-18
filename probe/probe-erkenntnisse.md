# Erkenntnisse des Lerners: probe · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-durchkommer.json`, Stand des Archivs 2026-12-18T13:35:19 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 295,56** (Zelle `285|24|l|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 68 (Tor braucht 26) — Zielweg 2584 Bilder = 43,1 s Spielzeit, nachgespielt 2026-12-18T13:29:57 |
| Gründe „unbekannt" | 1 von 21842 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (**verfehlt**, siehe unten) |
| Schwerste Stellen | 1. Kanal 262–278 · 2. Kanal 214–232 · 3. Häufung 196–212 (Fuchs 196, Keiler 205) |
| Für ein Kind am schwersten (A6) | 1. Kanal 15–24 (Erw. 88 % · Kind 68 %) · 2. Kanal 214–232 (Erw. 89 % · Kind 74 %) · 3. Kanal 262–278 (Erw. 98 % · Kind 76 %) — beste gemessene Lösung, σ sind Annahmen |
| Sitzungen | 10: #1 frisch, 17476 Versuche in 8 min · #2 aus Archiv, 12 Versuche in 27 s · #3 aus Archiv, 0 Versuche in 14 min · #4 aus Archiv, 4780 Versuche in 5 min · #5 aus Archiv, 0 Versuche in 14 min · #6 aus Archiv, 5160 Versuche in 6 min · #7 aus Archiv, 0 Versuche in 11 min · #8 aus Archiv, 17324 Versuche in 8 min · #9 aus Archiv, 0 Versuche in 7 s · #10 aus Archiv, 3968 Versuche in 5 min |
| Stichproben „geladen = am Stück" | 28 gut, 0 schlecht |
| Umfang | 48720 Versuche, 11740 Zellen, 5000 Ereignisse plus 38067 verdichtete |
| Seit dem letzten Bericht | erster Bericht — nichts zu vergleichen |

Die Reihenfolge der schwersten Stellen geht nach **Suchaufwand**: wie oft der Lerner dort ansetzen musste, plus Fehlschläge. Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **26 im Pokal** auf (`TOR_BRAUCHT`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 278): 404 Zellen, nach Stufe 2: 28, 3: 101, 4: 130, 5: 145 — 259 davon mit geschlossenem Tor (weiteste bei 294,85): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (44 Archivzellen auf dem Weg, 2584 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 12,1 | 72 | 0 → 1 | 0 |
| 19,1 | 126 | 1 → 2 | 0 |
| 22,6 | 162 | 2 → 3 | 0 |
| 31,8 | 318 | 3 → 7 | 0 |
| 35,4 | 366 | 7 → 12 | 0 |
| 38,1 | 384 | 12 → 13 | 0 |
| 39,9 | 396 | 13 → 17 | 0 |
| 129,1 | 1278 | 17 → 33 | 0 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Suchaufwand | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 61× | 3 | 116× gewählt, 61 Fehlschl. | GUT 150 ms · Erw. 88 % · Kind 68 % (Lücke: GUT 317 ms) | 15 Zelle(n) nicht mehr erreicht |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 62× | 13 | 92× gewählt, 63 Fehlschl. | KEINE HUERDE · Erw. 100 % · Kind 100 % (Lücke: keine Hürde) | 1 Zelle(n) nicht mehr erreicht |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 263× | 8 | 432× gewählt, 263 Fehlschl. | LASCH ≥400 ms · Erw. 100 % · Kind 89 % (Lücke: LASCH 417 ms) | 30 Zelle(n) nicht mehr erreicht |
| Kante bei 82 | 79–82,5 | ja | — | 5 | 100× gewählt, 0 Fehlschl. | LASCH ≥400 ms · Erw. 100 % · Kind 100 % | neu |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 45× | 17 | 692× gewählt, 47 Fehlschl. | KEINE HUERDE · Erw. 100 % · Kind 100 % (Lücke: keine Hürde) | 53 Zelle(n) nicht mehr erreicht |
| Häufung 128–132 (Fuchs 125, Keiler 133) | 128–132 | ja | dritter Treffer (Tod) 141× | 14 | 416× gewählt, 141 Fehlschl. | KEINE HUERDE · Erw. 100 % · Kind 100 % | 24 Zelle(n) nicht mehr erreicht |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 1358× | 9 | 624× gewählt, 1366 Fehlschl. | GUT 167 ms · Erw. 84 % · Kind 86 % (Lücke: GUT 183 ms) | 49 Zelle(n) nicht mehr erreicht |
| Niedriger Steg 155–161 | 154–161 | ja | dritter Treffer (Tod) 34× | 6 | 456× gewählt, 48 Fehlschl. | LASCH ≥400 ms · Erw. 100 % · Kind 100 % | 22 Zelle(n) nicht mehr erreicht |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 67× | 11 | 400× gewählt, 69 Fehlschl. | KEINE HUERDE · Erw. 100 % · Kind 100 % | 14 Zelle(n) nicht mehr erreicht |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 1094× | 9 | 868× gewählt, 1094 Fehlschl. | LASCH ≥400 ms · Erw. 100 % · Kind 99 % (Lücke: LASCH 650 ms) | 28 Zelle(n) nicht mehr erreicht |
| Häufung 196–212 (Fuchs 196, Keiler 205) | 196–212 | ja | dritter Treffer (Tod) 826× | 25 | 2736× gewählt, 827 Fehlschl. | LASCH ≥400 ms · Erw. 100 % · Kind 100 % | 40 Zelle(n) nicht mehr erreicht |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 2406× | 16 | 2304× gewählt, 2436 Fehlschl. | GUT 133 ms · Erw. 89 % · Kind 74 % (Lücke: GUT 317 ms) | neu |
| Kante bei 240 | 237–240,5 | ja | Wand (steckt) 83× | 3 | 476× gewählt, 84 Fehlschl. | LASCH ≥400 ms · Erw. 100 % · Kind 100 % | neu |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 351× | 16 | 1036× gewählt, 393 Fehlschl. | GUT 217 ms · Erw. 99 % · Kind 91 % | neu |
| Häufung 252–260 (Fuchs 249,5, Fuchs 257,8) | 252–260 | ja | dritter Treffer (Tod) 1074× | 11 | 1880× gewählt, 1075 Fehlschl. | LASCH ≥400 ms · Erw. 100 % · Kind 100 % | neu |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 3356× | 15 | 2040× gewählt, 3430 Fehlschl. | GUT 317 ms · Erw. 98 % · Kind 76 % (Lücke: GUT 267 ms) | neu |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 61×
- **Lösungen:** 3 verschiedene
  - dalben 16,3 *(28 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - dalben 16,3 → pfahl 21,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - ohne Tritt in der Stelle *(2 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 116× gewählt in 90 Zellen, 61 Fehlschläge, 21 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „ohne Tritt in der Stelle" (geglättet) — Fenster GUT 150 ms (Druck J bei Bild 67), Erw. 88 % · Kind 68 %
  - Zielweg: Fenster SEHR ENG 17 ms (Richtung R→stehen bei Bild 108), Erw. 44 % · Kind 36 %; Kind scheitert meist tot bei 18 (43×), tot bei 23 (38×) · geglättet (8 Tasten weg): ENG 100 ms, Erw. 90 % · Kind 65 %; Kind scheitert meist tot bei 18 (29×), tot bei 15 (26×)
  - dalben 16,3: Fenster GUT 167 ms (Druck J bei Bild 65), Erw. 93 % · Kind 55 %; Kind scheitert meist tot bei 18 (41×), tot bei 15 (26×) · geglättet (3 Tasten weg): GUT 167 ms, Erw. 92 % · Kind 64 %; Kind scheitert meist tot bei 18 (32×), tot bei 15 (26×)
  - dalben 16,3 → pfahl 21,5: Fenster GUT 167 ms (Druck J bei Bild 65), Erw. 92 % · Kind 63 %; Kind scheitert meist tot bei 18 (42×), tot bei 15 (22×) · geglättet (3 Tasten weg): ENG 100 ms, Erw. 89 % · Kind 63 %; Kind scheitert meist tot bei 18 (36×), tot bei 15 (27×)
  - ohne Tritt in der Stelle: Fenster ENG 100 ms (Richtung R→L bei Bild 132), Erw. 84 % · Kind 64 %; Kind scheitert meist tot bei 15 (27×), tot bei 18 (19×) · geglättet (3 Tasten weg): GUT 150 ms, Erw. 88 % · Kind 68 %; Kind scheitert meist tot bei 15 (27×), tot bei 18 (21×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** 15 Zelle(n) nicht mehr erreicht
  - bei 21,02: fortschritt:ball-getreten (Pokal 1 → 1) — erste ungültige Zelle `21|23|l|0` landet in 21|25|l|0, 11 Zellen dahinter (erkannt 2026-12-18T12:20:41)
  - bei 20,12: tod:wasser (Pokal 0 → 0) — erste ungültige Zelle `20|22|l|0` landet in 20|24|l|0, 5 Zellen dahinter (erkannt 2026-12-18T12:20:41)
  - bei 20,12: tod:wasser (Pokal 0 → 0) — erste ungültige Zelle `37|19|l|0` nicht erreicht (Lauf endet gestorben bei 21.1), 2 Zellen dahinter (erkannt 2026-12-18T12:20:41)
  - bei 20: fortschritt:ball-verloren (Pokal 0 → 0) — erste ungültige Zelle `19|22|l|0` landet in 19|24|l|0, 2 Zellen dahinter (erkannt 2026-12-18T12:20:42)
  - bei 21,02: fortschritt:ball-getreten (Pokal 1 → 1) — erste ungültige Zelle `25|25|l|0` nicht erreicht (Lauf endet gestorben bei 21.1), 3 Zellen dahinter (erkannt 2026-12-18T12:20:42)
  - bei 17,81: fortschritt:ball-verloren (Pokal 1 → 0) — erste ungültige Zelle `25|24|b|0` landet in 25|26|b|0, 1 Zellen dahinter (erkannt 2026-12-18T12:20:42)
  - bei 19,23: fortschritt:ball-verloren (Pokal 0 → 0) — erste ungültige Zelle `19|24|l|0` landet in 19|25|b|0, 3 Zellen dahinter (erkannt 2026-12-18T12:20:42)
  - bei 21,92: fortschritt:ball-verloren (Pokal 0 → 0) — erste ungültige Zelle `21|18|l|0` landet in 21|20|l|0, 3 Zellen dahinter (erkannt 2026-12-18T12:20:42)
  - bei 19,23: fortschritt:ball-verloren (Pokal 0 → 0) — erste ungültige Zelle `26|18|l|0` landet in 25|21|l|0, 1 Zellen dahinter (erkannt 2026-12-18T12:20:42)
  - bei 19,23: fortschritt:ball-verloren (Pokal 0 → 0) — erste ungültige Zelle `26|19|l|0` landet in 25|22|l|0, 1 Zellen dahinter (erkannt 2026-12-18T12:20:42)
  - bei 19,23: fortschritt:ball-verloren (Pokal 0 → 0) — erste ungültige Zelle `26|24|b|0` landet in 25|26|b|0, 1 Zellen dahinter (erkannt 2026-12-18T12:20:43)
  - bei 21,02: fortschritt:ball-getreten (Pokal 1 → 1) — erste ungültige Zelle `24|26|b|0` nicht erreicht (Lauf endet gestorben bei 21.1), 2 Zellen dahinter (erkannt 2026-12-18T12:20:43)
  - bei 23,71: fortschritt:ball-verloren (Pokal 0 → 0) — erste ungültige Zelle `23|22|l|0` landet in 23|23|l|0, 2 Zellen dahinter (erkannt 2026-12-18T12:20:43)
  - bei 23,56: tod:wasser (Pokal 0 → ?) — erste ungültige Zelle `23|26|b|0` nicht erreicht (Lauf endet gestorben bei 23.56), 1 Zellen dahinter (erkannt 2026-12-18T12:20:43)
  - bei 22,81: anderer Weg (Pokal 0 → 0) — erste ungültige Zelle `22|18|l|0` landet in 22|19|l|0, 1 Zellen dahinter (erkannt 2026-12-18T12:20:43)

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 62×, dritter Treffer (Tod) 1×
- **Treffer:** Fuchs 16×, Ball als Flanke 4×, Ball flach 1×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(39 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torf-3 30,4 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,1 → Höhe 12,3 *(13 Zellen dahinter, Tasten: Ducken, Springen)*
  - torfsode 38,3 *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 9,4 → torf-3 30,4 *(4 Zellen dahinter, Tasten: Springen)*
  - torf-3 30,4 → torfsode 38,3 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - torf-3 30,4 → Höhe 10,2 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
  - torfsode 38,3 → Höhe 13 *(2 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 10,1 *(2 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - torf-3 30,4 → Höhe 12,3 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - torf-3 30,4 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Schießen)*
  - torfsode 38,3 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 92× gewählt in 232 Zellen, 63 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „ohne Tritt in der Stelle" (geglättet) — Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Loslassen S bei Bild 380), Erw. 100 % · Kind 99 %; Kind scheitert meist tot bei 40 (2×) · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 331), Erw. 100 % · Kind 99 %; Kind scheitert meist tot bei 40 (2×) · geglättet (2 Tasten weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - torf-3 30,4: Fenster LASCH ≥400 ms (Druck J bei Bild 337), Erw. 100 % · Kind 100 % · geglättet (1 Taste weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - torfsode 38,3: Fenster LASCH ≥400 ms (Loslassen S bei Bild 380), Erw. 100 % · Kind 100 % · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** 1 Zelle(n) nicht mehr erreicht
  - bei 40,6: treffer:ball-flach (Pokal 0 → ?) — erste ungültige Zelle `48|23|l|0` nicht erreicht (Lauf endet gestorben bei 40.6), 1 Zellen dahinter (erkannt 2026-12-18T12:20:39)

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 1 Tritt (seerose)*

- **Grund:** ins Wasser (Tod) 263×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(49 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Kahn *(27 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke → Kahn *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Klappbruecke *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kahn → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - seerose 63 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - seerose 63 → Kahn *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 432× gewählt in 741 Zellen, 263 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „seerose 63 → Kahn" — Fenster LASCH ≥400 ms (Druck J bei Bild 548), Erw. 100 % · Kind 89 %
  - Zielweg: Fenster SEHR ENG 50 ms (Druck J bei Bild 506), Erw. 84 % · Kind 67 %; Kind scheitert meist tot bei 76 (21×), tot bei 66 (14×) · geglättet (10 Tasten weg): LASCH ≥400 ms, Erw. 94 % · Kind 74 %; Kind scheitert meist tot bei 65 (50×), tot bei 62 (2×)
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 452), Erw. 96 % · Kind 78 %; Kind scheitert meist tot bei 65 (31×), tot bei 56 (11×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 98 % · Kind 80 %; Kind scheitert meist tot bei 65 (40×), tot bei 76 (1×)
  - Kahn: Fenster GUT 200 ms (Richtung R→L bei Bild 607), Erw. 62 % · Kind 40 %; Kind scheitert meist tot bei 75 (46×), tot bei 65 (37×) · geglättet (2 Tasten weg): GUT 200 ms, Erw. 70 % · Kind 52 %; Kind scheitert meist tot bei 75 (41×), tot bei 65 (30×)
  - seerose 63 → Kahn: Fenster LASCH ≥400 ms (Druck J bei Bild 548), Erw. 100 % · Kind 89 %; Kind scheitert meist tot bei 76 (11×), tot bei 65 (11×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 97 % · Kind 83 %; Kind scheitert meist tot bei 65 (31×), tot bei 76 (3×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 73,77–76 LASCH 417 ms · 1 Lücke ohne Hürde
- **Veränderung:** 30 Zelle(n) nicht mehr erreicht
  - bei 59,67: fortschritt:ball-getreten (Pokal 4 → 5) — erste ungültige Zelle `59|23|l|0` landet in 59|23|l|1, 15 Zellen dahinter (erkannt 2026-12-18T10:59:08)
  - bei 60,15: fortschritt:ball-verloren (Pokal 8 → 8) — erste ungültige Zelle `60|20|l|1` landet in 60|21|l|1, 11 Zellen dahinter (erkannt 2026-12-18T11:07:41)
  - bei 60,15: fortschritt:ball-verloren (Pokal 8 → 8) — erste ungültige Zelle `80|22|l|1` landet in 80|21|l|1, 9 Zellen dahinter (erkannt 2026-12-18T11:07:42)
  - bei 74,46: fortschritt:ball-verloren (Pokal 8 → 8) — erste ungültige Zelle `79|19|l|1` landet in 78|19|l|1, 15 Zellen dahinter (erkannt 2026-12-18T11:07:43)
  - bei 67,23: fortschritt:ball-verloren (Pokal 9 → 9) — erste ungültige Zelle `67|25|l|1` landet in 67|25|b|1, 28 Zellen dahinter (erkannt 2026-12-18T11:07:47)
  - bei 70,61: anderer Weg (Pokal 0 → 0) — erste ungültige Zelle `70|25|l|0` landet in 70|24|l|0, 1 Zellen dahinter (erkannt 2026-12-18T11:07:48)
  - bei 60,64: treffer:fuchs (Pokal 0 → 0) — erste ungültige Zelle `60|23|l|0` landet in 60|24|b|0, 2 Zellen dahinter (erkannt 2026-12-18T11:07:50)
  - bei 76,26: fortschritt:ball-getreten (Pokal 9 → 9) — erste ungültige Zelle `77|25|l|1` landet in 77|25|b|1, 4 Zellen dahinter (erkannt 2026-12-18T11:07:51)
  - bei 66,36: fortschritt:ball-verloren (Pokal 8 → 8) — erste ungültige Zelle `75|26|l|1` landet in 75|25|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:07:52)
  - bei 57,98: anderer Weg (Pokal 13 → 13) — erste ungültige Zelle `57|22|b|2` landet in 57|22|l|2, 7 Zellen dahinter (erkannt 2026-12-18T11:07:53)
  - bei 58,52: anderer Weg (Pokal 4 → 4) — erste ungültige Zelle `58|20|l|0` landet in 58|22|l|0, 3 Zellen dahinter (erkannt 2026-12-18T11:07:54)
  - bei 59,15: anderer Weg (Pokal 4 → 4) — erste ungültige Zelle `59|20|l|0` landet in 59|22|l|0, 4 Zellen dahinter (erkannt 2026-12-18T11:07:55)
  - bei 71,54: fortschritt:ball-verloren (Pokal 9 → 9) — erste ungültige Zelle `76|21|l|1` landet in 75|21|l|1, 2 Zellen dahinter (erkannt 2026-12-18T11:07:55)
  - bei 58,87: anderer Weg (Pokal 9 → 8) — erste ungültige Zelle `58|24|b|1` landet in 59|24|b|1, 12 Zellen dahinter (erkannt 2026-12-18T11:07:57)
  - bei 73,53: fortschritt:ball-verloren (Pokal 8 → 8) — erste ungültige Zelle `72|24|l|1` landet in 73|24|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:07:57)
  - bei 60,25: tod:wasser (Pokal 13 → ?) — erste ungültige Zelle `61|20|l|2` nicht erreicht (Lauf endet gestorben bei 60.25), 10 Zellen dahinter (erkannt 2026-12-18T11:07:57)
  - bei 60,25: tod:wasser (Pokal 13 → ?) — erste ungültige Zelle `60|23|l|2` nicht erreicht (Lauf endet gestorben bei 60.25), 10 Zellen dahinter (erkannt 2026-12-18T11:07:58)
  - bei 59,02: fortschritt:ball-verloren (Pokal 8 → 8) — erste ungültige Zelle `59|23|b|1` landet in 59|23|l|1, 3 Zellen dahinter (erkannt 2026-12-18T11:07:58)
  - bei 64,45: anderer Weg (Pokal 9 → 8) — erste ungültige Zelle `64|26|l|1` landet in 64|25|l|1, 4 Zellen dahinter (erkannt 2026-12-18T11:07:59)
  - bei 66,03: anderer Weg (Pokal 15 → 14) — erste ungültige Zelle `66|24|l|3` landet in 66|24|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:59)
  - bei 65,35: anderer Weg (Pokal 9 → 8) — erste ungültige Zelle `64|23|l|1` landet in 65|23|l|1, 2 Zellen dahinter (erkannt 2026-12-18T11:07:59)
  - bei 59: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `59|20|l|2` landet in 59|20|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:07:59)
  - bei 65,27: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `65|26|b|2` landet in 65|26|b|3, 1 Zellen dahinter (erkannt 2026-12-18T11:07:59)
  - bei 57,7: fortschritt:ball-verloren (Pokal 14 → 14) — erste ungültige Zelle `62|19|l|2` landet in 63|19|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:59)
  - bei 56,46: anderer Weg (Pokal 8 → 8) — erste ungültige Zelle `55|24|l|1` landet in 55|24|b|1, 1 Zellen dahinter (erkannt 2026-12-18T11:08:00)
  - bei 55,69: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `55|23|l|1` landet in 55|23|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:08:00)
  - bei 61,94: fortschritt:ball-verloren (Pokal 8 → 8) — erste ungültige Zelle `61|17|l|1` landet in 61|18|l|1, 2 Zellen dahinter (erkannt 2026-12-18T11:08:00)
  - bei 62,84: anderer Weg (Pokal 8 → 8) — erste ungültige Zelle `62|26|l|1` landet in 62|24|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:08:01)
  - bei 60,92: fortschritt:ball-verloren (Pokal 8 → 8) — erste ungültige Zelle `60|19|l|1` landet in 60|21|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:08:01)
  - bei 58,91: fortschritt:ball-verloren (Pokal 13 → 13) — erste ungültige Zelle `58|22|b|2` landet in 58|22|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:08:03)

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** —
- **Treffer:** Ball flach 5×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(64 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - torf-1 78,5 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,4 *(5 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 11,5 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 100× gewählt in 102 Zellen, 0 Fehlschläge, 27330 Versuche bzw. 1,9 h von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" — Fenster LASCH ≥400 ms (Loslassen J bei Bild 791), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Loslassen J bei Bild 791), Erw. 100 % · Kind 100 % · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 653), Erw. 100 % · Kind 100 %
  - torf-1 78,5: Fenster LASCH ≥400 ms (Loslassen S bei Bild 655), Erw. 100 % · Kind 96 %; Kind scheitert meist hängt bei 81 (8×) · geglättet (2 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %; Kind scheitert meist hängt bei 81 (1×)
  - Höhe 10: Fenster LASCH ≥400 ms (Druck S bei Bild 636), Erw. 100 % · Kind 94 %; Kind scheitert meist hängt bei 81 (13×) · geglättet (5 Tasten weg): LASCH ≥400 ms, Erw. 99 % · Kind 89 %; Kind scheitert meist hängt bei 81 (23×)
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 45×, Wand (steckt) 2×
- **Lösungen:** 17 verschiedene
  - ohne Tritt in der Stelle *(91 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - bohlen-kurz 108 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10 → Höhe 10,4 *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 *(11 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 9,8 *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - bohlen-kurz 97 → buelte-klein 101,5 → bohlen-kurz 102,5 *(5 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → bohlen-kurz 108 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Kante 82 → bohlen-kurz 102,5 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Kante 82 → bohlen-kurz 102,5 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → seerose 106,5 *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 8,3 → bohlen-kurz 97 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 106,5 → Höhe 11,1 → bohlen-kurz 108 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,6 → Höhe 10,4 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 10,5 → Höhe 9,3 → Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → bohlen-kurz 108 → torfsode 111 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10 → Höhe 10,4 → torfsode 111 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torfsode 111 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 692× gewählt in 915 Zellen, 47 Fehlschläge, 97 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" (geglättet) — Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Druck J bei Bild 945), Erw. 91 % · Kind 92 %; Kind scheitert meist hängt bei 110 (16×) · geglättet (4 Tasten weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 833), Erw. 100 % · Kind 100 %; Kind scheitert meist hängt bei 107 (1×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %; Kind scheitert meist hängt bei 107 (1×)
  - Höhe 10 → Höhe 10,4 → bohlen-kurz 102,5 → Höhe 11,1: Fenster LASCH ≥400 ms (Druck J bei Bild 817), Erw. 98 % · Kind 92 %; Kind scheitert meist hängt bei 107 (14×), hängt bei 102 (3×) · geglättet (7 Tasten weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1: Fenster LASCH ≥400 ms (Loslassen S bei Bild 827), Erw. 100 % · Kind 95 %; Kind scheitert meist hängt bei 107 (10×) · geglättet (8 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 2 Lücken ohne Hürde
- **Veränderung:** 53 Zelle(n) nicht mehr erreicht
  - bei 95,26: fortschritt:ball-getreten (Pokal 10 → 11) — erste ungültige Zelle `128|19|l|2` landet in 128|19|l|3, 9 Zellen dahinter (erkannt 2026-12-18T11:05:31)
  - bei 101,98: fortschritt:rettung (Pokal 4 → 5) — erste ungültige Zelle `101|18|l|0` landet in 101|18|l|1, 5 Zellen dahinter (erkannt 2026-12-18T11:05:38)
  - bei 112,78: fortschritt:rettung (Pokal 4 → 5) — erste ungültige Zelle `112|21|l|0` landet in 112|21|l|1, 12 Zellen dahinter (erkannt 2026-12-18T11:05:38)
  - bei 110,02: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `110|16|l|1` landet in 110|16|l|2, 6 Zellen dahinter (erkannt 2026-12-18T11:05:59)
  - bei 110,04: fortschritt:rettung (Pokal 4 → 5) — erste ungültige Zelle `110|18|l|0` landet in 110|18|l|1, 2 Zellen dahinter (erkannt 2026-12-18T11:06:14)
  - bei 112,62: fortschritt:rettung (Pokal 4 → 5) — erste ungültige Zelle `112|23|l|0` landet in 112|23|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:06:17)
  - bei 109,38: anderer Weg (Pokal 4 → 5) — erste ungültige Zelle `109|16|l|0` landet in 109|16|l|1, 3 Zellen dahinter (erkannt 2026-12-18T11:06:21)
  - bei 108,5: fortschritt:rettung (Pokal 4 → 5) — erste ungültige Zelle `108|17|l|0` landet in 108|17|l|1, 5 Zellen dahinter (erkannt 2026-12-18T11:06:25)
  - bei 111,89: fortschritt:rettung (Pokal 4 → 5) — erste ungültige Zelle `111|20|l|0` landet in 111|20|l|1, 4 Zellen dahinter (erkannt 2026-12-18T11:06:30)
  - bei 112,21: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `112|21|l|1` landet in 112|21|l|2, 15 Zellen dahinter (erkannt 2026-12-18T11:06:39)
  - bei 110,04: anderer Weg (Pokal 4 → 5) — erste ungültige Zelle `110|21|l|0` landet in 110|21|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:06:46)
  - bei 107,41: anderer Weg (Pokal 4 → 5) — erste ungültige Zelle `107|16|l|0` landet in 107|16|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:06:52)
  - bei 101,24: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `101|21|l|1` landet in 101|21|l|2, 4 Zellen dahinter (erkannt 2026-12-18T11:06:54)
  - bei 94,65: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `94|18|b|1` landet in 94|18|b|2, 4 Zellen dahinter (erkannt 2026-12-18T11:06:55)
  - bei 112,94: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `112|23|l|1` landet in 112|23|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:06:58)
  - bei 112,77: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `112|18|l|1` landet in 112|18|l|2, 4 Zellen dahinter (erkannt 2026-12-18T11:06:59)
  - bei 100,7: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `100|14|l|1` landet in 100|14|l|2, 3 Zellen dahinter (erkannt 2026-12-18T11:07:00)
  - bei 107,6: anderer Weg (Pokal 4 → 5) — erste ungültige Zelle `107|24|l|0` landet in 107|24|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:07:00)
  - bei 109,06: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `109|19|l|1` landet in 109|19|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:01)
  - bei 106,39: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `106|16|l|1` landet in 106|16|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:02)
  - bei 112,6: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `112|20|l|1` landet in 112|20|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:03)
  - bei 106,53: anderer Weg (Pokal 4 → 5) — erste ungültige Zelle `106|21|l|0` landet in 106|21|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:07:04)
  - bei 110,32: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `110|17|l|1` landet in 110|17|l|2, 3 Zellen dahinter (erkannt 2026-12-18T11:07:05)
  - bei 106,04: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `106|22|l|1` landet in 106|22|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:07)
  - bei 107,6: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `107|26|l|1` landet in 107|26|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:07)
  - bei 107,83: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `107|21|l|1` landet in 107|21|l|2, 4 Zellen dahinter (erkannt 2026-12-18T11:07:07)
  - bei 101,66: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `101|26|b|1` landet in 101|26|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:08)
  - bei 109,29: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `109|16|l|1` landet in 109|16|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:08)
  - bei 98,08: anderer Weg (Pokal 4 → 5) — erste ungültige Zelle `98|20|b|0` landet in 98|20|b|1, 1 Zellen dahinter (erkannt 2026-12-18T11:07:08)
  - bei 99,13: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `99|15|l|1` landet in 99|15|l|2, 3 Zellen dahinter (erkannt 2026-12-18T11:07:09)
  - bei 100,26: anderer Weg (Pokal 4 → 5) — erste ungültige Zelle `100|15|l|0` landet in 100|15|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:07:11)
  - bei 107,83: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `107|18|l|1` landet in 107|18|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:12)
  - bei 101,76: fortschritt:ball-getreten (Pokal 10 → 11) — erste ungültige Zelle `101|20|b|2` landet in 101|20|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:13)
  - bei 99,72: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `99|19|b|1` landet in 99|19|b|2, 3 Zellen dahinter (erkannt 2026-12-18T11:07:13)
  - bei 100,03: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `100|19|l|1` landet in 100|19|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:14)
  - bei 96,44: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `96|20|b|1` landet in 96|20|b|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:14)
  - bei 102,32: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `102|21|l|1` landet in 102|21|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:15)
  - bei 100,92: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `100|13|l|1` landet in 100|13|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:15)
  - bei 102,71: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `102|16|l|1` landet in 102|16|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:17)
  - bei 95,89: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `95|21|l|1` landet in 95|21|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:17)
  - bei 93,5: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `93|12|l|1` landet in 93|12|l|2, 5 Zellen dahinter (erkannt 2026-12-18T11:07:18)
  - bei 101,82: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `101|20|l|1` landet in 101|20|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:18)
  - bei 95,87: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `95|22|b|1` landet in 95|22|b|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:18)
  - bei 102,1: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `102|24|l|1` landet in 102|24|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:19)
  - bei 96,94: anderer Weg (Pokal 10 → 11) — erste ungültige Zelle `96|19|b|2` landet in 96|19|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:20)
  - bei 98,23: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `98|18|l|1` landet in 98|18|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:07:22)
  - bei 97,33: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `97|20|b|1` landet in 97|20|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:22)
  - bei 97,05: fortschritt:ball-getreten (Pokal 10 → 11) — erste ungültige Zelle `97|13|l|2` landet in 97|14|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:24)
  - bei 96,76: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `96|22|b|1` landet in 96|22|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:25)
  - bei 95,97: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `95|21|b|1` landet in 95|21|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:25)
  - bei 94,83: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `94|19|l|1` landet in 94|19|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:26)
  - bei 96,6: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `96|21|b|1` landet in 96|21|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:27)
  - bei 94,39: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `94|20|l|1` landet in 94|20|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:07:32)

### Häufung 128–132 (Fuchs 125, Keiler 133)

*Kachel 128–132 · Revier von Fuchs 125 und Keiler 133*

- **Grund:** dritter Treffer (Tod) 141×
- **Treffer:** Keiler 503×, Ball als Flanke 172×, Fuchs 50×, +1 weitere
- **Lösungen:** 14 verschiedene
  - ohne Tritt in der Stelle *(90 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 9,5 *(19 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen-stapel 131,5 *(17 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,2 → Boden *(17 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Boden *(10 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - heuballen 127 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen)*
  - heuballen 127 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,5 → Höhe 12,6 *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 9,5 → Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,9 *(1 Zelle dahinter, Tasten: Ducken, Schießen, Springen)*
  - Höhe 10,9 → Höhe 11,5 → Höhe 11,9 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 416× gewählt in 355 Zellen, 141 Fehlschläge, 23 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „heuballen-stapel 131,5" — Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Druck J bei Bild 1198), Erw. 98 % · Kind 96 %; Kind scheitert meist hängt bei 130 (3×), hängt bei 126 (2×) · geglättet (7 Tasten weg): LASCH ≥400 ms, Erw. 96 % · Kind 71 %; Kind scheitert meist tot bei 131 (58×)
  - ohne Tritt in der Stelle: Fenster GUT 183 ms (Druck J bei Bild 1082), Erw. 91 % · Kind 78 %; Kind scheitert meist tot bei 129 (23×), tot bei 131 (22×) · geglättet (1 Taste weg): GUT 183 ms, Erw. 92 % · Kind 75 %; Kind scheitert meist tot bei 129 (26×), tot bei 131 (25×)
  - heuballen-stapel 131,5: Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Höhe 9,5: Fenster SEHR ENG 33 ms (Loslassen J bei Bild 1209), Erw. 64 % · Kind 36 %; Kind scheitert meist hängt bei 131 (80×), hängt bei 125 (48×)
- **Veränderung:** 24 Zelle(n) nicht mehr erreicht
  - bei 131,18: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `131|20|b|2` landet in 131|20|b|3, 24 Zellen dahinter (erkannt 2026-12-18T11:05:10)
  - bei 128,5: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `128|16|l|2` landet in 128|16|l|3, 18 Zellen dahinter (erkannt 2026-12-18T11:05:34)
  - bei 129,38: fortschritt:rettung (Pokal 4 → 5) — erste ungültige Zelle `129|18|l|0` landet in 129|18|l|1, 2 Zellen dahinter (erkannt 2026-12-18T11:05:38)
  - bei 131,1: fortschritt:ball-verloren (Pokal 9 → 10) — erste ungültige Zelle `131|23|l|1` landet in 131|23|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:05:41)
  - bei 128,85: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `128|23|l|2` landet in 128|23|l|3, 4 Zellen dahinter (erkannt 2026-12-18T11:05:45)
  - bei 128,56: fortschritt:rettung (Pokal 4 → 5) — erste ungültige Zelle `128|18|l|0` landet in 128|18|l|1, 3 Zellen dahinter (erkannt 2026-12-18T11:05:52)
  - bei 130,87: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `130|19|l|1` landet in 130|19|l|2, 4 Zellen dahinter (erkannt 2026-12-18T11:05:53)
  - bei 128,24: fortschritt:ball-getreten (Pokal 10 → 11) — erste ungültige Zelle `134|24|l|1` landet in 134|24|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:05:55)
  - bei 129,97: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `129|22|l|1` landet in 129|22|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:05:59)
  - bei 128,56: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `128|22|l|1` landet in 128|22|l|2, 5 Zellen dahinter (erkannt 2026-12-18T11:05:59)
  - bei 128,04: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `128|24|b|1` landet in 128|24|b|2, 3 Zellen dahinter (erkannt 2026-12-18T11:06:11)
  - bei 128,24: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `128|20|l|2` landet in 128|20|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:06:12)
  - bei 128,67: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `128|25|b|1` landet in 128|25|b|2, 3 Zellen dahinter (erkannt 2026-12-18T11:06:15)
  - bei 129,04: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `129|24|b|1` landet in 129|24|b|2, 4 Zellen dahinter (erkannt 2026-12-18T11:06:15)
  - bei 129,98: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `129|17|l|1` landet in 129|17|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:06:16)
  - bei 130,29: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `130|14|l|2` landet in 130|14|l|3, 5 Zellen dahinter (erkannt 2026-12-18T11:06:18)
  - bei 129,79: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `129|25|b|1` landet in 129|25|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:06:20)
  - bei 129,02: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `129|24|l|2` landet in 129|24|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:06:20)
  - bei 130,3: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `130|20|l|1` landet in 130|20|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:06:25)
  - bei 131,54: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `131|21|l|1` landet in 131|21|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:06:26)
  - bei 130,29: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `130|21|l|2` landet in 130|21|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:06:32)
  - bei 128,56: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `128|21|l|1` landet in 128|21|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:06:32)
  - bei 129,06: anderer Weg (Pokal 14 → 15) — erste ungültige Zelle `129|18|l|2` landet in 129|18|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:06:36)
  - bei 129,06: anderer Weg (Pokal 14 → 15) — erste ungültige Zelle `129|20|l|2` landet in 129|20|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:06:37)

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 1358×, dritter Treffer (Tod) 8×
- **Treffer:** Ball als Flanke 14×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(86 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - buelte-klein 145 *(14 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,3 *(11 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden → Höhe 13 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,4 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 13 → Höhe 12,9 *(3 Zellen dahinter, Tasten: Springen)*
  - Boden *(1 Zelle dahinter, Tasten: Springen)*
  - pfahl 142,5 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 624× gewählt in 393 Zellen, 1366 Fehlschläge, 70 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „buelte-klein 145" — Fenster GUT 167 ms (Druck J bei Bild 1364), Erw. 84 % · Kind 86 %
  - Zielweg: Fenster ENG 117 ms (Richtung R→L bei Bild 1387), Erw. 42 % · Kind 27 %; Kind scheitert meist tot bei 144 (92×), tot bei 147 (20×)
  - ohne Tritt in der Stelle: Fenster GUT 200 ms (Druck J bei Bild 1271), Erw. 97 % · Kind 71 %; Kind scheitert meist tot bei 147 (21×), tot bei 144 (15×) · geglättet (1 Taste weg): GUT 200 ms, Erw. 98 % · Kind 73 %; Kind scheitert meist tot bei 147 (19×), tot bei 140 (15×)
  - Höhe 12,3: Fenster ENG 67 ms (Loslassen J bei Bild 1362), Erw. 52 % · Kind 45 %; Kind scheitert meist tot bei 144 (68×), tot bei 147 (29×) · geglättet (2 Tasten weg): GUT 133 ms, Erw. 71 % · Kind 56 %; Kind scheitert meist tot bei 144 (55×), tot bei 142 (23×)
  - buelte-klein 145: Fenster GUT 167 ms (Druck J bei Bild 1364), Erw. 84 % · Kind 86 %; Kind scheitert meist tot bei 144 (21×), tot bei 141 (3×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** 49 Zelle(n) nicht mehr erreicht
  - bei 139,45: fortschritt:ball-getreten (Pokal 13 → 14) — erste ungültige Zelle `145|23|l|2` landet in 145|23|l|3, 38 Zellen dahinter (erkannt 2026-12-18T10:59:40)
  - bei 147,6: treffer:keiler (Pokal 11 → ?) — erste ungültige Zelle `163|12|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 3 Zellen dahinter (erkannt 2026-12-18T11:01:44)
  - bei 147,6: treffer:keiler (Pokal 16 → ?) — erste ungültige Zelle `188|26|l|3` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:02:19)
  - bei 147,6: treffer:keiler (Pokal 25 → ?) — erste ungültige Zelle `178|24|l|4` nicht erreicht (Lauf endet gestorben bei 147.6), 4 Zellen dahinter (erkannt 2026-12-18T11:02:23)
  - bei 147,6: treffer:keiler (Pokal 12 → ?) — erste ungültige Zelle `176|13|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 6 Zellen dahinter (erkannt 2026-12-18T11:02:23)
  - bei 147,6: treffer:keiler (Pokal 14 → ?) — erste ungültige Zelle `161|22|b|2` nicht erreicht (Lauf endet gestorben bei 147.6), 5 Zellen dahinter (erkannt 2026-12-18T11:02:32)
  - bei 140,07: fortschritt:ball-verloren (Pokal 8 → 9) — erste ungültige Zelle `151|21|b|1` landet in 151|21|b|2, 14 Zellen dahinter (erkannt 2026-12-18T11:02:38)
  - bei 147,6: treffer:keiler (Pokal 14 → ?) — erste ungültige Zelle `167|17|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 2 Zellen dahinter (erkannt 2026-12-18T11:02:45)
  - bei 147,6: treffer:keiler (Pokal 25 → ?) — erste ungültige Zelle `181|18|l|4` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:02:53)
  - bei 147,6: treffer:keiler (Pokal 25 → ?) — erste ungültige Zelle `178|22|l|4` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:02:59)
  - bei 147,6: treffer:keiler (Pokal 25 → ?) — erste ungültige Zelle `183|19|l|4` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:10)
  - bei 147,6: treffer:keiler (Pokal 25 → ?) — erste ungültige Zelle `179|23|l|4` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:12)
  - bei 147,6: treffer:keiler (Pokal 12 → ?) — erste ungültige Zelle `175|13|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 2 Zellen dahinter (erkannt 2026-12-18T11:03:14)
  - bei 147,6: treffer:keiler (Pokal 12 → ?) — erste ungültige Zelle `179|23|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:19)
  - bei 147,6: treffer:keiler (Pokal 12 → ?) — erste ungültige Zelle `179|20|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:21)
  - bei 147,6: treffer:keiler (Pokal 15 → ?) — erste ungültige Zelle `161|20|l|3` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:23)
  - bei 147,6: treffer:keiler (Pokal 12 → ?) — erste ungültige Zelle `178|17|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:23)
  - bei 147,6: treffer:keiler (Pokal 11 → ?) — erste ungültige Zelle `176|20|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:25)
  - bei 147,6: treffer:keiler (Pokal 14 → ?) — erste ungültige Zelle `161|25|b|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:27)
  - bei 147,6: treffer:keiler (Pokal 12 → ?) — erste ungültige Zelle `175|16|b|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:03:33)
  - bei 145,72: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `145|24|l|2` landet in 145|24|l|3, 9 Zellen dahinter (erkannt 2026-12-18T11:03:57)
  - bei 146,61: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `146|25|l|2` landet in 146|25|l|3, 19 Zellen dahinter (erkannt 2026-12-18T11:04:14)
  - bei 147,6: treffer:keiler (Pokal 14 → ?) — erste ungültige Zelle `162|24|b|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:04:17)
  - bei 144,64: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `144|22|l|2` landet in 144|22|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:04:18)
  - bei 147,6: treffer:keiler (Pokal 11 → ?) — erste ungültige Zelle `165|12|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:04:19)
  - bei 147,6: treffer:keiler (Pokal 14 → ?) — erste ungültige Zelle `162|22|b|2` nicht erreicht (Lauf endet gestorben bei 147.6), 5 Zellen dahinter (erkannt 2026-12-18T11:04:26)
  - bei 147,6: treffer:keiler (Pokal 14 → ?) — erste ungültige Zelle `161|21|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:04:31)
  - bei 146,15: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `146|22|l|2` landet in 146|22|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:04:32)
  - bei 147,6: treffer:keiler (Pokal 11 → ?) — erste ungültige Zelle `161|17|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:04:33)
  - bei 147,6: treffer:keiler (Pokal 11 → ?) — erste ungültige Zelle `159|12|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:04:38)
  - bei 147,51: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `147|25|l|2` landet in 147|25|l|3, 5 Zellen dahinter (erkannt 2026-12-18T11:04:54)
  - bei 147,6: treffer:keiler (Pokal 10 → ?) — erste ungültige Zelle `147|26|b|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:04:58)
  - bei 147,51: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `147|23|l|2` landet in 147|23|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:05:05)
  - bei 140,35: treffer:keiler (Pokal 4 → 5) — erste ungültige Zelle `140|25|l|0` landet in 140|25|l|1, 1 Zellen dahinter (erkannt 2026-12-18T11:05:07)
  - bei 147,6: treffer:keiler (Pokal 11 → ?) — erste ungültige Zelle `147|24|l|2` nicht erreicht (Lauf endet gestorben bei 147.6), 1 Zellen dahinter (erkannt 2026-12-18T11:05:07)
  - bei 140,49: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `140|19|l|1` landet in 140|19|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:05:17)
  - bei 138,89: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `138|22|l|1` landet in 138|22|l|2, 5 Zellen dahinter (erkannt 2026-12-18T11:05:22)
  - bei 144,6: treffer:keiler (Pokal 10 → ?) — erste ungültige Zelle `141|26|l|2` nicht erreicht (Lauf endet gestorben bei 144.6), 1 Zellen dahinter (erkannt 2026-12-18T11:05:27)
  - bei 142,05: treffer:keiler (Pokal 9 → 10) — erste ungültige Zelle `142|22|l|1` landet in 142|22|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:05:29)
  - bei 146,02: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `146|26|b|2` landet in 146|26|b|3, 2 Zellen dahinter (erkannt 2026-12-18T11:05:35)
  - bei 142,43: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `142|23|l|2` landet in 142|23|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:05:43)
  - bei 140,07: fortschritt:ball-verloren (Pokal 14 → 15) — erste ungültige Zelle `140|18|l|2` landet in 140|18|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:05:43)
  - bei 139,54: fortschritt:ball-verloren (Pokal 14 → 15) — erste ungültige Zelle `139|22|l|2` landet in 139|22|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:05:45)
  - bei 140,07: fortschritt:ball-verloren (Pokal 14 → 15) — erste ungültige Zelle `140|26|b|2` landet in 140|26|b|3, 2 Zellen dahinter (erkannt 2026-12-18T11:05:46)
  - bei 139,56: fortschritt:ball-verloren (Pokal 14 → 15) — erste ungültige Zelle `139|25|l|2` landet in 139|25|l|3, 8 Zellen dahinter (erkannt 2026-12-18T11:05:48)
  - bei 139,56: fortschritt:ball-verloren (Pokal 14 → 15) — erste ungültige Zelle `139|21|l|2` landet in 139|21|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:06:08)
  - bei 139,25: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `139|26|l|2` landet in 139|26|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:06:10)
  - bei 139,81: fortschritt:ball-verloren (Pokal 14 → 15) — erste ungültige Zelle `139|20|l|2` landet in 139|20|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:06:11)
  - bei 138,91: fortschritt:ball-verloren (Pokal 14 → 15) — erste ungültige Zelle `138|25|l|2` landet in 138|25|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:06:11)

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 34×, Wand (steckt) 11×, Decke (steckt) 3×
- **Treffer:** Ball flach 131×, Fuchs 101×, Ball als Flanke 2×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(145 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(54 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Steg oben *(41 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,2 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 8,8 → Steg oben *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 456× gewählt in 307 Zellen, 48 Fehlschläge, 73 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" — Fenster LASCH ≥400 ms (Druck J bei Bild 1459), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Druck J bei Bild 1459), Erw. 100 % · Kind 100 % · geglättet (2 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 1366), Erw. 99 % · Kind 84 %; Kind scheitert meist hängt bei 154 (33×) · geglättet (2 Tasten weg): LASCH ≥400 ms, Erw. 98 % · Kind 84 %; Kind scheitert meist hängt bei 154 (33×)
  - Steg oben: Fenster LASCH ≥400 ms (Druck J bei Bild 1366), Erw. 99 % · Kind 83 %; Kind scheitert meist hängt bei 153 (34×) · geglättet (3 Tasten weg): GUT 383 ms, Erw. 94 % · Kind 73 %; Kind scheitert meist hängt bei 153 (55×)
  - Boden: Fenster LASCH ≥400 ms (Druck D bei Bild 1416), Erw. 100 % · Kind 97 %; Kind scheitert meist hängt bei 154 (6×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 97 %; Kind scheitert meist hängt bei 154 (6×)
- **Veränderung:** 22 Zelle(n) nicht mehr erreicht
  - bei 157,68: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `157|17|l|2` landet in 157|17|l|3, 27 Zellen dahinter (erkannt 2026-12-18T11:00:07)
  - bei 155,74: fortschritt:ball-verloren (Pokal 8 → 9) — erste ungültige Zelle `174|20|b|1` landet in 174|20|b|2, 15 Zellen dahinter (erkannt 2026-12-18T11:01:50)
  - bei 156,78: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `156|18|l|2` landet in 156|18|l|3, 18 Zellen dahinter (erkannt 2026-12-18T11:02:52)
  - bei 154,84: fortschritt:ball-getreten (Pokal 8 → 9) — erste ungültige Zelle `159|18|b|1` landet in 159|18|b|2, 13 Zellen dahinter (erkannt 2026-12-18T11:02:57)
  - bei 155,74: fortschritt:ball-getreten (Pokal 8 → 9) — erste ungültige Zelle `156|17|l|1` landet in 156|17|l|2, 15 Zellen dahinter (erkannt 2026-12-18T11:03:51)
  - bei 156,53: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `156|18|l|1` landet in 156|18|l|2, 7 Zellen dahinter (erkannt 2026-12-18T11:03:54)
  - bei 158,33: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `158|18|b|1` landet in 158|18|b|2, 7 Zellen dahinter (erkannt 2026-12-18T11:03:56)
  - bei 159,77: treffer:fuchs (Pokal 18 → 10) — erste ungültige Zelle `161|22|l|3` landet in 159|26|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:03:58)
  - bei 154,6: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `154|26|b|1` landet in 154|26|b|2, 2 Zellen dahinter (erkannt 2026-12-18T11:04:07)
  - bei 155,15: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `155|17|l|2` landet in 155|17|l|3, 6 Zellen dahinter (erkannt 2026-12-18T11:04:14)
  - bei 154,6: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `154|23|l|1` landet in 154|23|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:04:14)
  - bei 157,43: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `157|16|l|1` landet in 157|16|l|2, 5 Zellen dahinter (erkannt 2026-12-18T11:04:20)
  - bei 155,1: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `155|26|b|2` landet in 155|26|b|3, 2 Zellen dahinter (erkannt 2026-12-18T11:04:23)
  - bei 159,16: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `159|13|l|2` landet in 159|13|l|3, 6 Zellen dahinter (erkannt 2026-12-18T11:04:23)
  - bei 158,26: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `158|16|l|2` landet in 158|16|l|3, 7 Zellen dahinter (erkannt 2026-12-18T11:04:25)
  - bei 156,94: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `156|13|l|2` landet in 156|13|l|3, 4 Zellen dahinter (erkannt 2026-12-18T11:04:28)
  - bei 157,43: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `157|18|b|1` landet in 157|18|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:04:30)
  - bei 155,88: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `155|18|l|2` landet in 155|18|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:04:40)
  - bei 154,26: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `154|15|l|2` landet in 154|15|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:04:42)
  - bei 157,36: fortschritt:ball-getreten (Pokal 13 → 14) — erste ungültige Zelle `158|17|l|2` landet in 158|17|l|3, 4 Zellen dahinter (erkannt 2026-12-18T11:04:44)
  - bei 154,6: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `154|24|b|2` landet in 154|24|b|3, 1 Zellen dahinter (erkannt 2026-12-18T11:04:51)
  - bei 156,47: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `156|16|l|2` landet in 156|16|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:04:52)

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 67×, Wand (steckt) 2×
- **Treffer:** Fuchs 257×, Ball als Flanke 25×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(65 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 10,1 *(11 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 8,8 → heuballen 162 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11 → heuballen 162 *(5 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 8,8 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 10,1 → Höhe 10,6 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 10 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,3 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,3 → Höhe 10,7 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,1 → Höhe 10,6 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 400× gewählt in 243 Zellen, 69 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „ohne Tritt in der Stelle" (geglättet) — Fenster KEINE HUERDE (keine Taste in der Passage), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Druck J bei Bild 1510), Erw. 100 % · Kind 99 %; Kind scheitert meist hängt bei 163 (3×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 1423), Erw. 100 % · Kind 100 % · geglättet (2 Tasten weg): KEINE HUERDE, Erw. 100 % · Kind 100 %
  - Höhe 10,1: Fenster LASCH ≥400 ms (Druck J bei Bild 1465), Erw. 90 % · Kind 76 %; Kind scheitert meist hängt bei 163 (49×) · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 77 % · Kind 67 %; Kind scheitert meist hängt bei 163 (66×)
  - Höhe 8,8: Fenster LASCH ≥400 ms (Druck J bei Bild 1492), Erw. 96 % · Kind 84 %; Kind scheitert meist hängt bei 163 (33×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 93 % · Kind 88 %; Kind scheitert meist hängt bei 163 (25×)
- **Veränderung:** 14 Zelle(n) nicht mehr erreicht
  - bei 163,6: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `163|22|l|1` landet in 163|22|l|2, 7 Zellen dahinter (erkannt 2026-12-18T11:00:44)
  - bei 163,6: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `163|24|l|1` landet in 163|24|l|2, 5 Zellen dahinter (erkannt 2026-12-18T11:03:25)
  - bei 163,6: treffer:fuchs (Pokal 14 → 15) — erste ungültige Zelle `163|21|b|2` landet in 163|21|b|3, 1 Zellen dahinter (erkannt 2026-12-18T11:03:30)
  - bei 162,15: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `162|12|l|2` landet in 162|12|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:03:33)
  - bei 163,84: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `163|20|b|2` landet in 163|20|b|3, 2 Zellen dahinter (erkannt 2026-12-18T11:03:34)
  - bei 163,05: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `163|13|l|2` landet in 163|13|l|3, 6 Zellen dahinter (erkannt 2026-12-18T11:03:36)
  - bei 161,12: treffer:fuchs (Pokal 18 → 10) — erste ungültige Zelle `162|23|b|3` landet in 161|26|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:03:40)
  - bei 162,94: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `162|15|l|1` landet in 162|15|l|2, 4 Zellen dahinter (erkannt 2026-12-18T11:03:50)
  - bei 164,15: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `164|16|l|2` landet in 164|16|l|3, 4 Zellen dahinter (erkannt 2026-12-18T11:03:52)
  - bei 162,93: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `162|18|l|1` landet in 162|18|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:03:55)
  - bei 162,15: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `162|13|l|2` landet in 162|13|l|3, 4 Zellen dahinter (erkannt 2026-12-18T11:04:05)
  - bei 161,74: fortschritt:ball-getreten (Pokal 9 → 10) — erste ungültige Zelle `161|18|l|1` landet in 161|18|l|2, 3 Zellen dahinter (erkannt 2026-12-18T11:04:08)
  - bei 163,6: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `163|20|l|1` landet in 163|20|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:04:12)
  - bei 162,74: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `162|19|l|2` landet in 162|19|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:04:38)

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 1094×
- **Lösungen:** 9 verschiedene
  - ohne Tritt in der Stelle *(61 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - pfahl 183 *(22 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kante 164 → Höhe 10 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Kante 164 → Höhe 10 → seerose 180,5 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 180,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 10 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Springen)*
  - Kante 164 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 868× gewählt in 435 Zellen, 1094 Fehlschläge, 133 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Kante 164 → Höhe 10" — Fenster LASCH ≥400 ms (Druck J bei Bild 1795), Erw. 100 % · Kind 99 %
  - Zielweg: Fenster ENG 67 ms (Loslassen J bei Bild 1638), Erw. 78 % · Kind 67 %; Kind scheitert meist tot bei 185 (53×), tot bei 184 (14×) · geglättet (3 Tasten weg): SEHR ENG 33 ms, Erw. 42 % · Kind 43 %; Kind scheitert meist tot bei 185 (108×), tot bei 184 (7×)
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 1534), Erw. 79 % · Kind 63 %; Kind scheitert meist tot bei 185 (57×), hängt bei 182 (10×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 82 % · Kind 82 %; Kind scheitert meist tot bei 185 (36×), hängt bei 182 (1×)
  - Kante 164 → Höhe 10: Fenster LASCH ≥400 ms (Druck J bei Bild 1795), Erw. 100 % · Kind 99 %; Kind scheitert meist tot bei 185 (2×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 100 % · Kind 98 %; Kind scheitert meist tot bei 185 (5×)
  - seerose 180,5: Fenster LASCH ≥400 ms (Druck J bei Bild 1534), Erw. 93 % · Kind 74 %; Kind scheitert meist tot bei 185 (34×), tot bei 184 (13×) · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 82 % · Kind 72 %; Kind scheitert meist tot bei 185 (41×), tot bei 184 (16×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** 28 Zelle(n) nicht mehr erreicht
  - bei 184,06: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `184|24|l|2` landet in 184|24|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:09)
  - bei 183,6: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `183|19|l|2` landet in 183|19|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:12)
  - bei 184,04: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `184|25|b|2` landet in 184|25|b|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:18)
  - bei 181,05: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `181|26|l|2` landet in 181|26|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:02:21)
  - bei 182,61: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `182|25|b|2` landet in 182|25|b|3, 4 Zellen dahinter (erkannt 2026-12-18T11:02:21)
  - bei 184,23: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `184|25|l|2` landet in 184|25|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:23)
  - bei 178,34: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `178|19|l|2` landet in 178|19|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:02:28)
  - bei 185,85: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `185|25|l|2` landet in 185|25|l|3, 8 Zellen dahinter (erkannt 2026-12-18T11:02:29)
  - bei 185,5: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `185|20|l|2` landet in 185|20|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:29)
  - bei 183,16: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `183|25|l|2` landet in 183|25|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:32)
  - bei 183,78: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `183|23|l|2` landet in 183|23|l|3, 5 Zellen dahinter (erkannt 2026-12-18T11:02:34)
  - bei 180,13: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `180|21|l|2` landet in 180|21|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:42)
  - bei 182,73: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `182|20|l|2` landet in 182|20|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:44)
  - bei 182,6: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `182|26|l|2` landet in 182|26|l|3, 5 Zellen dahinter (erkannt 2026-12-18T11:02:55)
  - bei 181,61: fortschritt:ball-verloren (Pokal 9 → 10) — erste ungültige Zelle `181|24|l|1` landet in 181|24|l|2, 13 Zellen dahinter (erkannt 2026-12-18T11:02:56)
  - bei 183,4: fortschritt:ball-verloren (Pokal 9 → 10) — erste ungültige Zelle `183|24|l|1` landet in 183|24|l|2, 6 Zellen dahinter (erkannt 2026-12-18T11:02:58)
  - bei 181,94: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `181|23|l|2` landet in 181|23|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:03:02)
  - bei 177,03: treffer:fuchs (Pokal 19 → 20) — erste ungültige Zelle `177|20|b|3` landet in 177|20|b|4, 1 Zellen dahinter (erkannt 2026-12-18T11:03:04)
  - bei 181,05: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `181|25|l|2` landet in 181|25|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:03:07)
  - bei 182,65: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `182|25|l|2` landet in 182|25|l|3, 4 Zellen dahinter (erkannt 2026-12-18T11:03:09)
  - bei 178,13: fortschritt:ball-verloren (Pokal 9 → 10) — erste ungültige Zelle `178|15|l|1` landet in 178|15|l|2, 8 Zellen dahinter (erkannt 2026-12-18T11:03:10)
  - bei 179,26: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `179|21|l|2` landet in 179|21|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:03:13)
  - bei 183,4: fortschritt:ball-verloren (Pokal 9 → 10) — erste ungültige Zelle `183|25|l|1` landet in 183|25|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:03:14)
  - bei 176,81: fortschritt:ball-verloren (Pokal 9 → 10) — erste ungültige Zelle `176|17|l|1` landet in 176|17|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:03:17)
  - bei 180,55: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `180|26|b|2` landet in 180|26|b|3, 1 Zellen dahinter (erkannt 2026-12-18T11:03:20)
  - bei 180,71: fortschritt:ball-verloren (Pokal 9 → 10) — erste ungültige Zelle `180|26|b|1` landet in 180|26|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:03:21)
  - bei 179,87: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `179|19|l|2` landet in 179|19|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:03:26)
  - bei 177,39: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `177|14|l|2` landet in 177|14|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:03:30)

### Häufung 196–212 (Fuchs 196, Keiler 205)

*Kachel 196–212 · Revier von Fuchs 196 und Keiler 205*

- **Grund:** dritter Treffer (Tod) 826×, Wand (steckt) 1×
- **Treffer:** Keiler 2486×, Ball als Flanke 644×, Fuchs 468×, +1 weitere
- **Lösungen:** 25 verschiedene
  - Höhe 10,7 *(29 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - ohne Tritt in der Stelle *(25 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 10,7 → heuballen 205 → Höhe 10,7 *(14 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,4 → Höhe 12,3 → Höhe 11,4 *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,7 → Boden *(12 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - heuballen 205 → Höhe 10,7 *(9 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,4 → Höhe 12,3 → Höhe 11,4 → Boden *(8 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 → Höhe 10,7 *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 10,9 *(6 Zellen dahinter, Tasten: Springen)*
  - heuballen 205 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - Boden *(4 Zellen dahinter, Tasten: Springen)*
  - heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 → heuballen-stapel 208,5 → Boden *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 → Höhe 11,8 → Höhe 12,1 → Boden *(3 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 11,4 → Höhe 12,3 *(3 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 11,8 → heuballen-stapel 208,5 *(2 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10,7 → heuballen 205 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10,8 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,2 → Höhe 9,9 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 12,2 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 10 → Höhe 10,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2736× gewählt in 1135 Zellen, 827 Fehlschläge, 75 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" (geglättet) — Fenster LASCH ≥400 ms (Druck J bei Bild 1811), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster LASCH ≥400 ms (Richtung R→stehen bei Bild 1779), Erw. 96 % · Kind 89 %; Kind scheitert meist tot bei 204 (16×), tot bei 208 (5×) · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %; Kind scheitert meist tot bei 204 (1×)
  - Höhe 10,7: Fenster GUT 267 ms (Loslassen J bei Bild 1778), Erw. 91 % · Kind 80 %; Kind scheitert meist tot bei 208 (29×), tot bei 215 (4×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 97 %; Kind scheitert meist tot bei 208 (4×), tot bei 217 (2×)
  - Höhe 9,2: Fenster ENG 67 ms (Richtung R→L bei Bild 1929), Erw. 71 % · Kind 56 %; Kind scheitert meist hängt bei 208 (24×), tot bei 208 (15×) · geglättet (3 Tasten weg): SEHR ENG 0 ms, Erw. 43 % · Kind 37 %; Kind scheitert meist tot bei 208 (97×), tot bei 204 (17×)
  - ohne Tritt in der Stelle: Fenster GUT 167 ms (Druck J bei Bild 1744), Erw. 69 % · Kind 58 %; Kind scheitert meist hängt bei 208 (23×), tot bei 215 (17×) · geglättet (2 Tasten weg): ENG 117 ms, Erw. 73 % · Kind 40 %; Kind scheitert meist tot bei 204 (38×), tot bei 208 (33×)
- **Veränderung:** 40 Zelle(n) nicht mehr erreicht
  - bei 200,69: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `200|24|l|2` landet in 200|24|l|3, 5 Zellen dahinter (erkannt 2026-12-18T10:59:58)
  - bei 201,67: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `201|23|l|1` landet in 201|23|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:00:13)
  - bei 204,84: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `204|22|l|2` landet in 204|22|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:00:14)
  - bei 201,59: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `201|26|b|2` landet in 201|26|b|3, 5 Zellen dahinter (erkannt 2026-12-18T11:00:30)
  - bei 196,94: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `196|19|l|1` landet in 196|19|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:00:40)
  - bei 201,59: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `201|22|l|2` landet in 201|22|l|3, 11 Zellen dahinter (erkannt 2026-12-18T11:00:43)
  - bei 203,38: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `203|23|l|2` landet in 203|23|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:00:44)
  - bei 204,28: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `204|26|l|2` landet in 204|26|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:00:54)
  - bei 204,61: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `204|24|l|2` landet in 204|24|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:00:55)
  - bei 203,38: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `203|26|b|2` landet in 203|26|b|3, 2 Zellen dahinter (erkannt 2026-12-18T11:00:55)
  - bei 198,2: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `198|21|l|2` landet in 198|21|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:01:06)
  - bei 197,49: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `197|25|l|1` landet in 197|25|l|2, 3 Zellen dahinter (erkannt 2026-12-18T11:01:10)
  - bei 200,66: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `200|22|l|2` landet in 200|22|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:01:13)
  - bei 198,07: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `198|17|l|2` landet in 198|17|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:01:15)
  - bei 203,38: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `203|22|l|2` landet in 203|22|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:01:18)
  - bei 199,11: treffer:fuchs (Pokal 14 → 15) — erste ungültige Zelle `199|19|l|2` landet in 199|19|l|3, 5 Zellen dahinter (erkannt 2026-12-18T11:01:21)
  - bei 197,41: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `197|23|l|1` landet in 197|23|l|2, 7 Zellen dahinter (erkannt 2026-12-18T11:01:24)
  - bei 199,11: treffer:fuchs (Pokal 14 → 15) — erste ungültige Zelle `199|20|l|2` landet in 199|20|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:01:27)
  - bei 196,23: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `196|23|b|2` landet in 196|23|b|3, 13 Zellen dahinter (erkannt 2026-12-18T11:01:30)
  - bei 196,12: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `196|18|l|1` landet in 196|18|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:01:31)
  - bei 200,75: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `200|25|l|1` landet in 200|25|l|2, 3 Zellen dahinter (erkannt 2026-12-18T11:01:38)
  - bei 198,22: treffer:fuchs (Pokal 14 → 15) — erste ungültige Zelle `198|24|b|2` landet in 198|24|b|3, 1 Zellen dahinter (erkannt 2026-12-18T11:01:44)
  - bei 198,69: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `198|24|l|1` landet in 198|24|l|2, 5 Zellen dahinter (erkannt 2026-12-18T11:01:45)
  - bei 207,97: anderer Weg (Pokal 25 → 25) — erste ungültige Zelle `207|23|l|4` landet in 207|26|b|4, 1 Zellen dahinter (erkannt 2026-12-18T11:01:50)
  - bei 196,25: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `196|20|l|2` landet in 196|20|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:01:53)
  - bei 198,72: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `198|26|b|1` landet in 198|26|b|2, 4 Zellen dahinter (erkannt 2026-12-18T11:01:54)
  - bei 198,65: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `198|25|l|1` landet in 198|25|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:01:59)
  - bei 198,03: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `198|20|l|1` landet in 198|20|l|2, 2 Zellen dahinter (erkannt 2026-12-18T11:02:02)
  - bei 196,87: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `196|19|l|2` landet in 196|19|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:02:06)
  - bei 196,82: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `196|23|l|1` landet in 196|23|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:02:07)
  - bei 196,97: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `196|21|l|1` landet in 196|21|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:02:09)
  - bei 196,73: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `196|26|b|2` landet in 196|26|b|3, 2 Zellen dahinter (erkannt 2026-12-18T11:02:09)
  - bei 196,87: treffer:fuchs (Pokal 9 → 10) — erste ungültige Zelle `196|25|l|1` landet in 196|25|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:02:10)
  - bei 197,13: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `197|20|l|2` landet in 197|20|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:02:10)
  - bei 197,08: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `197|19|l|2` landet in 197|19|l|3, 1 Zellen dahinter (erkannt 2026-12-18T11:02:12)
  - bei 198,03: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `198|22|l|1` landet in 198|22|l|2, 1 Zellen dahinter (erkannt 2026-12-18T11:02:12)
  - bei 197,52: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `197|22|l|2` landet in 197|22|l|3, 3 Zellen dahinter (erkannt 2026-12-18T11:02:12)
  - bei 197,41: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `197|24|l|1` landet in 197|24|l|2, 3 Zellen dahinter (erkannt 2026-12-18T11:02:15)
  - bei 197,72: treffer:ball-flach (Pokal 9 → 10) — erste ungültige Zelle `197|26|b|1` landet in 197|26|b|2, 1 Zellen dahinter (erkannt 2026-12-18T11:02:18)
  - bei 196,62: fortschritt:ball-getreten (Pokal 14 → 15) — erste ungültige Zelle `196|23|l|2` landet in 196|23|l|3, 2 Zellen dahinter (erkannt 2026-12-18T11:02:22)

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 2406×, dritter Treffer (Tod) 28×, Wand (steckt) 2×
- **Treffer:** Ball als Flanke 197×
- **Lösungen:** 16 verschiedene
  - ohne Tritt in der Stelle *(75 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → torfsode 230,5 *(10 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - pfahl 228 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - pfahl 215,5 → pfahl 220,5 → pfahl 228 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 215,5 → pfahl 220,5 → Höhe 12,4 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 220,5 → Höhe 12,9 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 13,2 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 215,5 → pfahl 220,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 215,5 → pfahl 220,5 → seerose 225,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-klein 223 → seerose 225,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - pfahl 220,5 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Boden → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - pfahl 215,5 → buelte-klein 223 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2304× gewählt in 797 Zellen, 2436 Fehlschläge, 856 Versuche bzw. 24 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „ohne Tritt in der Stelle" — Fenster GUT 133 ms (Druck J bei Bild 1927), Erw. 89 % · Kind 74 %
  - Zielweg: Fenster SEHR ENG 50 ms (Druck J bei Bild 1924), Erw. 48 % · Kind 43 %; Kind scheitert meist tot bei 225 (69×), tot bei 224 (25×) · geglättet (1 Taste weg): SEHR ENG 50 ms, Erw. 56 % · Kind 46 %; Kind scheitert meist tot bei 225 (74×), tot bei 224 (23×)
  - ohne Tritt in der Stelle: Fenster GUT 133 ms (Druck J bei Bild 1927), Erw. 89 % · Kind 74 %; Kind scheitert meist tot bei 225 (11×), tot bei 224 (11×) · geglättet (3 Tasten weg): GUT 133 ms, Erw. 88 % · Kind 70 %; Kind scheitert meist tot bei 225 (23×), hängt bei 227 (13×)
  - pfahl 215,5: Fenster GUT 133 ms (Loslassen J bei Bild 1891), Erw. 54 % · Kind 36 %; Kind scheitert meist tot bei 215 (50×), tot bei 217 (32×) · geglättet (2 Tasten weg): GUT 133 ms, Erw. 62 % · Kind 36 %; Kind scheitert meist tot bei 215 (36×), tot bei 217 (36×)
  - pfahl 215,5 → seerose 218 → seerose 225,5: Fenster ENG 100 ms (Loslassen J bei Bild 2048), Erw. 57 % · Kind 35 %; Kind scheitert meist tot bei 215 (83×), tot bei 217 (23×) · geglättet (4 Tasten weg): ENG 100 ms, Erw. 56 % · Kind 31 %; Kind scheitert meist tot bei 215 (103×), tot bei 225 (18×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 83×, UNBEKANNT (steckt) 1×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(94 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen-stapel 236,7 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,8 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 476× gewählt in 145 Zellen, 84 Fehlschläge, 333 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Höhe 8,8" (geglättet) — Fenster LASCH ≥400 ms (Loslassen J bei Bild 2147), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster GUT 317 ms (Druck J bei Bild 2118), Erw. 87 % · Kind 57 %; Kind scheitert meist hängt bei 239 (86×) · geglättet (1 Taste weg): GUT 317 ms, Erw. 88 % · Kind 62 %; Kind scheitert meist hängt bei 239 (76×)
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Loslassen S bei Bild 2051), Erw. 100 % · Kind 93 %; Kind scheitert meist hängt bei 239 (15×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 100 % · Kind 93 %; Kind scheitert meist hängt bei 239 (15×)
  - Höhe 8,8: Fenster LASCH ≥400 ms (Loslassen J bei Bild 2147), Erw. 80 % · Kind 67 %; Kind scheitert meist hängt bei 239 (67×) · geglättet (4 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
  - heuballen-stapel 236,7: Fenster GUT 233 ms (Loslassen J bei Bild 2270), Erw. 81 % · Kind 61 %; Kind scheitert meist hängt bei 239 (78×), hängt bei 236 (1×) · geglättet (1 Taste weg): GUT 233 ms, Erw. 62 % · Kind 48 %; Kind scheitert meist hängt bei 239 (105×)
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 351×, Wand (steckt) 28×, Decke (steckt) 14×
- **Treffer:** Ball flach 669×, Fuchs 566×, Ball als Flanke 1×
- **Lösungen:** 16 verschiedene
  - ohne Tritt in der Stelle *(197 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(27 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(17 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 7,2 *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 8,2 *(8 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 7,4 → Höhe 8,4 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 7,3 → Höhe 7,8 → Steg oben *(3 Zellen dahinter, Tasten: Schießen)*
  - Höhe 7 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,1 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,1 → Steg oben *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 7,1 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 7,6 → Höhe 8,5 *(1 Zelle dahinter, Tasten: Schießen)*
  - Höhe 8,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Steg oben → Höhe 8,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 7,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 7,4 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1036× gewählt in 354 Zellen, 393 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Boden" — Fenster GUT 217 ms (Druck S bei Bild 2439), Erw. 99 % · Kind 91 %
  - Zielweg: Fenster LASCH ≥400 ms (Loslassen D bei Bild 2217), Erw. 99 % · Kind 87 %; Kind scheitert meist hängt bei 246 (27×) · geglättet (2 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 81 %; Kind scheitert meist hängt bei 246 (38×)
  - ohne Tritt in der Stelle: Fenster LASCH ≥400 ms (Druck J bei Bild 2128), Erw. 82 % · Kind 67 %; Kind scheitert meist tot bei 249 (48×), hängt bei 246 (10×) · geglättet (1 Taste weg): LASCH ≥400 ms, Erw. 83 % · Kind 70 %; Kind scheitert meist hängt bei 246 (58×), tot bei 250 (3×)
  - Steg oben: Fenster ENG 83 ms (Loslassen J bei Bild 2190), Erw. 81 % · Kind 71 %; Kind scheitert meist hängt bei 246 (37×), tot bei 250 (18×) · geglättet (4 Tasten weg): GUT 150 ms, Erw. 74 % · Kind 56 %; Kind scheitert meist hängt bei 246 (44×), tot bei 250 (41×)
  - Boden: Fenster GUT 217 ms (Druck S bei Bild 2439), Erw. 99 % · Kind 91 %; Kind scheitert meist hängt bei 246 (19×) · geglättet (4 Tasten weg): GUT 217 ms, Erw. 100 % · Kind 85 %; Kind scheitert meist hängt bei 246 (30×)
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 252–260 (Fuchs 249,5, Fuchs 257,8)

*Kachel 252–260 · Revier von Fuchs 249,5 und Fuchs 257,8*

- **Grund:** dritter Treffer (Tod) 1074×, Wand (steckt) 1×
- **Treffer:** Fuchs 1530×, Ball flach 518×, Ball als Flanke 62×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(79 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - heuballen 255,9 → torflore 258,4 *(16 Zellen dahinter, Tasten: Zurück, Springen)*
  - heuballen 255,9 *(12 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Boden *(9 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 8,8 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → heuballen 255,9 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - heuballen 255,9 → torflore 258,4 → heuballen 255,9 *(4 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - torflore 258,4 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,6 → Höhe 10,4 → Höhe 9,7 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,7 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,1 → torflore 258,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1880× gewählt in 585 Zellen, 1075 Fehlschläge, 413 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Boden" (geglättet) — Fenster LASCH ≥400 ms (Loslassen J bei Bild 2363), Erw. 100 % · Kind 100 %
  - Zielweg: Fenster ENG 117 ms (Richtung R→L bei Bild 2281), Erw. 81 % · Kind 75 %; Kind scheitert meist tot bei 263 (17×), tot bei 257 (13×) · geglättet (1 Taste weg): ENG 117 ms, Erw. 82 % · Kind 70 %; Kind scheitert meist tot bei 263 (27×), hängt bei 257 (10×)
  - ohne Tritt in der Stelle: Fenster GUT 150 ms (Druck J bei Bild 2256), Erw. 92 % · Kind 65 %; Kind scheitert meist tot bei 257 (25×), tot bei 263 (23×) · geglättet (2 Tasten weg): GUT 317 ms, Erw. 66 % · Kind 52 %; Kind scheitert meist tot bei 255 (75×), tot bei 257 (22×)
  - Höhe 11,3 → Höhe 11,9: Fenster SEHR ENG 33 ms (Richtung R→L bei Bild 2413), Erw. 68 % · Kind 54 %; Kind scheitert meist hängt bei 257 (67×), tot bei 263 (23×) · geglättet (1 Taste weg): ENG 83 ms, Erw. 71 % · Kind 47 %; Kind scheitert meist hängt bei 257 (83×), tot bei 263 (15×)
  - Boden: Fenster LASCH ≥400 ms (Loslassen J bei Bild 2363), Erw. 89 % · Kind 82 %; Kind scheitert meist tot bei 265 (15×), tot bei 263 (11×) · geglättet (3 Tasten weg): LASCH ≥400 ms, Erw. 100 % · Kind 100 %
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 3356×, dritter Treffer (Tod) 73×, Wand (steckt) 1×
- **Treffer:** Fuchs 121×, Ball flach 5×, Ball als Flanke 4×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(32 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torflore 258,4 → Höhe 12,5 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - seerose 270 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - torfsode 276 *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - torflore 258,4 → Höhe 12,4 → torfsode 276 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 13,2 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torflore 258,4 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 273 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,4 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - torflore 258,4 → Höhe 12,4 → buelte-gross 267 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 13,2 → torfsode 276 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torflore 258,4 → pfahl 264 → Höhe 12,6 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - torflore 258,4 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,6 *(1 Zelle dahinter, Tasten: Springen)*
  - torflore 258,4 → pfahl 264 → seerose 270 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2040× gewählt in 710 Zellen, 3430 Fehlschläge, 180 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum für Menschen** (A6; erwachsen σ 2 Bilder, kind σ 4 Bilder — Annahmen): beste Lösung „Zielweg" (geglättet) — Fenster GUT 317 ms (Druck J bei Bild 2365), Erw. 98 % · Kind 76 %
  - Zielweg: Fenster GUT 250 ms (Druck J bei Bild 2419), Erw. 71 % · Kind 72 %; Kind scheitert meist tot bei 272 (42×), tot bei 266 (10×) · geglättet (5 Tasten weg): GUT 317 ms, Erw. 98 % · Kind 76 %; Kind scheitert meist tot bei 272 (37×), tot bei 266 (12×)
  - ohne Tritt in der Stelle: Fenster SEHR ENG 0 ms (Druck J bei Bild 2455), Erw. 26 % · Kind 21 %; Kind scheitert meist tot bei 266 (55×), tot bei 272 (33×) · geglättet (1 Taste weg): SEHR ENG 0 ms, Erw. 20 % · Kind 26 %; Kind scheitert meist tot bei 266 (45×), tot bei 275 (31×)
  - torflore 258,4 → seerose 270: Fenster GUT 167 ms (Richtung R→stehen bei Bild 2559), Erw. 76 % · Kind 48 %; Kind scheitert meist tot bei 275 (44×), tot bei 272 (32×) · geglättet (4 Tasten weg): ENG 117 ms, Erw. 72 % · Kind 51 %; Kind scheitert meist tot bei 275 (46×), tot bei 272 (22×)
  - torflore 258,4 → seerose 270 → torfsode 276: Fenster GUT 167 ms (Richtung R→stehen bei Bild 2559), Erw. 77 % · Kind 55 %; Kind scheitert meist tot bei 275 (41×), tot bei 272 (23×) · geglättet (3 Tasten weg): ENG 117 ms, Erw. 69 % · Kind 44 %; Kind scheitert meist tot bei 275 (55×), tot bei 272 (21×)
- **Spielraum laut Lückenbericht** (2026-12-18, feste Folge, nur Wasserlücken): 262–264 LASCH 700 ms · 264,77–267 GUT 342 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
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

Jeder Eintrag hier ist ein Mangel der Szene, nicht des Levels: Dort weiß das Spiel nicht, warum es endete, und der Lerner kann nicht gezielt anders probieren.

- Kante bei 240 · steckt: 1× (Kachel 239,5–239,5)

## Was sich am Level geändert hat (Nachprüfung)

Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht werden, fliegen aus dem Archiv und werden neu erschlossen.

Gruppiert nach Stelle; was in keiner Stelle liegt, je zehn Kacheln.

| Sitzung | wo | Kacheln | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |
|---|---|---|---|---|---|---|
| 3 | Kanal 56–77 | 55,69–76,26 | 30 | 159 | fortschritt:ball-verloren (12×) | Zelle `59|23|l|0`: Pokal 4 → 5, x 59.67 → 59.67 |
| 3 | Kachel 70–80 | 77,35–78,94 | 2 | 3 | fortschritt:ball-getreten (2×) | Zelle `77|23|l|1`: Pokal 5 → 6, x 77.35 → 77.35 |
| 3 | Kachel 80–90 | 83,66–89,83 | 18 | 120 | fortschritt:ball-getreten (9×) | Zelle `83|19|b|0`: Pokal 0 → 1, x 83.95 → 83.95 |
| 3 | Kachel 90–100 | 90,22–93,22 | 12 | 25 | fortschritt:ball-getreten (6×) | Zelle `90|15|l|0`: Pokal 4 → 5, x 90.4 → 90.4 |
| 3 | Kanal 95–113 | 93,5–112,94 | 53 | 138 | fortschritt:ball-getreten (39×) | Zelle `95|17|b|2`: Pokal 10 → 11, x 95.26 → 95.26 |
| 3 | Kachel 110–120 | 113,11–119,81 | 27 | 105 | fortschritt:ball-getreten (23×) | Zelle `113|26|l|2`: Pokal 10 → 11, x 113.17 → 113.17 |
| 3 | Kachel 120–130 | 120,27–127,88 | 42 | 158 | fortschritt:ball-getreten (23×) | Zelle `126|21|b|2`: Pokal 14 → 15, x 126.85 → 126.85 |
| 3 | Häufung 128–132 (Fuchs 125, Keiler 133) | 128,04–131,54 | 24 | 96 | fortschritt:ball-getreten (11×) | Zelle `131|20|b|2`: Pokal 14 → 15, x 131.18 → 131.18 |
| 3 | Kachel 130–140 | 132,51–137,84 | 36 | 123 | treffer:keiler (21×) | Zelle `133|22|l|0`: Pokal 4 → 5, x 133.7 → 133.7 |
| 3 | Kanal 140–148 | 138,89–147,6 | 49 | 168 | treffer:keiler (31×) | Zelle `139|18|l|2`: Pokal 13 → 14, x 139.45 → 139.45 |
| 3 | Kachel 140–150 | 148,4–149,3 | 6 | 10 | fortschritt:ball-getreten (5×) | Zelle `149|25|l|2`: Pokal 14 → 15, x 149.09 → 149.09 |
| 3 | Kachel 150–160 | 150,1–153,98 | 14 | 53 | fortschritt:ball-getreten (13×) | Zelle `151|20|l|2`: Pokal 13 → 14, x 151.09 → 151.09 |
| 3 | Niedriger Steg 155–161 | 154,26–159,77 | 22 | 148 | fortschritt:ball-getreten (20×) | Zelle `157|17|l|2`: Pokal 14 → 15, x 157.68 → 157.68 |
| 3 | Kante bei 164 | 161,12–164,15 | 14 | 44 | fortschritt:ball-getreten (9×) | Zelle `163|22|l|1`: Pokal 9 → 10, x 163.6 → 163.6 |
| 3 | Kachel 160–170 | 164,5–169,42 | 18 | 83 | fortschritt:ball-getreten (15×) | Zelle `164|19|l|2`: Pokal 14 → 15, x 164.82 → 164.82 |
| 3 | Kachel 170–180 | 170,11–176,32 | 18 | 76 | fortschritt:ball-getreten (13×) | Zelle `171|20|l|2`: Pokal 14 → 15, x 171.78 → 171.78 |
| 3 | Kanal 178–186 | 176,81–185,85 | 28 | 81 | fortschritt:ball-getreten (21×) | Zelle `184|24|l|2`: Pokal 14 → 15, x 184.06 → 184.06 |
| 3 | Kachel 180–190 | 186,01–189,86 | 12 | 53 | fortschritt:ball-getreten (9×) | Zelle `186|21|l|2`: Pokal 14 → 15, x 186.4 → 186.4 |
| 3 | Kachel 190–200 | 190,38–195,9 | 35 | 116 | fortschritt:ball-getreten (21×) | Zelle `193|24|b|2`: Pokal 13 → ?, x 193.19 → 193.1 |
| 3 | Häufung 196–212 (Fuchs 196, Keiler 205) | 196,12–207,97 | 40 | 114 | fortschritt:ball-getreten (20×) | Zelle `200|24|l|2`: Pokal 14 → 15, x 200.69 → 200.69 |
| 5 | Kachel 170–180 | 170,85–170,85 | 1 | 4 | fortschritt:ball-getreten (1×) | Zelle `171|19|l|5`: Pokal 33 → 33, x 171.22 → 170.85 |
| 7 | Kanal 15–24 | 17,81–23,71 | 15 | 39 | fortschritt:ball-verloren (8×) | Zelle `21|23|l|0`: Pokal 1 → 1, x 21.02 → 21.02 |
| 7 | Kachel 20–30 | 24,6–29,08 | 3848 | 11472 | fortschritt:ball-verloren (3845×) | Zelle `32|22|l|0`: Pokal 0 → 0, x 32.1 → 29.05 |
| 7 | Kachel 30–40 | 31,35–34,07 | 8 | 45 | fortschritt:ball-verloren (6×) | Zelle `30|22|b|0`: Pokal 0 → 5, x 30.42 → 31.35 |
| 7 | Kanal 36–41 | 40,6–40,6 | 1 | 1 | treffer:ball-flach (1×) | Zelle `48|23|l|0`: Pokal 0 → ?, x 48.94 → 40.6 |
| 7 | Kachel 130–140 | 135,6–135,6 | 1 | 0 | tod:gegner (1×) | `291|23|l|5` endet gestorben bei 135.6 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 7, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 17: 1, 18: 2, 19: 5, 20: 3, 21: 4, 22: 2, 23: 2, 24: 1, 25: 14, 26: 2, 27: 6, 29: 3934, 31: 9, 32: 1, 34: 1, 40: 1

## Was dieser Bericht nicht weiß

- **Spielraum für Menschen** (A6) ist ein Modell: Jeder Tastendruck der Passage streut normalverteilt (σ erwachsen 2 Bilder, kind 4 Bilder — **Annahmen**, nicht gemessen), und der Mensch drückt blind nach der Uhr: Er gleicht einen verpatzten Sprung nicht beim nächsten aus. Wo der Lerner anhält oder wendet, unterschätzt das den Menschen; darum wird jede Lösung auch geglättet gemessen. Gemessen am Archivstand 2026-12-18T12:29:33 — **das Archiv ist inzwischen 2026-12-18T13:35:19, die Werte können veraltet sein**.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-18T13:35:19","versuche":48720,"beispiel":false,"bestwert":295.56,"stellen":{"kanal-15-24":{"durch":true,"loesungen":3,"fehlschlaege":61,"gewaehlt":116,"mensch":{"erwachsen":0.88,"kind":0.675}},"kanal-36-41":{"durch":true,"loesungen":13,"fehlschlaege":63,"gewaehlt":92,"mensch":{"erwachsen":1,"kind":1}},"kanal-56-77":{"durch":true,"loesungen":8,"fehlschlaege":263,"gewaehlt":432,"mensch":{"erwachsen":0.995,"kind":0.89}},"kante-82":{"durch":true,"loesungen":5,"fehlschlaege":0,"gewaehlt":100,"mensch":{"erwachsen":1,"kind":1}},"kanal-95-113":{"durch":true,"loesungen":17,"fehlschlaege":47,"gewaehlt":692,"mensch":{"erwachsen":1,"kind":1}},"haeufung-128-132":{"durch":true,"loesungen":14,"fehlschlaege":141,"gewaehlt":416,"mensch":{"erwachsen":1,"kind":1}},"kanal-140-148":{"durch":true,"loesungen":9,"fehlschlaege":1366,"gewaehlt":624,"mensch":{"erwachsen":0.835,"kind":0.855}},"steg-155-161":{"durch":true,"loesungen":6,"fehlschlaege":48,"gewaehlt":456,"mensch":{"erwachsen":1,"kind":1}},"kante-164":{"durch":true,"loesungen":11,"fehlschlaege":69,"gewaehlt":400,"mensch":{"erwachsen":1,"kind":1}},"kanal-178-186":{"durch":true,"loesungen":9,"fehlschlaege":1094,"gewaehlt":868,"mensch":{"erwachsen":1,"kind":0.99}},"haeufung-196-212":{"durch":true,"loesungen":25,"fehlschlaege":827,"gewaehlt":2736,"mensch":{"erwachsen":1,"kind":0.995}},"kanal-214-232":{"durch":true,"loesungen":16,"fehlschlaege":2436,"gewaehlt":2304,"mensch":{"erwachsen":0.885,"kind":0.735}},"kante-240":{"durch":true,"loesungen":3,"fehlschlaege":84,"gewaehlt":476,"mensch":{"erwachsen":1,"kind":1}},"steg-247-252":{"durch":true,"loesungen":16,"fehlschlaege":393,"gewaehlt":1036,"mensch":{"erwachsen":0.99,"kind":0.905}},"haeufung-252-260":{"durch":true,"loesungen":11,"fehlschlaege":1075,"gewaehlt":1880,"mensch":{"erwachsen":1,"kind":1}},"kanal-262-278":{"durch":true,"loesungen":15,"fehlschlaege":3430,"gewaehlt":2040,"mensch":{"erwachsen":0.975,"kind":0.755}}}}
-->
