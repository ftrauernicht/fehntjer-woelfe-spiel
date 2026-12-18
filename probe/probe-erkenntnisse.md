# Erkenntnisse des Lerners: probe · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-durchkommer.json`, Stand des Archivs 2026-12-18T12:29:33 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 295,56** (Zelle `285|24|l|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 68 (Tor braucht 26) — Zielweg 2584 Bilder = 43,1 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 1 von 20088 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (**verfehlt**, siehe unten) |
| Schwerste Stellen | 1. Kanal 262–278 · 2. Kanal 214–232 · 3. Häufung 196–212 (Fuchs 196, Keiler 205) |
| Sitzungen | 8: #1 frisch, 17476 Versuche in 8 min · #2 aus Archiv, 12 Versuche in 27 s · #3 aus Archiv, 0 Versuche in 14 min · #4 aus Archiv, 4780 Versuche in 5 min · #5 aus Archiv, 0 Versuche in 14 min · #6 aus Archiv, 5160 Versuche in 6 min · #7 aus Archiv, 0 Versuche in 11 min · #8 aus Archiv, 17324 Versuche in 8 min |
| Stichproben „geladen = am Stück" | 23 gut, 0 schlecht |
| Umfang | 44752 Versuche, 10997 Zellen, 5000 Ereignisse plus 34682 verdichtete |
| Seit dem letzten Bericht | erster Bericht — nichts zu vergleichen |

Die Reihenfolge der schwersten Stellen geht nach **Suchaufwand**: wie oft der Lerner dort ansetzen musste, plus Fehlschläge. Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **26 im Pokal** auf (`TOR_BRAUCHT`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 278): 353 Zellen, nach Stufe 3: 78, 4: 130, 5: 145 — 208 davon mit geschlossenem Tor (weiteste bei 294,85): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (49 Archivzellen auf dem Weg, 2584 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 12,1 | 72 | 0 → 1 | 0 |
| 19,1 | 126 | 1 → 2 | 0 |
| 22,6 | 162 | 2 → 3 | 0 |
| 31,8 | 318 | 3 → 7 | 0 |
| 35,4 | 366 | 7 → 12 | 0 |
| 38,1 | 384 | 12 → 13 | 0 |
| 39,9 | 396 | 13 → 17 | 0 |
| 128,7 | 1242 | 17 → 24 | 0 |
| 129,1 | 1278 | 24 → 33 | 0 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Suchaufwand | Spielraum (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 58× | 3 | 112× gewählt, 58 Fehlschl. | GUT 317 ms | 15 Zelle(n) nicht mehr erreicht |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 58× | 11 | 72× gewählt, 59 Fehlschl. | keine Hürde | 1 Zelle(n) nicht mehr erreicht |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 236× | 6 | 336× gewählt, 236 Fehlschl. | LASCH 417 ms | 30 Zelle(n) nicht mehr erreicht |
| Kante bei 82 | 79–82,5 | ja | — | 4 | 88× gewählt, 0 Fehlschl. | — | neu |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 39× | 17 | 572× gewählt, 41 Fehlschl. | keine Hürde | 53 Zelle(n) nicht mehr erreicht |
| Häufung 128–132 (Fuchs 125, Keiler 133) | 128–132 | ja | dritter Treffer (Tod) 132× | 14 | 328× gewählt, 132 Fehlschl. | — | 24 Zelle(n) nicht mehr erreicht |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 1263× | 8 | 536× gewählt, 1271 Fehlschl. | GUT 183 ms | 49 Zelle(n) nicht mehr erreicht |
| Niedriger Steg 155–161 | 154–161 | ja | dritter Treffer (Tod) 34× | 4 | 368× gewählt, 47 Fehlschl. | — | 22 Zelle(n) nicht mehr erreicht |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 64× | 13 | 348× gewählt, 66 Fehlschl. | — | 14 Zelle(n) nicht mehr erreicht |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 1029× | 8 | 740× gewählt, 1029 Fehlschl. | LASCH 650 ms | 28 Zelle(n) nicht mehr erreicht |
| Häufung 196–212 (Fuchs 196, Keiler 205) | 196–212 | ja | dritter Treffer (Tod) 778× | 24 | 2196× gewählt, 779 Fehlschl. | — | 40 Zelle(n) nicht mehr erreicht |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 2203× | 15 | 1896× gewählt, 2232 Fehlschl. | GUT 317 ms | neu |
| Kante bei 240 | 237–240,5 | ja | Wand (steckt) 78× | 3 | 400× gewählt, 79 Fehlschl. | — | neu |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 325× | 15 | 804× gewählt, 365 Fehlschl. | — | neu |
| Häufung 252–260 (Fuchs 249,5, Fuchs 257,8) | 252–260 | ja | dritter Treffer (Tod) 992× | 11 | 1416× gewählt, 993 Fehlschl. | — | neu |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 2988× | 13 | 1560× gewählt, 3062 Fehlschl. | GUT 267 ms | neu |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 58×
- **Lösungen:** 3 verschiedene
  - dalben 16,3 *(28 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - dalben 16,3 → pfahl 21,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - ohne Tritt in der Stelle *(2 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 112× gewählt in 90 Zellen, 58 Fehlschläge, 21 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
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

- **Grund:** ins Wasser (Tod) 58×, dritter Treffer (Tod) 1×
- **Treffer:** Fuchs 16×, Ball als Flanke 4×, Ball flach 1×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(49 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torf-3 30,4 *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - torfsode 38,3 *(7 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 9,4 → torf-3 30,4 *(4 Zellen dahinter, Tasten: Springen)*
  - torf-3 30,4 → torfsode 38,3 *(4 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,1 → Höhe 12,3 *(3 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 10,1 *(3 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - torfsode 38,3 → Höhe 13 *(2 Zellen dahinter, Tasten: nur laufen)*
  - torf-3 30,4 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Schießen)*
  - torfsode 38,3 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 72× gewählt in 217 Zellen, 59 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 2 Lücken ohne Hürde
- **Veränderung:** 1 Zelle(n) nicht mehr erreicht
  - bei 40,6: treffer:ball-flach (Pokal 0 → ?) — erste ungültige Zelle `48|23|l|0` nicht erreicht (Lauf endet gestorben bei 40.6), 1 Zellen dahinter (erkannt 2026-12-18T12:20:39)

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 1 Tritt (seerose)*

- **Grund:** ins Wasser (Tod) 236×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(47 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Kahn *(16 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 63 → Kahn *(6 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Kahn → Höhe 13 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 63 → Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 336× gewählt in 673 Zellen, 236 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 73,77–76 LASCH 417 ms · 1 Lücke ohne Hürde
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
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(61 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - torf-1 78,5 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10 *(9 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,4 *(5 Zellen dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 88× gewählt in 88 Zellen, 0 Fehlschläge, 27330 Versuche bzw. 1,9 h von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 39×, Wand (steckt) 2×
- **Lösungen:** 17 verschiedene
  - ohne Tritt in der Stelle *(88 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 10 → Höhe 10,4 → bohlen-kurz 102,5 → Höhe 11,1 *(15 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 *(12 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - bohlen-kurz 108 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9,8 *(7 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
  - bohlen-kurz 97 → buelte-klein 101,5 → bohlen-kurz 102,5 *(5 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 8,3 → bohlen-kurz 97 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 8,6 → Höhe 10,4 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 → seerose 106,5 *(3 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10,4 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 102,5 → bohlen-kurz 108 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 106,5 → Höhe 11,1 → bohlen-kurz 108 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Kante 82 → bohlen-kurz 97 → bohlen-kurz 102,5 → Höhe 11,1 → bohlen-kurz 108 → torfsode 111 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10 → Höhe 10,4 → bohlen-kurz 102,5 → Höhe 11,1 → torfsode 111 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 106,5 → bohlen-kurz 108 *(1 Zelle dahinter, Tasten: Springen)*
  - torfsode 111 *(1 Zelle dahinter, Tasten: Springen, Zurück, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 572× gewählt in 848 Zellen, 41 Fehlschläge, 97 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 2 Lücken ohne Hürde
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

- **Grund:** dritter Treffer (Tod) 132×
- **Treffer:** Keiler 488×, Ball als Flanke 156×, Fuchs 47×, +1 weitere
- **Lösungen:** 14 verschiedene
  - ohne Tritt in der Stelle *(82 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - heuballen-stapel 131,5 *(21 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 9,5 *(19 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen-stapel 131,5 → Höhe 11,2 → Boden *(17 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Boden *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - heuballen 127 *(3 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 11,1 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 9,5 → Höhe 11,3 *(1 Zelle dahinter, Tasten: Springen)*
  - heuballen 127 → Höhe 11,9 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 10,4 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,9 *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - Höhe 10,9 → Höhe 11,5 → Höhe 11,9 *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 328× gewählt in 327 Zellen, 132 Fehlschläge, 23 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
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

- **Grund:** ins Wasser (Tod) 1263×, dritter Treffer (Tod) 8×
- **Treffer:** Ball als Flanke 14×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(91 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,3 *(17 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - buelte-klein 145 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 12,3 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen)*
  - Boden *(1 Zelle dahinter, Tasten: Springen)*
  - pfahl 142,5 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 536× gewählt in 369 Zellen, 1271 Fehlschläge, 70 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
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

- **Grund:** dritter Treffer (Tod) 34×, Wand (steckt) 10×, Decke (steckt) 3×
- **Treffer:** Ball flach 128×, Fuchs 85×, Ball als Flanke 2×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(142 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Steg oben *(52 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(29 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 368× gewählt in 296 Zellen, 47 Fehlschläge, 73 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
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

- **Grund:** dritter Treffer (Tod) 64×, Wand (steckt) 2×
- **Treffer:** Fuchs 229×, Ball als Flanke 22×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(63 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 10,1 *(7 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 8,8 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 8,8 → heuballen 162 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11 → heuballen 162 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,1 → Höhe 10,6 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 10,3 → Höhe 10,7 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,3 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,1 → Höhe 10,6 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 → Höhe 11,7 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 348× gewählt in 224 Zellen, 66 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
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

- **Grund:** ins Wasser (Tod) 1029×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(58 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Kante 164 → Höhe 10 *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - seerose 180,5 *(11 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - pfahl 183 *(10 Zellen dahinter, Tasten: Springen, Schießen)*
  - Kante 164 → Höhe 10 → seerose 180,5 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 13 *(1 Zelle dahinter, Tasten: Ducken, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 740× gewählt in 397 Zellen, 1029 Fehlschläge, 133 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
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

- **Grund:** dritter Treffer (Tod) 778×, Wand (steckt) 1×
- **Treffer:** Keiler 2304×, Ball als Flanke 597×, Fuchs 440×, +1 weitere
- **Lösungen:** 24 verschiedene
  - Höhe 10,7 *(24 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 9,2 *(18 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - ohne Tritt in der Stelle *(16 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10,7 → heuballen 205 → Höhe 10,7 *(15 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10,7 → Boden *(13 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,4 → Höhe 12,3 → Höhe 11,4 *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,4 → Höhe 12,3 → Höhe 11,4 → Boden *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → heuballen 205 → Höhe 10,7 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,7 → heuballen 205 *(5 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Boden → heuballen 205 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Höhe 12,3 *(5 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 *(4 Zellen dahinter, Tasten: Springen, Ducken)*
  - heuballen-stapel 208,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,6 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 → heuballen-stapel 208,5 → Boden *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 → Höhe 11,8 → Höhe 12,1 → Boden *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Höhe 10,6 → Höhe 11 → heuballen 205 → Höhe 11,8 → Höhe 12,1 → Boden → Höhe 10,9 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
  - Boden *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 12,2 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 10 → Höhe 10,3 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,4 → Höhe 12,3 → Höhe 10,2 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,4 → Höhe 11,6 → Höhe 12,5 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2196× gewählt in 1075 Zellen, 779 Fehlschläge, 75 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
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

- **Grund:** ins Wasser (Tod) 2203×, dritter Treffer (Tod) 27×, Wand (steckt) 2×
- **Treffer:** Ball als Flanke 177×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(62 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - pfahl 215,5 *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - pfahl 215,5 → seerose 218 → seerose 225,5 *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - pfahl 215,5 → seerose 218 → seerose 225,5 → torfsode 230,5 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,4 *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - pfahl 228 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13,2 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - pfahl 215,5 → seerose 218 → seerose 225,5 → pfahl 228 → torfsode 230,5 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - pfahl 215,5 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - pfahl 215,5 → seerose 218 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 220,5 → Höhe 12,9 → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen)*
  - pfahl 215,5 → pfahl 220,5 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - pfahl 220,5 *(2 Zellen dahinter, Tasten: Springen)*
  - pfahl 215,5 → seerose 218 → buelte-klein 223 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - seerose 218 → torfsode 230,5 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1896× gewählt in 777 Zellen, 2232 Fehlschläge, 856 Versuche bzw. 24 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 78×, UNBEKANNT (steckt) 1×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(92 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 8,8 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - heuballen-stapel 236,7 *(1 Zelle dahinter, Tasten: Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 400× gewählt in 144 Zellen, 79 Fehlschläge, 333 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 325×, Wand (steckt) 27×, Decke (steckt) 13×
- **Treffer:** Ball flach 591×, Fuchs 499×, Ball als Flanke 1×
- **Lösungen:** 15 verschiedene
  - ohne Tritt in der Stelle *(152 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(36 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(18 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 8,8 *(13 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,2 *(6 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 8,2 *(5 Zellen dahinter, Tasten: Ducken, Springen)*
  - Höhe 7,4 → Höhe 8,4 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 8,5 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,4 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,5 → Höhe 7,5 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,6 → Steg oben *(2 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 7,3 → Höhe 7,8 → Steg oben *(1 Zelle dahinter, Tasten: nur laufen)*
  - Steg oben → Höhe 8,1 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 7,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Steg oben → Höhe 8,8 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 804× gewählt in 335 Zellen, 365 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 252–260 (Fuchs 249,5, Fuchs 257,8)

*Kachel 252–260 · Revier von Fuchs 249,5 und Fuchs 257,8*

- **Grund:** dritter Treffer (Tod) 992×, Wand (steckt) 1×
- **Treffer:** Fuchs 1390×, Ball flach 504×, Ball als Flanke 56×
- **Lösungen:** 11 verschiedene
  - ohne Tritt in der Stelle *(45 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,3 → Höhe 11,9 *(18 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(17 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - heuballen 255,9 *(11 Zellen dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
  - torflore 258,4 *(9 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - heuballen 255,9 → torflore 258,4 → heuballen 255,9 *(9 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - heuballen 255,9 → torflore 258,4 *(7 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 10,7 → torflore 258,4 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 7,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,3 → Höhe 11,9 → torflore 258,4 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,7 *(1 Zelle dahinter, Tasten: Springen, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1416× gewählt in 536 Zellen, 993 Fehlschläge, 413 Versuche bzw. 10 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 2988×, dritter Treffer (Tod) 73×, Wand (steckt) 1×
- **Treffer:** Fuchs 121×, Ball flach 5×, Ball als Flanke 4×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(28 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - torflore 258,4 → seerose 270 *(8 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - torflore 258,4 → seerose 270 → torfsode 276 *(6 Zellen dahinter, Tasten: Springen, Zurück)*
  - torflore 258,4 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 *(5 Zellen dahinter, Tasten: Schießen, Springen)*
  - torflore 258,4 → pfahl 264 → Höhe 12,6 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 273 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - buelte-gross 267 *(3 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - torflore 258,4 → Höhe 12,5 → buelte-gross 267 *(3 Zellen dahinter, Tasten: Springen, Ducken)*
  - torfsode 276 *(3 Zellen dahinter, Tasten: Springen)*
  - torflore 258,4 → pfahl 264 → seerose 270 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,4 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 13,2 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1560× gewählt in 614 Zellen, 3062 Fehlschläge, 180 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 262–264 LASCH 700 ms · 264,77–267 GUT 342 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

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

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert erst Paket A6.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-18T12:29:33","versuche":44752,"beispiel":false,"bestwert":295.56,"stellen":{"kanal-15-24":{"durch":true,"loesungen":3,"fehlschlaege":58,"gewaehlt":112},"kanal-36-41":{"durch":true,"loesungen":11,"fehlschlaege":59,"gewaehlt":72},"kanal-56-77":{"durch":true,"loesungen":6,"fehlschlaege":236,"gewaehlt":336},"kante-82":{"durch":true,"loesungen":4,"fehlschlaege":0,"gewaehlt":88},"kanal-95-113":{"durch":true,"loesungen":17,"fehlschlaege":41,"gewaehlt":572},"haeufung-128-132":{"durch":true,"loesungen":14,"fehlschlaege":132,"gewaehlt":328},"kanal-140-148":{"durch":true,"loesungen":8,"fehlschlaege":1271,"gewaehlt":536},"steg-155-161":{"durch":true,"loesungen":4,"fehlschlaege":47,"gewaehlt":368},"kante-164":{"durch":true,"loesungen":13,"fehlschlaege":66,"gewaehlt":348},"kanal-178-186":{"durch":true,"loesungen":8,"fehlschlaege":1029,"gewaehlt":740},"haeufung-196-212":{"durch":true,"loesungen":24,"fehlschlaege":779,"gewaehlt":2196},"kanal-214-232":{"durch":true,"loesungen":15,"fehlschlaege":2232,"gewaehlt":1896},"kante-240":{"durch":true,"loesungen":3,"fehlschlaege":79,"gewaehlt":400},"steg-247-252":{"durch":true,"loesungen":15,"fehlschlaege":365,"gewaehlt":804},"haeufung-252-260":{"durch":true,"loesungen":11,"fehlschlaege":993,"gewaehlt":1416},"kanal-262-278":{"durch":true,"loesungen":13,"fehlschlaege":3062,"gewaehlt":1560}}}
-->
