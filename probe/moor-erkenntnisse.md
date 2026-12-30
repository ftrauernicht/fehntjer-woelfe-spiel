# Erkenntnisse des Lerners: moor · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/moor-archiv-durchkommer.json`, Stand des Archivs 2026-12-30T20:39:44 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 447,54** (Zelle `436|26|b|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 67 (Tor braucht 30, dazu 10 getretene Bälle — hier 16) — Zielweg 4118 Bilder = 68,6 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 8516 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 262–280 (1,31) · 2. Kanal 222–236 (1,23) · 3. Kanal 400–406 (1,18) |
| Sitzungen | 1: #1 frisch, 18012 Versuche in 6 min |
| Stichproben „geladen = am Stück" | 5 gut, 0 schlecht |
| Umfang | 18012 Versuche, 9370 Zellen, 5000 Ereignisse plus 12396 verdichtete |
| Seit dem letzten Bericht | nicht vergleichbar (Archiv neu begonnen) |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **30 im Pokal** und **10 getretenen Bällen** auf (`GRENZEN` in `level-moor.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 430): 64 Zellen, nach Stufe 4: 8, 5: 56 — 8 davon mit geschlossenem Tor (weiteste bei 437,05): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (161 Archivzellen auf dem Weg, 4118 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 53,5 | 444 | 0 → 4 | 0 |
| 54,4 | 450 | 4 → 5 | 0 |
| 74,6 | 600 | 5 → 6 | 0 |
| 75,5 | 606 | 6 → 10 | 0 |
| 80,9 | 720 | 10 → 11 | 0 |
| 89,8 | 780 | 11 → 16 | 0 |
| 124,8 | 1098 | 16 → 21 | 0 |
| 138,3 | 1188 | 21 → 23 | 0 |
| 149,7 | 1296 | 23 → 24 | 0 |
| 174,3 | 1476 | 24 → 37 | 0 |
| 251,1 | 2412 | 37 → 54 | 0 |
| 259 | 2466 | 54 → 56 | 0 |
| 301,3 | 2952 | 56 → 55 | 1 |
| 331,1 | 3252 | 55 → 54 | 2 |
| 336,7 | 3306 | 54 → 55 | 2 |
| 340,3 | 3330 | 55 → 56 | 2 |
| 384,2 | 3624 | 56 → 59 | 2 |
| 412 | 3810 | 59 → 63 | 2 |
| 424 | 3918 | 63 → 64 | 2 |
| 434,2 | 4014 | 64 → 67 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 30–35 | 28,5–35 | ja | ins Wasser (Tod) 15× | 2 | **1,25** (15 in 12) | — | — |
| Kanal 60–68 | 58,5–68 | ja | ins Wasser (Tod) 31× | 3 | **0,55** (31 in 56) | — | — |
| Kante bei 78 | 75–78,5 | ja | — | 7 | **0** (0 in 12) | — | — |
| Kanal 96–118 | 94,5–118 | ja | ins Wasser (Tod) 83× | 4 | **0,44** (83 in 188) | — | — |
| Kanal 132–160 | 130,5–160 | ja | ins Wasser (Tod) 513× | 9 | **0,56** (513 in 920) | — | — |
| Kanal 178–200 | 176,5–200 | ja | ins Wasser (Tod) 630× | 10 | **0,47** (631 in 1340) | — | — |
| Kanal 222–236 | 220,5–236 | ja | ins Wasser (Tod) 1594× | 3 | **1,23** (1600 in 1300) | — | — |
| Kante bei 244 | 241–244,5 | ja | Wand (steckt) 1× | 3 | **0** (1 in 844) | — | — |
| Kanal 262–280 | 260,5–280 | ja | ins Wasser (Tod) 4303× | 2 | **1,31** (4303 in 3284) | — | — |
| Kanal 300–310 | 298,5–310 | ja | ins Wasser (Tod) 43× | 6 | **0,54** (43 in 80) | — | — |
| Kanal 345–372 | 343,5–372 | ja | ins Wasser (Tod) 103× | 6 | **0,55** (103 in 188) | — | — |
| Häufung 388–392 (Keiler 388) | 388–392 | ja | dritter Treffer (Tod) 31× | 6 | **0,52** (31 in 60) | — | neu |
| Kanal 400–406 | 398,5–406 | ja | ins Wasser (Tod) 75× | 4 | **1,18** (85 in 72) | — | neu |

## Die Stellen einzeln

### Kanal 30–35

*Kachel 28,5–35 · 5 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 15×
- **Lösungen:** 2 verschiedene
  - Höhe 13 *(11 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - ohne Tritt in der Stelle *(6 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück; verzichtbar: Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 12× gewählt in 48 Zellen, 15 Fehlschläge, 21 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 60–68

*Kachel 58,5–68 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 31×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(18 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 13 *(17 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Boden → Höhe 13 *(8 Zellen dahinter, Tasten: Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 56× gewählt in 118 Zellen, 31 Fehlschläge, 20 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kante bei 78

*Kachel 75–78,5 · 2 Kacheln hoch*

- **Grund:** —
- **Treffer:** Fuchs 8×
- **Lösungen:** 7 verschiedene
  - Boden *(18 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,4 *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 → Höhe 11,1 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,4 → Höhe 12 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12 *(3 Zellen dahinter, Tasten: Schießen, Springen)*
  - ohne Tritt in der Stelle *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 12× gewählt in 57 Zellen, 0 Fehlschläge, 30 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 96–118

*Kachel 94,5–118 · 22 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 83×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(42 Zellen dahinter, Tasten: Zurück, Springen, Schießen, Ducken)*
  - Höhe 13 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → bohlenweg *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - bohlenweg *(1 Zelle dahinter, Tasten: Zurück, Springen, Ducken, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 188× gewählt in 388 Zellen, 83 Fehlschläge, 101 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 132–160

*Kachel 130,5–160 · 28 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 513×
- **Treffer:** Ball als Flanke 1×
- **Lösungen:** 9 verschiedene
  - Höhe 13 → Höhe 12,4 → bohlenweg *(16 Zellen dahinter, Tasten: Springen, Zurück, Ducken, Schießen)*
  - bohlenweg → Höhe 13 → bohlenweg → Höhe 13 *(16 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 13 → bohlenweg → Höhe 13 *(11 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - ohne Tritt in der Stelle *(8 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 13 → bohlenweg *(8 Zellen dahinter, Tasten: Schießen, Springen, Ducken, Zurück)*
  - bohlenweg → Höhe 13 *(6 Zellen dahinter, Tasten: Zurück, Springen)*
  - Boden → bohlenweg *(4 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Höhe 13 *(2 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - bohlenweg *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 920× gewählt in 888 Zellen, 513 Fehlschläge, 88 Versuche bzw. 5 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 178–200

*Kachel 176,5–200 · 22 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 630×, dritter Treffer (Tod) 1×
- **Treffer:** Ball als Flanke 2×, Fuchs 1×
- **Lösungen:** 10 verschiedene
  - Boden → bohlenweg *(20 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - bohlenweg *(19 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 13 *(19 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(17 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden → Höhe 13 *(13 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → Höhe 13 → Höhe 12,3 → bohlenweg *(5 Zellen dahinter, Tasten: Springen)*
  - Boden → bohlenweg → Höhe 13 *(5 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 13 → Höhe 13,1 → bohlenweg *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Boden → bohlenweg → Höhe 13 → Höhe 12,4 → bohlenweg *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → bohlenweg *(2 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1340× gewählt in 794 Zellen, 631 Fehlschläge, 390 Versuche bzw. 13 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 222–236

*Kachel 220,5–236 · 14 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 1594×, dritter Treffer (Tod) 6×
- **Treffer:** Ball als Flanke 6×, Ball flach 1×, Fuchs 1×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(64 Zellen dahinter, Tasten: Ducken, Springen, Schießen, Zurück)*
  - Höhe 13 → Höhe 12,2 *(16 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 1300× gewählt in 520 Zellen, 1600 Fehlschläge, 977 Versuche bzw. 28 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kante bei 244

*Kachel 241–244,5 · 2 Kacheln hoch*

- **Grund:** Wand (steckt) 1×
- **Lösungen:** 3 verschiedene
  - ohne Tritt in der Stelle *(82 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden *(7 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 11 *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 844× gewählt in 112 Zellen, 1 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 262–280

*Kachel 260,5–280 · 18 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 4303×
- **Lösungen:** 2 verschiedene
  - Höhe 12,2 *(25 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 12,2 → Höhe 13 *(8 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück, Schießen
- **Suchaufwand:** 3284× gewählt in 430 Zellen, 4303 Fehlschläge, 13687 Versuche bzw. 4 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 300–310

*Kachel 298,5–310 · 10 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 43×
- **Treffer:** Ball als Flanke 5×
- **Lösungen:** 6 verschiedene
  - Höhe 13 *(16 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden → Höhe 13 → Höhe 13,1 → Höhe 13 → Höhe 13,1 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(5 Zellen dahinter, Tasten: Zurück, Springen)*
  - ohne Tritt in der Stelle *(4 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → Höhe 13,1 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Boden → Höhe 13 *(3 Zellen dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 80× gewählt in 235 Zellen, 43 Fehlschläge, 297 Versuche bzw. 6 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Kanal 345–372

*Kachel 343,5–372 · 27 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 103×
- **Lösungen:** 6 verschiedene
  - Höhe 13,1 → bohlenweg → Höhe 13 *(19 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - Höhe 12,5 → bohlenweg → Höhe 13 *(12 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 12,5 → bohlenweg *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 12,5 → bohlenweg → Höhe 13 → Höhe 13,1 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - ohne Tritt in der Stelle *(3 Zellen dahinter, Tasten: Ducken, Schießen, Springen, Zurück)*
  - bohlenweg *(1 Zelle dahinter, Tasten: Ducken, Schießen, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 188× gewählt in 408 Zellen, 103 Fehlschläge, 331 Versuche bzw. 11 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** —

### Häufung 388–392 (Keiler 388)

*Kachel 388–392 · Revier von Keiler 388*

- **Grund:** dritter Treffer (Tod) 31×
- **Treffer:** Keiler 73×, Ball als Flanke 11×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(34 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 10,8 → Höhe 11,4 *(15 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(7 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 10,6 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 10,8 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11 → Boden *(1 Zelle dahinter, Tasten: Springen, Ducken)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 60× gewählt in 85 Zellen, 31 Fehlschläge, 60 Versuche bzw. 2 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 400–406

*Kachel 398,5–406 · 6 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 75×, dritter Treffer (Tod) 10×
- **Treffer:** Ball als Flanke 12×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(27 Zellen dahinter, Tasten: Schießen, Springen, Ducken)*
  - Höhe 13 *(7 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden → Höhe 13 *(5 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → Höhe 13,3 *(2 Zellen dahinter, Tasten: Schießen, Ducken, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 72× gewählt in 122 Zellen, 85 Fehlschläge, 108 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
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
{"stand":"2026-12-30T20:39:44","versuche":18012,"beispiel":false,"bestwert":447.54,"stellen":{"kanal-30-35":{"durch":true,"loesungen":2,"fehlschlaege":15,"gewaehlt":12},"kanal-60-68":{"durch":true,"loesungen":3,"fehlschlaege":31,"gewaehlt":56},"kante-78":{"durch":true,"loesungen":7,"fehlschlaege":0,"gewaehlt":12},"kanal-96-118":{"durch":true,"loesungen":4,"fehlschlaege":83,"gewaehlt":188},"kanal-132-160":{"durch":true,"loesungen":9,"fehlschlaege":513,"gewaehlt":920},"kanal-178-200":{"durch":true,"loesungen":10,"fehlschlaege":631,"gewaehlt":1340},"kanal-222-236":{"durch":true,"loesungen":3,"fehlschlaege":1600,"gewaehlt":1300},"kante-244":{"durch":true,"loesungen":3,"fehlschlaege":1,"gewaehlt":844},"kanal-262-280":{"durch":true,"loesungen":2,"fehlschlaege":4303,"gewaehlt":3284},"kanal-300-310":{"durch":true,"loesungen":6,"fehlschlaege":43,"gewaehlt":80},"kanal-345-372":{"durch":true,"loesungen":6,"fehlschlaege":103,"gewaehlt":188},"haeufung-388-392":{"durch":true,"loesungen":6,"fehlschlaege":31,"gewaehlt":60},"kanal-400-406":{"durch":true,"loesungen":4,"fehlschlaege":85,"gewaehlt":72}}}
-->
