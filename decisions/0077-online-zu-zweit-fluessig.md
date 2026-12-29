# 0077 — Online zu zweit flüssig: Zwischenbilder, Verzögerung nach der Laufzeit, gleicher Takt

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Ändert:** [0058](0058-online-koop-eingabe-gleichlauf.md), Abschnitt 1, Punkte 2 bis 4 (D erlaubt 3 bis 5
  und während eines Levels fest; höchstens zwei Bilder je Browserbild; gezeichnet ohne Zwischenbild)
- **Setzt fort:** [0041](0041-sechzig-schritte-und-zwischenbilder.md) (Zwischenbilder),
  [0063](0063-zeichenstufe-nach-bildrate.md) (Zeichenstufe nach der Bildrate)
- **Betrifft:** `src/logik/fern.ts` (`VERZOEGERUNG`, `Gleichlauf.verzoegerung`, `taktMessen`, `tempo`),
  `src/logik/fern-sitzung.ts` (Pings im Lauf), `src/logik/fern-protokoll.ts` (`pong` mit `lauf`, `bild`, `blick`),
  `src/spiel/fern-spiel.ts` (`schleife`), `src/spiel/szene-probe.ts` (`fernAnschluss`, `torZeigen`),
  `src/spiel/aufloesung.ts` (`bildGemessen`), `werkzeug/fern-fluessig-messen.mjs`,
  `werkzeug/fern-logik-pruefen.mjs`, `werkzeug/fern-pruefen.mjs`

## Kontext

Nach dem ersten echten Spiel „Zu zweit online“ (zwei Geräte, eines ein Handy, über die Live-Seite und
den Treff) kam die Rückmeldung, es wirke „etwas unflüssig und ruckelig“, ohne erkennbaren Grund.

Gemessen wurde mit `werkzeug/fern-fluessig-messen.mjs`: zwei kopflose Chrome gegen einen lokalen
Treff, vor jedem ein Störer mit Laufzeit, Schwankung und Stau, der Gast als Handy (844 × 390,
dreifache Dichte, Rechenzeit vierfach gedrosselt). Gespielt wird die feste Folge der Schleuse zu
zweit in echtem Tempo, mitgeschrieben jedes gezeichnete Bild. Dazu die Laufzeit über den echten
Treff von einem Festnetzanschluss aus, zwei Verbindungen, 60 Pings: Median 76 ms, 90 % unter
115 ms, höchste 234 ms. Ein Handy im Mobilfunk legt darauf noch etwas.

Vier Ursachen, jede für sich messbar:

1. **Keine Zwischenbilder online.** Allein schiebt `spiel/fluessig.ts` Figuren und Kamera auf
   Bildschirmen über 60 Hz zwischen zwei Schritte (0041). Online rechnete jeder Schritt genau
   1/60 s, der Physik-Rest war danach null, und die Zwischenbilder fielen aus. Auf einem
   120-Hz-Schirm stand die Hälfte aller Bilder still, jedes Spielbild zweimal.
2. **Die Eingabeverzögerung war zu knapp.** D war auf 3 bis 5 Bilder begrenzt (höchstens 83 ms)
   und blieb während des Levels fest. Schon die Laufzeiten vom Festnetz überschreiten das bei
   jedem zehnten Ping. Jede Eingabe, die zu spät kommt, hält beide Spiele an. Bei 40 ms Laufzeit je
   Gerät mit Schwankung lief das Spiel nur noch mit 42 statt 60 Bildern je Sekunde, bei einem
   Handy im Mobilfunk mit 26 bis 38: Zeitlupe mit Rucken.
3. **Kein gleicher Takt.** Wer zuerst startet, liegt vorn und bekommt die Eingaben des anderen
   knapp; jede Schwankung hält ihn an, während der andere reichlich Vorrat hat. Angehalten verlor
   er die Zeit, holte aber nie auf, und blieb so genau an der Kante stehen.
4. **Das Handy kam nicht hinterher.** Höchstens zwei Spielbilder je Browserbild: Unter 30 Bildern
   je Sekunde fiel das Handy zurück, und der andere musste warten. Dazu sah die Bildratenmessung
   (0063) online nur die feste Schrittdauer, zeigte immer 60 Bilder je Sekunde und senkte die
   Zeichenstufe nie. Und `torZeigen` setzte in jedem Schritt die Farbe der Torliste neu; anders als
   `setText` malt Phasers `setColor` den Text dann jedes Mal neu und lädt ihn als Bild hoch. Im
   CPU-Profil des gedrosselten Handys waren das 7,7 % der Rechenzeit.

## Entscheidung

1. **Zwischenbilder auch online.** Die Schleife in `fern-spiel.ts` zeichnet einmal je Browserbild
   und gibt mit, wie viel Zeit seit dem letzten Spielbild vergangen ist. Für die Dauer des
   Zeichnens steht dieser Rest im Physik-Rest (`_elapsed`), danach wieder genau der alte Wert.
   `fluessig.ts` und die Koop-Kamera schieben damit wie allein. Der Stand, die Prüfsumme und der
   nächste Schritt sehen davon nichts.
2. **D nach der Laufzeit, auch im Lauf.** Erlaubt 3 bis 8 Bilder (höchstens 133 ms). Im Lauf pingt
   jedes Gerät alle 500 ms. D folgt der zweitgrößten der letzten acht Laufzeiten nach derselben
   Formel wie beim Start (halbe Laufzeit in Bildern plus zwei): größer sofort, kleiner erst nach
   vier Messungen in Folge. Jedes Gerät stellt nur seine eigene Verzögerung. Der andere braucht
   für jedes Bild eine Maske; wann sie gedrückt wurde, ist ihm gleich. Darum ändert ein anderes D
   am Spiel nichts: Beide rechnen dieselben Masken je Bild, und eine feste Folge ergibt bei jedem
   D dieselbe Aufzeichnung.
3. **Gleicher Takt: Der Langsamere bestimmt das Tempo.** Die Antwort auf einen Ping (`pong`)
   trägt im Lauf Laufnummer und Bild des Antwortenden und den Vorsprung, den er selbst misst.
   - *Vorsprung:* das eigene Bild in der Mitte zwischen Ping und Pong minus das Bild des anderen,
     von den letzten vier Messungen die mit der kürzesten Laufzeit (wie bei einer Uhrzeit übers
     Netz liegt sie am wenigsten daneben). Davon die Hälfte des Unterschieds zum Vorsprung, den der
     andere misst: Jede einzelne Messung liegt bei beiden in dieselbe Richtung daneben, allein
     gemessen hielten sich beide für zurück.
   - *Tempo des anderen:* wie viele Bilder er in den letzten zwei Sekunden geschafft hat.
   - Wer mehr als 1,5 Bilder vorn liegt, rechnet im Tempo des anderen, je Bild darüber noch 3 %
     langsamer, höchstens auf die Hälfte, und bleibt dabei, bis er hinten liegt. Wer hinten liegt,
     rechnet in Echtzeit. Schneller als Echtzeit rechnet keiner.

   Ein Handy, das nur 45 Spielbilder je Sekunde schafft, bestimmt so das Tempo für beide; der andere
   rechnet gleichmäßig langsamer, statt alle paar Bilder anzuhalten. Kommt das Handy wieder mit,
   läuft das Spiel von selbst wieder in Echtzeit. Ein paar Prozent weniger Tempo sind nicht zu
   sehen, ein Anhalten schon.
4. **Höchstens drei Spielbilder je Browserbild**, angespart höchstens 50 ms (wie die Szene allein
   in `update`). Ein Handy mit 25 Bildern je Sekunde hält so mit. Darunter läuft das Spiel
   langsamer, statt in immer größeren Sprüngen nachzuholen: Jedes nachgeholte Bild kostet auf
   einem langsamen Gerät selbst Zeit, und ohne Grenze würde es immer langsamer.
5. **Die Bildrate online wirklich messen.** `fern-spiel.ts` meldet die echte Dauer jedes
   Browserbilds an `aufloesung.ts` (`bildGemessen`); Schritte aus einer fremden Schleife
   (Bot, online) zählen dort nicht mehr. Die Zeichenstufe sinkt online jetzt wie allein, und die
   Debugzeile (F3) zeigt die echte Bildrate.
6. **`torZeigen` setzt die Farbe nur, wenn sie sich ändert.** Das gilt für alle Läufe, allein wie
   zu zweit.

Nichts davon ändert die Spiellogik: feste 60 Hz, beide Geräte bitgleich, die Bestwege und die festen
Folgen zu zweit (`fern-pruefen`, `fern-logik-pruefen`) kommen unverändert heraus. Der Treff bleibt,
wie er ist; er reicht jede Steuernachricht weiter, die nicht seine eigene ist.

## Messung

MESSUNG_HIER

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| **Rollback** (sofort rechnen, bei verspäteter Eingabe zurück und neu) | Wie in 0058: Ein Stand kostet 5 bis 13 ms, auf dem gedrosselten Handy kostet schon ein Schritt rund 6 ms. Nachrechnen von bis zu acht Bildern in einem Browserbild geht dort nicht |
| **Die Partnerfigur nur in der Anzeige glätten oder vorhersagen** | Im Gleichlauf steht der andere Wolf auf beiden Geräten genau dort, wo das Spiel ihn rechnet; er ruckelt nur, wenn das ganze Spiel ruckelt. Eine eigene Glättung würde nichts gegen das Anhalten tun und eine harte Neu-Synchronisation (Stand vom Gastgeber) verdecken |
| **Ein festes, größeres D für alle** | Kostet auch im WLAN, wo 3 oder 4 Bilder reichen, bis zu 133 ms Verzögerung bei jedem Sprung |
| **Bei einem Halt die verlorene Zeit sofort nachrechnen** | Das Bild springt dann um mehrere Schritte. Die verlorene Zeit bleibt verloren; das Spiel läuft danach im gleichen Takt weiter |
| **Beide regeln: der Vordere langsamer, der Hintere schneller** | Zuerst so gebaut (Regler mit Anteil und Summe). In `fern-logik-pruefen` lief das Spiel bei schwankender Laufzeit (120 ± 40 ms) für beide zu schnell, weil jede Messung bei beiden in dieselbe Richtung danebenliegt; beide warteten in 5 bis 7 % der Bilder statt in keinem. Abgezogen ließ sich der Fehler, aber das Hin und Her an der Grenze blieb. Nur bremsen ist einfacher und genügt |
| **Eine eigene Nachricht für den Takt** | Ping und Pong gibt es schon; sie bekommen zwei Felder. Beide Geräte haben ohnehin denselben Bau |

## Konsequenzen

- Auf einer schlechten Leitung spürt man bis zu 133 ms Verzögerung zwischen Taste und Wolf. Das ist
  der Preis dafür, dass das Spiel nicht mehr anhält; im WLAN bleibt es bei 50 bis 83 ms.
- Ein Stau, der länger dauert als D (etwa 250 ms ohne ein einziges Paket), hält weiter an. Das geht
  nur mit Rollback weg.
- Die Koop-Level malen viel mit `Graphics` (die Schleuse: 60 Grafiken mit zusammen gut 16 000
  Befehlen), und Phaser zerlegt sie in jedem Bild neu. Auf dem gedrosselten Handy waren das rund
  11 bis 16 % der Rechenzeit, allein wie online. Sie einmal in Bilder zu malen, wäre der nächste
  Schritt.
- `werkzeug/fern-fluessig-messen.mjs` misst, ist aber keine Prüfung und läuft nicht in der CI:
  Es braucht echte Zeit, und die Zahlen schwanken mit der Last des Rechners.
