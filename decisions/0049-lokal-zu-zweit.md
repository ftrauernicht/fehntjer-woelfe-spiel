# 0049 — Lokal zu zweit: zweiter Wolf, Kamera für zwei, Blase statt Neustart

- **Status:** Angenommen
- **Datum:** 2026-12-24
- **Setzt um:** Stufe 6, Teil 1 des [Plans](../plaene/2026-12-23-menue-profile-koop-shop-touch.md); [0044](0044-profile-koop-level-und-fell-im-fanshop.md) Punkt 2 (Koop-Pflicht nur in eigenen Leveln)
- **Ergänzt durch:** [0060](0060-weltweite-bestenliste.md) (weltweite Bestenliste mit eigener Liste „zu zweit“, Punkt 7)
- **Betrifft:** `src/spiel/szene-probe.ts`, `src/spiel/woelfe.ts`, `src/spiel/koop-kamera.ts`, `src/logik/koop.ts`, Dorf, Markt, Hafen, Spielstand, Menü, Levelauswahl

## Entscheidung

1. **Zwei Kinder spielen an einem Gerät dasselbe Level, in jedem Level.** Die Menükachel
   „Zu zweit“ führt in die Levelauswahl zu zweit, von dort ins Level. `?level=<name>&spieler=2`
   führt direkt hinein. Spieler 1 spielt mit WASD und F, Spieler 2 mit den Pfeilen und L, jeder
   mit seinem Gamepad (das erste für Spieler 1). Touch bleibt bei Spieler 1. R, Enter und Esc
   gelten für beide. Wer ein Level ohne Spielerzahl startet (Bot, Lerner, Messwerkzeuge, das
   Debug-Menü), spielt allein; ein Neustart mit R bleibt bei der Zahl.
2. **Was ein Wolf für sich hat, steht je Wolf in einem `WolfZustand`** (`src/spiel/woelfe.ts`):
   Lage, Sprungpuffer, Kojotenzeit, Ducken, Taumel, Karten, Schräge, Blase. Die Szene behält ihre
   alten Felder (`this.lebt`, `this.taumel`, `this.wolf` …), aber als Durchleitung auf den Wolf,
   der gerade rechnet (`w`). `alsWolf(z, f)` setzt ihn für die Dauer von `f`. Allein ist das immer
   Spieler 1, und die Szene rechnet Zeile für Zeile wie vorher.
3. **Die Welt rechnet einmal, jeder Wolf seinen Teil.** Ein Rechenschritt (`schritt`) geht erst
   über die Welt (Klappe, Kahn, Dorf, Markt, Hafen), dann je Wolf über Ausscheiden und Bewegung,
   dann wieder über die Welt (Füchse, Bälle, Fahnen, Tor), dann je Wolf über Tritt und Animation.
   Wer nicht steht, rechnet seinen Teil nicht. Allein endet der Schritt dort, wo er vorher mit
   `return` endete; zu zweit nur, wenn keiner mehr steht.
4. **Was „den Wolf“ meinte, meint jetzt jeden oder den nächsten:**

   | Ding | zu zweit |
   |---|---|
   | Kahn, Wagen, Anhänger, Kassenband, Riesenrad, Schiff, Kran-Leisten | nehmen jeden mit, der darauf steht |
   | Waage, Schiff legt ab | belastet, wenn einer darauf steht |
   | Auto am Zebrastreifen | hält, sobald einer wartet, fährt erst, wenn alle drüben oder weg sind (`autoSchrittAlle`) |
   | Kugeln, Autoscooter, Platzverweis | treffen jeden einzeln |
   | Fuchs, Keiler: merken, jagen, werfen, Flanke | zielen auf den nächsten, der steht |
   | Pokale, Einkaufszettel, Bälle treten | jeder; es zählt für beide |
   | Eckfahne | holt, wer vorn ist |
   | Stadiontor | einer reicht, dann stehen beide und jubeln |
   | Broetchen und Möwe (Hafen) | wer es holt, trägt es (`brotBei`); ihm folgt die Möwe |
   | Dunkle Zelte, Sprechblasen der Hungrigen | offen, sobald einer drin oder nah ist |
5. **Die Kamera schaut auf die Mitte und zoomt höchstens auf 0,8 heraus** (`kameraZiel` in
   `logik/koop.ts`). Reicht das nicht, nimmt der Bildrand den Zurückgebliebenen mit
   (`zuWeit`): Er wird an die Grenze geschoben, höchstens 27,3 Kacheln hinter dem vorderen.
   Stünde er dort in einer Wand oder liegen beide mehr als 13,75 Kacheln übereinander, kommt er in
   die Blase. Die Grenzen sind auf dem schmalsten Bild gerechnet (1280 × 720), damit die Regel
   nicht an der Bildschirmgröße hängt (ADR 0046).
6. **Wer ausscheidet, während der andere noch steht, kommt in eine Blase** – egal ob Wasser, Loch,
   dritte Karte oder Auto. Sie steigt kurz, schwebt zum anderen und platzt über seinem Kopf,
   sobald er sicher steht, frühestens nach einer Sekunde. Dann steht man neben ihm, mit frischen
   Karten und kurzer Schonfrist. Kein Sturz in der Zählung, keine Fahne. Scheidet auch der zweite
   aus, heißt es für beide „Aus!“, und beide gehen zusammen an die letzte Fahne, Spieler 2 eine
   Kachel dahinter.
7. **Bälle, Punkte, Pokal, Zettel und Tor sind gemeinsam.** Zu zweit Geschafftes zählt nicht für
   die eigene Bestenliste: Platin allein bleibt Platin allein (Plan, Stufe 6). Eine eigene
   Koop-Ablage gibt es noch nicht.
   *Nachtrag:* Die Liste „zu zweit“ der weltweiten Bestenliste ist diese eigene Ablage
   ([0060](0060-weltweite-bestenliste.md)); die Profilwerte allein bleiben unberührt.
8. **Aussehen: derselbe Wolf, ein Namensschild.** Über jedem Wolf steht „Spieler 1“ auf
   Vereinsrot oder „Spieler 2“ auf Tiefschwarz, und unter den Karten oben links steht dieselbe
   Farbe. Jeder Wolf hat sein `aussehen` mit eigener Textur (`woelfe.ts`, `AUSSEHEN`); der
   Fanshop setzt dort später ein umgefärbtes Fell ein, das Profil den Namen.
9. **Ohne Phaser** steht in `src/logik/koop.ts`: Kameraziel und -folgen, Höchstabstand und wer
   gezogen wird, wen ein Fuchs meint, wo Spieler 2 eingesetzt wird, und die Blase.
   `werkzeug/koop-pruefen.mjs` prüft das ohne Browser, `werkzeug/zuzweit-pruefen.mjs` im Spiel.
10. **Der zweite Wolf gehört zum Spielstand** (`weitere`, Marke `wolf:1` in der Körperfolge, Wolf
    je Zeitgeber). Allein sieht der Stand aus wie vorher, auch die Prüfsumme. Ein Stand zu zweit
    lädt nur in eine Szene zu zweit.

## Begründung

- **Durchleitung statt Umschreiben.** An `this.lebt`, `this.wolf` und den anderen hängen über
  dreitausend Zeilen, der Spielstand, der Bot und jede Messung. Jede davon auf `woelfe[i]`
  umzuschreiben hätte tausend Gelegenheiten gegeben, die Rechnung für Spieler 1 zu verändern.
  So bleibt sie, und die zehn Bestwege des Lerners kommen bitgleich an. Die Felder sind mit
  `declare` erklärt, damit kein Klassenfeld (ES2022) die Durchleitung am Prototyp verdeckt; der
  Spielstand sieht sie dadurch nicht als eigene Felder.
- **Spieler 2 entsteht am Ende von `create()`.** Arcade trennt Körper in der Reihenfolge, in der
  sie und ihre Kollisionen angelegt sind. Steht Spieler 2 hinten an, ändert sich für Spieler 1
  nichts an der Reihenfolge.
- **Drei Kameras statt einer.** Ein Zoom wirkt in Phaser auf alles, was eine Kamera zeichnet,
  auch auf Anzeigen mit `setScrollFactor(0)`: Pokal und Karten wären zur Mitte hin geschrumpft,
  der Himmel hätte Streifen gelassen. Darum zeichnet die Hauptkamera Himmel und Landschaft
  ungezoomt, eine zweite das Level gezoomt, eine dritte die Anzeigen. Die Hauptkamera bleibt die
  hintere, weil Landschaft, Tageslauf und Spielstand `cameras.main` lesen.
- **Zwischenbilder auch für die Kamera.** Auf Bildschirmen über 60 Hz rückt `spiel/fluessig.ts`
  die Figuren in Bildern ohne Rechenschritt weiter (ADR 0041). Allein folgt Phasers Kamera dem
  Wolf in jedem Bild von selbst; die Kamera für zwei wird im Schritt gestellt und stünde jedes
  zweite Bild still. Darum rückt `KoopKamera` in einem solchen Bild um denselben Teil des
  letzten Schritts weiter wie die Figuren. Den Zoom lässt sie im Schritt – er ändert sich zu
  langsam, als dass man es sähe. Reine Anzeige: Die Rechnung merkt davon nichts.
- **Mitnehmen statt Warten.** Jedes Level läuft nach rechts zum Stadion. Wer vorn ist, soll
  nicht auf den warten müssen, der noch einen Ball sucht (New Super Mario Bros. Wii,
  [Wissensblatt](../wissen/2026-12-23-koop-in-plattformspielen.md)).
- **Kein eigenes Fell für Spieler 2.** Einen zweiten Markenwolf für Spieler gibt es nicht; der
  Trainer-Wolf ist eine andere, ältere Figur und nicht im Rig. KI-Bilder der Figur sind
  ausgeschlossen (ADR 0001), ein Tint gibt einen Blaustich, den die Marke verbietet. Ein
  umgefärbtes Fell aus dem Rig baut der Fanshop; bis dahin reicht das Schild, um sich zu finden.

## Verworfen

- **Geteilter Bildschirm.** Halbiert das Bild auf dem Tablet; zwei Kinder auf einem Sofa schauen
  ohnehin auf dieselbe Stelle.
- **Zoom ohne Grenze.** Unter 0,8 wird der Wolf auf dem Tablet zu klein, und die Landschaft ist
  für 720 Punkte Höhe gemalt.
- **Die Blase platzt auf Knopfdruck.** In NSMB löst man sie durch Schütteln oder Berühren. Ein
  Kind, das noch nicht weiß, was zu tun ist, säße darin fest; so kommt man immer zurück.

## Folgen

- Noch nicht gebaut, aber vorbereitet: Koop-Pflicht-Mechaniken und Koop-Level (Räuberleiter,
  zwei Druckplatten, Doppelpass; ADR 0044). Eine Mechanik, die zwei braucht, fragt `woelfe`; ein
  Level, das zwei braucht, sagt es in seinen Daten. Die Levelauswahl zu zweit nutzt den
  Fortschritt des Einzelspiels.
- Offen: eigene Bestenliste für Koop-Zeiten, Einstiegsbildschirm mit Tastentest, Profilnamen
  auf dem Schild, umgefärbtes Fell für Spieler 2.
- Der Lerner spielt nur allein. Ein Koop-Level braucht später einen eigenen Prüfweg.
- Im Hauptmenü stehen damit drei Kacheln in einer Reihe: Weiter, Level, Zu zweit (ein „Neues
  Spiel“ gibt es seit ADR 0047 nicht mehr). Wie „Level“ fragt auch „Zu zweit“ auf einem frischen
  Gerät zuerst nach dem Namen; die Auswahl zu zweit zeigt den Fortschritt dieses Profils.
  `werkzeug/menue-pruefen.mjs` klickt Kacheln dort an, wo sie stehen.
