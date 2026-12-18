# Ein Level vermessen, statt einen Bot gewinnen zu lassen

*Stand: 16.12.2026*

## Worum es geht

Gesucht ist nicht, ob ein Bot ein Level schafft, sondern **wo ein Level zu eng
oder zu lasch ist** — damit sich das naechste schneller bauen laesst. Das sind
zwei verschiedene Fragen, und die erste beantwortet die zweite nicht.

## Warum ein reagierender Bot dafuer untauglich ist

Ein Bot, der Entfernungen abliest und darauf reagiert, misst immer **sich
selbst**. Zweimal am selben Tag belegt:

| Stelle | Botbefund | gemessen mit fester Tastenfolge |
|---|---|---|
| Kachel 183 | 0 % — „unmoeglich" | Spielraum **unbegrenzt** |
| Kachel 52–70 | 13–38 %, Absprungabstand wirkungslos | **483 ms**, geht glatt |

Beide Male war der Befund nicht nur nutzlos, sondern **irrefuehrend**: Er hat
fast zu der Empfehlung gefuehrt, ein gesundes Level kaputtzuaendern.

Der Grund ist strukturell. Reaktionszeit wirkt beim Bot auch auf die
Entfernungsmessung, also hebt frueheres Festlegen sie genau wieder auf. Und der
menschliche Weg — stumpf weiterlaufen, an einer Stufe anstossen, in Ruhe
springen — kommt in seinem Vorrat nicht vor.

## Das Mass, das etwas aussagt

Abgespielt wird eine **feste Tastenfolge**; der Bot entscheidet nichts.
Gemessen wird, wie weit man den entscheidenden Druck verschieben darf, bevor
es bricht — und zwar das laengste **zusammenhaengende** Stueck. „200 ms mit 14
Loechern" ist kein Fenster, sondern ein Kamm.

| Spielraum | Urteil |
|---|---|
| unter 60 ms | SEHR ENG — Glueckssache, auch fuer Geuebte |
| 60–120 ms | ENG — fuer Geuebte, nicht fuer Gelegenheitsspieler |
| 120–400 ms | GUT — spuerbar, aber fair |
| ueber 400 ms | LASCH — niemand merkt, dass da eine Huerde war |

Menschliche Reaktionszeiten liegen bei 0,2 bis 0,3 s. Ein **geprobter** Sprung
ist aber keine Reaktion, sondern eine gelernte Folge — deshalb sind 100 ms
treffbar, 0,085 s Standzeit auf einem schmalen Tritt dagegen nicht.

## Generationen statt Zufall

Findet eine Generation nichts, kommt die naechste mit groesserem Vorrat:

| | Vorrat |
|---|---|
| 0 | nur laufen |
| 1–3 | ein, zwei, drei Spruenge |
| 4 | erst zurueck, dann Anlauf |
| 5 | anstossen und aus dem Stand springen |
| 6 | fragen — ein Modell schlaegt einen anderen ANSATZ vor |

Generation 6 lohnt genau dort, wo Rastern nicht mehr hilft: Die Generationen 0
bis 5 verstellen **Zeitpunkte**, und wenn alle scheitern, fehlt vermutlich ein
anderer **Ansatz** — ein Ball als Zwischenstufe, von oben kommen, ducken. Die
Frage traegt Gelaende, Spielregeln und die gescheiterten Versuche; die Antwort
sind Tastenfolgen in JSON.

## Fuenf Fehler, die ein Messwerkzeug unglaubwuerdig machen

Alle fuenf sind beim Bauen aufgetreten und waren von aussen nicht zu sehen —
das Werkzeug lieferte jedesmal **plausible Zahlen**.

1. **Ins Leere gesetzt.** `einsetzen()` setzte die Figur immer auf die
   Bodenzeile. Auf einem hoeheren Tritt stirbt sie damit im selben
   Augenblick. Gemessen wurde das Einsetzen, nicht die Stelle.
   → *Erst pruefen, ob der Startpunkt traegt* (`stand-pruefen.mjs`).
2. **Das Ziel hinter der naechsten Huerde.** „Lueckenende plus zwei Kacheln"
   lag teils schon hinter der folgenden Stufe. Gemessen wurde ein Sprung ueber
   zwei Huerden. → *Ziel ist sicheres Stehen auf dem naechsten Tritt.*
3. **Der Anlauf vor einer frueheren Luecke.** „Fuenf Kacheln vorher" kann
   jenseits der vorigen Luecke liegen; dann misst man die. → *Der Anlauf
   beginnt auf dem Tritt, an dem die Luecke selbst anfaengt.*
4. **Die Generation „gar nicht springen" fehlte.** Alle Folgen drueckten
   mindestens einmal. Bei einer Luecke, ueber die blosses Laufen traegt, wurde
   dadurch gemessen, **wann ein Sprung nicht stoert** — und „25 ms, sehr eng"
   gemeldet. → *Erst fragen, ob ueberhaupt eine Huerde da ist.*
5. **Der Zustand wanderte mit.** Weggetretene Baelle und verschobene Gegner
   blieben von Luecke zu Luecke stehen. Dieselbe Stelle ergab einmal „kein
   Sprung noetig" und einmal „25 ms, sehr eng" — beide Messungen richtig, ueber
   verschiedene Zustaende. → *Jede Luecke beginnt bei frischem Level.*

Daraus die Regel: **Ein Messwerkzeug muss sagen, WORAN ein Versuch scheitert,
nicht nur dass er scheitert.** Enden die Fehlschlaege schon vor der Luecke,
misst die Zahl etwas anderes — und das gehoert in die Ausgabe, nicht in die
Fussnote.

## Die Werkzeuge

| | |
|---|---|
| `werkzeug/level-bericht.mjs` | Der Bericht. `<szene> [von] [bis] [--sichtbar]` |
| `werkzeug/vorfuehren.mjs` | Die gefundenen Folgen in **Echtzeit** ansehen |
| `werkzeug/gelaende-lesen.mjs` | Tritte, Luecken und Hoehen eines Abschnitts |
| `werkzeug/stand-pruefen.mjs` | Traegt dieser Startpunkt? Kommt er vom Fleck? |
| `werkzeug/luecke-fragen.mjs` | Generation 6 — die Frage und ihre Auswertung |
| `werkzeug/mess-chrome.mjs` | Ein Fenster, das sich selbst wieder abraeumt |

Gemessen wird im Schnelllauf (die Probe taktet die Szene selbst, rund
siebenfach). Zum Zusehen taktet sie **nicht**, dann laeuft das Spiel mit
eigenem Bildtakt. Messen und Zusehen sind zwei Betriebsarten derselben Folge.

Geschrieben wird `probe/<szene>-abschnitte.json` — je Level eine Datei, damit
sich vergleichen laesst, ob eine Stelle nach einer Aenderung leichter oder
schwerer geworden ist.

## Nachgemessen: hilft das Gedächtnis, oder macht es nur „einfacher"?

Die Frage kam so gestellt, und sie ist die richtige: Ein Werkzeug schneller
zu machen ist kein Fortschritt, wenn die Aussage dabei dünner wird. Also
wurde derselbe Abschnitt zweimal gefahren, Lücke 0 bis 45, einmal mit und
einmal ohne Gedächtnis.

| | ohne Gedächtnis | mit Gedächtnis |
|---|---|---|
| Gesamtzeit | 66 s | **48 s** |
| Lücke 15–16,3 | 28 s | 20 s |
| Lücke 17,07–18,6 | 26 s | 19 s |
| Urteile | LASCH, GUT, 4× keine Hürde | **identisch** |

**27 Prozent schneller, und keine Aussage verändert.** Mehr als 27 Prozent
sind auch nicht zu holen, und das ist der Teil, der vorher nicht klar war:
Eine Lücke kostet zwei Dinge. Das *Finden* einer tragenden Tastenfolge sind
34 Versuche. Das *Ausmessen* des Spielraums darum herum sind 85, immer.
Das Gedächtnis spart nur das Finden — also 34 von 119 Versuchen, und genau
diese 29 Prozent kommen auch heraus. Wer das Ausmessen mitspart, bekommt
einen Bericht, der „geht noch" sagt und keine Zahl nennt; schneller, aber
leer.

**27 Prozent allein würden den Einbau nicht rechtfertigen.** Was ihn
rechtfertigt, ist der zweite Nutzen, und der wurde eigens geprüft: Ein
Tritt des Levels wurde um eine Kachel nach rechts versetzt, aus Lücke
15–16,3 wurde damit 15–17,3. Der Bericht sagte von selbst:

```
Luecke 15-17.3 (2.3) ... GEAENDERT (alte Folge faellt durch) - suche neu ...
   >>> VERAENDERT: alte Folge faellt durch - hier wurde etwas geaendert
```

Das ist die Betriebsart, um die es geht: nach einer Leveländerung sagt das
Werkzeug, **welche Lücke** die Änderung getroffen hat, statt eine zweite
Tabelle zum Selbstvergleichen hinzulegen. Danach wurde die Änderung wieder
zurückgenommen.

## Die Messung rauscht, und zwar um genau einen Rasterschritt

Beim Vergleich fiel etwas auf, das nichts mit dem Gedächtnis zu tun hat:
Dieselbe Tastenfolge, dasselbe Raster, zwei Läufe — 283 ms und 292 ms. Der
Unterschied ist 9 ms, und ein Rasterschritt sind 1/120 s = 8,3 ms. Die
Physik liefert also bei gleicher Eingabe nicht jedes Mal dasselbe.

Deutlicher noch bei Lücke 15–16,3, über vier Läufe: **567, 500, 550, 450 ms.**
Das sind ±12 Prozent.

Für eine Kategorie ist das belanglos — 450 und 567 ms sind beide LASCH. Für
die Bauentscheidung auch: „diese Lücke ist zu großzügig" steht so oder so
fest. Aber es hat eine Folge, die man kennen muss:

> **Ein Spielraum in der Größe eines Rasterschritts ist keine Zahl, sondern
> die Auskunft „unterhalb der Auflösung".**

Lücke 264,77–267 kam im Gesamtbericht mit 0 ms heraus, bei der Nachmessung
mit 8 ms — beides heißt dasselbe: Von 85 gerasterten Absprungzeitpunkten
trägt genau einer, und das Raster kann nicht feiner sagen, wie schmal das
Fenster wirklich ist. Für so eine Stelle braucht es ein eigenes, feineres
Raster, bevor man „SEHR ENG" als Messwert ausgibt und nicht nur als
Verdachtsmeldung.

### Nachtrag 18.12.2026: Es war nicht die Physik

Die Physik rauscht nicht. Das Rauschen kam aus dem Messaufbau, und zwar aus
zwei Stellen:

1. **Doppeltakt** (gefunden am 17.12.): Während die Messung die Szene selbst
   schaltete, schaltete die Browserschleife sie zusätzlich. Behoben, indem die
   Schleife während eines Messlaufs schläft.
2. **Ein verirrter Browserschritt beim Einsetzen** (gefunden am 18.12.):
   `einsetzen()` weckte die Schleife als „Notbremse", und Phasers `wake()`
   rechnet dabei *sofort* einen Schritt mit echter Browserzeit (11–13 ms statt
   16,67). Jeder Messlauf begann so mit einem Bild unbestimmter Länge. Die
   Physik des Wolfs war danach bitgleich, aber Uhr, Kahn und Klappe liefen um
   Millisekunden versetzt — und bei einem Sprung, der auf ein Bild genau sitzen
   muss, entscheidet das.

Gefunden hat beides die Gleichlauf-Prüfung (`werkzeug/gleichlauf-pruefen.mjs`),
die eine Prüfsumme über die ganze Welt vergleicht, nicht nur die Weite.

| Messung | vorher | nachher (3 parallele Läufe) |
|---|---|---|
| Lücke 264,77–267 | 0 / 8 / 0 / 8 ms, 1 Sprung, SEHR ENG, „Plateau 1 von 4" | **458 / 458 / 458 ms, 2 Sprünge, LASCH** |
| Gleichlauf ab Kachel 2, 60 s, verwundbar | — | angekündigt: 3/3 bitgleich; alter Weg: ungleich ab 1 s, Weite 29,72 / 29,57 / 29,72 |
| Gleichlauf ab Kachel 114, mit 2 Treffern | — | 3/3 bitgleich |

Was daraus folgt:

- **Die einzelnen, nie benachbarten Treffer bei 264,77 waren Rauschen.** Mit
  einem Sprung kommt man dort überhaupt nicht hinüber; mit zwei Sprüngen
  (über den Pfahl) bequem. Das Urteil „SEHR ENG" war falsch, nicht nur ungenau.
- **Vereinzelte Treffer in einem Raster sind ein Warnzeichen.** Liegen die
  Treffer nicht zusammen, misst man vermutlich den Messaufbau, nicht die Stelle.
- Die Aussage oben, „Ein Spielraum in der Größe eines Rasterschritts ist keine
  Zahl", bleibt richtig. Ihre Begründung (rauschende Physik) war falsch.
- Alle Urteile des Gesamtberichts vom 16.12. sind darum nachzumessen.

### Was „Plateau 1 von 4" bedeutet

Mit der Plateau-Wahl nachgemessen, meldete Lücke 264,77–267:

```
[Gen 1: 34 Folgen] (Plateau 1 von 4 Treffern) ... 8 ms - SEHR ENG (+5 ausserhalb)
```

Vier von 34 Absprungzeiten tragen — aber **keine zwei benachbart**. Im
feinen Raster dasselbe Bild: sechs tragende Zeitpunkte, alle einzeln, bei
8,3 ms Abstand. Die Berichtigung half hier also nicht, weil es nichts zu
finden gab: Es gibt kein Plateau.

Und genau das ist die Aussage. Ein schmales *Fenster* wäre ein
zusammenhängendes Stück — eng, aber treffbar, wenn man es kennt. Verstreute
Einzelpunkte bei gleichzeitig ±1 Rasterschritt Rauschen sind etwas anderes:
**An dieser Stelle entscheidet nicht das Timing, sondern der Zufall.** Das
ist für einen Spieler die schlimmste Sorte Schwierigkeit, weil Üben nicht
hilft.

Offen bleibt, ob ein *anderer Ansatz* die Stelle entschärft — zwei Sprünge
statt einem, oder erst zurück für Anlauf. Das ist nicht nebenbei zu messen,
und zwar aus einem Grund, der schon einmal zu einer falschen Zahl geführt
hat: Wer an einen bereits gelungenen Versuch einen zweiten Tastendruck
anhängt, misst, *wann ein Druck nicht schadet* — der Wolf ist längst
angekommen. Ein zweiter Sprung muss den ersten ERSETZEN, nicht ergänzen.
Solange das nicht gebaut ist, gilt für diese Stelle: Verdacht, kein Urteil.

## Spielraum für Menschen (A6, 18.12.2026)

Der Lückenbericht misst **eine feste Folge** — immer rechts, Sprung 0,22 s
gehalten, nur der letzte Druck wird verschoben. Der Lerner findet andere
Lösungen und drückt dabei aufs Bild genau. `werkzeug/spielraum.mjs` fragt für
jede Stelle und mehrere Lösungen des Archivs: Wie viel Ungenauigkeit verträgt
das? Ergebnis in `probe/probe-spielraum.json`, gelesen vom Lernbericht.

### Erst nachweisen, dass dasselbe gemessen wird

Bevor eine Zahl über den Lerner etwas sagt, muss das Verfahren an der Folge des
Lückenberichts dasselbe ergeben wie der Lückenbericht. Dafür misst die
**Methodenprobe** genau dessen Folge mit dem Fenster von A6 — und ein
**Nachbau** rechnet sogar seine eigene Rechnung nach (1/120-s-Raster, längstes
Stück irgendwo). Stand nach dem dritten Anlauf: **28 von 29 Lücken gleiche
Kategorie**. Der Nachbau trifft seine Millisekunden genau oder bis auf ±17 ms —
bis auf 73,77–76 (458 statt 417 ms, beides LASCH). Das liegt im Kanal mit Kahn
und Klappe, an denen nach dem Lückenbericht (10:57) noch gearbeitet wurde
(Klappe auf den Bohlen, Pfahl aus dem Fahrweg, 11:46–11:51) — vermutlich ist
das die Ursache, nachgeprüft ist es nicht.

Drei Dinge mussten dafür gefunden werden, jedes hätte eine Kategorie gekippt:

1. **Ein Druck vor dem Einsetzen ist kein früher Sprung, sondern gar keiner.**
   Bei 146,13 und 271,96 setzt der Lückenbericht den Wolf 0,7 bzw. 1,6 Kacheln
   vor der Lücke ein und drückt nach 0,3 s. 0,35 s früher liegt *vor* dem
   Einsetzen: `botDrehbuch` sortiert den Druck vor „rechts ab 0", es wird nicht
   gesprungen, der Versuch zählt als Fehlschlag. Sein Fenster ist dort also
   **am Einsetzen abgeschnitten** — das wahre Fenster ist mindestens so breit,
   wie breit, kann die Folge nicht sagen. A6 hatte solche unmöglichen
   Verschiebungen erst als „offen" gezählt und kam auf LASCH statt GUT. Jetzt
   zählen sie wie dort als nicht durch und werden vermerkt.
2. **Die Haltedauer springt mit dem Raster.** Der Lückenbericht verschiebt in
   1/120 s, das Spiel rechnet in 1/60 s. Das Loslassen (+0,22 s, auf drei
   Stellen gerundet) fällt dabei mal auf das 13., mal auf das 14. Bild. Eine
   Probe, die die Folge mit einer eigenen Rundung in Bilder übersetzt, misst
   einen *anderen* Sprung. Die Methodenprobe übersetzt darum genau so wie
   `botDrehbuch` (`drehbuchMasken`).
3. **Das längste Stück muss nicht den eigenen Druck enthalten.** Bei
   143,27–145 meldet der Lückenbericht GUT 183 ms, und der Nachbau bestätigt
   das — aber dieses Stück liegt *neben* seinem Druck (17 tragende Zeitpunkte
   außerhalb). Um den Druck selbst herum trägt es nur −6…0 Bilder = ENG 100 ms.
   Das ist die eine verbleibende Abweichung, und beide Zahlen sind richtig für
   ihre Frage: 183 ms hat, wer weiß, wann er springen muss; 100 ms, wer so
   springt wie die Folge. Der Lückenbericht kennzeichnet die Stelle selbst
   („misst etwas vor der Lücke"). Und der Lerner geht dort von der Kante —
   auf seinem Weg ist die Lücke keine Hürde.

### Der Lerner springt anders — das ist ein Befund, kein Messfehler

Mit dem Sprung des Lerners statt der festen Folge stimmen 19 von 29 Lücken.
Die zehn Abweichungen haben drei Ursachen, alle an den Sprungmerkmalen
(`luecken[].sprung`) ablesbar:

- **Er braucht keinen Sprung** (73,77 · 221,27 · 262 · 271,96 · 143,27): Er
  fällt oder läuft von einer Kante, weil er von höher oben kommt oder die
  Lücke an einer Stelle quert, wo der Körper sie überbrückt. Die feste Folge
  läuft immer am Boden an.
- **Er springt früher und weiter** (140 · 146,13 · 216,27 · 264,77): Ein
  gehaltener Sprung (17–22 Bilder) von weiter vorn trägt über die Lücke
  hinweg; das Fenster ist dann ≥400 ms statt 300 ms. Bei 216,27 springt er
  von 214,07 in einem Zug über zwei Lücken.
- **Er steht vorher** (22,27–24): Standsprung mit 0 Kacheln/s, 13 von 30
  Bildern Stillstand davor. Für den Lerner GUT 383 ms, für die laufende feste
  Folge keine Hürde — die feste Folge hat recht, wer läuft, braucht dort nicht
  zu springen.

### Das blinde Modell und die Tasten, die ein Mensch nicht drückt

Die Ungenauigkeit wird *blind* modelliert: Jede Taste verrutscht
normalverteilt, niemand gleicht aus. Bei einer Folge, die stur „rechts" hält,
ist das gleichgültig. Der Lerner aber bremst in der Luft, tippt kurz links,
schießt ins Leere — und jede dieser Tasten verrutscht mit. Am Zielweg Kanal
15–24 entschied ein Halt „rechts → stehen" bei Bild 108 über ein Fenster von
17 ms (Erw. 44 %). Darum wird jede Lösung zusätzlich **geglättet** gemessen:
Tasten nacheinander weglassen, solange die Stelle genauso früh und ohne
zusätzlichen Treffer erreicht wird. Dieselbe Stelle geglättet: ENG 100 ms,
Erw. 90 %. Das „genauso früh" ist nötig — die erste Glättung warf bei 227 den
Hüpfer aus einer Kerbe weg, der Wolf kam trotzdem an, nur später, und die
Variante war zerbrechlicher als das Original.

Was dieses Modell **nicht** kann: einen Menschen, der sieht, dass er zu früh
war, und nachkorrigiert. Wo die Lösung anhalten oder wenden muss, unterschätzt
es ihn. Und „hängt" (an einer Wand stehen geblieben, Zeit um) ist kein Tod —
ein Mensch springt einfach noch einmal. An Kante 240 und Steg 247 sind fast
alle Fehlschläge des Kindes von dieser Sorte.

### Die Annahmen

σ = 2 Bilder (33 ms) für Erwachsene und 4 Bilder (67 ms) für Kinder sind
**gesetzt, nicht gemessen**. Wer einen Mitschnitt hat (Taste M), kann die
Streuung der eigenen Drücke um die des Lerners herum ausrechnen und mit
`--personen` einsetzen. Bei 200 Wiederholungen ist eine Quote auf etwa ±3
Prozentpunkte genau; dass ein Kind an zwei Stellen besser abschneidet als ein
Erwachsener (Kanal 140–148, 262–278 roh), liegt innerhalb dieses Rauschens.
