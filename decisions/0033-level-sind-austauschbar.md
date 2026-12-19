# 0033 — Level sind austauschbar

- **Status:** Angenommen
- **Datum:** 2026-12-19
- **Setzt um:** [0005](0005-level-als-daten.md) (Level als Daten)
- **Betrifft:** Leveldaten, Szene, Spielstand, Werkzeuge

## Anlass

Die Leveldaten standen schon in einer eigenen Datei, aber das Spiel kannte nur diese
eine: Szene, Prüfungen und Debug-Menü importierten sie fest. Es gab genau eine Klappe
und genau einen Kahn, und die Pokalschwellen standen in den Spielwerten, obwohl sie aus
dem Inhalt *dieses* Levels gerechnet waren.

## Entscheidung

Ein Level ist **eine Datei** `src/logik/level-<name>.ts` nach dem Format in
`src/logik/level.ts` und **eine Zeile** in `src/logik/level-liste.ts`.

1. **Ein Name für alles.** Der Levelname steht im Dateinamen, im Archivnamen
   (`probe/<name>-archiv-…`), in der Adresse (`?level=<name>`) und im Spielstand.
2. **Eine Szene für alle Level.** Sie liest ihre Tabellen aus dem gewählten Level; ein
   Neustart bleibt darin. Ihr Schlüssel heißt weiter `"probe"` und meint die Spielszene,
   nicht das Level. Rund fünfzehn Werkzeuge rufen ihn auf.
3. **Klappen und Kähne sind Listen**, auch leere. Jeder Eintrag darf seinen Takt mit
   `versatz` verschieben.
4. **Pokalschwellen und Torbälle gehören zum Level** (`GRENZEN`).
5. **Der Titel steht in der Liste, nicht in der Leveldatei.** Sonst änderte ein
   Tippfehler im Titel die Level-Prüfsumme, und jedes gelernte Archiv gälte als veraltet.

`npm run level:pruefen` rechnet für jedes Level nach, was man beim Bauen vergisst: Gold
liegt über dem, was ohne Bälle geht, Land und Kanal wechseln sich lückenlos ab, der
Rettungspunkt liegt nicht im Wasser. Es hält den Bau an, ebenso wie `npm run schweben`,
das jetzt alle Level prüft.

## Nachweis, dass sich das erste Level nicht verändert hat

84 gespeicherte Wege (beide Zielwege und 82 Zellen) wurden vor und nach dem Umbau
gespielt und alle 30 Bilder verglichen: bitgleich. Deshalb durfte in den beiden Archiven
die Level-Prüfsumme umgeschrieben werden (`69900c46` → `f0f331e4`), ohne neu zu lernen.
Die Summe ändert sich nur, weil die Tabellen anders heißen und `GRENZEN` dazukam.

## Verworfen

- **Eine Szenenklasse je Level.** Dann gäbe es den Ablauf mehrfach.
- **Tiled jetzt.** ADR 0005 sieht es vor; das Format hier ist dasselbe, das ein Export
  liefern müsste. Solange Level wenige sind, ist die Textdatei mit Begründung je Zeile
  mehr wert als ein Editor.

## Folgen

- `mitfahren-pruefen`, `stand-treue` und `gruende-pruefen` prüfen das *Verhalten* der
  Engine und benutzen dafür feste Stellen im ersten Level. Sie gelten nicht je Level.
- Wer `GRENZEN` ändert, ändert die Prüfsumme: Der Lerner prüft seine Wege dann nach.
