# 0051 — Wind am Timmeler Meer: angekündigt, nach der Uhr, nur im Sprung

- **Status:** Angenommen
- **Datum:** 2026-12-24
- **Setzt um:** Level 6 aus dem [Entwurf](../plaene/2026-12-24-am-timmeler-meer.md), freigegeben am 24.12.2026 mit allen sieben offenen Fragen wie empfohlen
- **Betrifft:** `src/logik/wind.ts`, `src/logik/meer.ts`, `src/logik/level-meer.ts`, `src/spiel/meer.ts`, `src/spiel/szene-probe.ts`, Spielstand, Auflage-Regel, `level-liste.ts` (`tipp`), `werkzeug/wind-pruefen.mjs`

## Entscheidung

1. **Der Wind ist neu in Level 6, und er kündigt sich an.** Eine Windstrecke (`WINDE`, von–bis in
   Kacheln) hat einen festen Takt: 2,4 s Ruhe, 1,2 s Ankündigung, 1,6 s Böe. In der Ankündigung heben
   sich Wimpel und Badeflagge in Windrichtung, der Wimpel an der Jolle auch, und helle Kräuselstreifen
   ziehen mit dem Wind übers Wasser. Erst danach schiebt die Böe. Zwischen den Ferienhäusern ist der Takt
   kürzer (1,6 / 1,0 / 1,4 s).
2. **Er schiebt nur den Wolf, und nur in der Luft.** Bis zu 2,5 Kacheln je Sekunde zusätzlich, das macht
   einen vollen Sprung (0,72 s) gut 1,7 Kacheln weiter oder kürzer. Die Kraft steigt in 0,25 s an und
   fällt in 0,35 s ab, geradlinig. Am Boden, auf einem Boot oder in der Blase schiebt nichts. Bälle,
   Füchse, Keiler und ihre Würfe spüren keinen Wind (Frage 1).
3. **Richtung:** meist Rückenwind (von links). Am Steg zur Badeinsel kommt er von vorn, über dem offenen
   Meer wechselt er jede Runde, zuerst von links.
4. **Der Wind ist eine Rechnung aus der Spieluhr, kein Spielstand.** `windLage(strecke, uhr)` gibt Kraft
   und Zeichen. Gerechnet wird nur mit `+ − × ÷`, `Math.floor`, `min` und `max` (ADR 0050). Zu zweit
   (ADR 0049) wirkt er auf jeden Wolf einzeln, an dessen Ort.
5. **Boote:** Tretboote pendeln nach der Uhr zwischen Steg und Badeinsel (Frage 2) mit 2,6 Kacheln je
   Sekunde und 1,2 s Rast. Die Segeljolle fährt nur, wenn einer an Bord ist, und holt sonst ab, wie der
   Kutter im Hafen (`schiffSchritt`). Bei Flaute fährt sie 3 Kacheln je Sekunde, in der vollen Böe 6.
   Ihr Stand gehört in den Spielstand (`MeerStand`, nur am Meer, sonst fehlt das Feld). Beide nehmen
   jeden mit, der auf ihnen steht. **Wer vom fahrenden Boot springt, behält dessen Fahrt**, bis er
   landet (`schwung` je Wolf im `MeerStand`). Vorher fuhr das Boot unter dem Springenden weg: Wer auf
   der Jolle hochsprang, landete hinten im Wasser, und beide Lerner hingen daran fest. Motorboote,
   Ruderboote und Badeinsel liegen fest. Der Kutter im Hafen bleibt, wie er ist, damit die Bestwege
   von Level 5 gleich bleiben.
6. **Drei Bauregeln, die `werkzeug/wind-pruefen.mjs` nachrechnet** (läuft in `npm run level:pruefen`):
   - Warten geht immer: Jede Wasserlücke, über die man muss, ist bei Flaute höchstens 5 Kacheln weit,
     in einer Gegenwindstrecke auch mitten in der Böe zu schaffen.
   - Vor jeder Windstrecke über Wasser steht eine Fahne, die ihren Wind zeigt.
   - Kein Gegner reicht näher als zwei Kacheln an eine Wasserkante in einer Windstrecke.
   Rückenwind öffnet nur Freiwilliges: das Dach der roten Hütte (Bronze) und die Aussichtsplattform
   (Gold).
7. **Boote legen bündig an, und auf ihnen liegt kein Ball.** Tretboote und Jollen enden genau an der
   Badeinsel, an einem Anleger aus Bohlen oder am nächsten Boot: Man geht hinüber, statt vom fahrenden
   Deck zu springen. Ein Ball auf einem kleinen Boot oder Steg wurde schon von der Landung angestoßen
   und rollte ins Wasser; der Lerner hing daran über Stunden fest. Auf der Landzunge steht darum auch
   kein Keiler, sondern ein Fuchs: Wer dort vom Boot geht, tritt den ersten Ball sofort.
8. **Der Auftrag am Start sagt es.** `tipp` im Level-Eintrag hängt eine Zeile an den Auftrag: „Neu: Wind!
   Heben sich die Fahnen, kommt gleich eine Böe. Im Sprung schiebt sie dich - von hinten weiter, von vorn
   kürzer.“ Dazu in der Welt ein Schild „Fahnen hoch? Gleich kommt Wind!“ vor der ersten Böe und die
   Bootsverleiherin am Steg (Frage 6): „Die Fahne zeigt den Wind. Weht sie zu dir hin: kurz warten!
   Oder nimm das Tretboot.“ Der Tipp steht in der Liste, nicht in der Leveldatei, und ändert keine
   Prüfsumme.
9. **Woran man den See erkennt** ([Wissensblatt](../wissen/2026-12-24-timmeler-meer.md)): moorbraunes
   Wasser (Frage 3), langes Hafenbecken mit Motorbooten unter blauer, grüner und weinroter Persenning,
   grüne Bogenlaternen und weiße Leitern, flaches Klinker-Hafenhaus mit roter Hütte und großem Baum,
   heller Sandstrand mit Hochsitz der Badeaufsicht, Bojenkette, Fontäne und Badeinsel, die Landzunge am
   Hundestrand mit dem Gittermast der Stromleitung, erfundene Ferienhäuser mit roten und orangen Dächern
   und eigenem Steg (Frage 4), Schilf am Naturschutzgebiet. Hinten flache Wiesen, Windparks, weiße
   Wohnwagen. Bojen und Fontäne tragen nicht (Frage 5). Keine Namen von Campingplatz, Lokal, Verleih
   oder Booten; die Torftjalk kommt nicht vor (Frage 7: freigegeben als namenloses Schiff im Hintergrund,
   aus Zeitgründen noch nicht gezeichnet).

## Begründung

- **Fair heißt: vorher sehen.** Segler erkennen eine Böe an dunklen Flecken auf dem Wasser und an Booten,
  die sich neigen. Das Spiel zeigt dasselbe, mit mehreren Zeichen zugleich, damit es auch nebenbei
  auffällt. Eine Sekunde reicht, um stehen zu bleiben oder loszulaufen.
- **Nur in der Luft.** Am Boden geschoben zu werden hieße, dass Stehen auf einem Steg gefährlich wird.
  Das wäre „Dark Souls“, nicht Mario.
- **Nach der Uhr statt zufällig.** Ein Kind lernt den Takt wie bei Klappbrücke und Riesenrad. Geladene
  Stände, Bot-Wege und das Spiel zu zweit bleiben bildgenau, weil der Wind nichts speichert.
- **Nicht auf Bälle.** Sonst läge ein Ball nach jeder Böe woanders, und ob Platin geht, hinge vom Takt ab.
- **Schieben als Versatz, nicht als Geschwindigkeit.** Der Wind setzt den Wolf in der Luft ein Stück
  weiter, so wie Kahn und Kutter ihre Mitfahrer mitnehmen. Die eigene Geschwindigkeit bleibt, wie sie
  war: Lässt man los, bremst der Wolf wie sonst, und nach der Böe fliegt er nicht weiter.

## Verworfen

- **Wind auch am Boden.** Siehe oben.
- **Wind ohne Ankündigung oder mit Zufall.** Nicht fair, nicht prüfbar.
- **Tretboot selbst treten.** Eine zweite neue Idee im selben Level (Frage 2).
- **Dümpelnde Boote.** Ein Boot, das sich bewegt, aber anders als sein Bild, lässt den Wolf neben dem
  Deck stehen. Die festen Boote liegen still; bewegt werden nur Tretboot und Jolle.

## Folgen

- Die Bestwege von Level 1 bis 5 laufen unverändert (GLEICH); ein Level ohne `WINDE` spürt nichts.
- `schiffSchritt` nimmt ein Tempo als letzten Parameter; ohne Angabe ist es das alte.
- Der Schnitt der Kulissenbögen kann Nachbarflächen ausblenden (`NUR_EIGENES` in `regeln-kulisse.mjs`),
  bisher nur auf dem Vogelbogen.
- Offen: die Kirche von Timmel im Hintergrund (Aussehen erst an Bildern prüfen), die Torftjalk, Schilf,
  das sich in der Böe neigt.
