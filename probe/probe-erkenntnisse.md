# Erkenntnisse des Lerners: probe · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-durchkommer.json`, Stand des Archivs 2026-12-18T11:08:15 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 295,58** (Zelle `291|23|l|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 28 (Tor braucht 26) — Zielweg 2735 Bilder = 45,6 s Spielzeit, nachgespielt 2026-12-18T10:53:55 |
| Gründe „unbekannt" | 0 von 8019 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 214–232 · 2. Kanal 262–278 · 3. Häufung 196–212 (Fuchs 196, Keiler 205) |
| Sitzungen | 3: #1 frisch, 17476 Versuche in 8 min · #2 aus Archiv, 12 Versuche in 27 s · #3 aus Archiv, 0 Versuche in 14 min |
| Stichproben „geladen = am Stück" | 7 gut, 0 schlecht |
| Umfang | 17488 Versuche, 9636 Zellen, 5000 Ereignisse plus 10239 verdichtete |
| Seit dem letzten Bericht | erster Bericht — nichts zu vergleichen |

Die Reihenfolge der schwersten Stellen geht nach **Suchaufwand**: wie oft der Lerner dort ansetzen musste, plus Fehlschläge. Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **26 im Pokal** auf (`TOR_BRAUCHT`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 278): 350 Zellen, nach Stufe 3: 92, 4: 113, 5: 145 — 205 davon mit geschlossenem Tor (weiteste bei 294,85): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (71 Archivzellen auf dem Weg, 2735 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 34,8 | 294 | 0 → 4 | 0 |
| 34,5 | 324 | 4 → 9 | 0 |
| 43,1 | 456 | 9 → 13 | 0 |
| 86,5 | 852 | 13 → 14 | 0 |
| 88,3 | 864 | 14 → 18 | 0 |
| 103,8 | 990 | 18 → 19 | 0 |
| 131 | 1260 | 19 → 22 | 0 |
| 141,8 | 1332 | 22 → 23 | 0 |
| 202,4 | 1878 | 23 → 25 | 1 |
| 253,9 | 2412 | 25 → 24 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Suchaufwand | Spielraum (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 25× | 3 | 52× gewählt, 25 Fehlschl. | GUT 317 ms | neu |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 27× | 8 | 104× gewählt, 27 Fehlschl. | keine Hürde | neu |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 130× | 7 | 232× gewählt, 130 Fehlschl. | LASCH 408 ms | 30 Zelle(n) nicht mehr erreicht |
| Kante bei 82 | 79–82,5 | ja | — | 3 | 24× gewählt, 0 Fehlschl. | — | neu |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 13× | 10 | 512× gewählt, 15 Fehlschl. | keine Hürde | 53 Zelle(n) nicht mehr erreicht |
| Häufung 128–132 (Fuchs 125, Keiler 133) | 128–132 | ja | dritter Treffer (Tod) 82× | 7 | 356× gewählt, 82 Fehlschl. | — | 24 Zelle(n) nicht mehr erreicht |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 632× | 4 | 540× gewählt, 636 Fehlschl. | GUT 183 ms | 49 Zelle(n) nicht mehr erreicht |
| Niedriger Steg 155–161 | 154–161 | ja | dritter Treffer (Tod) 23× | 5 | 408× gewählt, 31 Fehlschl. | — | 22 Zelle(n) nicht mehr erreicht |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 43× | 5 | 280× gewählt, 43 Fehlschl. | — | 14 Zelle(n) nicht mehr erreicht |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 495× | 5 | 772× gewählt, 495 Fehlschl. | LASCH 650 ms | 28 Zelle(n) nicht mehr erreicht |
| Häufung 196–212 (Fuchs 196, Keiler 205) | 196–212 | ja | dritter Treffer (Tod) 309× | 21 | 1996× gewählt, 310 Fehlschl. | — | 40 Zelle(n) nicht mehr erreicht |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 816× | 18 | 1852× gewählt, 828 Fehlschl. | GUT 317 ms | neu |
| Kante bei 240 | 237–240,5 | ja | Wand (steckt) 41× | 3 | 448× gewählt, 41 Fehlschl. | — | neu |
| Niedriger Steg 247–252 | 246–252 | ja | dritter Treffer (Tod) 122× | 14 | 836× gewählt, 139 Fehlschl. | — | neu |
| Häufung 252–260 (Fuchs 249,5, Fuchs 258) | 252–260 | ja | dritter Treffer (Tod) 444× | 14 | 1300× gewählt, 444 Fehlschl. | — | neu |
| Kanal 262–278 | 260,5–278 | ja | ins Wasser (Tod) 903× | 10 | 1480× gewählt, 941 Fehlschl. | GUT 267 ms | neu |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 25×
- **Lösungen:** 3 verschiedene
  - buelte-gross 18,6 *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(11 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - pfahl 21,5 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 52× gewählt in 85 Zellen, 25 Fehlschläge, 21 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 27×
- **Treffer:** Fuchs 13×, Ball als Flanke 3×, Ball flach 1×
- **Lösungen:** 8 verschiedene
  - Höhe 8,8 *(49 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 9,9 → Höhe 11,7 *(10 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 8,8 → torf-3 32,5 *(9 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 8,8 → torfsode 38,3 *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 8,8 → torf-3 32,5 → Höhe 10,1 *(6 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 8,8 → torf-3 32,5 → Höhe 13 *(5 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 8,2 → Höhe 9,1 → Höhe 10,6 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 104× gewählt in 155 Zellen, 27 Fehlschläge, 18 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 2 Lücken ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 130×
- **Lösungen:** 7 verschiedene
  - Kahn *(20 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,5 → Kahn *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,5 → Kahn → Höhe 12,1 → pfahl 76 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Klappbruecke → seerose 63 → Kahn *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,5 → Kahn → Höhe 12,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 232× gewählt in 452 Zellen, 130 Fehlschläge, 160 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 73,77–76 LASCH 408 ms · 1 Lücke ohne Hürde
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
- **Treffer:** Ball flach 2×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(53 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - torf-2 79 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 24× gewählt in 52 Zellen, 0 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 13×, Wand (steckt) 2×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(42 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - bohlen-kurz 102,5 *(28 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - bohlen-kurz 102,5 → bohlen-kurz 108 *(17 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 9,6 → bohlen-kurz 102,5 → bohlen-kurz 108 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - bohlen-kurz 108 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 97 → buelte-klein 101,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9,5 → Höhe 11,4 *(2 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 9,6 → bohlen-kurz 102,5 → Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - bohlen-kurz 102,5 → torfsode 111 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 512× gewählt in 716 Zellen, 15 Fehlschläge, 33 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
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

- **Grund:** dritter Treffer (Tod) 82×
- **Treffer:** Keiler 242×, Ball als Flanke 78×, Fuchs 11×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(84 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(13 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 10,6 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - heuballen-stapel 131,5 *(9 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - heuballen 127 *(7 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 12,1 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 356× gewählt in 279 Zellen, 82 Fehlschläge, 24 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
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

- **Grund:** ins Wasser (Tod) 632×, dritter Treffer (Tod) 4×
- **Treffer:** Ball als Flanke 4×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(96 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-klein 145 *(14 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 142,5 *(2 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 540× gewählt in 330 Zellen, 636 Fehlschläge, 57 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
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

- **Grund:** dritter Treffer (Tod) 23×, Wand (steckt) 6×, Decke (steckt) 2×
- **Treffer:** Ball flach 42×, Fuchs 38×, Ball als Flanke 1×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(114 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben *(56 Zellen dahinter, Tasten: Ducken, Schießen, Springen, Zurück)*
  - Boden *(9 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 8,8 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,5 → Boden *(4 Zellen dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 408× gewählt in 265 Zellen, 31 Fehlschläge, 582 Versuche bzw. 15 s von der ersten Zelle hier bis zur ersten dahinter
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

- **Grund:** dritter Treffer (Tod) 43×
- **Treffer:** Fuchs 102×, Ball als Flanke 13×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(64 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,4 → Höhe 11,3 *(6 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10 *(6 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - heuballen 162 *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 280× gewählt in 187 Zellen, 43 Fehlschläge, 38 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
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

- **Grund:** ins Wasser (Tod) 495×
- **Lösungen:** 5 verschiedene
  - ohne Tritt in der Stelle *(48 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Kante 164 *(20 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - seerose 180,5 *(12 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - seerose 180,5 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 772× gewählt in 347 Zellen, 495 Fehlschläge, 261 Versuche bzw. 7 s von der ersten Zelle hier bis zur ersten dahinter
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

- **Grund:** dritter Treffer (Tod) 309×, Wand (steckt) 1×
- **Treffer:** Keiler 878×, Ball als Flanke 271×, Fuchs 208×, +1 weitere
- **Lösungen:** 21 verschiedene
  - ohne Tritt in der Stelle *(50 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,6 *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,3 → Höhe 11,2 → Höhe 11,1 → Boden *(11 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,5 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,3 → Höhe 11,2 → Höhe 11,1 *(10 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 9,7 → Höhe 10,5 → Boden *(10 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 11,8 → Höhe 12,2 *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(7 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden → heuballen-stapel 208,5 → Höhe 10,7 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,1 *(5 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 12,6 → Höhe 10,1 *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 9,7 → Höhe 10,5 *(5 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 11,8 → Höhe 12,6 → Boden *(4 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 9,7 → Höhe 10,5 → Boden → Höhe 10,7 *(4 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 9,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Boden → Höhe 10,8 → Boden *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - heuballen-stapel 208,5 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 10,7 *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen)*
  - Höhe 12,6 → Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,8 → Höhe 12,2 → Höhe 9,6 → Höhe 10,7 → heuballen 205 → Höhe 11,8 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1996× gewählt in 931 Zellen, 310 Fehlschläge, 333 Versuche bzw. 9 s von der ersten Zelle hier bis zur ersten dahinter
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

- **Grund:** ins Wasser (Tod) 816×, dritter Treffer (Tod) 10×, Wand (steckt) 2×
- **Treffer:** Ball als Flanke 52×
- **Lösungen:** 18 verschiedene
  - ohne Tritt in der Stelle *(45 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 13 → seerose 218 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,9 → buelte-klein 223 *(9 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 12,4 *(8 Zellen dahinter, Tasten: Schießen, Springen)*
  - seerose 218 → seerose 225,5 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 220,5 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - seerose 218 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen)*
  - seerose 218 → buelte-klein 223 → pfahl 228 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → seerose 218 → pfahl 228 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - buelte-klein 223 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 12,9 → buelte-klein 223 → seerose 225,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 → pfahl 220,5 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 → buelte-klein 223 → Höhe 12,4 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → seerose 218 → Höhe 13,2 *(1 Zelle dahinter, Tasten: Springen)*
  - buelte-klein 223 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,9 → buelte-klein 223 → torfsode 230,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1852× gewählt in 775 Zellen, 828 Fehlschläge, 611 Versuche bzw. 16 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 41×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(78 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen-stapel 237,5 *(8 Zellen dahinter, Tasten: Zurück, Springen, Ducken)*
  - Höhe 8,8 *(5 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück; verzichtbar: Ducken, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 448× gewählt in 146 Zellen, 41 Fehlschläge, 425 Versuche bzw. 9 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 247–252

*Kachel 246–252 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 122×, Wand (steckt) 13×, Decke (steckt) 4×
- **Treffer:** Ball flach 160×, Fuchs 151×
- **Lösungen:** 14 verschiedene
  - ohne Tritt in der Stelle *(157 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Steg oben *(39 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Boden *(16 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 7,1 *(12 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 7,8 *(7 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 6,9 → Höhe 8,3 *(5 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,5 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,7 *(5 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 8,3 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - Höhe 7,2 → Höhe 7,6 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,3 → Höhe 7,2 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 8,8 *(1 Zelle dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 7,3 *(1 Zelle dahinter, Tasten: nur laufen)*
  - Höhe 8,1 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 836× gewählt in 343 Zellen, 139 Fehlschläge, 442 Versuche bzw. 9 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 252–260 (Fuchs 249,5, Fuchs 258)

*Kachel 252–260 · Revier von Fuchs 249,5 und Fuchs 258*

- **Grund:** dritter Treffer (Tod) 444×
- **Treffer:** Fuchs 467×, Ball flach 228×, Ball als Flanke 24×
- **Lösungen:** 14 verschiedene
  - ohne Tritt in der Stelle *(51 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 7,9 *(16 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - heuballen 258 *(13 Zellen dahinter, Tasten: Zurück, Springen)*
  - Höhe 8,8 *(11 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,3 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,9 *(7 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden *(5 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 11,5 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 10,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 11,5 → heuballen 258 *(2 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 7,9 → Höhe 9,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 7,2 → Höhe 10,4 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 10,3 → Boden *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1300× gewählt in 588 Zellen, 444 Fehlschläge, 269 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 262–278

*Kachel 260,5–278 · 16 Kacheln Wasser, 5 Tritte (pfahl, buelte-gross, seerose, torfsode)*

- **Grund:** ins Wasser (Tod) 903×, dritter Treffer (Tod) 38×
- **Treffer:** Fuchs 40×, Ball als Flanke 2×, Ball flach 1×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(38 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,5 → torfsode 276 *(16 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,1 → Höhe 12,3 *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - seerose 270 → pfahl 273 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,5 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - torfsode 276 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 13,2 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,9 → torfsode 276 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,5 → Höhe 12,9 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1480× gewählt in 650 Zellen, 941 Fehlschläge, 400 Versuche bzw. 8 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 264,77–267 LASCH 458 ms · 271,96–273 GUT 392 ms · 273,77–276 GUT 267 ms · 2 Lücken ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Wo die Szene keinen Grund kennt

Nirgends. Ziel Z3 ist erfüllt.

## Was sich am Level geändert hat (Nachprüfung)

Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht werden, fliegen aus dem Archiv und werden neu erschlossen.

| Sitzung | bei Kachel | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |
|---|---|---|---|---|---|
| 3 | 55 | 1 | 2 | fortschritt:ball-getreten (1×) | Zelle `55|23|l|1`: Pokal 9 → 10, x 55.69 → 55.69 |
| 3 | 56 | 1 | 1 | anderer Weg (1×) | Zelle `56|24|b|1`: Pokal 8 → 8, x 56.35 → 56.46 |
| 3 | 57 | 2 | 8 | anderer Weg (1×) | Zelle `57|22|b|2`: Pokal 13 → 13, x 57.98 → 57.98 |
| 3 | 58 | 3 | 16 | anderer Weg (2×) | Zelle `58|20|l|0`: Pokal 4 → 4, x 58.53 → 58.52 |
| 3 | 59 | 4 | 25 | fortschritt:ball-getreten (2×) | Zelle `59|23|l|0`: Pokal 4 → 5, x 59.67 → 59.67 |
| 3 | 60 | 6 | 43 | fortschritt:ball-verloren (3×) | Zelle `60|20|l|1`: Pokal 8 → 8, x 60.15 → 60.15 |
| 3 | 61 | 1 | 2 | fortschritt:ball-verloren (1×) | Zelle `61|17|l|1`: Pokal 8 → 8, x 61.94 → 61.94 |
| 3 | 62 | 1 | 1 | anderer Weg (1×) | Zelle `62|26|l|1`: Pokal 8 → 8, x 62.84 → 62.84 |
| 3 | 64 | 1 | 4 | anderer Weg (1×) | Zelle `64|26|l|1`: Pokal 9 → 8, x 64.09 → 64.45 |
| 3 | 65 | 2 | 3 | anderer Weg (1×) | Zelle `64|23|l|1`: Pokal 9 → 8, x 64.98 → 65.35 |
| 3 | 66 | 2 | 3 | fortschritt:ball-verloren (1×) | Zelle `66|22|l|1`: Pokal 8 → 8, x 66.48 → 66.36 |
| 3 | 67 | 1 | 28 | fortschritt:ball-verloren (1×) | Zelle `67|25|l|1`: Pokal 9 → 9, x 67.23 → 67.23 |
| 3 | 70 | 1 | 1 | anderer Weg (1×) | Zelle `70|25|l|0`: Pokal 0 → 0, x 70.37 → 70.61 |
| 3 | 71 | 1 | 2 | fortschritt:ball-verloren (1×) | Zelle `71|19|l|1`: Pokal 9 → 9, x 71.6 → 71.54 |
| 3 | 73 | 1 | 1 | fortschritt:ball-verloren (1×) | Zelle `72|24|l|1`: Pokal 8 → 8, x 72.93 → 73.53 |
| 3 | 74 | 1 | 15 | fortschritt:ball-verloren (1×) | Zelle `74|22|l|1`: Pokal 8 → 8, x 74.52 → 74.46 |
| 3 | 76 | 1 | 4 | fortschritt:ball-getreten (1×) | Zelle `76|25|b|1`: Pokal 9 → 9, x 76.31 → 76.26 |
| 3 | 77 | 1 | 1 | fortschritt:ball-getreten (1×) | Zelle `77|23|l|1`: Pokal 5 → 6, x 77.35 → 77.35 |
| 3 | 78 | 1 | 2 | fortschritt:ball-getreten (1×) | Zelle `79|21|l|1`: Pokal 9 → 9, x 79 → 78.94 |
| 3 | 83 | 3 | 19 | treffer:ball-flach (3×) | Zelle `83|19|b|0`: Pokal 0 → 1, x 83.95 → 83.95 |
| 3 | 85 | 1 | 5 | anderer Weg (1×) | Zelle `85|18|b|0`: Pokal 4 → 5, x 85.34 → 85.34 |
| 3 | 86 | 1 | 5 | anderer Weg (1×) | Zelle `86|13|l|0`: Pokal 4 → 5, x 86.82 → 86.82 |
| 3 | 87 | 4 | 23 | fortschritt:ball-getreten (2×) | Zelle `87|14|l|1`: Pokal 9 → 10, x 87.23 → 87.23 |
| 3 | 88 | 4 | 54 | fortschritt:ball-getreten (4×) | Zelle `88|14|l|1`: Pokal 9 → 10, x 88.12 → 88.12 |
| 3 | 89 | 5 | 14 | fortschritt:ball-getreten (3×) | Zelle `89|18|l|0`: Pokal 4 → 5, x 89.83 → 89.83 |
| 3 | 90 | 5 | 13 | fortschritt:ball-getreten (3×) | Zelle `90|15|l|0`: Pokal 4 → 5, x 90.4 → 90.4 |
| 3 | 91 | 5 | 9 | anderer Weg (3×) | Zelle `91|20|l|0`: Pokal 4 → 5, x 91.81 → 91.81 |
| 3 | 92 | 1 | 2 | fortschritt:ball-getreten (1×) | Zelle `92|18|l|1`: Pokal 9 → 10, x 92.26 → 92.26 |
| 3 | 93 | 2 | 6 | fortschritt:ball-getreten (1×) | Zelle `93|12|l|1`: Pokal 9 → 10, x 93.5 → 93.5 |
| 3 | 94 | 3 | 6 | fortschritt:ball-getreten (3×) | Zelle `94|18|b|1`: Pokal 9 → 10, x 94.65 → 94.65 |
| 3 | 95 | 4 | 13 | fortschritt:ball-getreten (4×) | Zelle `95|17|b|2`: Pokal 10 → 11, x 95.26 → 95.26 |
| 3 | 96 | 4 | 6 | fortschritt:ball-getreten (3×) | Zelle `96|20|b|1`: Pokal 9 → 10, x 96.44 → 96.44 |
| 3 | 97 | 2 | 2 | fortschritt:ball-getreten (2×) | Zelle `97|20|b|1`: Pokal 9 → 10, x 97.33 → 97.33 |
| 3 | 98 | 2 | 3 | anderer Weg (1×) | Zelle `98|20|b|0`: Pokal 4 → 5, x 98.08 → 98.08 |
| 3 | 99 | 2 | 6 | fortschritt:ball-getreten (2×) | Zelle `99|15|l|1`: Pokal 9 → 10, x 99.13 → 99.13 |
| 3 | 100 | 4 | 8 | fortschritt:ball-getreten (3×) | Zelle `100|14|l|1`: Pokal 9 → 10, x 100.7 → 100.7 |
| 3 | 101 | 5 | 12 | fortschritt:ball-getreten (4×) | Zelle `101|18|l|0`: Pokal 4 → 5, x 101.98 → 101.98 |
| 3 | 102 | 3 | 3 | fortschritt:ball-getreten (3×) | Zelle `102|21|l|1`: Pokal 9 → 10, x 102.32 → 102.32 |
| 3 | 106 | 3 | 4 | fortschritt:ball-getreten (2×) | Zelle `106|16|l|1`: Pokal 9 → 10, x 106.39 → 106.39 |
| 3 | 107 | 5 | 9 | fortschritt:ball-getreten (3×) | Zelle `107|16|l|0`: Pokal 4 → 5, x 107.41 → 107.41 |
| 3 | 108 | 1 | 5 | fortschritt:rettung (1×) | Zelle `108|17|l|0`: Pokal 4 → 5, x 108.5 → 108.5 |
| 3 | 109 | 3 | 6 | fortschritt:ball-getreten (2×) | Zelle `109|16|l|0`: Pokal 4 → 5, x 109.38 → 109.38 |
| 3 | 110 | 4 | 12 | fortschritt:ball-getreten (2×) | Zelle `110|16|l|1`: Pokal 9 → 10, x 110.02 → 110.02 |
| 3 | 111 | 1 | 4 | fortschritt:rettung (1×) | Zelle `111|20|l|0`: Pokal 4 → 5, x 111.89 → 111.89 |
| 3 | 112 | 6 | 34 | fortschritt:ball-getreten (4×) | Zelle `112|21|l|0`: Pokal 4 → 5, x 112.78 → 112.78 |
| 3 | 113 | 5 | 10 | fortschritt:ball-getreten (4×) | Zelle `113|26|l|2`: Pokal 10 → 11, x 113.17 → 113.17 |
| 3 | 114 | 6 | 45 | fortschritt:ball-getreten (4×) | Zelle `114|20|l|1`: Pokal 9 → 10, x 114 → 114 |
| 3 | 115 | 5 | 9 | fortschritt:ball-getreten (5×) | Zelle `115|23|l|1`: Pokal 9 → 10, x 115.25 → 115.25 |
| 3 | 116 | 5 | 20 | fortschritt:ball-getreten (5×) | Zelle `116|19|l|1`: Pokal 9 → 10, x 116.95 → 116.95 |
| 3 | 117 | 2 | 7 | fortschritt:ball-getreten (2×) | Zelle `117|24|l|1`: Pokal 9 → 10, x 117.06 → 117.06 |
| 3 | 118 | 1 | 2 | fortschritt:ball-getreten (1×) | Zelle `118|19|l|2`: Pokal 10 → 11, x 118.94 → 118.94 |
| 3 | 119 | 3 | 12 | fortschritt:ball-getreten (2×) | Zelle `119|19|l|0`: Pokal 4 → 5, x 119.25 → 119.25 |
| 3 | 120 | 2 | 15 | fortschritt:ball-getreten (2×) | Zelle `120|24|l|1`: Pokal 9 → 10, x 120.27 → 120.27 |
| 3 | 121 | 2 | 7 | fortschritt:ball-getreten (2×) | Zelle `121|17|l|2`: Pokal 11 → 12, x 121.34 → 121.34 |
| 3 | 122 | 5 | 17 | fortschritt:ball-getreten (3×) | Zelle `122|17|l|0`: Pokal 4 → 5, x 122.83 → 122.83 |
| 3 | 123 | 5 | 21 | fortschritt:rettung (3×) | Zelle `123|16|l|0`: Pokal 4 → 5, x 123.61 → 123.61 |
| 3 | 124 | 5 | 11 | fortschritt:ball-getreten (3×) | Zelle `124|21|l|2`: Pokal 14 → 15, x 124.57 → 124.57 |
| 3 | 125 | 7 | 20 | fortschritt:ball-getreten (3×) | Zelle `125|20|l|1`: Pokal 9 → 10, x 125.82 → 125.82 |
| 3 | 126 | 8 | 47 | fortschritt:ball-getreten (5×) | Zelle `126|21|b|2`: Pokal 14 → 15, x 126.85 → 126.85 |
| 3 | 127 | 8 | 20 | fortschritt:ball-getreten (3×) | Zelle `127|19|l|1`: Pokal 9 → 10, x 127.28 → 127.28 |
| 3 | 128 | 9 | 41 | fortschritt:ball-getreten (4×) | Zelle `128|16|l|2`: Pokal 14 → 15, x 128.5 → 128.5 |
| 3 | 129 | 8 | 16 | treffer:keiler (3×) | Zelle `129|18|l|0`: Pokal 4 → 5, x 129.38 → 129.38 |
| 3 | 130 | 4 | 12 | fortschritt:ball-getreten (4×) | Zelle `130|19|l|1`: Pokal 9 → 10, x 130.87 → 130.87 |
| 3 | 131 | 3 | 27 | fortschritt:ball-getreten (1×) | Zelle `131|20|b|2`: Pokal 14 → 15, x 131.18 → 131.18 |
| 3 | 132 | 2 | 7 | treffer:keiler (1×) | Zelle `132|20|l|0`: Pokal 4 → 5, x 132.81 → 132.81 |
| 3 | 133 | 6 | 44 | treffer:keiler (5×) | Zelle `133|22|l|0`: Pokal 4 → 5, x 133.7 → 133.7 |
| 3 | 134 | 6 | 19 | fortschritt:ball-verloren (3×) | Zelle `134|23|l|1`: Pokal 9 → 10, x 134.66 → 134.66 |
| 3 | 135 | 5 | 12 | treffer:keiler (4×) | Zelle `135|22|l|0`: Pokal 4 → 5, x 135.84 → 135.84 |
| 3 | 136 | 8 | 22 | treffer:keiler (5×) | Zelle `136|23|l|0`: Pokal 4 → 5, x 136.42 → 136.42 |
| 3 | 137 | 9 | 19 | treffer:keiler (5×) | Zelle `137|23|l|0`: Pokal 4 → 5, x 137.06 → 137.06 |
| 3 | 138 | 2 | 7 | treffer:keiler (1×) | Zelle `138|22|l|1`: Pokal 9 → 10, x 138.89 → 138.89 |
| 3 | 139 | 6 | 50 | fortschritt:ball-verloren (4×) | Zelle `139|18|l|2`: Pokal 13 → 14, x 139.45 → 139.45 |
| 3 | 140 | 5 | 21 | fortschritt:ball-verloren (3×) | Zelle `140|18|l|1`: Pokal 8 → 9, x 140.07 → 140.07 |
| 3 | 142 | 2 | 4 | treffer:keiler (1×) | Zelle `142|22|l|1`: Pokal 9 → 10, x 142.05 → 142.05 |
| 3 | 144 | 2 | 2 | fortschritt:ball-getreten (1×) | Zelle `144|22|l|2`: Pokal 14 → 15, x 144.64 → 144.64 |
| 3 | 145 | 1 | 9 | fortschritt:ball-getreten (1×) | Zelle `145|24|l|2`: Pokal 14 → 15, x 145.72 → 145.72 |
| 3 | 146 | 3 | 22 | fortschritt:ball-getreten (3×) | Zelle `146|25|l|2`: Pokal 14 → 15, x 146.61 → 146.61 |
| 3 | 147 | 28 | 53 | treffer:keiler (26×) | Zelle `163|12|l|2`: Pokal 11 → ?, x 163.09 → 147.6 |
| 3 | 148 | 2 | 2 | fortschritt:ball-getreten (2×) | Zelle `148|24|l|2`: Pokal 14 → 15, x 148.4 → 148.4 |
| 3 | 149 | 4 | 8 | fortschritt:ball-getreten (3×) | Zelle `149|25|l|2`: Pokal 14 → 15, x 149.09 → 149.09 |
| 3 | 150 | 1 | 4 | fortschritt:ball-getreten (1×) | Zelle `150|23|l|1`: Pokal 9 → 10, x 150.1 → 150.1 |
| 3 | 151 | 3 | 9 | fortschritt:ball-getreten (3×) | Zelle `151|20|l|2`: Pokal 13 → 14, x 151.09 → 151.09 |
| 3 | 152 | 6 | 33 | fortschritt:ball-getreten (6×) | Zelle `152|19|l|1`: Pokal 8 → 9, x 152.18 → 152.18 |
| 3 | 153 | 4 | 7 | fortschritt:ball-getreten (3×) | Zelle `153|26|b|2`: Pokal 14 → 15, x 153.89 → 153.89 |
| 3 | 154 | 5 | 18 | fortschritt:ball-getreten (5×) | Zelle `154|16|l|1`: Pokal 8 → 9, x 154.84 → 154.84 |
| 3 | 155 | 5 | 40 | fortschritt:ball-getreten (4×) | Zelle `155|18|b|1`: Pokal 8 → 9, x 155.74 → 155.74 |
| 3 | 156 | 4 | 32 | fortschritt:ball-getreten (4×) | Zelle `156|18|l|2`: Pokal 14 → 15, x 156.78 → 156.78 |
| 3 | 157 | 4 | 37 | fortschritt:ball-getreten (4×) | Zelle `157|17|l|2`: Pokal 14 → 15, x 157.68 → 157.68 |
| 3 | 158 | 2 | 14 | fortschritt:ball-getreten (2×) | Zelle `158|18|b|1`: Pokal 9 → 10, x 158.33 → 158.33 |
| 3 | 159 | 2 | 7 | treffer:fuchs (1×) | Zelle `161|22|l|3`: Pokal 18 → 10, x 161.84 → 159.77 |
| 3 | 161 | 2 | 4 | treffer:fuchs (1×) | Zelle `162|23|b|3`: Pokal 18 → 10, x 162.38 → 161.12 |
| 3 | 162 | 5 | 14 | fortschritt:ball-getreten (5×) | Zelle `162|12|l|2`: Pokal 14 → 15, x 162.15 → 162.15 |
| 3 | 163 | 6 | 22 | treffer:fuchs (4×) | Zelle `163|22|l|1`: Pokal 9 → 10, x 163.6 → 163.6 |
| 3 | 164 | 6 | 31 | fortschritt:ball-getreten (4×) | Zelle `164|19|l|2`: Pokal 14 → 15, x 164.82 → 164.82 |
| 3 | 165 | 2 | 17 | fortschritt:ball-getreten (2×) | Zelle `165|19|l|1`: Pokal 9 → 10, x 165.63 → 165.63 |
| 3 | 166 | 6 | 21 | fortschritt:ball-getreten (5×) | Zelle `166|19|l|2`: Pokal 14 → 15, x 166.53 → 166.53 |
| 3 | 167 | 2 | 7 | fortschritt:ball-getreten (2×) | Zelle `167|18|l|2`: Pokal 14 → 15, x 167.44 → 167.44 |
| 3 | 168 | 1 | 1 | fortschritt:ball-getreten (1×) | Zelle `168|14|l|2`: Pokal 14 → 15, x 168.06 → 168.06 |
| 3 | 169 | 2 | 10 | fortschritt:ball-getreten (2×) | Zelle `169|19|l|2`: Pokal 14 → 15, x 169.33 → 169.33 |
| 3 | 170 | 3 | 13 | fortschritt:ball-getreten (3×) | Zelle `170|17|l|2`: Pokal 14 → 15, x 170.13 → 170.13 |
| 3 | 171 | 4 | 11 | fortschritt:ball-getreten (3×) | Zelle `171|20|l|2`: Pokal 14 → 15, x 171.78 → 171.78 |
| 3 | 172 | 3 | 14 | fortschritt:ball-getreten (2×) | Zelle `172|18|l|1`: Pokal 9 → 10, x 172.22 → 172.22 |
| 3 | 173 | 1 | 3 | treffer:fuchs (1×) | Zelle `173|16|l|1`: Pokal 9 → 10, x 173.12 → 173.12 |
| 3 | 174 | 2 | 10 | fortschritt:ball-getreten (2×) | Zelle `174|19|l|2`: Pokal 14 → 15, x 174.78 → 174.78 |
| 3 | 175 | 4 | 23 | fortschritt:ball-verloren (2×) | Zelle `175|20|b|1`: Pokal 9 → 10, x 175.73 → 175.73 |
| 3 | 176 | 2 | 4 | fortschritt:ball-getreten (1×) | Zelle `176|19|l|2`: Pokal 14 → 15, x 176.32 → 176.32 |
| 3 | 177 | 2 | 4 | treffer:fuchs (1×) | Zelle `177|20|b|3`: Pokal 19 → 20, x 177.03 → 177.03 |
| 3 | 178 | 2 | 10 | fortschritt:ball-getreten (1×) | Zelle `178|19|l|2`: Pokal 14 → 15, x 178.34 → 178.34 |
| 3 | 179 | 2 | 3 | fortschritt:ball-getreten (2×) | Zelle `179|21|l|2`: Pokal 14 → 15, x 179.26 → 179.26 |
| 3 | 180 | 3 | 3 | fortschritt:ball-getreten (2×) | Zelle `180|21|l|2`: Pokal 14 → 15, x 180.13 → 180.13 |
| 3 | 181 | 4 | 19 | fortschritt:ball-getreten (3×) | Zelle `181|26|l|2`: Pokal 14 → 15, x 181.05 → 181.05 |
| 3 | 182 | 4 | 14 | fortschritt:ball-getreten (4×) | Zelle `182|25|b|2`: Pokal 14 → 15, x 182.61 → 182.61 |
| 3 | 183 | 5 | 14 | fortschritt:ball-getreten (3×) | Zelle `183|19|l|2`: Pokal 14 → 15, x 183.6 → 183.6 |
| 3 | 184 | 3 | 3 | fortschritt:ball-getreten (3×) | Zelle `184|24|l|2`: Pokal 14 → 15, x 184.06 → 184.06 |
| 3 | 185 | 2 | 9 | fortschritt:ball-getreten (2×) | Zelle `185|25|l|2`: Pokal 14 → 15, x 185.85 → 185.85 |
| 3 | 186 | 2 | 5 | fortschritt:ball-getreten (1×) | Zelle `186|21|l|2`: Pokal 14 → 15, x 186.4 → 186.4 |
| 3 | 187 | 4 | 22 | fortschritt:ball-getreten (3×) | Zelle `187|24|l|2`: Pokal 14 → 15, x 187.29 → 187.29 |
| 3 | 188 | 5 | 19 | fortschritt:ball-getreten (4×) | Zelle `188|22|l|2`: Pokal 14 → 15, x 188.03 → 188.03 |
| 3 | 189 | 1 | 7 | fortschritt:ball-getreten (1×) | Zelle `189|19|l|2`: Pokal 14 → 15, x 189.86 → 189.86 |
| 3 | 190 | 2 | 4 | fortschritt:ball-getreten (2×) | Zelle `190|19|l|2`: Pokal 14 → 15, x 190.65 → 190.65 |
| 3 | 191 | 4 | 14 | fortschritt:ball-getreten (3×) | Zelle `191|24|l|2`: Pokal 14 → 15, x 191.36 → 191.36 |
| 3 | 192 | 9 | 33 | fortschritt:ball-getreten (4×) | Zelle `192|24|b|4`: Pokal 22 → 19, x 192.83 → 192.83 |
| 3 | 193 | 11 | 38 | fortschritt:ball-getreten (7×) | Zelle `193|24|b|2`: Pokal 13 → ?, x 193.19 → 193.1 |
| 3 | 194 | 3 | 16 | fortschritt:ball-getreten (3×) | Zelle `194|18|l|2`: Pokal 14 → 15, x 194.46 → 194.46 |
| 3 | 195 | 6 | 11 | treffer:fuchs (2×) | Zelle `195|17|l|1`: Pokal 9 → 10, x 195.6 → 195.6 |
| 3 | 196 | 10 | 28 | fortschritt:ball-getreten (5×) | Zelle `196|19|l|1`: Pokal 9 → 10, x 196.94 → 196.94 |
| 3 | 197 | 7 | 20 | treffer:ball-flach (4×) | Zelle `197|25|l|1`: Pokal 9 → 10, x 197.49 → 197.49 |
| 3 | 198 | 8 | 17 | treffer:ball-flach (4×) | Zelle `198|21|l|2`: Pokal 14 → 15, x 198.2 → 198.2 |
| 3 | 199 | 2 | 7 | treffer:fuchs (2×) | Zelle `199|19|l|2`: Pokal 14 → 15, x 199.11 → 199.11 |
| 3 | 200 | 3 | 10 | fortschritt:ball-getreten (2×) | Zelle `200|24|l|2`: Pokal 14 → 15, x 200.69 → 200.69 |
| 3 | 201 | 3 | 17 | fortschritt:ball-getreten (2×) | Zelle `201|23|l|1`: Pokal 9 → 10, x 201.67 → 201.67 |
| 3 | 203 | 3 | 6 | fortschritt:ball-getreten (3×) | Zelle `203|23|l|2`: Pokal 14 → 15, x 203.38 → 203.38 |
| 3 | 204 | 3 | 8 | fortschritt:ball-getreten (3×) | Zelle `204|22|l|2`: Pokal 14 → 15, x 204.84 → 204.84 |
| 3 | 207 | 1 | 1 | anderer Weg (1×) | Zelle `207|23|l|4`: Pokal 25 → 25, x 207.97 → 207.97 |

Erste genaue Abweichung je nachgespieltem Weg in Sitzung 3, nach Kachel (auch Wege, die trotzdem noch in ihrer Zelle landen): 55: 2, 56: 1, 57: 3, 58: 3, 59: 6, 60: 6, 61: 1, 62: 1, 64: 1, 65: 3, 66: 2, 67: 2, 68: 2, 70: 4, 71: 5, 72: 2, 73: 2, 74: 3, 75: 2, 76: 2, 77: 2, 78: 1, 80: 1, 82: 1, 83: 3, 84: 1, 85: 1, 86: 1, 87: 5, 88: 4, 89: 5, 90: 5, 91: 7, 92: 2, 93: 3, 94: 4, 95: 7, 96: 7, 97: 3, 98: 3, 99: 3, 100: 4, 101: 6, 102: 4, 105: 1, 106: 3, 107: 5, 108: 1, 109: 3, 110: 4, 111: 1, 112: 7, 113: 5, 114: 6, 115: 5, 116: 5, 117: 4, 118: 2, 119: 4, 120: 4, 121: 2, 122: 6, 123: 5, 124: 7, 125: 8, 126: 9, 127: 12, 128: 12, 129: 11, 130: 10, 131: 9, 132: 3, 133: 11, 134: 8, 135: 10, 136: 9, 137: 9, 138: 2, 139: 6, 140: 8, 141: 1, 142: 4, 143: 2, 144: 5, 145: 6, 146: 3, 147: 31, 148: 3, 149: 6, 150: 2, 151: 6, 152: 10, 153: 7, 154: 11, 155: 10, 156: 8, 157: 6, 158: 4, 159: 6, 160: 2, 161: 4, 162: 8, 163: 9, 164: 9, 165: 5, 166: 7, 167: 4, 168: 3, 169: 3, 170: 6, 171: 5, 172: 8, 173: 4, 174: 3, 175: 5, 176: 3, 177: 4, 178: 5, 179: 6, 180: 12, 181: 11, 182: 7, 183: 7, 184: 7, 185: 3, 186: 2, 187: 5, 188: 7, 189: 2, 190: 3, 191: 6, 192: 9, 193: 11, 194: 3, 195: 7, 196: 11, 197: 11, 198: 11, 199: 3, 200: 3, 201: 6, 202: 3, 203: 4, 204: 4, 206: 1, 207: 2, 208: 1

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert erst Paket A6.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-18T11:08:15","versuche":17488,"beispiel":false,"bestwert":295.58,"stellen":{"kanal-15-24":{"durch":true,"loesungen":3,"fehlschlaege":25,"gewaehlt":52},"kanal-36-41":{"durch":true,"loesungen":8,"fehlschlaege":27,"gewaehlt":104},"kanal-56-77":{"durch":true,"loesungen":7,"fehlschlaege":130,"gewaehlt":232},"kante-82":{"durch":true,"loesungen":3,"fehlschlaege":0,"gewaehlt":24},"kanal-95-113":{"durch":true,"loesungen":10,"fehlschlaege":15,"gewaehlt":512},"haeufung-128-132":{"durch":true,"loesungen":7,"fehlschlaege":82,"gewaehlt":356},"kanal-140-148":{"durch":true,"loesungen":4,"fehlschlaege":636,"gewaehlt":540},"steg-155-161":{"durch":true,"loesungen":5,"fehlschlaege":31,"gewaehlt":408},"kante-164":{"durch":true,"loesungen":5,"fehlschlaege":43,"gewaehlt":280},"kanal-178-186":{"durch":true,"loesungen":5,"fehlschlaege":495,"gewaehlt":772},"haeufung-196-212":{"durch":true,"loesungen":21,"fehlschlaege":310,"gewaehlt":1996},"kanal-214-232":{"durch":true,"loesungen":18,"fehlschlaege":828,"gewaehlt":1852},"kante-240":{"durch":true,"loesungen":3,"fehlschlaege":41,"gewaehlt":448},"steg-247-252":{"durch":true,"loesungen":14,"fehlschlaege":139,"gewaehlt":836},"haeufung-252-260":{"durch":true,"loesungen":14,"fehlschlaege":444,"gewaehlt":1300},"kanal-262-278":{"durch":true,"loesungen":10,"fehlschlaege":941,"gewaehlt":1480}}}
-->
