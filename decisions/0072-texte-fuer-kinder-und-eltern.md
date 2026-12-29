# 0072 — Texte für Kinder und Eltern: zwei kurze Zeilen, ein Name je Ding, nur was das Gerät hat

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** alle sichtbaren Texte, vor allem `src/spiel/szene-menue.ts`, `src/logik/fortschritt.ts`,
  `src/spiel/szene-probe.ts`, `src/spiel/szene-pause.ts`, `src/spiel/szene-auswahl.ts`,
  `src/logik/auswahl.ts`, `src/logik/bestenliste.ts`, `src/spiel/szene-bestenliste.ts`,
  `src/spiel/fern-spiel.ts`, `src/spiel/fern-anzeige.ts`, `src/spiel/karte-druck.ts`,
  `src/datenschutz.html` (Entwurf) und die Oberflächen-Prüfungen in `werkzeug/`
- **Ergänzt:** [0066](0066-ein-schalter-online.md) (Sätze der Online-Seite),
  [0068](0068-handy-drehen-knoepfe-auftrag.md) (Auftrag heißt jetzt Aufgabe),
  [0069](0069-pause-im-level.md) (Namen der Pausenknöpfe)

## Kontext

Testspieler ab sieben Jahren lasen die Texte des Spiels nicht oder verstanden sie falsch.
„Saison“, „Bildcode“, „Touch“, „Auftrag“, „Läufe“ und „Spielerkarte“ kannten sie nicht. Lange
Hinweise am Tor wurden übersprungen, und „Die Bestenliste ist aus.“ hielten sie für kaputt.
Dasselbe Ding hieß an verschiedenen Stellen verschieden: Wer einen „Bildcode“ wählte, sollte
später „den Code“ tippen. Eltern stolperten am Handy über Telegrammstil und Wörter wie
„Spiel-Dienst“ oder „Abgleich“.

Der Betreiber hat alle 302 sichtbaren Texte einzeln durchgesehen. 129 ändern sich: 115 wie
vorgeschlagen, 9 mit eigenem Wortlaut. 5 bleiben bewusst alt („Kaufen“ im Fanshop und
„Levelauswahl“ in zwei Tastenzeilen).

## Entscheidung

1. **Höchstens zwei kurze Zeilen für Kinder.** Was schon im Bild steht, steht nicht noch einmal
   im Text, etwa die Punktzahl bis Bronze. Die Aufgabe am Levelanfang lautet „Tritt 8 Bälle mit
   X oder K weg. / Füll den Pokal bis Bronze.“
2. **Sagen, was zu tun ist**, statt die Lage zu beschreiben („Lauf ein Stück zurück!“).
3. **Ein Ding, ein Name.** Die Umbenennungen gelten überall, auch in Prüfungen und Doku:

   | vorher | jetzt |
   |---|---|
   | Bildcode, Code | Geheimbilder |
   | Spielerkarte, Weiterspielen (Knopf) | Karte zum Weiterspielen |
   | Ich spiele schon | Ich hab schon einen Wolf |
   | Auftrag | Aufgabe |
   | Reiter Saison / Nur zu zweit | Level / Zusammen (mit Pokal bzw. zwei Wölfen) |
   | Landschaft | Hintergrund |
   | Touch-Knöpfe Auto/An/Aus | Knöpfe zum Antippen Von selbst/An/Aus |
   | Code eingeben (online) | Bilder eintippen |
   | Pause: Weiterspielen, Levels | Weiter, Zu den Leveln |
   | ☰ Levels? | ☰ Zu den Leveln? |
   | Hilfe-Reiter Tasten, Tablet, Gamepad | Tastatur, Finger, Controller |
   | Spiel-Dienst, online gespeichert | Server des Spiels, auf dem Server aktuell |

   „Weiter“ statt „Weiterspielen“ in der Pause, weil „Weiterspielen“ schon das Spielen auf einem
   anderen Gerät meint.
4. **Nur nennen, was es auf dem Gerät gibt.** Tastatur, Finger und Controller bekommen je ihren
   Satz (`spiel/eingabeart.ts`). Mit dem Controller nennt das Spiel keine Knopfbuchstaben, weil
   A, B, X und Y je nach Hersteller woanders liegen. Die Raute in der Hilfe zeigt darum keine
   Buchstaben mehr. Am geschlossenen Tor heißt es mit der Tastatur „fang mit R neu an“, mit dem
   Finger „tipp auf ↻ und fang neu an“, mit dem Controller „fang in der Pause neu an“.
5. **Keine Gedankenstriche, Klammern oder Doppelpunkte im Satz.** Tastenlegenden wie
   „Esc: zurück“ sind Schilder und bleiben. Eine Ausnahme hat der Betreiber selbst gesetzt: Am
   Tor endet der Hinweis mit „ - dann verlierst du aber auch alle Punkte!“
6. **Wenn etwas aus ist, sagen, wer es einschaltet.** Beispiel: „Die Bestenliste ist noch nicht
   eingeschaltet. Das kann ein Erwachsener machen.“
7. **Elterntexte in ganzen Sätzen und mit genau denselben Fakten.** Die Online-Seite nennt je
   Funktion, was sie bringt und was dabei ins Internet geht. Ihre Sätze stimmen mit
   `src/datenschutz.html` und dem Code überein. Bei der Bestenliste schickt das Spiel nur einen
   neuen besten Lauf je Level und Wertung (`spiel/lauf-ablage.ts`), nicht jeden geschafften. Der
   vorgeschlagene Satz „bei jedem geschafften Lauf … nur das Level und Tasten“ wäre darum falsch
   gewesen. Zu zweit online geht neben den Tasten auch der Stand im Level hin und her.
8. **Nichts, das nach Geld klingt; Fehlermeldungen in zwei Sätzen** (was passiert ist, was man
   jetzt tut). Leveltitel, Ortsnamen und die Namenslisten bleiben unverändert.

## Konsequenzen

- Längere Wörter auf Knöpfen passen sich an: `knopf()` im Menü verkleinert die Schrift, bis das
  Wort in den Knopf passt. Einige Knöpfe sind breiter geworden (Einstellungen, Profil hinter der
  Schranke, Pause). `menue-pruefen.mjs` prüft das: Kein Wort darf breiter sein als sein Knopf
  weniger 12 Pixel.
- Die Online-Seite stellt ihre Zeilen untereinander, jede so hoch wie ihr Satz. Kennt der Bau
  alle vier Funktionen, verkleinert sich die Schrift, damit nichts unter „Online ist aus.“ rutscht.
- Die Oberflächen-Prüfungen vergleichen Texte wörtlich. Sie sind auf die neuen Wörter
  umgestellt und prüfen zusätzlich die Reiter, die Hilfe ohne Knopfbuchstaben und die Aufgabe
  ohne Klammern.
- Die Prüfsumme der Level ändert sich nicht: Sie wird aus den Leveldaten gerechnet, nicht aus
  dem Tipp-Text. Die Bestwege von „Durchs Fehn“ und „An der Wieke“ laufen weiter bitgleich durch.
- Neue Texte folgen denselben Grundsätzen. Wer einen Satz der Online-Seite ändert, prüft ihn in
  `src/datenschutz.html` mit (und umgekehrt).
