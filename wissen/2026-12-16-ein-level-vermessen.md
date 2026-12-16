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
