# Erkenntnisse des Lerners: probe · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/probe-archiv-durchkommer.json`, Stand des Archivs 2026-12-18T10:35:02 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 295,58** (Zelle `291|23|l|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 28 (Tor braucht 26) — Zielweg 2735 Bilder = 45,6 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 8015 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 214–232 · 2. Häufung 196–212 (Fuchs 196, Keiler 205) · 3. Kanal 262–278 |
| Sitzungen | 1: #1 frisch, 17476 Versuche in 8 min |
| Stichproben „geladen = am Stück" | 7 gut, 0 schlecht |
| Umfang | 17476 Versuche, 11449 Zellen, 5000 Ereignisse plus 10225 verdichtete |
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
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 130× | 8 | 276× gewählt, 130 Fehlschl. | LASCH 408 ms | neu |
| Kante bei 82 | 79–82,5 | ja | — | 3 | 40× gewählt, 0 Fehlschl. | — | neu |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 13× | 12 | 580× gewählt, 15 Fehlschl. | keine Hürde | neu |
| Häufung 128–132 (Fuchs 125, Keiler 133) | 128–132 | ja | dritter Treffer (Tod) 82× | 10 | 436× gewählt, 82 Fehlschl. | — | neu |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 632× | 4 | 616× gewählt, 636 Fehlschl. | GUT 183 ms | neu |
| Niedriger Steg 155–161 | 154–161 | ja | dritter Treffer (Tod) 23× | 6 | 496× gewählt, 31 Fehlschl. | — | neu |
| Kante bei 164 | 161–164,5 | ja | dritter Treffer (Tod) 43× | 8 | 384× gewählt, 43 Fehlschl. | — | neu |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 495× | 7 | 968× gewählt, 495 Fehlschl. | LASCH 650 ms | neu |
| Häufung 196–212 (Fuchs 196, Keiler 205) | 196–212 | ja | dritter Treffer (Tod) 309× | 21 | 2156× gewählt, 310 Fehlschl. | — | neu |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 815× | 18 | 1844× gewählt, 827 Fehlschl. | GUT 317 ms | neu |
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
- **Lösungen:** 8 verschiedene
  - Kahn *(24 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - ohne Tritt in der Stelle *(22 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 12,5 → Kahn *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 12,5 → Kahn → Höhe 12,1 → pfahl 76 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Klappbruecke → seerose 63 → Kahn *(5 Zellen dahinter, Tasten: Springen)*
  - pfahl 76 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 → Kahn → Höhe 12,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 276× gewählt in 548 Zellen, 130 Fehlschläge, 160 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 73,77–76 LASCH 408 ms · 1 Lücke ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** —
- **Treffer:** Ball flach 2×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(55 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - torf-2 79 *(11 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 10 *(6 Zellen dahinter, Tasten: Schießen, Springen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 40× gewählt in 68 Zellen, 0 Fehlschläge, 22 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 13×, Wand (steckt) 2×
- **Lösungen:** 12 verschiedene
  - ohne Tritt in der Stelle *(75 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - bohlen-kurz 102,5 *(28 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - bohlen-kurz 102,5 → bohlen-kurz 108 *(17 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 9,6 → bohlen-kurz 102,5 → bohlen-kurz 108 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - bohlen-kurz 108 *(6 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 8,8 *(3 Zellen dahinter, Tasten: Springen)*
  - bohlen-kurz 97 → bohlen-kurz 102,5 → bohlen-kurz 108 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - bohlen-kurz 97 → buelte-klein 101,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 9,5 → Höhe 11,4 *(2 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 9,6 → bohlen-kurz 102,5 → Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
  - bohlen-kurz 102,5 → torfsode 111 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 9 → Höhe 8,9 *(1 Zelle dahinter, Tasten: Springen, Schießen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 580× gewählt in 841 Zellen, 15 Fehlschläge, 33 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 2 Lücken ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 128–132 (Fuchs 125, Keiler 133)

*Kachel 128–132 · Revier von Fuchs 125 und Keiler 133*

- **Grund:** dritter Treffer (Tod) 82×
- **Treffer:** Keiler 242×, Ball als Flanke 78×, Fuchs 11×
- **Lösungen:** 10 verschiedene
  - ohne Tritt in der Stelle *(114 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(22 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - heuballen-stapel 131,5 *(15 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 10 *(12 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 10,6 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - heuballen 127 *(7 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 12,1 *(7 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 9,5 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 436× gewählt in 398 Zellen, 82 Fehlschläge, 24 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 632×, dritter Treffer (Tod) 4×
- **Treffer:** Ball als Flanke 4×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(123 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - buelte-klein 145 *(14 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 142,5 *(2 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 616× gewählt in 459 Zellen, 636 Fehlschläge, 59 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** dritter Treffer (Tod) 23×, Wand (steckt) 6×, Decke (steckt) 2×
- **Treffer:** Ball flach 42×, Fuchs 38×, Ball als Flanke 1×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(182 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Steg oben *(64 Zellen dahinter, Tasten: Ducken, Schießen, Springen, Zurück)*
  - Boden *(9 Zellen dahinter, Tasten: Ducken, Springen, Schießen)*
  - Höhe 8,8 *(4 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,5 → Boden *(4 Zellen dahinter, Tasten: Springen, Ducken)*
  - Höhe 8,2 *(3 Zellen dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 496× gewählt in 354 Zellen, 31 Fehlschläge, 344 Versuche bzw. 9 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** dritter Treffer (Tod) 43×
- **Treffer:** Fuchs 102×, Ball als Flanke 13×
- **Lösungen:** 8 verschiedene
  - ohne Tritt in der Stelle *(105 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,4 → Höhe 11,3 *(6 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 10 *(6 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - heuballen 162 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 8,8 → heuballen 162 *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 8,8 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,1 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 384× gewählt in 266 Zellen, 43 Fehlschläge, 3 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 495×
- **Lösungen:** 7 verschiedene
  - ohne Tritt in der Stelle *(73 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 180,5 *(25 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - Kante 164 *(20 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - pfahl 183 *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 10 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - seerose 180,5 → Höhe 13 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 968× gewählt in 497 Zellen, 495 Fehlschläge, 261 Versuche bzw. 7 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 196–212 (Fuchs 196, Keiler 205)

*Kachel 196–212 · Revier von Fuchs 196 und Keiler 205*

- **Grund:** dritter Treffer (Tod) 309×, Wand (steckt) 1×
- **Treffer:** Keiler 875×, Ball als Flanke 271×, Fuchs 208×, +1 weitere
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
  - Höhe 12,1 *(5 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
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
- **Suchaufwand:** 2156× gewählt in 1114 Zellen, 310 Fehlschläge, 333 Versuche bzw. 9 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 815×, dritter Treffer (Tod) 10×, Wand (steckt) 2×
- **Treffer:** Ball als Flanke 52×
- **Lösungen:** 18 verschiedene
  - ohne Tritt in der Stelle *(38 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 13 → seerose 218 *(17 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - buelte-klein 223 *(10 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 → buelte-klein 223 *(9 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - buelte-klein 223 → Höhe 12,4 *(8 Zellen dahinter, Tasten: Springen, Schießen)*
  - seerose 218 → seerose 225,5 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 220,5 *(4 Zellen dahinter, Tasten: Springen, Zurück, Schießen)*
  - seerose 218 → torfsode 230,5 *(3 Zellen dahinter, Tasten: Springen)*
  - seerose 218 → buelte-klein 223 → pfahl 228 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → seerose 218 → pfahl 228 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 → buelte-klein 223 → seerose 225,5 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 → pfahl 220,5 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - buelte-klein 223 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,9 → buelte-klein 223 → Höhe 12,4 → torfsode 230,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 13 → seerose 218 → Höhe 13,2 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 12,5 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 12,9 → buelte-klein 223 → torfsode 230,5 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1844× gewählt in 775 Zellen, 827 Fehlschläge, 611 Versuche bzw. 16 s von der ersten Zelle hier bis zur ersten dahinter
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

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert erst Paket A6.
- **Suchaufwand** ist „gewählt" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle, die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert aus einer späteren Sitzung enthält also die Versuche davor.
- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand" kann trotzdem eine Wand haben.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-18T10:35:02","versuche":17476,"beispiel":false,"bestwert":295.58,"stellen":{"kanal-15-24":{"durch":true,"loesungen":3,"fehlschlaege":25,"gewaehlt":52},"kanal-36-41":{"durch":true,"loesungen":8,"fehlschlaege":27,"gewaehlt":104},"kanal-56-77":{"durch":true,"loesungen":8,"fehlschlaege":130,"gewaehlt":276},"kante-82":{"durch":true,"loesungen":3,"fehlschlaege":0,"gewaehlt":40},"kanal-95-113":{"durch":true,"loesungen":12,"fehlschlaege":15,"gewaehlt":580},"haeufung-128-132":{"durch":true,"loesungen":10,"fehlschlaege":82,"gewaehlt":436},"kanal-140-148":{"durch":true,"loesungen":4,"fehlschlaege":636,"gewaehlt":616},"steg-155-161":{"durch":true,"loesungen":6,"fehlschlaege":31,"gewaehlt":496},"kante-164":{"durch":true,"loesungen":8,"fehlschlaege":43,"gewaehlt":384},"kanal-178-186":{"durch":true,"loesungen":7,"fehlschlaege":495,"gewaehlt":968},"haeufung-196-212":{"durch":true,"loesungen":21,"fehlschlaege":310,"gewaehlt":2156},"kanal-214-232":{"durch":true,"loesungen":18,"fehlschlaege":827,"gewaehlt":1844},"kante-240":{"durch":true,"loesungen":3,"fehlschlaege":41,"gewaehlt":448},"steg-247-252":{"durch":true,"loesungen":14,"fehlschlaege":139,"gewaehlt":836},"haeufung-252-260":{"durch":true,"loesungen":14,"fehlschlaege":444,"gewaehlt":1300},"kanal-262-278":{"durch":true,"loesungen":10,"fehlschlaege":941,"gewaehlt":1480}}}
-->
