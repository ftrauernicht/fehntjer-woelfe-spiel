# 0073 — Der Rückstoß eines Treffers endet an der Kante

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/logik/welt.ts` (`grundUnter`, `rueckstossAnDerKante`), `src/spiel/szene-probe.ts`
  (`bewegen`), `src/logik/werte.ts` (Kommentare), `werkzeug/rueckstoss-pruefen.mjs`, `.github/workflows/ci.yml`
- **Ändert:** [0018](0018-baelle-sind-hindernisse.md), Abschnitt „Ein Treffer muss weh tun“: der Satz
  „Wer getroffen wird, fliegt ins Wasser“. Fünf Punkte, Karte und Taumeln aus 0018 und
  [0020](0020-gegner-schlagen-lohnt-sich.md) bleiben.

## Kontext

In der zweiten Testrunde scheiterten drei von vier Testpersonen in Level 1 („Durchs Fehn“) in den
ersten fünfzehn Sekunden, und immer auf dieselbe Art. Der Wolf springt über den ersten Kanal und
landet am Ufer, kurz hinter der Kante. Der erste Fuchs steht oben auf der Moortreppe; sein Ball
rollt die Stufen herunter und trifft. Der Stoß wirft den Wolf zurück ins Wasser: „Aus!“, zurück an
den Start, die Karte ist verbraucht. Ein Kind von acht Jahren kam in zehn Versuchen nie vorbei.

Das war so gebaut. 0018 hob den Rückstoß von 260 auf 520 an, damit ein Treffer am Wassersaum ins
Aus schickt, und stellte die Füchse so, dass ihre Bälle uferwärts rollen. Für Kinder, die gerade
den ersten Sprung geschafft haben, ist das zu viel: Sie stehen nach der Landung, schauen, und dann
liegen sie im Wasser, ohne zu wissen, was sie anders machen sollten.

Gemessen mit einer festen Tastenfolge (Startwert 7, vom Levelanfang): Landung bei Kachel 24,18,
stehen bleiben, Treffer in Bild 273, im Wasser in Bild 285. Von 24 Varianten der Landung (früher
oder später loslassen, kurz auf dem Pfahl warten) endeten vorher 12 im Wasser, alle nach einem
einzigen Treffer.

Der Betreiber hat entschieden: nur den Rückstoß entschärfen. Level 1 bleibt Kachel für Kachel, wie
es ist, und die Regel gilt in allen Levels gleich.

## Entscheidung

**Solange der Wolf nach einem Treffer taumelt, trägt ihn der Stoß nicht von festem Grund über eine
Kante.** In jedem Bild der halben Sekunde Taumeln wird gefragt:

| | |
|---|---|
| getragen | Er steht, oder unter irgendeinem Teil seines Körpers liegt Grund. |
| Grund dort | Unter seiner Mitte nach diesem Bild liegt Grund, in beliebiger Tiefe. |

Ist er getragen und dort ist nichts, wird sein waagerechtes Tempo null. Er bleibt mit halbem Körper
auf dem Ufer stehen, auf dem Rand eines Pfahls oder einer Stufe über dem Wasser. Eine Stufe hinab
bleibt erlaubt, denn darunter liegt Grund. Abgrund ist nur, wo unten gar nichts ist: Wasser, ein
Loch, der Rand der Welt.

Was bleibt, wie es war:

- fünf Punkte weniger, eine gelbe Karte, nach der dritten Rot und zurück an die Fahne,
- eine halbe Sekunde Taumeln ohne Steuerung und ohne Tritt,
- der Stoß selbst: 520 zur Seite, 300 nach oben. Auf freiem Feld fliegt der Wolf so weit wie vorher
  (gemessen: 0,80 Kacheln vom Ufer zurück an die Kante, vorher wie nachher),
- ein Treffer mitten im Sprung über dem Wasser: Der Stoß trägt ihn, wohin er ihn trägt, auch zurück
  ans Ufer,
- ein Schubs vom Autoscooter (Gallimarkt): Er ist kein Treffer und wird nicht angehalten.

Die Regel liegt ohne Phaser in `src/logik/welt.ts`; die Szene fragt sie mit ihren festen Körpern
(`physics.world.staticBodies`). Sie rechnet nur Vergleiche, kein Zufall, keine Wanduhr, und bekommt
kein neues Feld im Spielstand.

## Verworfene Alternativen

**Schwächerer Rückstoß** (zurück auf 260). Am Ufer reicht schon wenig: Der Wolf steht bei 23,98 mit
dem halben Körper über dem Wasser, ein paar Bildpunkte genügen. Das Muster wäre seltener geworden,
nicht weg, und jeder Treffer im ganzen Spiel hätte sich anders angefühlt.

**Schonfrist nach der Landung.** Die Kinder blieben nach der Landung stehen. Der Ball kam ein bis
zwei Sekunden später, nach jeder kurzen Schonfrist. Eine lange Schonfrist hätte die Füchse an
jedem Ufer stumm gemacht.

**Den Fuchs versetzen oder den Ball umlenken.** Ausgeschlossen: Level 1 bleibt, wie es ist.

**Den Stoß in die sichere Richtung lenken.** Dort steht der Fuchs oder kommt der nächste Ball her.
Stehenbleiben ist lesbar; in die Gefahr hinein geschubst zu werden, nicht.

## Konsequenzen

**Am ersten Ufer gibt es kein „Aus!“ durch einen einzelnen Treffer mehr.** Wer stehen bleibt,
kassiert weiter Treffer: nach dreizehn Sekunden den dritten und den Platzverweis. Die Füchse
bedeuten also weiter etwas, nur das Wasser ist nach einem Treffer aus dem Spiel.

**Taumeln auf Klappe und Kahn bleibt gefährlich.** Eine halbe Sekunde ohne Steuerung auf einer
Klappe, die sich hebt, endet weiter im Wasser. Das ist die Mechanik, nicht der Stoß.

**Die Prüfung** `werkzeug/rueckstoss-pruefen.mjs` spielt die Stelle mit festen Tastenfolgen und
Bildnummern: Landung und Stehen (Treffer Bild 273, vorher Wasser in Bild 285), Treffer im
Aufkommen (Bild 268, vorher Wasser in Bild 282), Treffer mitten auf dem Ufer (der Stoß trägt weiter
0,8 Kacheln) und dreizehn Sekunden Stehen (drei Treffer, Rot). Auf dem alten Stand ist sie rot,
auf dem neuen grün. Sie läuft in der CI im Job „Bestweg probe“.

**Die gelernten Bestwege** aller sechs Level, je Durchkommer und Sammler, spielen nach der Änderung
bitgleich mit denselben Bildern, Punkten, Bällen und Endsummen wie vorher. In keinem davon stand
der Wolf bei einem Treffer an einer Kante; neu gelernt werden musste nichts. Der Sammler im Hafen
endet wie vorher bei Kachel 333 („fertig“), das ist älter als diese Änderung.

**Der Kommentar in `src/logik/level-probe.ts`** („Wer getroffen wird, fliegt ins Wasser“) ist
seitdem veraltet. Er bleibt stehen, weil Level 1 nicht angefasst wird; es gilt dieses ADR.
