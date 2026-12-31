# 0043 — Menü, Level-Editor, Fanshop und Level teilen: vorgemerkt, nicht gebaut

- **Status:** Angenommen; Regel 4 abgelöst durch [0094](0094-levelmaker-und-markt.md)
- **Datum:** 2026-12-23
- **Baut auf:** [0033](0033-level-sind-austauschbar.md), [0036](0036-laenge-ist-eine-regel.md)
- **Betrifft:** künftige Arbeit; heute keine Zeile Code

## Anlass

Nach dem ersten Spielen kamen vier Wünsche, die alle nicht sofort gebaut werden sollen. Die
Grundstruktur soll sie aber nicht verbauen ([Rückmeldung](../plaene/2026-12-23-rueckmeldung-erstes-spielen.md)):

- ein richtiges **Menü** mit Einstellungen, z. B. Landschaft an oder aus (heute Taste H)
- ein **Level-Editor**, mit dem man eigene Level baut
- **Level teilen**: Level von anderen benutzen und spielen
- ein **Fanshop**: Mit fertigen Leveln verdient man Punkte und tauscht sie gegen andere Trikots,
  Schuhe, Wolfsfarben, Formen, Sticker und Bälle

## Entscheidung

Gebaut wird nichts davon. Für alles, was ab jetzt entsteht, gelten diese vier Regeln:

1. **Ein Level bleibt reine Daten.** Ein Level ist eine Datei aus Tabellen ohne Phaser
   (ADR 0033). Was ein neues Level braucht, kommt als Tabelle dazu, nicht als Sonderfall in
   einer Szene. Nur so kann ein Editor später ein Level schreiben und das Spiel es lesen.
2. **Einstellungen gehen durch eine Stelle.** Was heute eine Taste mit `localStorage` ist
   (Landschaft H, Debug-Block ^), wird ein Eintrag im künftigen Einstellungsmenü. Neue
   Schalter kommen nicht als weitere lose Taste mit eigenem Speicherschlüssel dazu.
3. **Aussehen ist austauschbar, Maße nicht.** Trikot, Schuhe, Fell und Ball des Wolfs sind
   Bildteile im Atlas. Ein Fanshop-Artikel tauscht nur das Bild, nie die Hitbox oder den
   Sprung. Platin-Zeiten und Bot-Archive bleiben dadurch für jedes Aussehen gültig.
4. **Teilen geht ohne Netz.** Das Spiel kommt ohne Server und ohne Online-Zwang aus (CLAUDE.md).
   Ein geteiltes Level ist darum zuerst eine Datei, die man exportiert und wieder lädt. Bevor
   es spielbar ist, prüft es dieselbe Regel wie jedes eingebaute Level (`level:pruefen`).

## Folgen

- Das Menü ist das Gerüst für Editor, Fanshop und geteilte Level. Es kommt darum zuerst.
- Punkte für den Fanshop lassen sich aus dem ableiten, was heute schon gespeichert wird
  (Pokale, Erfolge). Es braucht keinen zweiten Spielstand.

## Nachtrag 31.12.2026: Regel 4 abgelöst durch 0094

Der Betreiber hat entschieden, dass Level nur online geteilt werden, über den Markt und mit
eingeschalteter Online-Funktion. Ein Austausch über Dateien ist nicht vorgesehen. Regel 4 gilt damit
nicht mehr; geprüft wird ein geteiltes Level weiter mit denselben Regeln wie ein eingebautes, jetzt aus
`src/logik/bauregeln.ts` ([0094](0094-levelmaker-und-markt.md)). Die Regeln 1 bis 3 gelten weiter.
