# 0104 — Levelmaker und Markt für alle sichtbar

- **Status:** Angenommen
- **Datum:** 2027-01-01
- **Plan:** [Levelmaker und Markt](../plaene/2026-12-31-levelmaker.md), Stufe 2, letzter offener Punkt
- **Ergänzt:** [0094](0094-levelmaker-und-markt.md) (Nachtrag Stufe 2, Punkt 9: „Noch nicht für alle sichtbar“), [0099](0099-levelmarkt.md) (Markt sichtbar wie der Levelmaker)
- **Betrifft:** `src/spiel/levelmaker-ablage.ts`, `src/haupt.ts`, `src/spiel/szene-menue.ts` (Kommentar), `werkzeug/levelmaker-pruefen.mjs`, `werkzeug/menue-pruefen.mjs` und `werkzeug/fehlerbericht-pruefen.mjs` (Texte), README, `docs/spielen.md`, `docs/dateien.md`, Plan

## Kontext

Seit Stufe 2 zeigt das gebaute Spiel die Kachel „Levelmaker“ erst, wenn einmal `?levelmaker` in der
Adresse stand (ADR 0094, Nachtrag, Punkt 9). Der Markt (ADR 0099) hängt daran: Er steht nur dort,
wo auch der Levelmaker zu sehen ist, und nur im Bau mit `VITE_MARKT=an`. Die Bedingung war als
Übergang gedacht, bis Levelmaker und Markt fertig sind. Inzwischen gibt es alle Bausteine (0097,
0098), den Markt mit Moderation (0099, 0101) und das Bauen zu zweit (0102).

Offen war, ob `?levelmaker=aus` als Schalter bleibt, wenn die Kachel für alle da ist.

## Entscheidung

1. **Die Kachel „Levelmaker“ ist für alle da**, im gebauten Spiel und im Entwicklungsserver, ohne
   Parameter. Mit ihr erscheinen in jedem Bau mit `VITE_MARKT=an` die Kachel „Markt“, die Zeile
   „Levelmaker“ unter „Für Erwachsene“ und der Satz zum Markt auf der Seite „Mehr zu Online“.
2. **Freischaltung unverändert:** Schloss mit „Noch N Level“, frei nach allen Saison-Leveln (im Profil
   gemerkt), früher durch die Eltern (für das Gerät) oder den Betreiber (ADR 0094, 0096). In einem
   Bau, der etwas online kann, ist die Kachel ohne „Online“ blass (ADR 0066).
3. **`?levelmaker=aus` bleibt als Notausschalter je Gerät.** Eine Adresse mit `?levelmaker=aus`
   blendet Kachel, Markt und die Zeile unter „Für Erwachsene“ auf diesem Gerät aus; das Gerät merkt
   es sich unter `fehntjer-woelfe:levelmaker-aus`. `?levelmaker` (jeder andere Wert) holt alles
   zurück. Der Schalter gilt auch im Entwicklungsserver; die Ausnahme „dort immer da“ fällt weg, so
   prüft `werkzeug/levelmaker-pruefen.mjs` denselben Weg wie im gebauten Spiel.
4. **Der alte Merker** `fehntjer-woelfe:levelmaker-sichtbar` hat keine Bedeutung mehr und wird beim
   Start weggeräumt.

### Warum der Notausschalter bleibt

- Er kostet zwei Zeilen und einen Schlüssel im Speicher des Browsers.
- Er ist der einzige Weg, einem einzelnen Gerät die beiden Kacheln zu nehmen, ohne einen neuen Bau
  auszuliefern: bei einer Rückfrage, auf einem Gerät, auf dem der Levelmaker Probleme macht, oder um
  das Menü bei einem Test mit und ohne die beiden Kacheln zu vergleichen.
- Für alle Geräte gibt es eigene Schalter: Den Markt schaltet der Dienst ab (`ABGLEICH_MARKT`), und
  ein Bau ohne `VITE_MARKT=an` hat keinen. Der Levelmaker selbst arbeitet auf dem Gerät und braucht
  keinen Schalter für alle.

### Verworfen

- **Den Parameter ganz entfernen:** Dann gäbe es für ein einzelnes Gerät keinen Weg mehr zurück zum
  Menü ohne die beiden Kacheln.
- **Ein Schalter „Levelmaker ausblenden“ für Eltern:** Eltern entscheiden heute über „Früher
  freischalten“ und „Level im Markt teilen“; gesperrt zeigt die Kachel nur das Schloss. Ein weiterer
  Schalter wäre eine neue Entscheidung und ist nicht Teil dieses Schritts.

## Konsequenzen

- Im Bau mit Bestenliste und Markt stehen auf der Startseite sieben Kacheln, vier in der ersten und
  drei in der zweiten Reihe (Raster aus ADR 0099). Ohne Markt und Bestenliste sind es fünf (drei und
  zwei). Geprüft in 1280 × 800 und 844 × 390, auch mit Profil, offenem Fanshop und gesperrtem
  Levelmaker.
- Unter „Für Erwachsene“ stehen in einem Bau mit Dienst sechs Zeilen; das Layout dafür prüft
  `werkzeug/fehlerbericht-pruefen.mjs` schon.
- Der Notausschalter wirkt nur über die Adresse im Browser. Eine als App installierte Fassung startet
  immer mit derselben Adresse; dort gilt, was das Gerät sich gemerkt hat, soweit App und Browser den
  Speicher teilen.
