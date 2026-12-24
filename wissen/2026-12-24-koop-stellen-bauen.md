# Koop-Stellen bauen: was dabei schiefging

**Erfahrungen vom 24.12.2026** beim Bau von Räuberleiter, zwei Platten und Doppelpass
([ADR 0053](../decisions/0053-koop-stellen-und-leveltyp.md)). Für jeden, der eine weitere
Stelle baut.

## Arcade steigt keine Stufe hinauf

Die ersten Platten waren 18 px hohe Körper. Beide Wölfe blieben davor stehen (bei 30,6), als
wäre es eine Wand. Arcade schiebt einen Körper nicht über eine Kante, auch nicht über eine
kleine. **Was man betreten soll, liegt bündig im Boden** und hat keinen eigenen Körper. Ob
einer darauf steht, entscheidet `bottom` gegen die Bodenhöhe (± 6 px) und `blocked.down`.

## Alles, was zwei Seiten trennt, muss der Koop-Logik bekannt sein

Drei Dinge zu zweit setzten sich über ein geschlossenes Tor hinweg:

| was | was passierte | Abhilfe |
|---|---|---|
| Der Bildrand zieht den Hinteren mit | er wurde durch die Mauer geschoben | vorn bremsen statt hinten ziehen (`vorGeschlossenemTor`) |
| Die Blase trägt den Gefangenen zum anderen | sie flog über das Tor | sie wartet auf der eigenen Seite (`wartepunkt`) |
| Die Eckfahne holt, wer vorn ist | beide setzten drüben wieder ein | „vorn“ endet am ersten geschlossenen Tor (`grenze`) |

Darum steht jede trennende Stelle in `sperrenLage`, und `getrennt` fragt sie alle ab.

## Höhen: Formel gegen Rechenschritte

v²/2g sagt für einen Sprung allein 3,14 Kacheln, in Schritten von 1/60 s kommt die Sohle auf
3,00. Wer prüfen will, dass man allein **nicht** hinaufkommt, rechnet mit der oberen Grenze
(Formel). Wer prüfen will, dass man mit Räuberleiter **doch** hinaufkommt, rechnet mit der
unteren (Schritte: S²/2g − S·dt/2). Mit einer Zahl für beides wird eine der zwei Prüfungen falsch.

## Ein Tor, über das die Räuberleiter springt, ist kein Tor

Das erste Plattentor war so hoch wie die Mauer. Mit Räuberleiter kam man darüber, die
Platten waren überflüssig. Jedes Schleusentor ist mindestens 0,5 Kacheln höher als
`RAEUBER_HOEHE` (`koop-stellen-pruefen`), jede Mauer mindestens 0,6 niedriger
(`level:pruefen`).

## Browserprüfung mit echten Tasten

- Wer einen Wolf mitten in eine Stelle setzt, löst sie womöglich aus: Ein Wolf 0,4 Kacheln
  hinter der Mauer stand schon am Riegel und öffnete die Pforte. Neben die Stelle setzen und
  hinlaufen lassen.
- Nicht „300 ms nach rechts“ laufen, sondern laufen, **bis** die Lage erreicht ist, dann
  loslassen und warten, bis er steht.
- Ein Pass, der am Mitspieler vorbeirollt, ist zu fest. Erst schießen, wenn der Ball fast
  liegt und vor dem Fuß ist. Sonst läuft die Passzeit ab, bevor er ankommt.
- Die Kette beim Doppelpass wird nach einem Treffer geleert. Sonst zählte ein zweiter Schuss
  desselben Wolfs noch als Doppelpass.
