# Gegner, die sich entscheiden — und wie sie ins Zappeln geraten

*16.12.2026 — aus dem Fuchs-Patrouillenfehler im Fehntjer-Wölfe-Spiel*

## Der Befund

Gemeldet: „es kommt vor, dass die Gegner fest an einer Stelle bleiben und
sich unfassbar schnell einfach links und rechts bewegen."

Nachgestellt zwischen zwei drei Kacheln hohen Wänden: Der Fuchs bewegte
sich **15 Punkte** und drehte sich dabei **jedes Bild** um — bei 60 Bildern
je Sekunde also sechzig Kehrtwenden. Das Bild steht still, die Figur
flackert.

## Die Ursache: eine Abfrage, die die Absicht nicht kennt

```js
if (fk.blocked.left || fk.blocked.right) { ... umkehren ... }
```

Diese Zeile fragt, **ob** etwas im Weg ist — nicht, ob es in der
Laufrichtung im Weg ist. Zwischen zwei Hindernissen ist immer eine der
beiden Seiten blockiert. Also:

1. Fuchs läuft nach rechts, stößt an → `blocked.right` → kehrt um.
2. Nächstes Bild: Er läuft nach links, berührt aber **noch immer** die
   rechte Wand → `blocked.right` ist weiterhin wahr → kehrt um.
3. Zurück zu 1.

Die Bedingung war nie erfüllt *worden*, sie war einfach dauerhaft wahr.

**Die Regel daraus:** Eine Zustandsabfrage, die eine Entscheidung
auslöst, muss die Absicht kennen, über die sie entscheidet. `blocked`
allein ist kein Grund umzukehren — `blocked in Laufrichtung` ist einer.

## Warum ein Richtungsfix allein nicht reicht

Mit `richtung > 0 ? blocked.right : blocked.left` fiel das Zappeln von 60
auf **2,91** Kehrtwenden je Sekunde. Besser, aber immer noch nervös: Die
Lage selbst gibt in beide Richtungen einen Grund her, und der Fuchs
pendelt nun eben im Takt der Physik statt im Takt der Bilder.

Zwei Netze dahinter haben es gelöst:

**Eine Kehrt-Sperre.** Wer gerade gekehrt hat, kehrt 0,35 s nicht wieder.
Das deckelt die Frequenz hart.

**Eine Klemm-Erkennung.** Wer zweimal kehrt, ohne dazwischen eine halbe
Körperbreite voranzukommen, *steckt fest* — und bleibt dann 1,2 s stehen,
statt gegen die Wand weiterzurudern. Danach versucht er es neu.

Gemessen in derselben Klemme: **0,80** Kehrtwenden je Sekunde, 83 % der
Zeit stehend. Und bei den acht freien Füchsen im Level ändert sich
nichts — alle laufen 1,7 bis 14,3 Kacheln in 11 Sekunden, keiner steht
länger als ein Drittel der Zeit.

## Was das über Zustandsmaschinen sagt

Ein Gegner, der jedes Bild neu entscheidet, braucht **Hysterese**. Ohne
sie ist jede Entscheidung so instabil wie die Lage, aus der sie stammt —
und eine Lage, die zwei Gründe gleichzeitig hergibt, erzeugt dann
Flackern statt Verhalten.

Drei Mittel, in dieser Reihenfolge:

1. **Die Abfrage schärfen**, bis sie nur noch das meint, was gemeint ist.
2. **Eine Sperre**, damit dieselbe Entscheidung nicht sofort wieder fällt.
3. **Einen Zustand für „geht nicht"**, damit die Figur aufhören darf, es
   zu versuchen. Stillstand ist ein gültiges Verhalten; Rudern nicht.

## Was das über Messen sagt

Im ruhigen Level feuerte der Fehler **einmal in 2293 Fuchs-Bildern**. Wer
nur zuschaut, sieht ihn nie. Gefunden wurde er, indem die alte und die
neue Bedingung Bild für Bild **nebeneinander** gezählt wurden — und
bewiesen wurde er erst, als die Klemme absichtlich hergestellt war.

**Einen seltenen Fehler stellt man her, statt auf ihn zu warten.**

## Wer in derselben Gruppe steht, muss überall unterschieden werden

Füchse und Keiler liegen mit Absicht in derselben Physikgruppe: Damit
gelten Patrouille, Schwerkraft und Kollision für beide, und es gibt
keinen zweiten Satz derselben Logik. Der Preis steht im Kleingedruckten —
**jede** Stelle, die sie unterscheidet, muss es auch wirklich tun.

Zweimal ging das schief, beim zweiten Mal sichtbar im Spiel: Der Jubel
nach einem Treffer lief über alle Gegner der Gruppe. Ein Keiler in der
Nähe bekam damit `fuchs-freut` und wurde nach dem Jubel auf `fuchs`
zurückgesetzt — aus dem Torwart wurde dauerhaft ein Fuchs. Der Spieler
sah genau das: *„der animationswechsel beim keiler passt nicht, dann
erscheint der fuchs?"*

Die Ursache war nicht die eine vergessene Abfrage, sondern dass **acht
Stellen im Verhaltenscode ihre Bildnamen selbst kannten**. Eine davon
falsch zu haben, ist keine Frage der Sorgfalt, sondern der Zeit.

Jetzt steht einmal eine Artentabelle da — welche Bilder eine Art hat und
wie breit ihr Körper ist —, und der Verhaltenscode fragt sie. Dem Keiler
**fehlt** dort ein Jubelbild, absichtlich: Ein Torwart hat keines, und
eines zu erfinden wäre der falsche Weg herum. Wer keines hat, jubelt
eben nicht — und das steht als Bedingung im Code, nicht als Kommentar.

**Regel: Wenn zwei Arten sich eine Logik teilen, gehört der Unterschied
an eine Stelle, nicht an jede.**

## Zwanzigmal dasselbe ist kein Befund, sondern eine Schleife

Beim Zusehen fiel sofort auf, was in keiner meiner Zahlen stand: Der Bot
scheiterte „perfekt an der immer gleichen Stelle" — zwanzigmal derselbe
Anlauf, derselbe Absprung, derselbe Tod.

Mein Bericht nannte das einen Befund über das Level. Er war keiner. Er
war ein Befund über einen Bot ohne Gedächtnis: Er kam an die Kante, traf
dieselbe Entscheidung und wusste beim nächsten Mal nichts davon.

Die Abhilfe ist **kein Zufall**. Zufall probiert beliebig oft dasselbe
und merkt es nicht einmal. Was hilft, ist ein **Stellenbuch**: je
Absprungstelle eine feste, aufgezählte Liste von Varianten — später
abspringen, länger halten, kürzer halten, früher abspringen — und die
Notiz, welche davon schon dran war und was herauskam. Erst alles einmal
probieren, dann das Beste nehmen.

Zwei Dinge daran sind wichtiger, als sie aussehen:

- **Die Stelle des Scheiterns ist nicht die Stelle der Entscheidung.** Er
  stirbt bei 40,3, aber entschieden hat er bei 35,5. Wer den Todesort ins
  Buch schreibt, lernt über eine Stelle, an der es nichts zu entscheiden
  gab.
- **Das Buch muss den Tod überleben.** Lernt er je Leben neu, macht er an
  derselben Kante wieder denselben Fehler — nur mit mehr Aufwand.

Gemessen: Bei Kachel 178 probierte er jede der sieben Varianten einmal,
sechs scheiterten, dann traf er „kürzer halten" und nutzte sie sechzehnmal
mit sechzehn Erfolgen. Das weiteste Vorankommen stieg von Kachel 66 auf
185, und der Kanal bei 40 kam in den Todesorten gar nicht mehr vor.
