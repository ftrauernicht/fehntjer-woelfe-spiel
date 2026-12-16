# 0024 — Der Torwart: ein Gegner, den man nicht wegschießen kann

Angenommen · 16.12.2026 · baut auf
[0018](0018-baelle-sind-hindernisse.md), [0020](0020-gegner-schlagen-lohnt-sich.md),
[0021](0021-schwerkraft-ducken-und-ein-langes-level.md), [0023](0023-der-volley.md)

## Kontext

Alle Gegner funktionierten gleich: Ball drauf, und sie gehen in die
Kabine. Das ist eine Antwort auf alles — und damit auf nichts.

## Entscheidung

**Ein Keiler mit Torwarthandschuhen.** Er **fängt** den Ball, den man ihm
entgegenschießt, und wirft ihn zurück. Besiegen kann man ihn nur mit
einem **Kopfsprung**.

Damit ist er ein **Tor und kein Hindernis**: Man muss über ihn hinweg,
nicht an ihm vorbei. Das macht die erhöhten Flächen aus
[ADR 0022](0022-ein-bohlenweg-ist-ein-weg.md) nötig statt nur hübsch —
der erste steht im Feld mit Heuballen daneben, wo man es lernt, der
zweite auf offener Strecke ohne Hilfe.

**Es sind zwei.** Ein Gegner, den man nicht wegschießen kann, ist ein
Tor; zu viele Tore sind eine Mauer.

### Der Fang kostet keine Punkte

`gefuellt++` passiert beim **Tritt**, nicht beim Verschwinden des Balls.
Wer schießt, hat den Punkt schon — der Fang kostet Stellung, nicht
Währung. Sonst wäre der Torwart doppelt bestrafend, und man würde ihn
meiden statt angehen.

### Der Wurf ist kein Schuss — und er zielt auf den Rumpf

Langsamer als eine Flanke (400 gegen 700) und **gezielt**, nicht
geschleudert.

Entscheidend ist, *worauf*. Ein Fuchs schießt eine Flanke in den Raum, in
dem man **stünde** — feste Standhöhe, darum ist Ducken dort die Antwort.
Ein Torwart hält den Ball erst 0,75 s in den Händen, und in der Zeit
*schaut* er hin. Dorthin zu werfen, wo man gestanden hat, wäre der
dümmere Gegner. Er zielt deshalb auf den **tatsächlichen Rumpf im
Augenblick des Wurfs** — auch auf einen springenden.

Gemessen aus 3 Kacheln, Höhe über der Sohle:

| Lage beim Wurf | Rumpf | Ball kommt an |
|---|---|---|
| stehend | 48 | 74–78 (Brust) |
| **springend** | **166** | **161–165** |
| geduckt | 35 | 68–78 |

Er folgt also wirklich in die Luft — wer blind über ihn springt, bekommt
den Ball hinterher.

**Das Ducken bleibt trotzdem die Antwort, und das ist gemessen und nicht
entworfen:** Der Wurf kommt systematisch rund 30 Punkte über dem
anvisierten Rumpf an, weil `flankenHub` mit gleichförmigem Flug rechnet
und der Ball Rollwiderstand hat. Gegen den stehenden Wolf (96 hoch) ist
das immer noch ein Treffer, gegen den geduckten (70) geht er knapp
darüber. Die Haltezeit ist die Ansage, die Flugzeit das Fenster.

Über Entfernung ändert sich der Charakter: Aus 5 Kacheln ist der Ball
schon heruntergekommen und trifft auch den Geduckten — dort hilft nur der
Volley aus [ADR 0023](0023-der-volley.md) oder Weggehen. **Nah ducken,
weit wegtreten.**

### Er schießt nicht von sich aus

Ein Fuchs schießt auf dich. Ein Torwart **antwortet** nur. Bis dahin
steht er im Weg. Das unterscheidet ihn im Verhalten und nicht bloß im
Bild.

### Die Zahlen

Kopfsprung bringt **9** (ein Fuchs 4), Tempo **95** (ein Fuchs 155) — er
ist schwerer und lohnt sich mehr. Gemessen: Der Wolf steigt mit der Sohle
**144 Punkte**, der Keiler ist **120** hoch. Der Kopfsprung geht also vom
flachen Boden, überall, mit 24 Punkten Luft.

## Konsequenzen

**Die Handschuh-Regel in `CLAUDE.md` galt der Figur, nicht der Welt.**
Sie lautete „Pfoten, keine Handschuhe" und meinte die hellen Hände der
Wolfs-Vorlage, die schon einmal als Handschuhe missverstanden wurden. Bei
einem gegnerischen Torwart sind echte Handschuhe dagegen das
Erkennungszeichen. Die Regel heißt jetzt „**an den Wölfen**".

**Dieselbe Falle, zweimal.** Der Wurf hatte erst einen festen Hub und kam
aus 3,5 Kacheln 98 bis 123 Punkte über der Sohle an — er flog über den
*stehenden* Wolf hinweg und war gar keine Bedrohung. Genau davor warnt
seit [ADR 0021](0021-schwerkraft-ducken-und-ein-langes-level.md) ein
Kommentar im Flankencode. Eine Warnung an der einen Stelle schützt die
andere nicht; jetzt rechnet auch der Wurf mit `flankenHub`.

**Was offen bleibt:** Der Keiler hat keine eigene Wurfbewegung — er hält
den Ball (`keiler-fang`), und dann ist der Ball in der Luft. Und er nimmt
Gelände wie ein Fuchs, obwohl ein Torwart eher an seiner Linie bleiben
würde.
