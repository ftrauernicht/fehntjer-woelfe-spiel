# 0031 — Das Debug-Menü startet den Lerner aus dem Spiel

**Stand:** angenommen · 18.12.2026

## Lage

Der Lerner ([0029](0029-der-lerner-kehrt-zurueck.md)) lief nur aus einem
Terminal, die Lernkarte in einem zweiten Fenster, und einen gefundenen Weg im
Spiel anzusehen hieß, `botFolge` von Hand in die Konsole zu tippen. Der
Eigentümer will den Bot mit seinen Einstellungen aus der Oberfläche starten
und beobachten — vor allem, um zu sehen, wenn etwas hängt.

## Entscheidung

**Ein HTML-Menü im Spiel (F2), nur im Entwicklungsbau, mit einem Vite-Plugin
als Gegenseite.**

- Das Menü (`src/spiel/debug-menue.ts`) wird in `haupt.ts` hinter
  `import.meta.env.DEV` dynamisch geladen; das Plugin
  (`werkzeug/debug-schnittstelle.mjs`) hat `apply: "serve"`. Im gebauten
  Spiel gibt es beides nicht (geprüft per grep im Bündel).
- Das Plugin startet `node werkzeug/lerner.mjs …` mit `--url` auf denselben
  Server und liest das Archiv. Anhalten geht über die vorhandene Halt-Datei;
  der Lerner legt dazu eine Sperrdatei `<archiv>.lauf` mit seiner pid an,
  damit auch ein Lerner aus dem Terminal erkannt wird und nie zwei auf
  dasselbe Archiv schreiben.
- **Frisch heißt: eigene Datei.** Ein Lauf ohne Archiv schreibt nach
  `<level>-archiv-<persona>-frisch.json` (in `.gitignore`), nie ins
  gewachsene Archiv.
- Die Levelkarte im Menü **ist** die Lernkarte, eingebettet als iframe.
- Zum Ansehen spielt das Spiel selbst den Weg ab (`botFolge` mit `echtzeit`),
  mit Tempo, Stopp und Vorspulen (`echtzeitAb`).

## Begründung

Ein Browser kann keinen Prozess starten; der Vite-Server läuft ohnehin und
ist im Entwicklungsbau immer da. Ein eigener Server wäre ein dritter Port und
ein dritter Prozess, den man vergisst. HTML statt Phaser-Text, weil Formular,
Tabellen und iframe Browsersache sind und nichts davon in die Szene gehört
(Spielstand-Feldwache, Prüfsumme).

## Verworfene Alternativen

- **Frisch ins gewachsene Archiv mit Warnung:** ein Klick, und 45 000
  Versuche sind weg. Eine Warnung liest man einmal.
- **Eine zweite Zeichnung des Levels im Menü:** zwei Wahrheiten, die
  irgendwann auseinanderlaufen.
- **Anhalten per Signal:** Unter Windows beendet `kill` jeden Kindprozess
  sofort und hart — das Archiv stünde auf „läuft", die Chromes blieben
  stehen. Die Halt-Datei lässt den Lerner selbst schreiben und aufräumen;
  hart (Prozessbaum, dann `laeuft: false`) erst nach 90 s.

## Konsequenzen

- Nach einem Neustart des Vite-Servers (z. B. weil `vite.config.ts` oder das
  Plugin geändert wurde) kennt das Menü einen von ihm gestarteten Lerner nur
  noch über die Sperrdatei — er erscheint dann als „läuft (Terminal)" und
  seine Ausgabe ist nicht mehr zu sehen; anhalten geht weiter.
- `botFolge` hat drei neue Optionen (`tempo` als Funktion oder unter 1,
  `echtzeitAb`, `halt`); am Lauf selbst ändern sie nichts, nur am Zeichnen
  und Warten. `folge-pruefen` und `stand-treue` bleiben grün.
