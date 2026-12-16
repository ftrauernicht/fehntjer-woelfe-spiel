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

## Eine Messreihe, die weiterlernt, misst den Lernenden

Der Bot probiert fuenf Haltedauern durch, acht Versuche je Stellung, und
meldet am Ende, wie breit das Fenster war. Das Stellenbuch wurde dabei
zwischen den Stellungen nicht geleert — Reihe 5 lief also mit allem, was die
Reihen 1 bis 4 gelernt hatten.

Aufgefallen ist es an einer Zahl, die nicht sein kann: Der Bot ohne
Reaktionszeit und ohne Zittern war **schlechter** als der mit. Eine Maschine
darf nicht hinter einem Menschen liegen, also stimmte etwas an der Messung
nicht.

Die Gegenprobe dazu ist billig und eindeutig: **dieselbe Achse vorwaerts und
rueckwaerts fahren.** Haengt das Ergebnis an der Schraube, kommt zweimal
dasselbe heraus. Haengt es an der Reihenfolge, gewinnen beide Male die
spaeten Reihen. Bei Kachel 183, Haltedauer 0,18 s:

| | aufsteigend | absteigend |
|---|---|---|
| Buch mitgeschleppt | 25 % | 50 % |
| Buch je Versuch geleert | 88 % | 63 % |

Ueberraschend war die Richtung: Das mitgeschleppte Buch macht die spaeteren
Reihen **schlechter**. Eine Stelle wird naemlich nur nach ihrer Kachel
gefuehrt, nicht nach der Stellung, unter der probiert wurde. Was unter einer
aussichtslosen Stellung als „alles probiert, nichts klappt" eingetragen
wurde, gilt dann auch fuer die naechste, brauchbare — und dort faengt er
nicht mehr bei der einfachen Variante an, sondern reihum bei irgendeiner.

Daraus wurde eine ausdrueckliche Lernregel je Messung:

- `je-versuch` — vor jedem Versuch leer. **So misst man die Stelle.** Standard.
- `je-stellung` — die acht Versuche einer Stellung lernen voneinander. So
  misst man, wie schnell er lernt.
- `durchgehend` — nie geleert. So spielt er im Betrieb, aber so darf man
  keine Achse vermessen.

Und: Eine Messreihe haelt jetzt **alle vier** Schrauben fest, nicht nur zwei.
Eine Zahl ohne die Bedingungen, unter denen sie entstand, ist stumm.

## Die Reaktionszeit ist keine Begabung, sondern eine Breite in Kacheln

Bei Kachel 183 liegt ein 0,77 Kacheln breites Trittchen. Was es verlangt,
laesst sich ausrechnen, sobald man die Reaktionszeit als Schraube hat
(Haltedauer 0,22 s, kein Zittern, Buch je Versuch geleert, je 8 Versuche):

| Reaktion | 0,00 | 0,04 | 0,08 | 0,12 | 0,16 | 0,20 | 0,24 | 0,28 |
|---|---|---|---|---|---|---|---|---|
| geschafft | 63 % | 100 % | 100 % | 100 % | 100 % | 38 % | **0 %** | **0 %** |

Die Spur sagt, warum es **drei verschiedene** Tode sind:

- **Reaktion 0** springt zu frueh an und fliegt ueber das Trittchen hinweg
  (Zeile 11,1 ueber einem Tritt auf Zeile 12,43). Er landet in der Luecke
  dahinter und kommt bis 185,53 — 0,47 Kacheln vor dem Ufer.
- **0,04 bis 0,16 s** setzt auf dem Trittchen auf, springt von dort ab,
  landet bei 189 auf dem Ufer und laeuft bis 214 weiter.
- **0,28 s** setzt ebenfalls auf, reagiert aber nicht mehr — und laeuft
  hinten herunter.

Der letzte Fall ist der lehrreiche. Bei vollem Tempo, rund 9 Kacheln je
Sekunde, steht man auf 0,77 Kacheln **etwa 0,085 Sekunden**. Eine
Reaktionszeit von 0,24 s ist laenger als die gesamte Standzeit. Darum 0 von
40 — das ist nicht „sehr schwer", das ist mechanisch unmoeglich. Menschliche
Reaktionszeiten liegen bei 0,2 bis 0,3 s.

**Breite eines Tritts geteilt durch Anlauftempo ist eine Zeit, und die muss
groesser sein als die Reaktionszeit des Spielers** — aber nur, wenn man auf
dem Tritt tatsaechlich aufsetzen und von dort abspringen MUSS. Bei Kachel 183
war genau das nicht der Fall, siehe den Nachtrag unten. Die Rechnung gilt
also fuer Tritte, an denen kein Weg vorbeifuehrt:

| Trittbreite | Standzeit bei 9 Kacheln/s |
|---|---|
| 0,77 Kacheln | 0,085 s — unmoeglich |
| 1,5 Kacheln | 0,17 s — nur fuer Geuebte |
| 2,7 Kacheln | 0,30 s — fuer jeden |

## Zittern allein entscheidet nichts

Dieselbe Stelle, dieselbe Haltedauer, nur das Zittern verstellt: 63 %, 63 %,
88 %, 50 %, 88 % — ohne Trend. Von den beiden Koennens-Schrauben traegt also
nur eine. Wer „Koennen" messen will und beide zusammen verstellt, erfaehrt
nicht, welche gewirkt hat.


## Nachtrag: Die Rechnung oben war richtig und die Folgerung falsch

Frank hat gefragt, warum er selbst ueber die Luecke kam und der Bot nicht —
und wer eigentlich empfohlen habe, das Level zu aendern. Beides zu Recht. Die
Empfehlung kam von mir, und sie war falsch.

Nachgemessen mit einer **festen Tastenfolge**, bei der der Bot nichts
entscheidet:

```
148 .. 178      Zeile 13      fester Boden, endet bei 178
   Luecke 2,50
180.5 .. 182.46 Zeile 13.17   Zwischentritt, 1,96 breit
   Luecke 0,54
183 .. 183.77   Zeile 12.43   das Trittchen, 0,77 breit, HOEHER
   Luecke 2,23
186 .. 214      Zeile 13      Ufer
```

Ein Sprung bringt auf den Zwischentritt. Dort laeuft man gegen die **Seite**
des hoeher liegenden Trittchens und **bleibt stehen** — acht Sekunden lang
mit gehaltener Rechts-Taste gemessen, er rutscht nicht. Aus diesem Stand
kommt der zweite Sprung **jederzeit** durch: bei 1,5 s, bei 3 s und noch bei
6 s Wartezeit landet er bei 186 auf dem Ufer, ueber das Trittchen hinweg,
ohne es zu beruehren.

Der Spielraum des zweiten Drucks ist nicht 85 Millisekunden. Er ist
unbegrenzt. Das Trittchen muss man gar nicht betreten.

### Drei Gruende, warum der Bot trotzdem starb

1. **Das Spiel hat einen Sprungpuffer von 0,12 s und 0,10 s Kojotenzeit.**
   Wer kurz *vor* dem Aufsetzen drueckt, springt beim Aufsetzen. Der Bot
   drueckt erst, wenn er sich schon stehen *sieht* — und verschenkt beides.
2. **Die Reaktionszeit verzoegert bei ihm auch die Entfernung zum Abgrund.**
   Deshalb hebt sie frueheres Festlegen genau wieder auf: Absprung drei
   Kacheln vorher half bei Reaktion 0,28 s kein einziges Mal (0 von 48).
3. **Anstossen kommt in seinem Vorrat nicht vor.** Gegen eine Stufe laufen,
   stehenbleiben, in Ruhe springen — diese Moeglichkeit hat er nicht.

### Was daraus folgt

**Jedes „UNMOEGLICH" des Bots heisst nur „unmoeglich fuer einen reinen
Reagierer ohne Anstossen".** Als Aussage ueber das Level taugt es erst, wenn
auch eine feste Tastenfolge scheitert. Dafuer gibt es jetzt
`werkzeug/stelle-pruefen.mjs`: es spielt Tastenfolgen ab und misst den
Spielraum je Druck in Millisekunden.

Umgekehrt bleibt ein Botbefund sofort brauchbar, wenn er lautet **„hier ist
der naheliegende Weg der schlechtere"** — das trifft Menschen genauso.

**Eine Wand spuert man, man sieht sie nicht.** Bodenkontakt und Anstossen
duerfen nicht durch die Reaktionszeit laufen; Reaktionszeit gilt fuer das,
was man erst erkennen muss. Beim Menschen ist der naive Weg hier der
richtige — stumpf nach rechts laufen, anstossen, springen. Genau den hatte
der Bot nicht.

## Was der Bot aus dem Anstossen gelernt hat — und was dabei auffiel

Eingebaut wurden drei Dinge, alle aus Messungen abgeleitet:

- **Anstossen** — zwei Varianten, die an einer Kante bewusst *nicht* springen,
  sondern drauflaufen. Trifft er auf die Seite des naechsten Tritts, greift
  der vorhandene Wand-Zweig und er springt aus dem Stand.
- **Puffern** — zwei Varianten, die die Sprungtaste im Flug gedrueckt halten.
  Die 0,12 s Sprungpuffer feuern den naechsten Sprung dann beim Aufsetzen.
- **Kontakt ohne Verzoegerung** — `amBoden` und `wand` laufen nicht mehr durch
  die Reaktionszeit.

### Die groesste Wirkung hatte die kleinste Aenderung

Gegenprobe bei Kachel 183, nur Variante 0 (die neuen Varianten kommen dabei
gar nicht vor, es wirkt also allein der Kontakt):

| Koennen | vorher | nachher |
|---|---|---|
| Maschine (0) | 63 % | 71 % |
| Geuebt (0,08) | 100 % | 88 % |
| Normal (0,16) | 100 % | 67 % |
| **Anfaenger (0,28)** | **0 %** | **63 %** |

Mit verzoegertem `amBoden` wusste ein langsamer Bot nicht, dass er aufgesetzt
hat — auf einem 0,77 Kacheln schmalen Tritt steht man keine 0,28 Sekunden, er
lief also hinten herunter, ohne je gesprungen zu sein. **Reaktionszeit darf
auf die Welt wirken, nicht auf den eigenen Zustand.**

Dass Geuebt und Normal dabei von 100 % auf 88 % und 67 % fallen, gehoert zur
Wahrheit dazu: Der alte Fehler hat ihnen genutzt. Ein stehengebliebenes
`amBoden` liess kurz nach dem Absprung ein zweites Mal `springen()` greifen
und verlaengerte so den Sprung. Die 100 % waren teilweise ein Nebeneffekt des
Fehlers. Einheitliche 63–88 % ueber alle Stufen sind das ehrlichere Bild.

## Ein Tod gehoert dorthin verbucht, wo er passiert ist

Der Lauf ueber das ganze Level zeigte dann etwas Schlimmeres. Der Bericht
nannte als gelernte Stelle **nur Kachel 2** — die Startkachel —, obwohl er bei
15,9 und 57,7 gestorben war.

Die Buchung stand unter dem Ausstieg `if (!l.lebt) return` und konnte deshalb
nie greifen. Verbucht wurde ausschliesslich das *Versetzen*, und das geschieht
am Anfang eines Versuchs.

**Warum es so lange unbemerkt blieb:** Alle meine Messungen begannen direkt an
der Huerde. Startkachel und Entscheidungskachel waren dieselbe, das Buch sah
also richtig aus. Jedes frühere „er lernt an Kachel 178" heisst in Wahrheit
nur „er lernt an seiner Startkachel".

Berichtigt verbucht er einmal je Tod, an der Kachel des offenen Sprungs oder
der letzten Bodenkachel; Versetzen ist kein Fehlschlag mehr. Danach nennt das
Buch die Kacheln 14, 19, 55, 60, 139 und 177 — und liefert zum ersten Mal
einen brauchbaren Befund:

| Kachel | was traegt | was nicht |
|---|---|---|
| 14 (Reaktion 0,16) | „Tritt auslassen" 1/1, „auslassen, lang" 1/1 | alle fuenf Zeitvarianten 0/1 |
| 19 (Reaktion 0) | spaeter abspringen, laenger halten, Tritt auslassen, auslassen lang | wie gehabt, kuerzer halten, frueher abspringen |

Zweimal dasselbe Muster wie beim Kanal bei 40: **ein Tritt, der aussieht wie
der Weg, aber keiner ist.** Das findet der Bot jetzt selbst, weil die
Varianten auch das Ziel verstellen und nicht nur den Zeitpunkt — und dieser
Befundtyp gilt fuer Menschen genauso.

**Eine Messreihe am Hindernis verdeckt Fehler, die ein Lauf von vorn
aufdeckt.** Beides braucht es.

## Erst nachsehen, wo er haengt, dann messen

Der Bot kommt im vollen Lauf bis **57 bis 61** und nicht weiter — mit Reaktion
0,16 stirbt er bei 57,2, mit Reaktion 0 erreicht er 61,3. Ein frueherer
300-Sekunden-Lauf endete bei 60,8, also an derselben Stelle.

Bei Kachel 183 kommt er im normalen Lauf nie an. Ich habe trotzdem Stunden
dort gemessen, weil die Stelle in einer *Einzelmessung* auffiel. Die
Reihenfolge war falsch herum.
