# 0053 — Koop-Stellen: Räuberleiter, zwei Platten, Doppelpass, und Level nur zu zweit

- **Status:** Angenommen
- **Datum:** 2026-12-24
- **Setzt um:** Stufe 6, Teil 2 des [Plans](../plaene/2026-12-23-menue-profile-koop-shop-touch.md); [0044](0044-profile-koop-level-und-fell-im-fanshop.md) Punkt 2 (Koop-Pflicht nur in eigenen Leveln)
- **Betrifft:** `src/logik/koop-stellen.ts`, `src/spiel/koop-stellen.ts`, `src/logik/level-koop-probe.ts`, `src/logik/level-liste.ts`, `src/spiel/szene-probe.ts`, `src/spiel/szene-auswahl.ts`, `src/spiel/spielstand.ts`, `werkzeug/level-pruefen.mjs`

## Kontext

Zu zweit spielt man seit [0049](0049-lokal-zu-zweit.md) jedes Level, aber nichts darin verlangt
den anderen. Der Plan nennt drei Mechaniken, die erst gebaut und an Kindern ausprobiert werden
sollen. 0044 legt fest: Was nur zu zweit geht, steht nur in eigenen Koop-Leveln. Ein Einzellevel
muss allein zu schaffen sein, auch Platin.

## Entscheidung

1. **Leveltyp als Feld der Leveldaten:** `LEVELTYP: "allein" | "zuzweit"`, ohne Angabe „allein“.
   Die fünf Saisonlevel bleiben unverändert, ihre Prüfsummen auch.
   - Koop-Level stehen in `KOOP_LEVEL`, heute noch leer.
   - Prüfbühnen stehen in `BUEHNEN` (heute `koop-probe`). Sie haben keine Länge und keinen Platz
     in der Saison. In der Auswahl erscheinen sie nur mit `?buehnen`.
   - `startbar(L, spieler)`: Ein Koop-Level startet nur zu zweit. In der Auswahl allein ist seine
     Kachel grau und sagt „Nur zu zweit“. Wer sie wählt, liest: „Dieses Level geht nur zu zweit:
     zurück ins Menü und „Zu zweit“ wählen.“
   - Kommt man trotzdem allein hinein (`?level=koop-probe` ohne `spieler=2`), spielen zwei Wölfe.
2. **`npm run level:pruefen` wacht über die Regel** (`koopRegeln`):
   - Koop-Stellen nur in Leveln mit `LEVELTYP: "zuzweit"`.
   - Saisonlevel sind „allein“, `KOOP_LEVEL` sind „zuzweit“.
   - Die Mauer der Räuberleiter ist mindestens 0,4 Kacheln höher, als einer allein springt, und
     mindestens 0,6 niedriger, als die Räuberleiter trägt.
   - Platten liegen vor ihrem Tor, getrennt, höchstens 12 Kacheln davor.
   - Beim Doppelpass liegt der Ball mindestens 6 Kacheln vor dem Fußballtor.
   - Alles steht auf festem Land.
3. **Räuberleiter:** Ein Wolf duckt sich, der andere springt ihm auf den Kopf. Dann fliegt er mit
   Schwung 900 (allein 776) und kommt rund 5,4 statt 3 Kacheln hoch. Die Wölfe gehen weiter
   durcheinander hindurch. Gezählt wird, wenn die Sohle in diesem Schritt von oben durch die
   Kopfhöhe des Duckenden kommt.
   - Die Stelle ist eine **Klinkermauer mit Schild** (Bild: ein Wolf auf dem Kopf des anderen,
     Pfeil nach oben, dazu das Wort „Räuberleiter“).
   - Hinter der Mauer ist eine **Pforte mit Riegel**. Wer drüben ist, schiebt ihn im Vorbeigehen
     auf, und der Zurückgebliebene kommt unten durch. Keiner muss zweimal springen.
   - Die Räuberleiter gibt es nur in Koop-Leveln. Sonst flöge man über die Stadionschranke.
4. **Zwei Platten:** Ein **Schleusentor** senkt sich, solange auf beiden Platten einer steht.
   - Die Platten liegen **bündig im Boden**, ohne eigenen Körper. Arcade steigt keine Stufe
     hinauf: Eine 18 px hohe Platte war eine Wand.
   - Über dem Tor zeigt je Platte eine Lampe, ob sie besetzt ist (grau oder grün).
   - Das Tor geht in 0,6 s auf und in 1,2 s zu. Nach dem Verlassen der Platten bleibt es noch
     **2,5 s offen**, sonst käme der Plattensteher nie hindurch.
   - Es **schließt nie auf einem Wolf**, und sind beide durch, **bleibt es offen**.
   - Das Tor ist 6,3 Kacheln hoch, die Räuberleiter kommt nicht darüber.
   - Bälle drücken keine Platte (Frage an den Betreiber, siehe unten).
5. **Doppelpass:** Ein gelb umrandeter Ball liegt vor einem Fußballtor. Ein Treffer zählt nur, wenn
   zwei verschiedene Wölfe ihn nacheinander getreten haben, jedes Stück binnen **3 s**. Der Plan
   sagte 2 s, für Kinder ist das zu knapp. Der Ring nimmt die Farbe des letzten Schützen an.
   - Trifft einer allein, prallt der Ball zurück: „Erst zuspielen, dann ins Tor!“
   - Bei „Doppelpass – Tor!“ geht das Schleusentor dahinter auf und bleibt offen.
   - Liegt der Ball 4 s still oder fällt er ins Wasser, liegt er wieder auf seinem Punkt.
6. **Ein geschlossenes Tor hält beide zusammen:**
   - Der Bildrand zieht keinen durch eine Mauer. Der vordere kommt nicht weiter als die
     Kamerabreite vor den hinteren (`vorGeschlossenemTor`).
   - Die Blase wartet auf der eigenen Seite vor dem Tor (`wartepunkt`), statt den Gefangenen
     hinüberzutragen.
   - Eckfahnen holt nur, wer diesseits des ersten geschlossenen Tors ist (`grenze`). Sonst setzten
     beide auf der falschen Seite wieder ein.
7. **Alles Neue entsteht am Ende von `koopAnlegen` und nur in Koop-Leveln.** In Einzelleveln und
   allein gibt es keinen Körper, Collider oder Takt mehr als vorher. Die zehn Bestwege bleiben
   Bild für Bild gleich, die Stand-Treue in allen fünf Leveln auch.
8. **Der Spielstand trägt alles mit:** Torstände, Passkette, Schwung und den Passball. Nach dem
   Laden rechnet das Spiel weiter wie ohne Speichern; `koop-buehne-pruefen` prüft das.
9. **Ergebnisse zu zweit werden nicht gespeichert.** Sie bekommen später eine eigene Bestenliste
   (Betreiber, 24.12.2026).

## Begründung

- Eine Mauer mit Pforte statt eines Simses: Der Obere hilft dem Unteren, und beide kommen weiter.
  Ein Sims, auf dem einer allein oben steht, trennt sie.
- Die Nachlaufzeit und „schließt nie auf einem Wolf“ machen das Plattentor fair. Wer zuletzt von
  der Platte geht, kommt immer noch durch, auch wenn er sich Zeit lässt.
- Die Leveltyp-Regel in `level:pruefen` sorgt dafür, dass kein Einzellevel aus Versehen den
  zweiten Spieler verlangt.

## Ausprobieren und prüfen

- `?level=koop-probe&spieler=2`: die Bühne mit allen drei Stellen nacheinander.
  `?buehnen&spieler=2` zeigt sie in der Levelauswahl.
- `node werkzeug/koop-stellen-pruefen.mjs`: Logik ohne Browser (Höhen, Tor, Pass, Regeln).
- `node werkzeug/koop-buehne-pruefen.mjs`: im Browser.
  - Räuberleiter klappt, allein nicht.
  - Die Pforte geht von hinten auf.
  - Die Platten öffnen das Tor, beide kommen durch.
  - Ein Schuss allein zählt nicht, der Doppelpass schon.
  - Ein geschlossenes Tor hält beide zusammen.
  - Spielstand hin und zurück ist gleich, die Auswahl allein ist gesperrt, und es gibt keine
    Seitenfehler.

## Vom Betreiber entschieden (24.12.2026)

- **Bälle drücken keine Platte.** Sonst ginge die Stelle allein.
- **3 s je Pass** bleiben. Ob das reicht, wird später mit Kindern getestet.
- Die Probierbühne bleibt hinter `?buehnen`.

## Nachtrag 24.12.2026: das erste Koop-Level

Freigegeben hat der Betreiber alle neun Fragen aus dem
[Plan](../plaene/2026-12-24-koop-level.md) so, wie sie empfohlen waren. Daraus folgt:

1. **„An der Schleuse“** (`level-schleuse.ts`, Westgroßefehn) ist das erste Koop-Level. Es steht in
   `KOOP_LEVEL` und zählt **nicht** zu den zwölf der Saison.
2. In der Auswahl stehen Koop-Level in einer **eigenen Reihe** unter der Saison. Sie nehmen ihr
   keinen Platz. Allein sind sie grau. Hoch und runter springen in die Reihe darüber oder
   darunter, auf die nächste Tafel.
3. **Vierte Mechanik: die Schleusenkammer** (`KAMMERN`). Zwei Platten auf dem oberen Ufer öffnen
   das obere Tor. Es bleibt nicht offen stehen: Es schließt nach dem Nachlauf, nie auf einem Wolf.
   Wer schon drinnen am Tor steht, hält es für den anderen offen. Ist es zu und stehen alle an
   Bord, fährt der Kammerboden in 3 s hinunter („Alle an Bord!“). Unten geht das untere Tor auf
   und bleibt offen. So ist immer höchstens ein Tor offen, wie an einer echten Schleuse.
   - Beide Tore sind so hoch, dass auch die Räuberleiter nicht hinüberkommt (Krone Zeile 3,5).
   - Nach der Fahrt trennt das obere Tor niemanden mehr: Die Fahnen dahinter zählen
     (`sperreTrennt`). Stehen nach einem Sturz alle wieder oben, ist die Schleuse wie am Anfang.
4. **Türme** (`TUERME`): eine Plattform, die nur von oben trägt. Mit 4,6 Kacheln ist sie allein zu
   hoch und mit Räuberleiter sicher. Darüber hängt ein Pokal.
5. **Bauten** (`BAUTEN`) sind nur zur Ansicht da und gehören zum Ort:
   - das Haus am Verlaat mit der Uhr im Giebel,
   - alte Laternen,
   - die Scheune des Museums,
   - Kiebitze, die auffliegen, wenn ein Wolf kommt.

   Das Schild am Museum sagt nur „Museum“, kein echter Name. Ein Doppelpass kann statt eines
   Schleusentors das grüne Scheunentor öffnen (`art: "scheune"`).
6. **Kein Gegner an einer Koop-Stelle**, vom Schild bis hinter das Tor. `level:pruefen` wacht
   darüber. Im ganzen Level laufen nur fünf Füchse.
7. **Nachweis zu zweit:** Der Lerner spielt nur allein. Für ein Koop-Level zählt eine **feste
   Tastenfolge für beide Spieler** (`probe/<name>-zuzweit.json`). Die Datei schreibt eine Regie
   (`werkzeug/regie/<name>.mjs`) über `werkzeug/folge-zuzweit.mjs`. `level:pruefen` verlangt,
   dass sie zu den Leveldaten gehört und das Ziel erreicht. Ihre Dauer ist die Länge des Levels:
   90 bis 120 s wie bei den anderen. Die Schreibweise der Folgen hat dafür einen Strich vor
   Spieler 2 bekommen (`"RJ|LS"`). Alte Folgen lesen sich unverändert.

## Konsequenzen

- Ein Koop-Level ist jetzt Leveldaten plus `LEVELTYP: "zuzweit"` plus Einträge in `LEITERN`,
  `PLATTEN`, `PAESSE`. Den Entwurf für das erste gibt es als [Plan](../plaene/2026-12-24-koop-level.md).
- `szene-probe.ts` kennt drei Stellen mehr. Jede läuft nur, wenn es `koopStellen` gibt. Die Kammer
  nimmt die Wölfe über `KoopLage.nehmen` mit, wie ein Kahn.
- Wer eine neue Stelle baut, die zwei Seiten trennt, muss sie in `sperrenLage` eintragen. Sonst
  zieht der Bildrand durch sie hindurch.

## Nachtrag: der fliegende Kiebitz (29.12.2026)

Im Flug wirkte der Kiebitz zerschnitten. Sein Flügel war eine lose Ellipse, die beim Schlagen
12 px über oder unter den Körper sprang: oben mit Himmel dazwischen, unten wie eine zweite
Hälfte des Vogels. Jetzt wächst der Flügel aus der Schulter nach oben oder unten heraus und
schlägt stufenlos (3,5 Schläge je Sekunde, jeder Vogel mit eigenem Takt). Die Holle wird zuletzt
gezeichnet und bleibt auch über dem erhobenen Flügel zu sehen. Reine Anzeige in
`src/spiel/koop-bauten.ts`, nichts davon steht im Spielstand.

## Nachtrag: das zweite Koop-Level (30.12.2026)

Mit „Im Wallheckenland“ gibt es ein zweites Koop-Level. Die eigene Reihe aus Punkt 2 öffnet sich
seitdem nacheinander wie die Saison, und die Stellen tragen eine Bildart (`art`), die nur das Bild
wählt: [0091](0091-koop-level-in-einer-reihe.md).
