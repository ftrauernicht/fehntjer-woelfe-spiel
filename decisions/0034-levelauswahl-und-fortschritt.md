# 0034 — Levelauswahl und gespeicherter Fortschritt

- **Status:** Angenommen
- **Datum:** 2026-12-19
- **Setzt um:** [0005](0005-level-als-daten.md) (versionierter Spielstand), baut auf [0033](0033-level-sind-austauschbar.md)
- **Betrifft:** Spielstart, Tasten, Speicher im Browser

## Entscheidung

1. **Das Spiel beginnt mit der Levelauswahl** (`src/spiel/szene-auswahl.ts`): je Level
   eine Tafel mit Titel, Pokal, Bällen und Bestzeit. `?level=<name>` führt daran vorbei
   direkt ins Level; so starten alle Messwerkzeuge.
2. **Offen ist das erste Level und jedes, dessen Vorgänger geschafft ist.** Ein
   gesperrtes Level sagt, welches davor fehlt. Geschafft heißt: durchs Stadiontor, der
   Rang ist egal. Platin ist für die, die es wollen, nicht der Eintrittspreis.
3. **Gespeichert wird je Level das Beste, jede Zahl für sich** (Rang, Bälle, Zeit). Ein
   schneller Lauf nimmt niemandem das Platin weg.
4. **Ein Lauf, in dem ein Bot gespielt hat, zählt nicht** — auch nicht, wenn der Mensch
   ihn zu Ende spielt („Lauf ab hier“ im Debug-Menü).
5. **Enter heißt „weiter“, nicht mehr „nochmal“.** Es wirkt erst am Ziel. Vorher startete
   Enter das Level auch mitten im Lauf neu; wer nach der Auswahl noch einmal Enter drückt,
   hätte von vorn begonnen. Neu starten geht mit R, zur Auswahl mit Esc.

## Speicher

`localStorage`, Schlüssel `fehntjer-woelfe:erfolge`, mit `version`. Kein Konto, kein Netz
([0004](0004-offline-zuerst-backend-spaeter.md): offline zuerst). Die Regel steht ohne Phaser und ohne Browser in
`src/logik/erfolge.ts`:

- Kaputter Inhalt heißt „von vorn“, nicht Absturz.
- Level, die diese Fassung nicht kennt, bleiben im Speicher stehen.
- Hat eine **neuere** Fassung geschrieben, wird weder gelesen noch überschrieben.

## Verworfen

- **Alles offen.** Dann erklärt das zweite Level Dinge, die das erste lehrt.
- **Freischalten nach Pokalen.** Wer an Gold scheitert, käme nie weiter.
- **Den Lauf selbst speichern.** Level dauern unter einer Minute; es gibt nichts
  fortzusetzen.

## Folgen

- `werkzeug/auswahl-pruefen.mjs` prüft Regel und Bedienung mit echten Tastendrücken.
- Wer ein Level in `level-liste.ts` umbenennt, nimmt den Spielern dort den Erfolg. Ein
  eingeschobenes Level sperrt keines, das schon geschafft ist.
