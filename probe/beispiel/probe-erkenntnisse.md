# Erkenntnisse des Lerners: probe · durchkommer

> **BEISPIELDATEN.** Das Archiv ist erfunden (`werkzeug/archiv-beispiel.mjs`). Es dient zum Bauen dieses Berichts und der Lernkarte. **Keine Zahl hier sagt etwas über das Level.**

*Erzeugt von `werkzeug/lern-bericht.mjs` aus `probe/beispiel/probe-archiv-durchkommer.json`, Stand des Archivs 2026-12-18T09:17:03 (Lerner lief noch). Wie man ihn liest: Kopf von `werkzeug/lern-bericht.mjs`.*

## Zusammenfassung

| | |
|---|---|
| Bestwert | **Kachel 238,4** (Zelle `238|21|b`), Ende: steckt · Wand — an der Stelle „Kante bei 240" |
| Stadion erreicht | **nein** — das Tor steht bei 292, es fehlen 53,6 Kacheln |
| Gründe „unbekannt" | 17 von 808 Toden, Treffern und Halten = **2,1 %** — Ziel Z3 ist 0 (**verfehlt**, siehe unten) |
| Schwerste Stellen | 1. Kante bei 240 (noch nicht durch) · 2. Kanal 214–232 · 3. Kanal 95–113 |
| Umfang | 2400 Versuche, 501 Zellen, 861 Ereignisse plus 58 verdichtete |
| Seit dem letzten Bericht | Bestwert 213,59 → 238,4, Versuche 1800 → 2400, Stand vorher 2026-12-18T09:17:03 |

Die Reihenfolge der schwersten Stellen geht nach **Suchaufwand**: wie oft der Lerner dort ansetzen musste, plus Fehlschläge. Eine Stelle, an der er noch nicht vorbei ist, steht vorn.

## Alle erreichten Stellen

| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Suchaufwand | Spielraum (Lückenbericht) | Veränderung |
|---|---|---|---|---|---|---|---|
| Kanal 15–24 | 13,5–24 | ja | ins Wasser (Tod) 79× | 1 | 97× gewählt, 82 Fehlschl. | GUT 317 ms | Fehlschläge +3 |
| Kanal 36–41 | 34,5–41 | ja | ins Wasser (Tod) 9× | 1 | 57× gewählt, 10 Fehlschl. | keine Hürde | Fehlschläge +1 |
| Häufung 40–44 (Fuchs 42,5) | 40–44 | ja | dritter Treffer (Tod) 8× | 1 | 38× gewählt, 9 Fehlschl. | keine Hürde | unverändert |
| Kanal 56–77 | 54,5–77 | ja | ins Wasser (Tod) 65× | 1 | 311× gewählt, 78 Fehlschl. | LASCH 408 ms | Fehlschläge +13 |
| Kante bei 82 | 79–82,5 | ja | Wand (steckt) 14× | 1 | 10× gewählt, 14 Fehlschl. | — | unverändert |
| Häufung 88–92 (Fuchs 90) | 88–92 | ja | dritter Treffer (Tod) 2× | 1 | 16× gewählt, 2 Fehlschl. | — | unverändert |
| Kanal 95–113 | 93,5–113 | ja | ins Wasser (Tod) 78× | 1 | 812× gewählt, 84 Fehlschl. | keine Hürde | Fehlschläge +12 |
| Kanal 140–148 | 138,5–148 | ja | ins Wasser (Tod) 22× | 1 | 90× gewählt, 24 Fehlschl. | GUT 183 ms | Fehlschläge +4 |
| Niedriger Steg 155–161 | 154–161 | ja | Decke (steckt) 26× | 2 | 182× gewählt, 26 Fehlschl. | — | Fehlschläge +7 |
| Kante bei 164 | 161–164,5 | ja | Wand (steckt) 9× | 1 | 118× gewählt, 9 Fehlschl. | — | Fehlschläge +3 |
| Kanal 178–186 | 176,5–186 | ja | ins Wasser (Tod) 7× | 1 | 23× gewählt, 7 Fehlschl. | LASCH 650 ms | Fehlschläge +1 |
| Kanal 214–232 | 212,5–232 | ja | ins Wasser (Tod) 160× | 2 | 1481× gewählt, 182 Fehlschl. | GUT 317 ms | neu durch; Lösungen 0 → 2; Fehlschläge +87 |
| Häufung 232–236 (Fuchs 258) | 232–236 | ja | dritter Treffer (Tod) 3× | 2 | 405× gewählt, 3 Fehlschl. | — | neu |
| Kante bei 240 | 237–240,5 | **nein** | Wand (steckt) 55× | — | 289× gewählt, 60 Fehlschl. | — | neu |

## Die Stellen einzeln

### Kanal 15–24

*Kachel 13,5–24 · 9 Kacheln Wasser, 3 Tritte (dalben, buelte-gross, pfahl)*

- **Grund:** ins Wasser (Tod) 79×, an der Kante stehen geblieben (steckt) 3×
- **Lösungen:** eine — nur ein Weg bekannt
  - Boden → buelte-gross 18,6 *(5 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 97× gewählt in 22 Zellen, 82 Fehlschläge, 6 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 15–16,3 LASCH 483 ms · 17,07–18,6 GUT 317 ms · 2 Lücken ohne Hürde
- **Veränderung:** Fehlschläge +3

### Kanal 36–41

*Kachel 34,5–41 · 5 Kacheln Wasser, 1 Tritt (torfsode)*

- **Grund:** ins Wasser (Tod) 9×, dritter Treffer (Tod) 1×
- **Treffer:** Fuchs 7×, Ball flach 3×
- **Lösungen:** eine — nur ein Weg bekannt
  - torf-3 32,5 → torfsode 38,3 *(7 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 57× gewählt in 12 Zellen, 10 Fehlschläge, 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 2 Lücken ohne Hürde
- **Veränderung:** Fehlschläge +1

### Häufung 40–44 (Fuchs 42,5)

*Kachel 40–44 · Revier von Fuchs 42,5*

- **Grund:** dritter Treffer (Tod) 8×, ins Wasser (Tod) 1×
- **Treffer:** Fuchs 32×, Ball flach 9×, Ball als Flanke 7×
- **Lösungen:** eine — nur ein Weg bekannt
  - Boden *(7 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 38× gewählt in 9 Zellen, 9 Fehlschläge, 85 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 1 Lücke ohne Hürde
- **Veränderung:** unverändert

### Kanal 56–77

*Kachel 54,5–77 · 21 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 65×, UNBEKANNT (Tod) 7×, UNBEKANNT (steckt) 6×
- **Lösungen:** eine — nur ein Weg bekannt
  - Boden → Klappbruecke → seerose 63 → Kahn *(9 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 311× gewählt in 34 Zellen, 78 Fehlschläge, 24 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 73,77–76 LASCH 408 ms · 1 Lücke ohne Hürde
- **Veränderung:** Fehlschläge +13

### Kante bei 82

*Kachel 79–82,5 · 3 Kacheln hoch*

- **Grund:** Wand (steckt) 14×
- **Lösungen:** eine — nur ein Weg bekannt
  - torf-2 79 *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 10× gewählt in 8 Zellen, 14 Fehlschläge, 21 s von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** unverändert

### Häufung 88–92 (Fuchs 90)

*Kachel 88–92 · Revier von Fuchs 90*

- **Grund:** dritter Treffer (Tod) 2×
- **Treffer:** Ball als Flanke 6×, Fuchs 4×
- **Lösungen:** eine — nur ein Weg bekannt
  - Kante 82 *(5 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 16× gewählt in 4 Zellen, 2 Fehlschläge, 3 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** unverändert

### Kanal 95–113

*Kachel 93,5–113 · 18 Kacheln Wasser, 10 Tritte (pfahl, buelte-klein, seerose, torfsode, bohlen-kurz)*

- **Grund:** ins Wasser (Tod) 78×, an der Kante stehen geblieben (steckt) 6×
- **Lösungen:** eine — nur ein Weg bekannt
  - Kante 82 → pfahl 96,5 → buelte-klein 101,5 → pfahl 104 → seerose 106,5 → torfsode 111 *(4 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 812× gewählt in 74 Zellen, 84 Fehlschläge, 25 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 2 Lücken ohne Hürde
- **Veränderung:** Fehlschläge +12

### Kanal 140–148

*Kachel 138,5–148 · 8 Kacheln Wasser, 2 Tritte (pfahl, buelte-klein)*

- **Grund:** ins Wasser (Tod) 22×, durch ein Loch (Tod) 2×
- **Lösungen:** eine — nur ein Weg bekannt
  - Boden → pfahl 142,5 → buelte-klein 145 *(7 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 90× gewählt in 17 Zellen, 24 Fehlschläge, 6 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 140–142,5 GUT 342 ms · 143,27–145 GUT 183 ms · 146,13–148 GUT 308 ms
- **Veränderung:** Fehlschläge +4

### Niedriger Steg 155–161

*Kachel 154–161 · unten nur geduckt (Unterkante 11,3), oben begehbar (8,8)*

- **Grund:** Decke (steckt) 26×
- **Treffer:** Fuchs 6×, Ball flach 4×
- **Lösungen:** 2 verschiedene
  - heuballen-stapel 153,4 → Boden *(9 Zellen dahinter, Tasten: Ducken, Springen)*
  - heuballen-stapel 153,4 → Steg oben *(7 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen; verzichtbar: Ducken (mindestens eine Lösung ohne)
- **Suchaufwand:** 182× gewählt in 22 Zellen, 26 Fehlschläge, 6 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** Fehlschläge +7

### Kante bei 164

*Kachel 161–164,5 · 3 Kacheln hoch*

- **Grund:** Wand (steckt) 9×
- **Treffer:** Ball flach 2×, Fuchs 1×
- **Lösungen:** eine — nur ein Weg bekannt
  - heuballen 162 *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 118× gewählt in 16 Zellen, 9 Fehlschläge, 4 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** Fehlschläge +3

### Kanal 178–186

*Kachel 176,5–186 · 8 Kacheln Wasser, 2 Tritte (seerose, pfahl)*

- **Grund:** ins Wasser (Tod) 7×
- **Lösungen:** eine — nur ein Weg bekannt
  - Kante 164 → seerose 180,5 *(3 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 23× gewählt in 18 Zellen, 7 Fehlschläge, 2 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 182,46–183 LASCH 700 ms · 183,77–186 LASCH 650 ms · 1 Lücke ohne Hürde
- **Veränderung:** Fehlschläge +1

### Kanal 214–232

*Kachel 212,5–232 · 18 Kacheln Wasser, 7 Tritte (pfahl, seerose, buelte-klein, torfsode)*

- **Grund:** ins Wasser (Tod) 160×, an der Kante stehen geblieben (steckt) 18×, UNBEKANNT (Tod) 4×
- **Lösungen:** 2 verschiedene
  - Boden → pfahl 220,5 → buelte-klein 223 → torfsode 230,5 *(5 Zellen dahinter, Tasten: Springen)*
  - Boden → seerose 218 → seerose 225,5 → pfahl 228 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 1481× gewählt in 54 Zellen, 182 Fehlschläge, 41 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum** (Lückenbericht 2026-12-18): 214–215,5 LASCH 408 ms · 216,27–218 GUT 317 ms · 219,96–220,5 LASCH 700 ms · 221,27–223 LASCH 617 ms · 227,46–228 LASCH 700 ms · 228,77–230,5 LASCH 700 ms · 1 Lücke ohne Hürde
- **Veränderung:** neu durch; Lösungen 0 → 2; Fehlschläge +87

### Häufung 232–236 (Fuchs 258)

*Kachel 232–236 · Revier von Fuchs 258*

- **Grund:** dritter Treffer (Tod) 3×
- **Treffer:** Fuchs 8×, Ball flach 7×, Ball als Flanke 4×
- **Lösungen:** 2 verschiedene
  - Boden *(5 Zellen dahinter, Tasten: Springen)*
  - Boden → heuballen 235 *(2 Zellen dahinter, Tasten: Springen)*
- **Mechanik:** in allen Lösungen: Springen
- **Suchaufwand:** 405× gewählt in 10 Zellen, 3 Fehlschläge, 6 min von der ersten Zelle hier bis zur ersten dahinter
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

### Kante bei 240

*Kachel 237–240,5 · 4,2 Kacheln hoch*

- **Grund:** Wand (steckt) 55×, dritter Treffer (Tod) 5×
- **Treffer:** Fuchs 11×, Ball als Flanke 6×, Ball flach 4×
- **Lösungen:** noch keine — der Lerner ist hier noch nicht vorbeigekommen.
- **Suchaufwand:** 289× gewählt in 7 Zellen, 60 Fehlschläge
- **Spielraum:** keine Lücke im Lückenbericht — hier misst erst A6 etwas.
- **Veränderung:** im letzten Bericht noch nicht erreicht

## Noch nicht erreicht

Niedriger Steg 247–252 (246–252) · Kanal 262–278 (260,5–278)

## Wo die Szene keinen Grund kennt

Jeder Eintrag hier ist ein Mangel der Szene, nicht des Levels: Dort weiß das Spiel nicht, warum es endete, und der Lerner kann nicht gezielt anders probieren.

- Kanal 56–77 · Tod: 7× (Kachel 60,1–74,3)
- Kanal 56–77 · steckt: 6× (Kachel 56,1–59,8)
- Kanal 214–232 · Tod: 4× (Kachel 220,7–227,7)

## Veränderte Zellen (Nachprüfung beim Start)

- `47|24|b`: war erreicht, ist nicht mehr (erkannt 2026-12-18) — außerhalb jeder Stelle

## Was dieser Bericht nicht weiß

- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners. Eigene Werte je Lösung liefert erst Paket A6.
- **Suchaufwand** ist „gewählt" plus Zeit. Eine Versuchsnummer je Zelle sieht das Schema nicht vor; „Versuche bis zur ersten Lösung" lässt sich darum nur über die Zeit annähern.
- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.


<!-- lern-bericht-daten
{"stand":"2026-12-18T09:17:03","versuche":2400,"beispiel":true,"bestwert":238.4,"stellen":{"kanal-15-24":{"durch":true,"loesungen":1,"fehlschlaege":82,"gewaehlt":97},"kanal-36-41":{"durch":true,"loesungen":1,"fehlschlaege":10,"gewaehlt":57},"haeufung-40-44":{"durch":true,"loesungen":1,"fehlschlaege":9,"gewaehlt":38},"kanal-56-77":{"durch":true,"loesungen":1,"fehlschlaege":78,"gewaehlt":311},"kante-82":{"durch":true,"loesungen":1,"fehlschlaege":14,"gewaehlt":10},"haeufung-88-92":{"durch":true,"loesungen":1,"fehlschlaege":2,"gewaehlt":16},"kanal-95-113":{"durch":true,"loesungen":1,"fehlschlaege":84,"gewaehlt":812},"kanal-140-148":{"durch":true,"loesungen":1,"fehlschlaege":24,"gewaehlt":90},"steg-155-161":{"durch":true,"loesungen":2,"fehlschlaege":26,"gewaehlt":182},"kante-164":{"durch":true,"loesungen":1,"fehlschlaege":9,"gewaehlt":118},"kanal-178-186":{"durch":true,"loesungen":1,"fehlschlaege":7,"gewaehlt":23},"kanal-214-232":{"durch":true,"loesungen":2,"fehlschlaege":182,"gewaehlt":1481},"haeufung-232-236":{"durch":true,"loesungen":2,"fehlschlaege":3,"gewaehlt":405},"kante-240":{"durch":false,"loesungen":0,"fehlschlaege":60,"gewaehlt":289}}}
-->
