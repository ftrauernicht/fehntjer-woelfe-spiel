# Erkenntnisse des Lerners: wieke · durchkommer

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/wieke-archiv-durchkommer.json`, Stand des Archivs 2026-12-19T17:32:57 (Lerner war fertig). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 151,56** (Zelle `145|21|l|5`), Ende: ziel · Ziel |
| Stadion erreicht | **ja** |
| Pokal am Tor | 16 (Tor braucht 13, dazu 3 getretene Bälle — hier 3) — Zielweg 1592 Bilder = 26,5 s Spielzeit, noch nicht vom Levelanfang nachgespielt |
| Gründe „unbekannt" | 0 von 348 Toden, Treffern und Halten = **0,0 %** — Ziel Z3 ist 0 (erfüllt) |
| Schwerste Stellen | 1. Kanal 92–108 (0,9) · 2. Kanal 44–52 (1,05) · 3. Kanal 66–74 (3,46) |
| Sitzungen | 1: #1 frisch, 736 Versuche in 22 s |
| Stichproben „geladen = am Stück" | 0 gut, 0 schlecht |
| Umfang | 736 Versuche, 1363 Zellen, 393 Ereignisse plus 255 verdichtete |
| Seit dem letzten Bericht | erster Bericht — nichts zu vergleichen |

Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben; ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich). Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Das Stadiontor

Das Tor geht erst bei **13 im Pokal** und **3 getretenen Bällen** auf (`GRENZEN` in `level-wieke.ts`). Ein Lerner, der nur nach rechts belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).

- **Auf dem Stadionfeld** (ab Kachel 134): 82 Zellen, nach Stufe 2: 34, 5: 48 — 34 davon mit geschlossenem Tor (weiteste bei 150,85): Sackgassen, hinter dem letzten Ball füllt nichts mehr.
- **Woher der Pokal auf dem Zielweg kam** (100 Archivzellen auf dem Weg, 1592 Bilder):

| bei Kachel | Bild | Pokal | Karten |
|---|---|---|---|
| 49,3 | 528 | 0 → 0 | 1 |
| 84,7 | 882 | 0 → 6 | 1 |
| 96,8 | 990 | 6 → 7 | 1 |
| 117,3 | 1200 | 7 → 16 | 1 |
| 119,8 | 1236 | 16 → 12 | 2 |
| 119,8 | 1266 | 12 → 16 | 2 |

Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 18–26 | 16,5–26 | ja | ins Wasser (Tod) 21× | 4 | **0,53** (21 in 40) | — | neu |
| Häufung 32–40 (Fuchs 38) | 32–40 | ja | — | 6 | **0** (0 in 52) | — | neu |
| Kanal 44–52 | 42,5–52 | ja | ins Wasser (Tod) 84× | 3 | **1,05** (84 in 80) | — | neu |
| Häufung 56–60 (Fuchs 60) | 56–60 | ja | — | 6 | **0** (0 in 36) | — | neu |
| Kanal 66–74 | 64,5–74 | ja | ins Wasser (Tod) 83× | 3 | **3,46** (83 in 24) | — | neu |
| Niedriger Steg 81–86 | 80–86 | ja | — | 3 | **0** (0 in 48) | — | neu |
| Kanal 92–108 | 90,5–108 | ja | ins Wasser (Tod) 94× | 7 | **0,9** (94 in 104) | — | neu |
| Kanal 126–132 | 124,5–132 | ja | ins Wasser (Tod) 7× | 4 | **0,29** (7 in 24) | — | neu |
| Häufung 136–140 (Keiler 139) | 136–140 | ja | dritter Treffer (Tod) 7× | 2 | **1,75** (7 in 4) | — | neu |

## Die Stellen einzeln

### Kanal 18–26

*Kachel 16,5–26 · 8 Kacheln Wasser, 2 Tritte (dalben, buelte-gross)*

- **Grund:** ins Wasser (Tod) 21×
- **Lösungen:** 4 verschiedene
  - ohne Tritt in der Stelle *(12 Zellen dahinter, Tasten: Springen, Schießen, Ducken)*
  - Boden → Höhe 13 *(11 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - buelte-gross 22,5 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 12,4 *(2 Zellen dahinter, Tasten: Springen, Ducken, Zurück)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 40× gewählt in 65 Zellen, 21 Fehlschläge, 2 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 32–40 (Fuchs 38)

*Kachel 32–40 · Revier von Fuchs 38*

- **Grund:** —
- **Treffer:** Fuchs 20×, Ball flach 3×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(26 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - Höhe 11,4 → Höhe 12,3 → Boden *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,4 → Höhe 12,2 → Boden *(2 Zellen dahinter, Tasten: Schießen, Springen)*
  - torf-2 28,9 → Höhe 11,1 *(2 Zellen dahinter, Tasten: Schießen, Zurück, Springen)*
  - Höhe 12,2 → Höhe 11,6 *(1 Zelle dahinter, Tasten: Ducken)*
  - Boden *(1 Zelle dahinter, Tasten: Ducken, Springen, Zurück)*
- **Mechanik:** verzichtbar: Springen, Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 52× gewählt in 90 Zellen, 0 Fehlschläge, 21 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 44–52

*Kachel 42,5–52 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 84×
- **Lösungen:** 3 verschiedene
  - Klappbruecke *(22 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(8 Zellen dahinter, Tasten: Schießen, Springen)*
  - Klappbruecke → Höhe 13 *(1 Zelle dahinter, Tasten: nur laufen)*
- **Mechanik:** verzichtbar: Springen, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 80× gewählt in 90 Zellen, 84 Fehlschläge, 8 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 56–60 (Fuchs 60)

*Kachel 56–60 · Revier von Fuchs 60*

- **Grund:** —
- **Treffer:** Fuchs 8×, Ball flach 1×
- **Lösungen:** 6 verschiedene
  - ohne Tritt in der Stelle *(15 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Höhe 11,5 → Höhe 12,4 → Boden *(10 Zellen dahinter, Tasten: Schießen, Springen)*
  - Höhe 11,3 *(5 Zellen dahinter, Tasten: Springen, Zurück)*
  - Höhe 11,2 *(2 Zellen dahinter, Tasten: Springen)*
  - Höhe 11,5 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - Boden *(1 Zelle dahinter, Tasten: Zurück, Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 36× gewählt in 49 Zellen, 0 Fehlschläge, 4 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 66–74

*Kachel 64,5–74 · 8 Kacheln Wasser, 0 Tritte*

- **Grund:** ins Wasser (Tod) 83×
- **Lösungen:** 3 verschiedene
  - Klappbruecke *(22 Zellen dahinter, Tasten: Springen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(3 Zellen dahinter, Tasten: Springen)*
  - Klappbruecke → Höhe 13 *(1 Zelle dahinter, Tasten: Zurück, Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 24× gewählt in 75 Zellen, 83 Fehlschläge, 155 Versuche bzw. 3 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Niedriger Steg 81–86

*Kachel 80–86 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** —
- **Lösungen:** 3 verschiedene
  - Steg oben *(36 Zellen dahinter, Tasten: Schießen, Springen, Zurück, Ducken)*
  - ohne Tritt in der Stelle *(19 Zellen dahinter, Tasten: Springen, Schießen, Zurück, Ducken)*
  - Boden *(5 Zellen dahinter, Tasten: Ducken, Springen, Zurück)*
- **Mechanik:** in allen Lösungen: Springen, Ducken, Zurück; verzichtbar: Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 48× gewählt in 65 Zellen, 0 Fehlschläge, 18 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 92–108

*Kachel 90,5–108 · 16 Kacheln Wasser, 5 Tritte (pfahl, seerose, buelte-gross, torfsode)*

- **Grund:** ins Wasser (Tod) 94×
- **Lösungen:** 7 verschiedene
  - seerose 96,6 *(8 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 96,6 → Höhe 13 *(7 Zellen dahinter, Tasten: Springen, Schießen, Ducken, Zurück)*
  - seerose 96,6 → torfsode 105,2 *(6 Zellen dahinter, Tasten: Springen, Schießen)*
  - Höhe 13 → seerose 96,6 → torfsode 105,2 *(3 Zellen dahinter, Tasten: Springen)*
  - Höhe 13 → seerose 96,6 → torfsode 105,2 → Höhe 13 *(3 Zellen dahinter, Tasten: Springen, Schießen)*
  - pfahl 102,6 *(2 Zellen dahinter, Tasten: Springen, Schießen, Zurück)*
  - ohne Tritt in der Stelle *(1 Zelle dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken, Zurück, Schießen (mindestens eine Lösung ohne)
- **Suchaufwand:** 104× gewählt in 225 Zellen, 94 Fehlschläge, 167 Versuche bzw. 4 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kanal 126–132

*Kachel 124,5–132 · 6 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 7×
- **Lösungen:** 4 verschiedene
  - Boden *(10 Zellen dahinter, Tasten: Springen, Schießen)*
  - Boden → torfsode 128,3 *(5 Zellen dahinter, Tasten: Springen, Schießen)*
  - torfsode 128,3 *(4 Zellen dahinter, Tasten: Springen, Ducken, Schießen, Zurück)*
  - Boden → Höhe 12,9 *(1 Zelle dahinter, Tasten: Springen, Schießen)*
- **Mechanik:** in allen Lösungen: Springen, Schießen; verzichtbar: Ducken, Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 24× gewählt in 50 Zellen, 7 Fehlschläge, 0 Versuche bzw. 0 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Häufung 136–140 (Keiler 139)

*Kachel 136–140 · Revier von Keiler 139*

- **Grund:** dritter Treffer (Tod) 7×
- **Treffer:** Keiler 7×
- **Lösungen:** 2 verschiedene
  - Boden *(4 Zellen dahinter, Tasten: Springen, Zurück)*
  - ohne Tritt in der Stelle *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Zurück (mindestens eine Lösung ohne)
- **Suchaufwand:** 4× gewählt in 17 Zellen, 7 Fehlschläge, 46 Versuche bzw. 1 s von der ersten Zelle hier bis zur ersten dahinter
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
{"stand":"2026-12-19T17:32:57","versuche":736,"beispiel":false,"bestwert":151.56,"stellen":{"kanal-18-26":{"durch":true,"loesungen":4,"fehlschlaege":21,"gewaehlt":40},"haeufung-32-40":{"durch":true,"loesungen":6,"fehlschlaege":0,"gewaehlt":52},"kanal-44-52":{"durch":true,"loesungen":3,"fehlschlaege":84,"gewaehlt":80},"haeufung-56-60":{"durch":true,"loesungen":6,"fehlschlaege":0,"gewaehlt":36},"kanal-66-74":{"durch":true,"loesungen":3,"fehlschlaege":83,"gewaehlt":24},"steg-81-86":{"durch":true,"loesungen":3,"fehlschlaege":0,"gewaehlt":48},"kanal-92-108":{"durch":true,"loesungen":7,"fehlschlaege":94,"gewaehlt":104},"kanal-126-132":{"durch":true,"loesungen":4,"fehlschlaege":7,"gewaehlt":24},"haeufung-136-140":{"durch":true,"loesungen":2,"fehlschlaege":7,"gewaehlt":4}}}
-->
