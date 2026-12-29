# Ein Koop-Level bauen und nachweisen

*24.12.2026, beim Bau von „An der Schleuse“ (ADR 0053, Nachtrag).*

## Nachweis: eine feste Folge statt eines Bots für zwei

Der Lerner spielt nur allein. Einen Bot für zwei braucht es aber nicht: Eine **feste
Tastenfolge für beide** beweist, dass das Level geht. Das ist dieselbe Regel wie
„Botbefund ist keine Levelaussage“ – nur andersherum. Die Folge schreibt man nicht von Hand.
Eine **Regie** (`werkzeug/regie/<level>.mjs`) beschreibt Schritte („Spieler 1 hockt, bis …“).
`szene.botRegie` spielt sie im Spieltakt und schreibt jedes Bild mit. Heraus kommt eine
gewöhnliche Folge. Die läuft danach ohne Regie dreimal mit gleicher Prüfsumme.

Was sich beim Schreiben der Regie gezeigt hat:

- **Ausdrücke statt fester Tasten.** `geh(w, x)` gibt „R“, „L“ oder nichts zurück. So läuft
  jeder Wolf zu seinem eigenen Ziel. Ohne das rennt der Vordere in den Kanal, während auf den
  Hinteren gewartet wird.
- **Gehaltenes J springt einmal** (seit 29.12.2026, [ADR 0082](../decisions/0082-sprung-nur-bei-neuem-druck.md)).
  Bis dahin sprang ein Wolf mit gehaltener Sprungtaste nach jeder Landung sofort wieder; oben auf
  der Mauer hüpfte Spieler 2 so 200 Bilder lang an der Kante, statt weiterzugehen. Jetzt zählt
  nur ein neuer Druck. Für eine Regie heißt das umgekehrt: Wer zweimal hintereinander springen
  soll, braucht dazwischen mindestens ein Bild ohne J. Wer kurz vor der Landung drückt (bis
  7 Bilder vorher), springt beim Aufsetzen. Die gespeicherten Folgen zu zweit spielen
  nach der neuen Regel Bild für Bild dasselbe Spiel; wo nötig, hat `werkzeug/sprung-umstellen.mjs`
  sie umgestellt.
- **Mit gehaltenem R landet man zu weit.** Wer über die Räuberleiter mit R springt, landet
  hinter der Mauer erst nach einigen Kacheln – im Graben dahinter. Hinter der Mauerkante muss R
  weg.
- **Ein Ball liegt im Weg.** Vor dem letzten Doppelpass blieb Spieler 1 an etwas hängen
  (wahrscheinlich am Passball). Dann ist das Ziel einen Schritt früher zu setzen. Das Level
  bleibt dafür, wie es ist.
- **Fotos aus der Folge:** `--fotos <ordner> --bei 1850,3180` spielt bis zu dem Bild und nimmt
  das nächste gezeichnete. Damit sieht man, was an einer Stelle geschah, ohne zu raten. Schritte
  mit `foto: "name"` liefern die Bilder für den Bericht gleich mit.

## Was beim Level selbst auffiel

- **Ein Tor, das hinter allen liegt, darf nicht mehr trennen.** Das obere Kammertor bleibt nach
  der Fahrt zu. `grenze()` hörte deshalb am Tor auf: Keine Fahne dahinter zählte, und das Ziel
  kam nie. Darum gibt es jetzt `sperreTrennt()`: Fährt die Kammer, ist das obere Tor keine
  Grenze mehr.
- **Die Wiederkehr nach einem Sturz.** Stehen nach einem Sturz alle wieder oben vor der Kammer,
  wird die Schleuse zurückgesetzt. Sonst stünden sie vor einem Tor, das nie mehr aufgeht.
- **Wartepunkte brauchen ihre Höhe.** Eine Blase wartet vor einem geschlossenen Tor. Am oberen
  Ufer liegt der Boden auf Zeile 10, nicht auf `BODEN_ZEILE`. `sperrenLage` gibt deshalb für die
  Kammertore `links`/`rechts` mit.
- **Einsetzen zum Ansehen:** Wer zum Fotografieren beide Wölfe hinter ein geschlossenes Tor
  setzt, sieht sie gleich wieder davor. Der Bildrand hält zusammen, was ein Tor trennt
  (`vorGeschlossenemTor`). Zum Ansehen öffnet man vorher alle Tore.
- **Freie Bohlen schweben.** Ein Holzsteg über einem Graben von 6 Kacheln hat keinen Boden unter
  den Pfosten. `schweben-pruefen` meldet das zu Recht. Hier liegt stattdessen eine Bülte in der
  Mitte.
- **Schild und Fahne nicht aufeinander.** Jedes Schild steht 3,5 Kacheln vor seiner Stelle, die
  Fahne meist direkt davor. Liegen beide auf einer Stelle, verdeckt das eine das andere. Darum
  wurden Stellen um 1–1,5 Kacheln verschoben.
- **Pokale für die Räuberleiter:** Aufgenommen wird ein Pokal, wenn die Körpermitte des Wolfs
  höchstens 48 px von der Pokalmitte entfernt ist. Allein kommt die Körpermitte bis
  13 − 3,14 − 1 ≈ 8,9. Ein Pokal mit Standzeile 7,4 (Mitte ≈ 6,9) ist damit fast zwei Kacheln
  zu hoch. Von der Mauer (Oberkante 8,7) oder der Turmplattform (8,4) aus ist er im Gehen zu
  holen.

## Der Mitschnitt lief davon – gefunden mit git bisect

`mitschnittAbspielen` wich ab Bild 60 vom Mitschnitt ab, allein wie zu zweit, auch auf `main`.
Gesucht wurde mit `git bisect run` über die erste Elternlinie von `main`. Dafür gab es einen
eigenen Worktree mit Junction auf `node_modules`, eine Kopie von `ausgabe/` und Vite auf einem
eigenen Port. Ein Lauf von `mitschnitt-pruefen --sekunden 8` dauerte etwa 30 s, nach sechs
Schritten stand der Schuldige fest: **0a1e67d** „Der Bot rechnet jedes Bild“ (ADR 0041).

Seitdem rechnet die Szene jedes Bild, sobald der Bot fährt, und lässt keine Zeit liegen. Für
Folgen mit festen 1/60 s ist das richtig. Ein Mitschnitt spielt aber mit den Bildlängen eines
Menschen nach, auf 120 Hz sind das etwa 10 ms je Bild. Beim Menschen rechnet ein Bild ohne
Physikschritt nicht. Bei der Wiedergabe rechnete jedes: Ab dem ersten kurzen Bild war es ein
anderer Lauf.

Behoben mit `menschTakt`: Während `mitschnittAbspielen` und `mitschnittAlsFolge` rechnet die
Szene wie beim Menschen. Folgen und Lerner bleiben unberührt, die zehn Bestwege sind gleich.
Gemerkt hat es keiner, weil `mitschnitt-pruefen` in keinem Bau läuft und nur ein Mensch auf
einem schnellen Bildschirm kurze Bilder hat.
