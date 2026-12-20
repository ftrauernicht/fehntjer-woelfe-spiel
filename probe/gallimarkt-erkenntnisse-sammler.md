# Erkenntnisse des Lerners: gallimarkt · sammler

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/gallimarkt-archiv-sammler.json`, Stand des Archivs 2026-12-20T17:52:01 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 453,48** (Zelle `453|24|l|50|2`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 99 (Tor braucht 30, dazu 10 getretene Bälle — hier 50) — Zielweg 6648 Bilder = 110,8 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 10062 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 62–72 (1,1) · 2. Kanal 130–138 (0,95) · 3. Häufung 100–112 (Fuchs 112) (0,02) |
| Gesammelt | höchstens **26 von 50 Bällen** (bei Kachel 216,9); lückenlos bis Kachel **146** (19 Bälle) — so weit trägt der Weg zu Platin |
| Bälle, die noch kein Weg geholt hat | **189,5 oben** · **232,5 oben** · **235,5 oben** · **242,2 oben** · **249,5 oben** · **252,5 oben** · **262 oben** · **276 oben** · **286 oben** · **275,5 unten** · **279 unten** · **292 unten** · **300,5** · **325 oben** · **329,5 oben** · **350** · **360,5** · **376,5** · **394** · **409,5** · **427** |
| Am seltensten geholt | 140,6 (in 2,8 % der Zellen dahinter) · 181,5 oben (in 10,4 % der Zellen dahinter) · 208 (in 11,6 % der Zellen dahinter) |
| Sitzungen | 1: #1 frisch, 56028 Versuche in 45 min |
| Stichproben „geladen = am Stück" | 44 gut, 0 schlecht |
| Umfang | 56028 Versuche, 29351 Zellen, 5000 Ereignisse plus 20392 verdichtete |
| Seit dem letzten Bericht | erster Bericht — nichts zu vergleichen |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **30 im Pokal** und **10 getretenen Bällen** auf (`GRENZEN` in `level-gallimarkt.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 436): 2 Zellen, nach getretenen Bällen 49: 1, 50: 1.
- **Woher der Pokal auf dem Zielweg kam** (103 Archivzellen auf dem Weg, 6648 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 7,6 | 60 | 0 → 1 | 0 |
| 14 | 180 | 1 → 2 | 0 |
| 16,6 | 366 | 2 → 3 | 0 |
| 21,9 | 564 | 3 → 2 | 1 |
| 57,9 | 984 | 2 → 13 | 1 |
| 66,8 | 1056 | 13 → 14 | 1 |
| 74,8 | 1110 | 14 → 15 | 1 |
| 79,3 | 1140 | 15 → 16 | 1 |
| 91,8 | 1428 | 16 → 17 | 1 |
| 99,1 | 1512 | 17 → 18 | 1 |
| 106,1 | 1698 | 18 → 24 | 1 |
| 117 | 2202 | 24 → 26 | 1 |
| 125,4 | 2262 | 26 → 27 | 1 |
| 140,7 | 2466 | 27 → 28 | 1 |
| 173,1 | 2934 | 28 → 38 | 1 |
| 188,4 | 3048 | 38 → 39 | 1 |
| 190,2 | 3060 | 39 → 40 | 1 |
| 198,3 | 3318 | 40 → 46 | 1 |
| 209,9 | 3396 | 46 → 48 | 1 |
| 236,9 | 3810 | 48 → 54 | 1 |
| 241,1 | 3846 | 54 → 55 | 1 |
| 250 | 3906 | 55 → 60 | 1 |
| 253,3 | 3936 | 60 → 61 | 1 |
| 262,3 | 3996 | 61 → 62 | 1 |
| 274,8 | 4080 | 62 → 63 | 1 |
| 291,7 | 4308 | 63 → 69 | 1 |
| 279,3 | 4392 | 69 → 78 | 1 |
| 276,3 | 4446 | 78 → 79 | 1 |
| 299,5 | 4614 | 79 → 80 | 1 |
| 325,1 | 4974 | 80 → 91 | 1 |
| 348,9 | 5184 | 91 → 92 | 1 |
| 426,8 | 6456 | 92 → 96 | 2 |
| 453,5 | 6648 | 96 → 99 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 62–72 | 60,5–72 | ja | ins Wasser (Tod) 2303× | 12 | **1,1** (2304 in 2100) | — | neu |
| Häufung 100–112 (Fuchs 112) | 100–112 | ja | dritter Treffer (Tod) 207× | 35 | **0,02** (207 in 10964) | — | neu |
| Kanal 130–138 | 128,5–138 | ja | ins Wasser (Tod) 3850× | 13 | **0,95** (3850 in 4040) | — | neu |
| Kanal 366–389 | 364,5–389 | ja | — | 0 | **0** (0 in 0) | — | neu |
| Kanal 399–424 | 397,5–424 | ja | — | 1 | **0** (0 in 0) | — | neu |

## Die Stellen einzeln

### Kanal 62–72

*Kachel 60,5–72 · 10 Kacheln Wasser, 3 Tritte (dalben, pfahl)*

- **Grund:** ins Wasser (Tod) 2303×, dritter Treffer (Tod) 1×
- **Treffer:** Fuchs 13×, Ball als Flanke 10×, Ball flach 10×
- **Lösungen:** 12 verschiedene
  - Boden → Höhe 11,9 → pfahl 66,6 *(91 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(83 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Boden → Höhe 11,9 → Höhe 12,4 *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - dalben 69,2 *(10 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,8 *(9 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,7 *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 13 *(3 Zellen dahinter, Tasten: Springen)*
  - dalben 69,2 → Höhe 13 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 66,6 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,6 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,9 *(1 Zelle dahinter, Tasten: Springen)*
  - Boden → Höhe 11,9 → pfahl 66,6 → dalben 69,2 *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 2100× gewählt in 920 Zellen, 2304 Fehlschläge, 605 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 100–112 (Fuchs 112)

*Kachel 100–112 · Revier von Fuchs 112*

- **Grund:** dritter Treffer (Tod) 207×
- **Treffer:** Ball flach 1729×, Fuchs 465×, Ball als Flanke 28×
- **Lösungen:** 35 verschiedene
  - ohne Tritt in der Stelle *(606 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(205 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - balkon *(88 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 11,2 *(26 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - waagedach → Höhe 5,6 → balkon *(20 Zellen dahinter, Tasten: Springen, Ducken, Zurück, Schießen)*
  - Höhe 11,1 *(14 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 11,7 *(8 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,6 *(7 Zellen dahinter, Tasten: Zurück, Springen, Schießen)*
  - Höhe 12,3 *(6 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - waagedach *(6 Zellen dahinter, Tasten: Schießen, Zurück, Springen, Ducken)*
  - Höhe 11,6 → Höhe 11,4 → Höhe 11,9 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - waagedach → balkon *(6 Zellen dahinter, Tasten: Springen, Ducken, Schießen)*
  - waagedach → Höhe 5,6 *(4 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 11,1 → waagedach → balkon *(4 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 11,1 → balkon *(4 Zellen dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
  - Höhe 11,8 *(3 Zellen dahinter, Tasten: nur laufen)*
  - Höhe 11,6 → Höhe 11,4 *(3 Zellen dahinter, Tasten: nur laufen)*
  - Boden → Höhe 11,4 → Höhe 11,3 → Höhe 11,8 → Boden *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,4 → Höhe 11,3 → Höhe 11,8 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Höhe 11,4 *(3 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 11,2 → Höhe 11,8 *(3 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - balkon → Höhe 6,8 → balkon *(2 Zellen dahinter, Tasten: Zurück, Schießen, Springen)*
  - Boden → Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen)*
  - balkon → Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Zurück, Schießen, Ducken)*
  - waagedach → Höhe 5,1 *(2 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 6,8 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 6,8 → Höhe 6,9 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück)*
  - Höhe 11,4 *(1 Zelle dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,5 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Springen, Ducken)*
  - Höhe 12,2 *(1 Zelle dahinter, Tasten: Springen)*
  - Höhe 11,7 → Höhe 12,3 *(1 Zelle dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,8 → Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - Höhe 11,1 → waagedach *(1 Zelle dahinter, Tasten: Zurück, Schießen, Springen, Ducken)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 10964× gewählt in 3277 Zellen, 207 Fehlschläge, 801 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 130–138

*Kachel 128,5–138 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 3850×
- **Lösungen:** 13 verschiedene
  - ohne Tritt in der Stelle *(180 Zellen dahinter, Tasten: Ducken, Springen, Zurück, Schießen)*
  - Boden *(117 Zellen dahinter, Tasten: Schießen, Ducken, Springen, Zurück)*
  - Klappbruecke *(68 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Klappbruecke → Auffahrt *(28 Zellen dahinter, Tasten: Schießen, Springen, Zurück)*
  - Auffahrt *(25 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,6 → Klappbruecke → Auffahrt *(14 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Höhe 7,6 → Klappbruecke *(8 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Höhe 7,6 → Auffahrt *(7 Zellen dahinter, Tasten: Springen)*
  - Höhe 7,6 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → Klappbruecke → Auffahrt *(3 Zellen dahinter, Tasten: Springen)*
  - Boden → Höhe 12,4 *(1 Zelle dahinter, Tasten: Schießen, Ducken, Springen)*
  - Auffahrt → Klappbruecke *(1 Zelle dahinter, Tasten: Zurück, Springen)*
  - Klappbruecke → Auffahrt → Klappbruecke *(1 Zelle dahinter, Tasten: Springen, Schießen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 4040× gewählt in 2160 Zellen, 3850 Fehlschläge, 2449 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 366–389

*Kachel 364,5–389 · 23 Kacheln Wasser, 1 Tritt (pfahl)*

> **Datenlage dünn:** 2 Zellen, 0 Ereignisse, 0× gewählt. Was hier steht, ist vorläufig.

- **Grund:** —
- **Lösungen:** dahinter liegen Zellen, aber keine Folge führt nachweisbar durch diese Stelle (siehe „Wie Lösungen gezählt werden" im Kopf des Werkzeugs).
- **Suchaufwand:** 0× gewählt in 2 Zellen, 0 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 399–424

*Kachel 397,5–424 · 25 Kacheln Wasser, 2 Tritte (pfahl)*

> **Datenlage dünn:** 2 Zellen, 0 Ereignisse, 0× gewählt. Was hier steht, ist vorläufig.

- **Grund:** —
- **Lösungen:** eine — nur ein Weg bekannt
  - ohne Tritt in der Stelle *(1 Zelle dahinter, Tasten: Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Zurück
- **Suchaufwand:** 0× gewählt in 2 Zellen, 0 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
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
{"stand":"2026-12-20T17:52:01","versuche":56028,"beispiel":false,"bestwert":453.4765513913422,"stellen":{"kanal-62-72":{"durch":true,"loesungen":12,"fehlschlaege":2304,"gewaehlt":2100},"haeufung-100-112":{"durch":true,"loesungen":35,"fehlschlaege":207,"gewaehlt":10964},"kanal-130-138":{"durch":true,"loesungen":13,"fehlschlaege":3850,"gewaehlt":4040},"kanal-366-389":{"durch":true,"loesungen":0,"fehlschlaege":0,"gewaehlt":0},"kanal-399-424":{"durch":true,"loesungen":1,"fehlschlaege":0,"gewaehlt":0}}}
-->
