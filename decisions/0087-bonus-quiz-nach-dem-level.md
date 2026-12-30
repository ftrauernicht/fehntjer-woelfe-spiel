# 0087 — Bonus-Quiz nach dem Level: Mathe und Fußball für Shop-Punkte

- **Status:** Angenommen
- **Datum:** 2026-12-30
- **Betrifft:** `src/logik/quiz-frage.ts`, `src/logik/quiz-mathe.ts`, `src/logik/quiz-fussball.ts`,
  `src/logik/quiz.ts` (alle neu), `src/logik/fanshop.ts` (Bonuskonto), `src/logik/einstellungen.ts`
  (`quiz`), `src/spiel/quiz-ablage.ts`, `src/spiel/szene-quiz.ts`, `src/spiel/bonus-knopf.ts` (alle neu),
  `src/spiel/szene-probe.ts`, `src/spiel/pokal-anzeige.ts`, `src/spiel/szene-menue.ts`,
  `src/spiel/spielstand.ts`, `src/haupt.ts`, `src/datenschutz.html`, `werkzeug/quiz-pruefen.mjs`,
  `werkzeug/quiz-ablauf-pruefen.mjs` (beide neu), `werkzeug/fussball-fragen-pruefen.mjs`,
  `werkzeug/menue-pruefen.mjs`, `package.json`, `.github/workflows/ci.yml`
- **Ändert:** aus [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md) den Kontostand (Punkte = verdient +
  Bonus − Ausgaben)
- **Hält fest an:** der Bestenliste nur aus nachgespielten Läufen (0060), dem Fanshop-Stand als Menge
  von Einträgen (0048), dem Abgleich je Teil (0052), dem Bild für Punkte (0067), der Pause im Level
  (0069)

## Kontext

Der Plan „Bonus-Quiz nach dem Level“ wurde am 29.12.2026 vom Betreiber entschieden. Seine
Entscheidungen gehen dem übrigen Plan vor:

- Der Bonus gilt auf die Punkte dieses Laufs. Ohne Punkte: „Diesmal gibt es keinen Bonus“, Üben geht.
- Höchstens zehn Bonusrunden am Tag, kindgerecht angezeigt („Heute noch 7 Bonusrunden“ mit Sternen).
- Die Klasse gibt das Kind im eigenen Profil an; im Elternbereich stehen alle Profile des Geräts.
- Deutsch und Englisch kommen später; der Katalog hat deshalb von Anfang an das Feld `fach`.

Der Fußballkatalog kam parallel als eigener Zweig (229 Fragen, alle `freigabe: "offen"`,
`docs/quiz-fragen.md`, `werkzeug/fussball-fragen-pruefen.mjs`). Die Recherche dazu korrigiert den
Plan an drei Stellen: Abseits gilt im NFV von der G- bis zur E-Jugend nicht, frühestens in der
D-Jugend (der Plan sagte „ab E“). Den NFV-Kreis Aurich gibt es seit 2017 nicht mehr, es ist der
NFV-Kreis Ostfriesland. Die Spielform der D-Jugend ist im Umbruch; solche Fragen tragen ein `ablauf`.

## Entscheidung

1. **Der Knopf.** Nach einem geschafften Lauf allein steht unter der Tafel „Geschafft!“ ein Knopf
   „★ Bonus holen?“ (ohne Bonus „Quiz üben?“). Er ist freiwillig: Weiter, Nochmal und Levelauswahl
   gehen wie immer, das Level ist fertig eingetragen, bevor er erscheint. Bedienung: antippen oder
   klicken, Taste B, am Gamepad Y. Die Taste steht nur auf dem Knopf, wenn mit Tastatur oder Gamepad
   gespielt wird. Mit dem Finger rückt er neben den großen Knopf ▶▶. Ein Quiz je Lauf; wer vorher
   aufhört, bekommt den Knopf zurück. Das Level steht während des Quiz still wie in der Pause (0069).

2. **Zu zweit gibt es kein Quiz**, weder am selben Gerät noch online, auch nicht für Bots, Messungen
   und Mitschnitte. Zwei Kinder gehen oft in verschiedene Klassen, eine Frage für beide passt dann
   keinem. Dazu die Frage, wem der Bonus gehört: Spieler 1 bekäme ihn für Antworten, die vielleicht
   Spieler 2 gegeben hat. Und online kann einer allein nicht anhalten, ohne den anderen warten zu
   lassen.

3. **Fünf Fragen, je richtige +4 % auf die Punkte dieses Laufs.** Der Bonus ist
   `max(r, rund(L · r · 4 / 100))` für L Laufpunkte und r richtige Antworten, gerundet wird die
   Summe, halbe Punkte aufwärts. Bei L > 0 bringt so jede richtige Antwort mindestens +1. Begründung:
   Ein Kind, das nach einem Lauf mit 20 Punkten zwei Fragen richtig hat, sähe bei reinem Runden „+2“
   (1,6), nach einem Lauf mit 10 Punkten „+1“ für zwei richtige und bei einer richtigen „+0“. Eine
   richtige Antwort ohne Wirkung widerspricht dem Versprechen „jede richtige zählt“. Die Untergrenze
   kostet bei großen Läufen nichts (dort liegen 4 % ohnehin über 1).

4. **Ohne Punkte im Lauf** steht vor dem Start „Diesmal gibt es keinen Bonus. Üben geht trotzdem.“
   Die Runde zählt dann nicht als Bonusrunde.

5. **Zehn Bonusrunden am Tag je Profil.** Die Startseite zeigt zehn kleine Sterne, die übrigen gold,
   und „Heute noch N Bonusrunden“. Danach heißt der Knopf „Quiz üben?“, und am Ende steht „Geübt,
   ohne Bonus.“ Eine abgebrochene Runde zählt nicht. Gezählt wird aus dem Bonuskonto selbst
   (Punkt 6), nicht aus einem eigenen Zähler: So gilt die Grenze auch über mehrere Geräte, sobald
   abgeglichen ist, und es gibt nur eine Stelle, die stimmen muss.
   - **Der Tag** ist der Kalendertag nach der Uhr des Geräts.
   - **Gegen das Zurückstellen der Uhr** gilt der späteste Tag, an dem schon eine Bonusrunde steht,
     wenn er ein oder zwei Tage nach der Uhr liegt. Wer heute zehn gespielt und die Uhr auf gestern
     gestellt hat, ist weiter bei heute. Wer die Uhr vorstellt, gewinnt einmal zehn Runden, verliert
     sie aber beim Zurückstellen wieder, weil dann der vorgestellte Tag gilt. Liegt ein Tag mehr als
     zwei Tage voraus, zählt er nicht: Das ist eher ein Gerät mit falscher Uhr, und es soll das Quiz
     nicht auf Wochen sperren. Eine sichere Uhr gibt es im Browser ohne Server nicht; für ein
     Kinderspiel ist das genug.

6. **Das Bonuskonto liegt im Fanshop-Stand** als eigene Einträge `bonus:<Tag>:<Zeit>:<Punkte>`, einer
   je Runde. Der Abgleich vereinigt Fanshop-Stände (0052), zwei Geräte verlieren also keine Runde und
   zählen keine doppelt. Nach sieben Tagen werden die Einträge eines Tages zu
   `bonustag:<Tag>:<Punkte>:<Runden>` zusammengefasst (beim Zusammenführen gilt der größere Wert).
   Ein Jahr mit zehn Runden täglich ergibt so etwa 11 KB; der Abgleich nimmt 64 KB je Profil.
   Kontostand = verdient + Bonus − Ausgaben. Alte Stände haben keinen Bonus (0), alte Bauten behalten
   die unbekannten Einträge und schreiben sie zurück. Der Dienst prüft Teile nur als Objekte, er
   braucht keine Änderung. Eine Runde bringt höchstens 1000 Punkte (Schutz gegen verbogene Einträge).
   Die Bestenliste bleibt unberührt.

7. **„+N Bonus“** steht nach dem Quiz unter dem Punktezähler am Ziel, und der Zähler zählt den Bonus
   mit. Der Fanshop zeigt den Kontostand mit Bonus, ohne eigene Zeile „+N Bonus“ (Betreiber, 30.12.).

8. **Die Klasse gehört dem Profil** (Teil `quiz`): Vorschule, 1, 2, 3, 4, 5–6. Ohne Eintrag fragt
   das erste Quiz „In welche Klasse gehst du?“. Das Kind ändert sie unter Einstellungen, „Klasse“.
   *(Geändert durch den Nachtrag „Klasse“ unten: Die Klasse stellen nur Erwachsene ein.)*
   Unter „Für Erwachsene“, „Bonus-Quiz“ stehen das Quiz an oder aus (für das Gerät) und alle Profile
   des Geräts mit Klasse. Je Profil stellt ein Erwachsener dort Klasse, Altersklasse der Jugend und
   die Fragen (Mathe, Fußball, beides) ein und sieht die letzten sieben Tage: je Tag richtige von
   gestellten Antworten. Die Jugend folgt der Klasse (Vorschule G, 1–2 F, 3–4 E, 5–6 D, wie im
   Katalog), lässt sich aber festlegen, wenn ein Kind schon in der nächsten spielt. Der Teil `quiz`
   gleicht wie andere Teile nach „jüngerer gewinnt“ ab; bei gleichzeitigem Spielen auf zwei Geräten
   geht die Lernkartei des älteren verloren, nicht aber ein Bonuspunkt (der steht im Fanshop).

9. **Mathe kommt aus Regeln** nach dem Kerncurriculum Niedersachsen: Vorschule zählen und vergleichen
   bis 10 mit Bildern, Klasse 1 bis 20 (auch mit Zwanzigerfeld), Klasse 2 bis 100 und Einmaleins,
   Euro, Klasse 3 bis 1000, Geld, Rückgeld, Uhrzeit, Zeitspannen, Klasse 4 bis 1 Million mit
   Stellenwerten, schriftlich mal und geteilt, Längen und Gewichte, Klasse 5–6 größere Zahlen,
   Bruchteile, Quadratzahlen. Gleicher Startwert, gleiche Aufgaben. Die falschen Antworten sind
   typische Fehler (Zehnerübergang vergessen, Stelle verrutscht, Nachbaraufgabe im Einmaleins, bei
   der Uhr Stunde verrutscht), sonst Nachbarzahlen. `werkzeug/quiz-pruefen.mjs` rechnet 5000 Aufgaben
   je Klasse mit einer eigenen Rechnung nach (eine richtige Antwort, drei verschiedene, im
   Zahlenraum, „So geht's“ nennt die Lösung) und läuft ohne Browser in der CI und in `spiel:bauen`.

10. **Die Schwierigkeit passt sich an.** Von den letzten zehn Antworten mindestens acht richtig: jede
    dritte Matheaufgabe aus der nächsten Klasse. Höchstens vier: jede zweite aus der vorigen.

11. **Lernkartei (Leitner) je Profil.** Jede Aufgabenart und jede Fußballfrage ist eine Karte in
    Kasten 1 bis 5. Richtig rückt sie einen Kasten weiter, daneben zurück in Kasten 1. Eine Karte im
    Kasten k ruht 0, 1, 2, 4, 8 oder 16 Runden. Die letzten 40 gestellten Fragen ruhen, solange es
    andere gibt. Jede Karte trägt ihr Fach (`mathe`, `fussball`, später `deutsch`, `englisch`).
    Höchstens 400 Karten; darüber fallen die sichersten weg (höchster Kasten, am längsten nicht dran).

12. **Fußball nur freigegeben.** Gestellt wird eine Frage nur mit `freigabe: "frei"` (so schreibt es
    der Katalog, und so wird es geschrieben) oder `"ja"` (so stand es im Plan; beides gilt, Betreiber
    30.12.) und nur vor ihrem `ablauf`. Am Ablauftag selbst
    nicht mehr, denn ab da muss sie neu geprüft werden (`docs/quiz-fragen.md`). Gibt es für ein Kind
    keine stellbare Frage, nimmt das Quiz still nur Mathe; in den Einstellungen für Erwachsene steht
    dann „Fußballfragen kommen noch“. Bei „beides“ sind zwei oder drei von fünf Fragen Fußball,
    davon etwa die Hälfte aus „Meine Jugend“ der eigenen Altersklasse. `bild` ist im Katalog ein
    Vorschlag ohne Bild; dann steht die Frage ohne Bild. Den Katalog prüft nur
    `werkzeug/fussball-fragen-pruefen.mjs`, inzwischen auch, dass die Lesefunktion des Spiels jede
    Frage annimmt. Die Lesefunktion selbst lässt Kaputtes still weg.

13. **Kein Zeitdruck, kein Rot, kein „Falsch!“.** Drei große Antwortknöpfe, beliebig lange Zeit.
    Richtig: der Knopf wird grün, „Richtig!“, nach 1,4 Sekunden oder sofort mit Klick die nächste
    Frage. Daneben: „Fast! So geht's:“ mit der Lösung grün, dem Bild (die Bälle nummeriert) und einem
    Satz. Am Ende fünf Sterne, „+N Bonus“ und „Heute noch N Bonusrunden“. Tasten lösen beim
    Loslassen aus, damit ein gehaltenes Enter nach „Fertig“ nicht ins nächste Level springt.

14. **Vorlesen** für Vorschule und Klasse 1 (Knopf mit Lautsprecher, Taste V) über die Sprachausgabe
    des Browsers, nur mit einer deutschen Stimme, die auf dem Gerät spricht (`localService`). Eine
    Netzstimme würde den Fragetext an den Sprachdienst des Browserherstellers schicken; das passt
    nicht zu einem Spiel, das ohne „Online“ nichts verschickt. Ohne solche Stimme fehlt der Knopf.
    Erwartung, nicht auf Geräten geprüft: iPad (Safari) hat deutsche Stimmen eingebaut und spricht
    offline. Android (Chrome) nutzt die Sprachausgabe des Systems; ist das deutsche Sprachpaket
    geladen, was auf deutsch eingestellten Geräten meist so ist, geht es offline, sonst fehlt der
    Knopf. Chrome am Rechner nimmt unter Windows die eingebauten Microsoft-Stimmen; „Google Deutsch“
    ist eine Netzstimme und wird nicht genommen. Der Betreiber hat das am 30.12. so bestätigt.

15. **Datenschutz:** `src/datenschutz.html` nennt Klasse, Altersklasse, Fragenwahl, Lernkartei und
    Bonuskonto im Browser und beim Abgleich, dazu das Vorlesen. Die Klasse lässt ein ungefähres Alter
    erkennen; sie verrät weniger als ein Geburtsdatum und dient nur der Auswahl der Fragen.

## Verworfene Alternativen

- **Bonus nur gerundet, ohne Untergrenze:** kleine Läufe brächten für richtige Antworten nichts.
- **Grenze je Gerät oder als eigener Zähler:** ließe sich durch ein zweites Gerät verdoppeln und
  müsste getrennt abgeglichen werden.
- **Uhrzeit vom Server:** ohne „Online“ gibt es keinen Server; das Quiz soll offline gehen.
- **Quiz zu zweit mit Fragen für beide:** siehe Punkt 2.
- **Eine zweite Schema-Prüfung in `quiz-pruefen.mjs`:** zwei Prüfungen, die auseinanderlaufen
  können; jetzt prüft eine den Katalog und vergleicht mit der Lesefunktion.

## Konsequenzen

- Kinder bekommen nach jedem Level allein ein freiwilliges Angebot zum Rechnen und zu Fußballregeln,
  das zu ihrer Klasse passt und sich anpasst. Punkte gibt es nur für Antworten, nicht für Zeit.
- Die Untergrenze aus Punkt 3 hat eine Kehrseite: Ein Lauf mit nur 2 Punkten (zum Beispiel ein
  wiederholtes Level ohne neuen Pokal) bringt mit fünf richtigen +5, mehr als der Lauf selbst. Mit
  zehn Runden am Tag sind so höchstens 50 Bonuspunkte am Tag aus Kleinstläufen möglich. Der Betreiber
  hat am 30.12. entschieden, dass die Untergrenze bleibt.
- Solange keine Fußballfrage freigegeben ist, ist das Quiz reines Mathe.

### Offen

- Vorlesen auf echten Tablets prüfen (iPad, Android ohne Netz).
- Bilder zu den Bild-Schlüsseln im Katalog.
- Deutsch und Englisch als neue Fächer.
- Testrunde mit Kind-Personas.

## Nachtrag 30.12.2026: Altersgrenzen, Spielpraxis im Kreis und Prüfung mit Personas

Der Fußballkatalog ging vor der Freigabe durch zwei Personas (ein F-Jugend-Trainer bewertete alle
229 Fragen, ein Kind von acht Jahren beantwortete 97 Fragen seiner Altersklasse blind, 78 davon
richtig). Danach hat der Betreiber vier Dinge entschieden:

1. **Vorschule und G-Jugend bekommen nur Mathe.** Fragen nur für die G-Jugend sind aus dem Katalog
   entfernt, bei Fragen für G und F ist das G gestrichen, `klassen` beginnt im Fußball bei 1.
   `werkzeug/fussball-fragen-pruefen.mjs` lehnt `klassen` unter 1 und `G` in `jugend` ab. Im Spiel gilt
   für die Klasse Vorschule und für eine festgelegte G-Jugend immer die Mischung „Mathe“
   (`nurMathe` in `src/logik/quiz.ts`); eine eingestellte Mischung bleibt gespeichert und gilt wieder,
   sobald die Klasse steigt. Im Elternbereich steht die Fragenwahl für solche Profile grau, ohne Knopf,
   darunter „Nur Mathe. Fußball gibt es ab Klasse 1.“ bzw. „… ab der F-Jugend.“ für eine festgelegte
   G-Jugend. Ausgegraut statt ausgeblendet, damit sichtbar bleibt, dass es die Wahl später gibt.
   `quiz-pruefen.mjs` prüft, dass Vorschule und G-Jugend auch mit „Fußball“ und vollständig
   freigegebenem Katalog keine Fußballfrage bekommen, `quiz-ablauf-pruefen.mjs` die graue Wahl.
2. **F-Jugend wie im Kreis Ostfriesland: 3+1 und Funino** (3 gegen 3 auf vier Minitore, je Team zwei
   Tore, ohne Torwart). Das deckt sich mit den NFV-Rahmenrichtlinien 2026/27. Fragen zum 4+1 in der F
   sind gestrichen.
3. **D-Jugend ohne Fragen zur Spielform.** Wie die D hier spielt, steht nicht fest. Gestrichen ist alles,
   was davon abhängt (Spielerzahl, Feld, Abseits in der D, Pilot 6+1, Modus); geblieben sind Fragen,
   die in jeder Form gelten (Altersklasse, Spielzeit, Ball, Wechseln, Rückpass, Coaching- und Fan-Zone).
4. **Die Persona-Prüfung wird Teil des Verfahrens** vor der Freigabe (`docs/quiz-fragen.md`). Die
   Personas finden Schwachstellen, sie ersetzen weder Quelle noch Freigabe: Ein Vorschlag kommt nur mit
   selbst gelesener Quelle in den Katalog.

Ergebnis: 192 statt 229 Fragen (42 gestrichen, 57 überarbeitet, 5 neu), überarbeitete Fragen behalten
ihre ID. Was die Prüfung gezeigt hat, steht in
[`wissen/2026-12-30-persona-pruefung-fussballfragen.md`](../wissen/2026-12-30-persona-pruefung-fussballfragen.md).
Der Punkt „Testrunde mit Kind-Personas“ unter Offen ist damit für den Fußballkatalog erledigt; für
Mathe steht er noch aus.

## Nachtrag „Klasse“ (30.12.2026): Die Klasse stellen nur Erwachsene ein

**Kontext.** Bisher stellte das Kind seine Klasse selbst ein: beim ersten Quiz und jederzeit über
„Klasse ändern“ im Quiz oder unter Einstellungen. Damit konnte es sich in einem Tipp die leichteste
Stufe geben und mit Vorschulaufgaben Bonuspunkte für den Fanshop sammeln. Der Betreiber hat am
30.12.2026 entschieden, dass nur ein Erwachsener die Klasse setzt oder ändert.

**Entscheidung.**

1. **„Klasse ändern“ führt durch die Elternschranke.** Im Quiz und unter Einstellungen steht zuerst
   „Die Klasse stellen deine Eltern ein. Frag sie kurz.“, vorgewählt ist „Zurück“. Daneben führt
   „Für Erwachsene“ zur vorhandenen Elternschranke aus [0074](0074-elternschranke-zahl-als-wort.md),
   erst danach kommt die Klassenwahl. Die Schranke ist dieselbe wie im Menü; Regel und Texte liegen
   gemeinsam in `src/spiel/elternschranke.ts`, damit Menü und Quiz nicht auseinanderlaufen. Eine
   falsche Zahl führt zurück mit „Das war leider nicht richtig.“ und ändert nichts.
2. **Das erste Quiz fragt das Kind nicht mehr.** Ohne Klasse beginnt es gleich mit dem Start und
   zeigt darunter „Frag deine Eltern, in welche Klasse du gehst. Bis dahin gilt Klasse 1.“ Gespielt
   wird mit Klasse 1, gemerkt wird sie nicht: Der Hinweis bleibt, bis ein Erwachsener eine Klasse
   wählt.
3. **Der Elternbereich „Bonus-Quiz“ bleibt der Ort für alle Profile.** Dort ändert sich nichts; er
   liegt ohnehin hinter der Schranke.
4. **Die Ersteinrichtung** ([0092](0092-ersteinrichtung.md)) bietet die Klasse auf der Seite für
   Erwachsene an, also ebenfalls hinter der Schranke.

**Warum vorläufig Klasse 1 und keine Sperre.** Eine Seite, die vor dem ersten Quiz auf die Eltern
wartet, hält ein Kind genau in dem Moment auf, in dem es sich auf den Bonus freut, und oft sind die
Eltern nicht gleich da. Klasse 1 war schon vorher der Wert, mit dem das Quiz ohne Angabe rechnet
(`s.klasse ?? 1`). Leichter als dieser Wert wird es durch das Warten also nicht: Die Vorschule, die
einzige Stufe darunter, gibt es nur über die Schranke. Für ein Kind aus Klasse 2 bis 6 ist Klasse 1
zu leicht. Das ist der Preis dafür, dass es nicht warten muss, und der Hinweis „Frag deine Eltern“
bleibt sichtbar, bis jemand die Klasse setzt. Gemerkt wird die vorläufige Klasse nicht, damit das
Spiel nicht so aussieht, als hätte schon jemand gewählt.

**Verworfen.**

- *Erstes Quiz erst nach der Schranke.* Hält das Kind auf, ohne mehr Schutz zu bieten als die
  vorläufige Klasse 1.
- *Die Klasse nur im Elternbereich.* Der kurze Weg aus dem Quiz bleibt nützlich: Wer neben dem Kind
  sitzt, stellt sie dort in einem Schritt um.
- *Eine eigene, leichtere Sperre fürs Quiz.* Eine zweite Art Schranke müsste man erklären und
  prüfen; die vorhandene kennen die Eltern schon.

**Konsequenzen.** Ein Kind kann seine Klasse nicht mehr selbst senken. Bis ein Erwachsener sie
setzt, rechnet es in Klasse 1. `quiz-ablauf-pruefen.mjs` prüft: ohne Schranke kein Weg zur Klasse
(weder Klick noch Taste), mit falscher Zahl keine Änderung, mit richtiger Zahl die Wahl, das erste
Quiz ohne Klasse mit Hinweis, alles bei 1280 × 800 und 844 × 390 ohne Überlauf. Die Texte in
`docs/spielen.md` sind angepasst.

**Betrifft:** `src/spiel/elternschranke.ts` (neu), `src/spiel/szene-quiz.ts`,
`src/spiel/szene-menue.ts`, `werkzeug/quiz-ablauf-pruefen.mjs`, `docs/spielen.md`.
