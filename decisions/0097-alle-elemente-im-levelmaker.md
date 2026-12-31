# 0097 — Alle Elemente der eingebauten Level im Levelmaker

- **Status:** Angenommen
- **Datum:** 2026-12-31
- **Plan:** [Levelmaker und Markt](../plaene/2026-12-31-levelmaker.md), Abschnitt „Alle Elemente im Levelmaker“ mit der Inventur
- **Ergänzt:** [0094](0094-levelmaker-und-markt.md) (Nachtrag Stufe 2: Grundbausteine, Dinge je Kulisse, Live-Prüfung)
- **Betrifft:** neu `src/logik/levelmaker-teile.ts`, `src/spiel/bauplan-zier.ts`, `werkzeug/levelmaker-alle-pruefen.mjs`, `levelmaker-alle-browser.mjs`; geändert `src/logik/levelmaker.ts`, `bauregeln.ts`, `entwurf.ts`, `level-liste.ts`, `src/spiel/szene-levelmaker.ts`, `szene-probe.ts`, `laden.ts`, die Kulissen-Szenen `dorf.ts`, `markt.ts`, `hafen.ts`, `meer.ts`, `bosseln.ts`, `moor.ts`, `kunst/kulisse-pakete.mjs`, `werkzeug/levelmaker-pruefen.mjs`, `bauplan-einheit.mjs`, CI

## Kontext

Stufe 2 des Levelmakers (ADR 0094, Nachtrag) hatte elf Grundbausteine: Boden, Wasser, Plattform, Steg,
Dinge, Ball, Pokal, Fuchs, Keiler, Ziel, Radierer. Die eingebauten Level haben viel mehr: Klappbrücken,
Kähne, Heuwagen, Riesenrad, Kutter, Tretboote, Soden, Räuberleiter, Schleusenkammer und so weiter, in
64 Tabellen des Bauplan-Schemas. Ein Kind, das „An der Wieke“ gespielt hat, sucht im Levelmaker den
Kahn und findet ihn nicht.

Der Betreiber hat am 31.12.2026 entschieden: **„Es sollten IMMER ALLE Elemente, die in jedem Level
vorkommen, auch im Levelmaker zur Verfügung stehen.“**

## Entscheidung

1. **Jede Tabelle hat ein Werkzeug.** Für jede Tabelle des Schemas (`BAUPLAN_TABELLEN`) und jedes
   eingebauten Levels gibt es einen Baustein in `TEIL_ARTEN` (`src/logik/levelmaker-teile.ts`, ohne
   Phaser) oder der Levelmaker rechnet sie selbst (`GRUND_TABELLEN`: Größe, Bodenzeile, Pokalgrenzen,
   Rettungsfahnen, Leveltyp …). Einzige Ausnahme ist `AUSNAHMEN`: Freitext, den nur eingebaute Level
   tragen dürfen; der Leser lehnt ihn im Netz ab. Heute sind es 47 neue Bausteine neben den elf
   Grundbausteinen; die Inventur mit Stand je Element steht im Plan.
2. **Ein Baustein ist ein `Teil`:** Werkzeug, Anker auf dem Raster, Stufe, bei gezogenen Bausteinen das
   Ende. Erst `teilEintraege` macht daraus Tabelleneinträge, mit allem, was dazugehört: Der Kahn gräbt
   seinen Graben, die Flügelbremse bringt ihre Mühle mit, die Dosen ihren Pokal, die Schleusenkammer
   ihr oberes Ufer. Die Vorlagen stammen aus den eingebauten Leveln (Abstände, Höhen, Takte), nur
   verschoben. Der Bauplan bleibt ein gewöhnliches Level; die Teile merkt sich nur der Entwurf, damit
   Radierer und erneutes Antippen den ganzen Baustein treffen.
3. **Parameter sind wenige feste Stufen**, keine Zahlenfelder. Erneutes Antippen nimmt die nächste
   (Kahn „Kurz“, „Weit“; Riesenrad „Groß“, „Klein“; Klappbrücke „Früher“, „Später“), der Name der
   neuen Stufe steht kurz oben. Lange Bausteine (Glatteis, Fester Steg, Bretterboden, Wind) zieht man
   wie einen Streifen. Alles rastet auf Kacheln, Rückgängig und Radierer gelten für jeden Baustein.
4. **Wo es die Bausteine gibt.** Mechanik und Gegner in jeder Kulisse. Dinge und Pflanzen: die der
   gewählten Kulisse (aus den eingebauten Leveln dieser Kulisse) und die, die in mehr als einer
   Kulisse vorkommen. Die Stellen, die nur zu zweit gehen (Räuberleiter, Zwei Platten, Doppelpass,
   Schleusenkammer, Turm, Sackaufzug, Flügelbremse, Bretterboden, Tür mit Riegel), gibt es nur in
   Leveln „zu zweit“; in einem Level allein meldet `marktRegeln` sie weiter rot.
5. **Werkzeugleiste mit Reitern.** Unten acht Reiter (Boden, Am Wasser, Bewegt, Gefahr, Sammeln,
   Spezial, Zier, Zu zweit) mit Kartenbild aus den vorhandenen Sprites, darüber die Werkzeuge des
   gewählten Reiters, rechts immer der Radierer. Jeder Reiter passt in eine Zeile, auf dem Tablet
   (1280 × 800) wie auf dem Telefon quer (844 × 390). Werkzeuge sind 80 Spielpixel hoch und bis 142
   breit, Reiter 68 hoch und bis 164 breit; das Spiel ist 720 Spielpixel hoch, auf dem Telefon quer
   sind das 43 und 37 Bildpunkte. Für die höheren Reiter ist die Sicht 12 Spielpixel niedriger als in
   Stufe 2.
   Die Auswahl der Dinge, Pflanzen und Bauten ist eine Zeile mit Blättern statt mehrerer Reihen, damit
   sie die Sicht nicht verdeckt.
6. **Kulissenpakete nur für die gewählte Kulisse.** Der Levelmaker lädt beim Start nur `menue` und
   `gemein`. Braucht ein Bau ein Paket (Kutter und Hungrige `hafen`, Tretboot, Jolle und Verleih
   `meer`, Lore und Soden `moor`, Einkaufszettel `dorf`), lädt er es beim Öffnen oder beim ersten
   Setzen nach (`PAKET_JE_TABELLE` in `level-liste.ts`, `bauplanPakete`); beim Probieren lädt die
   Probe-Szene dasselbe. Die Quellen des Levelmakers zählen nicht mehr für die Zuordnung der Sprites zu
   den Paketen (`kunst/kulisse-pakete.mjs`), sonst wanderten Sprites, die der Levelmaker nur als
   Kartenbild nennt, nach `gemein`. Der Atlas bleibt, wie er ist.
7. **Gemalte Einwegböden** der eingebauten Level (Lastwagen, Koje, Markise, Badeinsel und 47 weitere)
   sind Einweg-Bretter, deren Aussehen in die Kulisse des Levels gemalt ist. Im Levelmaker baut man
   dasselbe Brett als Steg (`bohlensteg`); `marktRegeln` lässt weiter nur diese Art zu. Wo ein
   Baustein im eingebauten Level solche Böden braucht, bringt er Gelände mit: Der Kutter an Land hat
   eine Stufe davor (im Hafen der Lastwagen) und eine drinnen (die Koje), sonst käme keiner über die
   fünf Kacheln hohe Bordwand.
8. **Gezeichnet statt gemalt.** Die eingebauten Level haben eine gemalte Kulisse je Level: Fassaden vor
   der Geisterbahn, Bordwände vor dem Rumpf, Bootshäuser, Häuser im Dorf, die Vögel am Meer. Ein Level
   aus dem Levelmaker hat sie nicht. `src/spiel/bauplan-zier.ts` zeichnet an ihrer Stelle einfache
   Flächen in den Farben des Spiels; Maße und Mechanik bleiben dieselben. Die gemalte Zier eines
   eingebauten Levels erscheint nur in diesem Level (`levelGemalt`).
9. **Live-Regeln ohne falsches Rot.** Was in einem eingebauten Level steht, darf im Levelmaker nicht
   rot werden. Dafür zählen fahrende Teile als Boden, wo man auf ihnen steht (Kahn, Wagen, Lore,
   Riesenrad, Scooter; Jolle und Kutter auf ihrer ganzen Strecke; der Kran am Anfang und am Ende seines
   Weges), in der Regel „Kommt man hin?“ und als Absprung für die Sprungmarken. Eine Marke bekommt nur,
   was fest steht. Rot („Zu weit“, „Zu hoch“) gibt es nur für das, was ein Kind als Weg baut: Boden,
   Plattform, Steg, Dinge. Dach, Galerie, Deck oder fester Steg eines Bausteins müssen nicht erreichbar
   sein; liegt dort ein Ball, sagt es die Regel „Kommt man hin?“. Dinge und Schmuck dürfen die Rollen
   Plattform, Hindernis und Schmuck haben, wie in den eingebauten Leveln. Die Platte der Waage zählt
   auch gehoben, und eine Fläche, die man nur von rechts erreicht (Dachluke im Dorf), ist erreichbar.
   Genähert ist
   die Regel bei fahrenden Teilen: Sie prüft nicht, ob der Takt passt, sondern nur, ob es eine Stelle
   gibt, an der man aufsteigen kann. Das Probieren zeigt den Rest.
10. **Gegenprobe im Entwicklungsbau.** Auf der Liste des Levelmakers steht nur im Entwicklungsserver
   (`import.meta.env.DEV`) der Knopf „Eingebaut (DEV)“. Er öffnet jedes eingebaute Level als Bauplan
   im Levelmaker (`bauAusEingebautem`); „Sichern“ gibt es unverändert mit derselben Prüfsumme zurück.
   Spieler sehen den Knopf nie.
11. **Die Regel „IMMER“ ist ein Prüftor.** `werkzeug/levelmaker-alle-pruefen.mjs` läuft in der CI im
    Schritt „Bauplan“ und wird rot, sobald eine Tabelle des Schemas oder eines eingebauten Levels kein
    Werkzeug hat, eine Tabelle kein Bild im Levelmaker, ein Ding einer Kulisse dort fehlt, ein
    Baustein nicht liest, rot wird, als Entwurf anders herauskommt, ein fremdes Paket braucht, ein
    eingebautes Level nicht mit derselben Prüfsumme zurückkommt oder dort eine Regel oder ein Sprungbogen
    rot ist. `docs/level-bauen.md` hält fest:
    **Eine neue Mechanik ist erst fertig, wenn sie im Levelmaker baubar ist.**
12. **Jeder Baustein im Beispiel.** Der neue CI-Job „Levelmaker, alle Bausteine“ baut je Baustein ein
    kleines Level nur mit Antippen und Ziehen, probiert es mit einer festen Tastenfolge (zu zweit eine
    je Spieler) und lässt die Prüfseite den Lauf zweimal bitgleich nachspielen. Kommt die einfache
    Folge nicht ans Ziel (das Tretboot ist gerade drüben), sucht die Prüfung eine Variante: weiter
    hinten anlaufen, warten, aufspringen, mitfahren. Vorher öffnet sie jedes eingebaute Level über
    „Eingebaut (DEV)“ und sichert es mit derselben Prüfsumme. Jedes Beispiel muss ins Ziel kommen, auch
    zu zweit (Nachtrag unten).

Physik, Bestwege, Level 1 und die eingebauten Level sind unverändert: alle 13 mit derselben Prüfsumme
(`bauplan-pruefen.mjs`), die Bestwege bitgleich.

## Nachtrag: Bausteine zu zweit mit fester Folge (31.12.2026)

Fünf Bausteine zu zweit kamen im Beispiel nicht ins Ziel: Räuberleiter, Doppelpass, Schleusenkammer,
Sackaufzug, Tür mit Riegel. Die einfache Folge drückt für beide Spieler dieselben Tasten; diese Stellen
brauchen eine abgestimmte Folge beider. Die Prüfung erlaubte darum zu zweit „nicht geschafft“.

1. **Feste Folge je Baustein, wie bei den Koop-Leveln.** Eine Regie je Baustein
   (`werkzeug/regie/levelmaker.mjs`, dieselbe Sprache wie `regie/schleuse.mjs`, gemeinsamer Teil in
   `werkzeug/regie-lauf.mjs`) erzeugt mit `--regie` eine feste Folge für beide Spieler. Sie liegt mit
   der Prüfsumme des Beispiellevels und dem Ergebnis in `probe/levelmaker-zuzweit.json`. Die Prüfung
   spielt nur noch diese Folge ab: im Levelmaker beim Probieren und zweimal auf der Prüfseite, mit
   „geschafft“, gleichem Ende und gleicher Endprüfsumme wie aufgenommen. Die Regie liest die Lage aus
   den Tabelleneinträgen des Teils; geändert wird die Folge nur mit `--regie`. Ändert sich ein Beispiel,
   ist die Prüfung rot, bis die Folge neu aufgenommen ist.
2. **Die Stelle muss benutzt sein.** Nach dem Nachspielen prüft je Baustein ein Ausdruck den Stand der
   Stelle: Pforte offen, Doppelpass getroffen, Kammer unten, Tür offen. Den Sackaufzug kann man unten
   umgehen (wie in der Koop-Probe); die Folge fährt trotzdem hinauf, und die Tür oben muss offen sein.
3. **Keine Ausnahme mehr.** Jedes Beispiel muss ins Ziel kommen, allein wie zu zweit; die Bausteine zu
   zweit sind im CI-Job „Levelmaker, alle Bausteine“ Pflicht. Die Kulisse eines Beispiels hängt an der
   Stelle des Werkzeugs in `TEIL_ARTEN`, nicht mehr an der Auswahl mit `--nur`: So entsteht mit `--nur`
   dasselbe Level wie im ganzen Lauf.
4. **Die Tür mit Riegel war allein nicht zu schaffen und ist geändert.** Über der Tür stand eine Wand
   bis Zeile 3, zehn Kacheln über dem Boden. Mit Räuberleiter kommt die Sohle 5,41 Kacheln hoch; einen
   anderen Weg zum Riegel hinter der Tür bringt der Baustein nicht mit (in der Mühle führt die Galerie
   dorthin). Eine sorgfältige feste Folge blieb auf dem Kopf des anderen unter der Wand stehen. Jetzt ist
   die Wand über der Tür so hoch wie die Mauer der Räuberleiter (4,3 Kacheln über dem Boden; allein zu
   hoch, mit Räuberleiter sicher): Einer springt hinüber und schiebt drüben den Riegel auf. Außerdem ist
   die Wand je Seite 0,05 Kacheln schmaler als die Tür. Sonst blieb, wer vom Kopf des anderen an der
   Tür hochspringt und dabei zur Tür drückt, an der Fuge zwischen Tür und Wand hängen wie unter einer
   Decke; mit der schmaleren Wand geht derselbe Sprung mit gedrückter Richtungstaste durch.
   Die eingebauten Level tragen ihre Türen als Tabellen und sind unverändert (alle 13 mit derselben
   Prüfsumme).

## Verworfene Alternativen

- **Nur die Grundbausteine und eine Auswahl.** Widerspricht der Entscheidung; jede Auswahl wäre beim
  nächsten Level wieder veraltet.
- **Parameter als Zahlenfelder** (Länge, Takt, Höhe). Für Kinder von 7 bis 8 Jahren zu fein, und jede
  freie Zahl braucht eigene Regeln. Feste Stufen aus den eingebauten Leveln sind gespielt und geprüft.
- **Alle Kulissenpakete im Levelmaker laden.** Das Tablet mit 2 GB und WebGL 1 trägt nicht alles
  gleichzeitig; geladen wird, was der Bau braucht.
- **Bausteine zu zweit per Suche statt fester Folge** (wie die Varianten allein). Eine Suche über zwei
  Spieler mit Hocken, Zuspielen und Warten wäre groß und bewiese nur, dass sie etwas gefunden hat; die
  Regie sagt, was geschieht, und die Folge ist danach fest wie bei den Koop-Leveln.
- **Die Folge in der CI jedes Mal aus der Regie erzeugen.** Dann prüfte die CI die Regie, nicht eine
  feste Folge; eine Änderung am Baustein fiele erst auf, wenn die Regie scheitert.
- **Gemalte Zier der eingebauten Level in jedem Level.** Sie ist für einen Ort gemalt (Fassaden der
  Geisterbahn, Häuser im Dorf) und stünde im eigenen Level an falscher Stelle.

## Konsequenzen

- Ein Kind findet im Levelmaker alles, was es aus den Leveln kennt.
- Wer eine Mechanik dazubaut, baut den Baustein, das Editorbild und die Regel gleich mit; sonst ist die
  CI rot.
- Der Levelmaker-Chunk wächst von 18 auf 29 kB (gzip); der Hauptchunk und der Start bleiben gleich (Messung im Plan).
- Was genähert ist (Takt fahrender Teile), kann im Levelmaker grün sein und beim Probieren schwer.
  Das Probieren und später der Prüfer des Markts (Stufe 3) zeigen es.
