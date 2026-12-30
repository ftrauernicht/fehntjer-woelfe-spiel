# 0090 — Glatteis und Boßelkugeln: nach der Uhr, sichtbar, ohne Strafe

- **Status:** Angenommen
- **Datum:** 2026-12-30
- **Setzt um:** Level 7 „Boßeln im Winter“ aus dem [Entwurf](../plaene/2026-12-30-bosseln.md), Idee „Glatt und rund“ freigegeben am 30.12.2026
- **Betrifft:** `src/logik/bosseln.ts`, `src/logik/bosseln-zier.ts`, `src/logik/level-bosseln.ts`, `src/logik/level-bosseln-probe.ts`, `src/logik/werte.ts`, `src/spiel/bosseln.ts`, `src/spiel/szene-probe.ts`, Spielstand, `level-liste.ts` (`tipp`, Kulisse `fehnwinter`), `kunst/bosseln-kulisse.mjs`, `kunst/hintergrund.mjs`, `werkzeug/bosseln-pruefen.mjs`

## Kontext

Level 7 spielt an einer Klinkerstraße am Kanal im Fehn, im Winter. Zwei Dinge sollen dort neu sein:
glatte Stellen und die Kugeln einer Boßelgruppe auf der Straße. Beides muss für Kinder von
6 bis 10 Jahren lesbar sein, darf nicht gemein wirken und muss so wiederholbar bleiben, dass Lerner,
Bestenliste und Prüfdienst denselben Lauf zweimal gleich rechnen (ADR 0050). Niemand kommt zu Schaden:
kein Tier, kein Mensch, und auch der Wolf verliert durch eine Kugel nichts.

## Entscheidung

1. **Glatteis ist ein hellblaues Band auf der Straße** (`EIS`, von–bis in Kacheln, Zeile wie das Gelände),
   mit Rand, Glanzlinie, Rissen und kurzem Glitzern. Davor steht ein Schild „Glatt!“ mit Schneeflocke.
   Auf Eis greifen die Pfoten schlechter: Anfahren hat 30 % der Kraft (`EIS_ANLAUF`), Bremsen 12 %
   (`EIS_BREMSE`). Das Höchsttempo bleibt. Aus vollem Lauf rutscht der Wolf knapp vier Kacheln aus,
   statt sofort zu stehen; bis Vollgas braucht er gut eine halbe Sekunde. In der Luft ändert sich nichts,
   ebenso wenig an Bällen, Füchsen und Keilern.
2. **Wer hockend mit Schwung aufs Eis kommt, rutscht weiter.** Das Hocktempo bremst ihn auf Eis nur mit
   der Eisbremse herunter: So schlittert man unter dem niedrigen Steg durch, statt davor zu kriechen.
3. **Eis liegt nie am Wasser.** Jedes Eisband endet mindestens fünf Kacheln vor einer Kanalkante, mehr als
   der Rutschweg. Wer ausrutscht, rutscht auf Klinker. Der Kanal selbst trägt nur am Rand Eisschollen
   zum Ansehen; Wasser bleibt Wasser (kein Bild, das „Eis trägt“ lehrt).
4. **Kugeln werden übersprungen, nicht geritten.** Ein Boßler steht am Straßenrand vor dem Wolf, ruft
   „Kugel kommt!“ und holt 0,9 s aus (`BOSSEL_AUSHOLEN`). Dann rollt die Kugel dem Wolf entgegen, mit
   8 Kacheln je Sekunde, und wird gleichmäßig langsamer, bis sie am Ende ihrer Bahn liegt (`BOSSEL_TEMPO`,
   höchstens 20 Kacheln Bahn, also 5 s Rollen). Sie liegt 1,2 s still und wird geholt; dann der nächste
   Wurf (`takt`). Mitrollen auf einer Kugel wurde verworfen (siehe unten).
5. **Eine Kugel stößt, sie schadet nicht.** Erwischt sie den Wolf am Boden, hüpft er ein Stück in ihre
   Richtung und kann 0,35 s nicht steuern (`BOSSEL_STOSS`, `BOSSEL_TAUMEL`). Keine Karte, kein Punkt weg,
   kein Zurücksetzen. Eine fast liegende Kugel (unter 1,2 Kacheln je Sekunde) stößt gar nicht mehr. Jeder
   Wurf stößt jeden Wolf höchstens einmal (`BosselnStand.getroffen`, im Spielstand). Weil der Wolf dabei
   taumelt, trägt ihn der Stoß nicht über eine Kante (ADR 0073). Das Ereignis heißt `treffer` mit
   Grund `kugel-stoss`, damit der Lerner es im Bericht zeigt.
6. **Beides ist eine Rechnung aus der Spieluhr.** `wurfLage(bahn, uhr)` und `aufEis(...)` rechnen nur
   mit `+ − × ÷`, `Math.min`, `max`, `abs` und `floor` (ADR 0050); `src/spiel/bosseln.ts` steht in der
   Liste von `gleich-rechnen-pruefen.mjs`. Andere Level sind unberührt: Ohne `EIS` und `WUERFE` nimmt
   `bewegen` den alten Weg, Zeile für Zeile.
7. **Bauregeln, die `werkzeug/bosseln-pruefen.mjs` nachrechnet** (läuft in `npm run level:pruefen`):
   Eis auf Gelände und fünf Kacheln vor jedem Wasser; kein Gegner auf Eis oder in einer Kugelbahn; jede
   Bahn auf einem durchgehenden Gelände ohne Wasser; der Takt lässt Ausholen, Rollen und Liegen ganz zu
   (es rollt nie mehr als eine Kugel je Bahn); die Kugel wird nie schneller und liegt am Ende still.
8. **Testbühne `bosseln-probe`** (nur im Entwicklungsbau): drei Eisbänder, eins unter einem niedrigen
   Steg, und zwei Kugelbahnen auf 120 Kacheln. Dort wurden die Werte zuerst einzeln angesehen.
9. **Winter als eigene Kulisse `fehnwinter`:** blasser Himmel (`himmel-winter`), Raureif auf Wiesen und
   Hecken, kahle Bäume, Häuser mit Schnee auf dem Dach. Die Fehnhäuser, Scheunen, der Bollerwagen mit
   Teekanne, Kluntjeglas und Tassen und die Boßelgruppe am Ziel sind gezeichnet (SVG), nicht generiert.
   Der Werfer ist die vorhandene Boßlerfigur aus dem Dorf, beim Boßeln in Warnweste (Nachtrag).

## Verworfene Alternativen

- **Auf der Kugel mitrollen.** Reizvoll, aber für Sechsjährige schwer zu lesen: Eine Kugel, die einmal
  wegstößt und einmal trägt, verlangt zwei Regeln für dasselbe Ding. Dazu kämen Fragen, die ein Kind nicht
  stellt, aber spürt: Wann rutscht man herunter, rollt man mit in den Kanal? Überspringen ist eine Regel.
- **Kugel als Gegner mit Karte.** Boßler sind Nachbarn beim Wintersport, keine Gegner. Eine Strafe passte
  nicht zum Brauch und nicht zur Vorgabe „keine Gemeinheit“.
- **Kugeln von hinten.** Sie kämen ungesehen; ein Kind kann nicht reagieren. Deshalb rollen sie dem Wolf
  entgegen, und der Werfer ist schon zu sehen, bevor er wirft.
- **Zugefrorener Kanal zum Drüberlaufen.** Würde Kindern zeigen, dass Eis auf einem Kanal trägt.
- **Eis auch in der Luft wirken lassen** (weniger Lenken im Sprung): Sprünge sähen gleich aus und fühlten
  sich anders an. Das Eis wirkt nur, wo man es sieht: unter den Pfoten.

## Konsequenzen

- Ein neues Level-Merkmal mit Prüfwerkzeug; neue Level mit Eis oder Kugelbahnen bekommen die Regeln von selbst.
- `BosselnStand` gehört in den Spielstand, wie `MeerStand`: nur, wenn das Level Kugelbahnen hat.
- Die Bestwege von Level 1 bis 6 und der Schleuse bleiben gleich, weil ihr Weg durch `bewegen` unverändert ist.
- Für eine zweite Figur am Ziel (etwa eine Frau mit Teekanne) fehlt eine generierte Figur; die Gruppe am
  Bollerwagen ist gezeichnet.

## Nachtrag: Kugel statt Kloot, Warnwesten und ein Auto (30.12.2026)

Der Betreiber hat die offenen Fragen aus dem Entwurf beantwortet.

1. **Kugel statt Kloot.** Die Kloot ist streng genommen die kleine bleigefüllte Kugel beim
   Klootschießen; auf der Straße wirft man die Boßelkugel. Im Spiel, auf den Schildern und im Tipp
   heißt sie jetzt Kugel, der Ruf „Kugel kommt!“. Die belegten Rufe („Lüch up un fleu herut!“,
   „He löpt noch!“) sind Platt und für Sechsjährige nicht sofort zu verstehen. Auch die Code-Namen
   folgen: `BOSSEL_*` in `werte.ts` (vorher `KLOOT_*`), `WUERFE` und `WurfEintrag` in den Leveldaten
   (vorher `KLOOTS`, `KlootEintrag`), `wurfLage`, `wurfDauer`, `wurfTrifft`; das Ereignis heißt
   `treffer` mit Grund `kugel-stoss`. `KUGELN` war schon vergeben (die Boßelkugeln im Dorf).
   Der Dateiname dieser ADR bleibt, damit Verweise halten.
2. **Der Rutschweg bleibt** bei knapp vier Kacheln.
3. **Gelbe Warnwesten.** Wer auf der Straße boßelt, trägt eine (im Landkreis Leer mindestens zwei je
   Gruppe). Der Werfer ist dieselbe Figur wie im Dorf, nur ist der Rumpf zur Weste umgefärbt
   (`kunst/warnweste.mjs`, Teile `bosseler-weste-bereit` und `-wurf`): Was im Umriss des Rumpfs grün ist,
   wird gelb, Licht und Schatten bleiben, die Ärmel bleiben grün, dazu zwei Reflexstreifen. Eine neu
   erzeugte Figur wäre ein anderer Mann geworden. Die gezeichnete Gruppe am Bollerwagen trägt ebenfalls
   Westen. Im Dorf bleibt der Boßler, wie er war.
4. **Ein Auto, für das die Gruppe an den Rand geht.** Hinter dem Werfer der zweiten Bahn quert eine
   Nebenstraße (`QUERUNGEN`), mit den Regeln aus dem Dorf ([0039](0039-autos-halten-der-zettel-oeffnet-das-tor.md)):
   Das Auto kommt aus der Tiefe, wer am Zebrastreifen wartet, für den hält es, und wer davorläuft, sieht
   Rot. Neu ist nur der Takt je Querstraße (`QuerungEintrag.takt`): Auf der Nebenstraße kommt alle elf
   Sekunden ein Auto, im Dorf weiter alle 5,2. Das Dorf rechnet Bild für Bild wie vorher.
   Solange an der Straße ein Auto kommt oder hält, wirft der Werfer davor nicht: Holt er gerade aus,
   lässt er es sein (`wurfFaelltAus`, gemerkt in `BosselnStand.aus`). Eine Kugel, die schon rollt, rollt
   zu Ende, aber von der Straße weg. Im Bild ruft er „Auto!“, geht 1,6 Kacheln zur Seite, schaut hin und
   kommt danach zurück. Wer am Zebrastreifen wartet, für den hält das Auto, und so lange rollt keine
   Kugel. Die Strafe, die das Spiel nicht verlangt, gibt es also auch hier nicht.
5. **Grünes Geländer mit weißen Kappen** an jeder Kanalkante, wie in der Ortsmitte von Ostgroßefehn.
   Gezeichnet, ohne Strich und Saum: Man kann nicht darauf stehen ([0038](0038-eine-landschaft-hinter-dem-level.md)).

Neue Bauregeln in `werkzeug/bosseln-pruefen.mjs`: Keine Kugelbahn liegt über einer Querstraße, kein Eis
näher als der Rand (fünf Kacheln) an einer, der Bordstein-Streifen, in dem das Auto für einen Wartenden
hält, liegt hinter dem Abwurf, wo keine Kugel hinkommt. Nachgespielt mit der Auto-Rechnung aus
`logik/dorf.ts`: Wer wartet, für den hält das Auto, und solange geht kein Wurf los; ist er hinüber, wird
wieder geworfen. `werkzeug/dorf-pruefen.mjs` prüft seine Regeln jetzt für jeden Takt, den ein Level setzt
(bei elf Sekunden sieht Rot, wer blind losrennt, in 11 % der Fälle; im Dorf 21 %), und läuft in
`npm run level:pruefen` mit.

Die Bestwege sind neu gelernt und je zweimal vom Levelanfang gleich abgespielt: Durchkommer 67 s
(vorher 64 s), Sammler mit allen 52 Bällen 108 s (vorher 97 s). Die anderen Level, das Dorf mit
seinen Autos eingeschlossen, laufen Bild für Bild wie vorher.
