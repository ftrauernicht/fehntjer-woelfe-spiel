# 0107 — Elternseiten hochkant, „Online“ beim Namen genannt, Befunde der Testrunde vom 01.01.2027

- **Status:** Angenommen
- **Datum:** 2027-01-01
- **Ergänzt:** [0092](0092-ersteinrichtung.md) (Elternseiten hochkant), [0094](0094-levelmaker-und-markt.md) (Levelmaker nur mit „Online“ wird jetzt überall gesagt), [0066](0066-ein-schalter-online.md) (Sätze zu „Online“), [0069](0069-pause-im-level.md) (↻ allein mit Rückfrage), [0088](0088-fehlerberichte.md) (Satz bei „Online“ aus)
- **Betrifft:** `src/spiel/hochkant-lupe.ts` (neu), `src/spiel/aufloesung.ts`, `src/index.html`, `src/spiel/szene-menue.ts`, `src/spiel/szene-levelmaker.ts`, `src/spiel/szene-levelmarkt.ts`, `src/spiel/szene-bestenliste.ts`, `src/spiel/szene-probe.ts`, `src/spiel/szene-pause.ts`, `src/rechtliches.ts` (neu), `src/impressum.html`, `src/datenschutz.html`, `src/spiel/fuer-eltern.ts`, Prüfwerkzeuge (menue-, ersteinrichtung-, fehlerbericht-, rueckfrage-spiel-, fanshop-laden-, bestenliste-spiel-pruefen), README, `docs/spielen.md`

## Kontext

Die Testrunde vom 01.01.2027 (Personas Kind 7, Kind 10, Elternteil am Handy und am Laptop) fand
einen Blocker, fünf Dinge, die stören, und neun Kleinigkeiten. Die Eltern-PIN gegen S4 steht in
[0106](0106-eltern-pin.md). Diese ADR hält fest, wie die übrigen Befunde gelöst sind, und wo ein
Befund bewusst bleibt.

## Entscheidung

### Elternseiten hochkant (S1)

Eltern halten das Handy hochkant. Das Spielbild ist 16:9; hochkant auf 390 Bildpunkten Breite ist
ein Spielpixel 0,3 Bildpunkte groß, die Sätze der Elternseiten waren 5 bis 6 Bildpunkte hoch.

1. **Auf einem Handy hochkant** (schmaler als 700 Bildpunkte, mindestens 1,4-mal so hoch wie
   breit) legen die Elternseiten alles in eine Spalte von 560 Spielpixeln in der Mitte, und der
   Canvas wird per CSS vergrößert, bis die Spalte die Breite des Handys füllt (Faktor 1280/560).
   Der Rest des Bildes liegt außerhalb. Das gilt für: „Gib das Gerät kurz deinen Eltern“, die
   Elternschranke, die Elternseite der Ersteinrichtung, den Schalter „Online“, „Mehr zu Online“,
   die Klassenwahl und die Seiten der Eltern-PIN. Die kleinste Schrift ist dort 13 bis 15
   Bildpunkte hoch.
2. Spielkoordinaten, Kameras und Regeln bleiben. Phaser rechnet Finger und Maus durch die
   CSS-Vergrößerung zurück; der Canvas bekommt entsprechend mehr Bildpunkte (`aufloesung.ts`),
   damit die Schrift scharf bleibt. Der Hinweis „Quer halten“ ist auf diesen Seiten weg
   (`data-lupe` an `<html>`). Dreht jemand das Handy, baut sich die Seite im anderen Format neu auf.
3. Alle anderen Seiten bleiben, wie sie sind: Sie richten sich an das Kind, und das hält das Handy
   quer. Tablets hochkant brauchen die Lupe nicht.

### „Mehr zu Online“ in Blättern (S2)

Die Seite setzt ihren Text nicht mehr kleiner, bis er passt, sondern bleibt bei 26 Spielpixeln
(hochkant 22) und verteilt die Absätze auf Blätter mit „◀ Vorige“, „Nächste ▶“ und „1 / 2“. Ein
Absatz steht nie auf zwei Blättern. Wie viele Blätter es werden, ergibt sich aus dem Bau.

### „Online“ beim Namen nennen (B1, S3)

Bauen im Levelmaker braucht „Online“ (ADR 0094, Punkt 1). Das bleibt. Es steht jetzt überall, wo
Eltern entscheiden:

1. In der Zeile „Online“ der Ersteinrichtung und unter „Für Erwachsene“: „…, Levelmaker, Markt und
   Fanshop.“
2. Auf dem Schalter „Online“ und unter „Mehr zu Online“ hat der Levelmaker eine eigene Zeile
   („Eigene Level bauen geht nur mit „Online“.“), zusammen mit dem Markt, wo es ihn gibt.
3. Auf der Elternseite des Levelmakers steht bei „Online“ aus in Rot: „Bauen geht nur mit „Online“,
   und „Online“ ist aus.“ Daneben führt „Online einschalten“ direkt auf den Schalter und danach
   zurück.

Kinder lesen überall denselben Satz: „Dafür muss ein Erwachsener „Online“ einschalten.“ (Fanshop,
Levelmaker, zu zweit online, Markt, Bestenliste). „Braucht eine Internetverbindung“ stimmte nicht:
Das Gerät hatte Internet, gemeint war der Schalter.

### Was ohne „Online“ ins Internet geht (S5)

Fehlerberichte (ADR 0088) sind zuerst an und gehen auch ohne „Online“. Der Satz unter „Für
Erwachsene“ und auf dem Schalter „Online“ sagt das jetzt: „Online ist aus. Spielstand und Profile
bleiben in diesem Browser. Ins Internet gehen nur Fehlerberichte, wenn das Spiel hängt oder
abstürzt. Die haben einen eigenen Schalter.“ Sind die Fehlerberichte aus oder nicht gebaut: „Das
Spiel schickt nichts ins Internet.“

### Kleinigkeiten

- **K1:** „Alles fertig!“ hat neben „Los geht's!“ einen Knopf „Zum Menü“; auf dem Namensbild der
  Ersteinrichtung steht oben rechts ein „i“ (Impressum, Spenden).
- **K2:** Markt und Bestenliste tragen bei „Online“ aus dasselbe Schloss wie der Fanshop und sind
  blass; der Levelmaker trägt es, solange man nicht hinein kann (nicht frei oder ohne „Online“).
- **K3:** Der Markt ohne „Online“ erwähnt die Favoriten nur, wenn es welche gibt, und zeigt Reiter
  und Filter nicht, solange sie nichts tun. Der Filter heißt „Alle Level“, „Nur allein“, „Nur zu zweit“.
- **K4:** Allein mit dem Finger öffnet ↻ im Level die Pause, „Nochmal“ ist gewählt; ein zweiter
  Tipp dort fängt neu an, „Weiter“ spielt weiter. Die Taste R bleibt sofort (niemand drückt sie
  beim Laufen aus Versehen), zu zweit bleibt die Frage an beide (ADR 0069), am Ziel fängt ↻
  sofort neu an.
- **K6:** Im Zahnrad steht „Klasse 1 (nicht gewählt)“ statt „Noch nicht gewählt“, wie in der
  Ersteinrichtung („Ohne Wahl gilt Klasse 1“).
- **K7:** Das Spiel öffnet Impressum und Datenschutz mit `?vom=spiel`. Dort schließt „Zum Spiel“
  das Fenster, und man steht wieder im Spiel, wo man war. Lässt der Browser das nicht zu, lädt der
  Link nach 0,3 Sekunden wie bisher das Spiel. Ohne `?vom=spiel` (Lesezeichen, geteilter Link)
  bleibt alles, wie es war. Ein eigenes Skript (`src/rechtliches.ts`), weil die CSP keinen
  Inline-Code erlaubt.
- **K8:** Das „i“ sagt: „Im Fanshop zahlt man nur mit Punkten aus dem Spiel, nie mit Geld.“
- **K9:** Die Animationen des Wolfs werden nur einmal angelegt. Bisher meldete jeder Levelstart
  36-mal „AnimationManager key already exists“.

### K5 bleibt

Auf dem Tablet (16:10) liegen die Touch-Knöpfe über dem Spielbild, und die Balken oben und unten
bleiben leer. Die Knöpfe sind Teil des Canvas; die Balken sind die Seite um den Canvas herum. Knöpfe
in die Balken zu legen hieße, den Canvas auf 16:10 zu vergrößern, und damit den sichtbaren
Ausschnitt jedes Levels. Das ändert, was am Start zu sehen ist, und wäre eine eigene Entscheidung
mit Messung auf allen Geräten. Der verdeckte Ball liegt vor dem Wolf und kommt beim ersten Schritt
unter dem Knopf hervor, weil die Kamera mitläuft. Die Knöpfe sitzen auf 16:9 und 16:10 an derselben
Stelle, weil das Spielbild mindestens 1280 Spielpixel breit ist.

## Verworfene Alternativen

- **S1: „Bitte quer halten“ für Eltern:** Der Hinweis ist schon da und richtet sich ans Kind. Eltern
  wollen kurz etwas einstellen, ohne das Handy zu drehen.
- **S1: Elternseiten als HTML über dem Spiel:** zwei Fassungen jeder Seite, und Tastatur,
  Controller und Prüfwerkzeuge gingen dort anders als im übrigen Menü.
- **S1: Canvas hochkant in anderem Format bauen** (Spielbild 720 × 1280): betrifft jede Szene und
  die Bildrate des Levels, nicht nur die Elternseiten.
- **S2: „Mehr zu Online“ als HTML-Seite:** wie oben; die Blätter lösen es im Menü selbst.
- **B1: Bauen ohne „Online“ erlauben:** Dagegen hat 0094 entschieden (die Level werden nur mit
  „Online“ geprüft und geteilt, und ein Kind soll im Levelmaker nicht mehr erwarten, als geht). Die
  Entscheidung des Betreibers: bleibt so, wird aber vorher gesagt.
- **K4: ↻ ganz weglassen:** Am Ziel ist es der schnelle Weg zum zweiten Versuch.

## Konsequenzen

- Eltern lesen die Einrichtung hochkant in 13 bis 15 Bildpunkten und tippen die Knöpfe mit dem
  Finger. ersteinrichtung-pruefen geht diese Seiten auf 390 × 844 hochkant durch (Lupe an, kein
  Dreh-Hinweis, kleinste Schrift mindestens 12 Bildpunkte, nichts außerhalb der Spalte).
- Die Prüfwerkzeuge lesen die Tafel einer Seite aus der Menüszene (`tafelMass`), statt sie fest
  anzunehmen.
- Wer neue Elternseiten baut, nimmt sie in `HOCHKANT` (szene-menue.ts) auf und gibt ihnen eine
  Fassung für die Spalte (`this.hoch`, `HK`).

## Nachtrag 02.01.2027: alle Seiten für Erwachsene hochkant

Vor der ersten Runde mit Eltern am Handy standen unter „Für Erwachsene“ noch Seiten, die hochkant
„Quer halten“ zeigten. Sie gehen jetzt denselben Weg (Punkt 1 oben, `HOCHKANT` in szene-menue.ts):

1. **Profile:** „Profile verwalten“ (bis vier Kacheln zu zweit, ab fünf kleiner zu dritt), ein Profil,
   „… löschen?“, die Rückfragenummer, die Karte zum Weiterspielen und „Neue Karte erstellen?“. Die
   Karte legt Wolf und Namen, die acht Bilder, den QR-Code und darunter „Drucken“ und „Neue Karte“
   untereinander; „Drucken“ nimmt hochkant denselben Ausschnitt aus Wolf, Namen und Bildern mit.
2. **Bonus-Quiz** mit der Liste der Profile und der Seite eines Profils: Klasse, Jugend und Fragen je
   mit dem Wort über den Knöpfen, die Woche in sieben schmalen Spalten unter „Richtige Antworten
   diese Woche“ (quer steht dort „Diese Woche“ mit „richtig“ davor).
3. **Fehlerberichte** und die **Spenden** (hinter der Schranke aus „Über das Spiel“).
4. **Der Kasten „Als App“** mit Family Link ist HTML über dem Spiel und war schon hochkant lesbar.
   Solange er offen ist, fehlt „Quer halten“ jetzt überall (`data-app-dialog` an `<html>`), auch wenn er
   vom Startbildschirm aus kommt; hochkant stehen seine Knöpfe mittig statt am rechten Rand.

Quer bleibt jede dieser Seiten, wie sie war. Die Seiten für das Kind mit einem Knopf „Für Erwachsene“
(„Über das Spiel“, Fanshop zu, Levelmaker zu, zu zweit online zu, „Klasse“ unter dem Zahnrad) bleiben
quer: Dort hält das Kind das Gerät. ersteinrichtung-pruefen geht alle neuen Seiten auf 390 × 844 hochkant
mit dem Finger durch.
