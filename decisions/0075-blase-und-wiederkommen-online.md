# 0075 — Online zu zweit: Die Blase reist im Stand mit, die 20 Sekunden zählen ab der Meldung

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/spiel/spielstand.ts` (Feld `blase`, `WOLF_SONST`), `src/spiel/szene-probe.ts`
  (`einsetzen`, `aus`, `blaseFliegt`, `zustandsTeile`), `src/logik/fern-sitzung.ts` (`takt`),
  `src/logik/fern.ts` (`wiederda`), `werkzeug/zuzweit-pruefen.mjs`, `werkzeug/fern-pruefen.mjs`,
  `werkzeug/fern-logik-pruefen.mjs`
- **Ändert:** [0049](0049-lokal-zu-zweit.md) Punkt 10 (was zum Stand zu zweit gehört),
  [0058](0058-online-koop-eingabe-gleichlauf.md) „Wiederkommen binnen 20 s“ (ab wann gezählt wird)

## Kontext

Beim ersten Spiel „Zu zweit online“ an zwei Geräten blieb Spieler 2 in der Blase, egal was
gedrückt wurde, auch nachdem beide neu an der Fahne standen. In derselben Sitzung riss die
Verbindung eines Geräts kurz ab; danach standen die Wölfe auf beiden Geräten verschieden.

Nachgesehen wurden die Blase selbst, der Spielstand, der Gleichlauf und das Wiederverbinden:

1. **Der Stand trug die Blase von Spieler 1 nicht.** Für Spieler 2 stand sie unter `weitere`,
   für Spieler 1 fehlte sie, und in der Prüfsumme stand sie für ihn auch nicht. Lädt der Gast den
   Stand des Gastgebers (nach einer Abweichung), behielt Spieler 1 die Blase, die er beim Gast
   gerade hatte. Flog er beim Gast in einer und stand er beim Gastgeber, lief er danach mit der
   Blase um sich weiter, und keine Prüfsumme merkte es. Im umgekehrten Fall ging er beim Gast an
   die Fahne, während der Gastgeber ihn mit der Blase abholte: noch eine Abweichung.
2. **`einsetzen` an der Fahne löschte keine Blase.** Eine Blase, die an einem stehenden Wolf hing,
   ging mit ihm an die Fahne und blieb.
3. **Zwei Blasen zugleich hielten für immer.** Eine Blase fliegt zu dem, der steht. Steht keiner
   und sind alle anderen auch in einer Blase, kommt keiner von der Fahne zurück, der sie abholt.
   Im Spiel selbst entsteht das nicht (`aus()` steckt nur in die Blase, wenn ein anderer steht),
   aus einem Stand wie in Punkt 1 schon.
4. **Der Gastgeber gab zu früh auf.** Die Rechnung steht im selben Augenblick, in dem die
   Leitung des anderen abreißt. Gemerkt wird der Abriss später: am Handy nach ein paar Sekunden,
   vom Treff (Lebenszeichen alle 15 s) unter Umständen noch später. Das Treff hält den Platz
   20 Sekunden ab seiner Meldung frei. Die Sitzung zählte ihre 20 Sekunden aber ab dem Stehen der
   Rechnung. Der Gastgeber spielte also allein weiter und schloss den Raum, während der Gast noch
   zurückkommen durfte. Der Gast fand keinen Raum mehr und spielte ebenfalls allein weiter; auf
   beiden Geräten liefen von da an zwei verschiedene Spiele, und auf jedem drückte der andere Wolf
   nichts mehr.

Der Gleichlauf selbst hielt beim Nachprüfen: Nach einem Wiederverbinden schickt jeder die Tasten
nach, die dem anderen fehlen, der Gastgeber vergleicht weiter alle 60 Bilder die Prüfsummen und
schickt bei einer Abweichung seinen Stand, auch einen, der während des Abrisses unterwegs war.
Mit Abrissen zu verschiedenen Zeiten, einseitig gemerkten Abrissen und Abrissen während einer
Neu-Synchronisation endeten in `fern-logik-pruefen.mjs` beide Geräte gleich.

## Entscheidung

1. **Der Stand zu zweit trägt die Blase von Spieler 1** im Feld `blase` (Sekunden in der Blase
   oder `null`). Allein fehlt das Feld, und der Stand ist wie vorher. Jedes Feld eines Wolfs muss
   in `spielstand.ts` eingeordnet sein (`WOLF_FELDER` oder `WOLF_SONST`); ein neues Feld bricht das
   Sichern ab, statt online still zu fehlen.
2. **Die Prüfsumme zu zweit nennt die Blase von Spieler 1, solange er in einer ist**
   (`blase:<Sekunden>`). Steht er, ist die Summe wie vorher; feste Folgen zu zweit und ihre
   Endsummen bleiben gültig.
3. **Wer an der Fahne neu steht oder für alle ausscheidet, ist in keiner Blase.**
4. **Steht keiner und sind alle anderen auch in einer Blase, ist es für alle aus**, wie ohne Blase:
   zusammen zurück an die Fahne.
5. **Die 20 Sekunden zählen ab der Meldung.** Ist die Leitung als weg gemeldet (eigene: getrennt,
   die des anderen: vom Treff), zählt allein diese Frist, wie beim Treff. Die Frist „die Rechnung
   steht seit 20 Sekunden“ gilt nur, solange die Leitung offen scheint (der Tab des anderen
   schläft). Kommt der andere zurück, fängt sie neu an.

## Verworfene Alternativen

- **Den ganzen Wolf 1 wie die weiteren unter `weitere` sichern.** Änderte die Form jedes Stands
  allein und zu zweit; die Werte von Spieler 1 stehen seit jeher unter `felder`.
- **Die Blase von Spieler 1 immer in die Prüfsumme.** Änderte die Summe jedes Laufs zu zweit, auch
  die der festen Folgen (`probe/schleuse-zuzweit.json`, `probe/koop-probe-zuzweit.json`) und
  aufgezeichneter Läufe für die Bestenliste.
- **Nach dem Wiederverbinden immer den Stand des Gastgebers schicken.** Die Tasten kommen nach
  einem Abriss vollständig nach, und die Prüfsummen finden jede Abweichung binnen einer Sekunde;
  ein Stand mehr kostete nur Zeit und Daten.

## Konsequenzen

- Ein Abriss, den das Handy spät merkt, endet nicht mehr in zwei getrennten Spielen, solange das
  Treff den Platz freihält. Merkt das Treff den Abriss sehr spät (über 20 s), greift weiter die
  Frist für den schlafenden Tab.
- Wer online auf den anderen wartet, wartet unter Umständen länger als 20 Sekunden ab dem Stehen
  der Rechnung: bis die Meldung kommt, und dann 20 Sekunden.
- `zuzweit-pruefen.mjs` (3b) baut die Stände von Hand nach, `fern-pruefen.mjs` (`blase`,
  `blasegast`) lässt beide Geräte während eines Abrisses auseinanderlaufen, `fern-logik-pruefen.mjs`
  prüft den spät gemerkten Abriss und den schlafenden Tab. Alle waren vor der Änderung rot.
