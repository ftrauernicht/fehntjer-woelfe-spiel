# fehntjer-woelfe-spiel

[![CI](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/ci.yml/badge.svg)](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/ci.yml)
[![Images](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/images.yml/badge.svg)](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/images.yml)
[![Lizenz: MIT (Code)](https://img.shields.io/badge/Lizenz-MIT%20(Code)-blue.svg)](LICENSE)

Jump’n’Run im Browser mit dem Maskottchen der **Fehntjer Wölfe**, einer
Nachwuchsmannschaft des SV Großefehn e.V. Gespielt wird in Ostfriesland: auf dem Fehn,
an der Wieke, im Dorf, auf dem Gallimarkt und im Hafen. Für Kinder gemacht: ohne Werbung,
ohne Konto, offline.

Das Spiel wird **privat** von einem Fan betrieben und ist kein offizielles Angebot des
Vereins. Später läuft es unter `games.fehntjer-woelfe.de` und auf der
[Seite der Mannschaft](https://github.com/ftrauernicht/fehntjer-woelfe).

![Das Hauptmenü: Los!, Level, Zu zweit und Fanshop vor der Landschaft von Spetzerfehn](docs/hauptmenue.png)

## Auf einen Blick

| | |
|---|---|
| **Level** | fünf, jedes an einem echten Ort, neu gezeichnet: Durchs Fehn, An der Wieke, Im Dorf, Auf dem Gallimarkt, Im Hafen |
| **Spielen** | Tastatur, Gamepad oder Touch; allein oder zu zweit an einem Gerät |
| **Fortschritt** | Bronze, Silber, Gold und Platin je Level; bis zu acht Profile je Gerät, Namen aus Wortlisten, keine freie Eingabe |
| **Fanshop** | Fellfarbe, Muster und Kappe für den eigenen Wolf, bezahlt mit Punkten aus dem Spiel |
| **Die Figur** | aus der vorhandenen Grafik vektorisiert und als Gelenkfigur animiert, nicht generiert ([ADR 0001](decisions/0001-vektorfigur-statt-generierter-sprites.md), [0007](decisions/0007-figur-vektorisieren-statt-nachbauen.md)) |
| **Geprüft** | ein Bot lernt jedes Level selbst; seine besten Wege werden in jeder CI bitgenau nachgespielt |

## Schnellstart

Node.js 24 und Chrome genügen.

```bash
npm ci
npm run spielen          # Kulisse und Atlas bauen, Entwicklungsserver starten
npm run spiel:bauen      # Prüfungen und Produktions-Build nach ausgabe/spiel/
npx tsc --noEmit         # Typen
```

`npm run spielen` zeigt das Hauptmenü; `?level=wieke` in der Adresse springt direkt in ein
Level. Die Steuerung steht im Abschnitt [Spielen](#spielen).

## Aufbau

| Teil | Wo | Was |
|---|---|---|
| Spielregeln | `src/logik/` | Werte, Level als Daten, Fortschritt, Profile, Fanshop. Kennt Phaser nicht ([ADR 0006](decisions/0006-phaser-statt-eigenbau.md)) |
| Spiel | `src/spiel/` | Phaser-4-Szenen: Menü, Auswahl, Level, Fanshop, Touch, zu zweit |
| Figur und Kulisse | `kunst/` | Vorlagen, Körperteile, Rig, Animationen; Häuser, Buden und Landschaft als Code |
| Werkzeuge | `werkzeug/` | Atlas bauen, Level prüfen, Bot und Lerner, Prüfungen im Browser |
| Gelernte Wege | `probe/` | Archive des Lerners je Level und Persona, Grundlage der Bestweg-Prüfung |
| Entscheidungen | [`decisions/`](decisions/) | das **Warum**, als Architecture Decision Records |
| Wissen | [`wissen/`](wissen/) | Recherchiertes mit Quellen und Datum |

Alles, was im Spiel abläuft, rechnet in jedem Browser dieselben Bits: feste sechzig
Rechenschritte je Sekunde, eigener Zufall, selbst gerundete Winkelfunktionen
([ADR 0041](decisions/0041-sechzig-schritte-und-zwischenbilder.md),
[ADR 0050](decisions/0050-gleich-rechnen-korrekt-gerundet.md)). Darauf beruhen der
lernende Bot, die Bestweg-Prüfung und später Koop über das Netz.

## Prüftore

| Workflow | Job | prüft |
|---|---|---|
| [CI](.github/workflows/ci.yml) | Typen, Level, Atlas, Build | `tsc`, Level-Regeln, Kulisse, Atlas, Produktions-Build |
| | Bestweg *Level* | je Level die Bestwege beider Personas zweimal in kopflosem Chrome: bitgleich, und der Durchkommer kommt an |
| | Menü, Auswahl, Profile, Fanshop, zu zweit | die Oberfläche mit echten Tasten, Klicks und Fingern |
| | Abhängigkeiten auf Schwachstellen prüfen | `npm audit` |
| [CodeQL](.github/workflows/codeql.yml) | Statische Analyse | wöchentlich und bei jedem Pull Request |
| [Images](.github/workflows/images.yml) | Abgleich-Dienst gegen Postgres 18, Image *abgleich* / *spiel* | Dienst gegen echtes Postgres, dann beide Container-Images nach GHCR; `:betrieb` nur von `main` mit Freigabe ([ADR 0054](decisions/0054-spiel-und-abgleich-auf-srv1.md)) |

Abhängigkeiten hält [Dependabot](.github/dependabot.yml) aktuell; Patch-Updates und Werkzeuge
führt [ein Workflow](.github/workflows/dependabot-zusammenfuehren.yml) nach grüner CI selbst
zusammen, Phaser-Minor und Majors bleiben für einen Menschen. Mitarbeit:
[CONTRIBUTING.md](CONTRIBUTING.md) und die verbindlichen Regeln in [CLAUDE.md](CLAUDE.md).

## Stand

**Entschieden ist die Optik.** Der Wolf wird nicht nachgebaut, sondern aus der
vorhandenen Grafik nachgezeichnet ([ADR 0007](decisions/0007-figur-vektorisieren-statt-nachbauen.md)).
Damit ist es per Konstruktion dasselbe Maskottchen — die Frage „sieht das aus wie unser
Wolf?" stellt sich nicht mehr.

Die Kette läuft durch:

| Schritt | Werkzeug | Ergebnis |
|---|---|---|
| Freistellen | `freistellen.mjs` | Figur ohne Hintergrund, Sticker-Rand erhalten |
| Nachzeichnen | `vektorisieren.mjs --palette` | Kurven in den Markenfarben, Dithering herausgefiltert |
| Zerschneiden | `zerschneiden.mjs` | acht bewegliche Teile plus Ball |
| Strichwerk auftragen | `strichwerk.mjs` | das Schwarz JEDER Vorlage, Teil fuer Teil, beweglich |
| Nachmessen | `npm run abgleich` | Abstand zur Vorlage je Stelle, gegen den letzten Stand |
| Wiederholbarkeit | `npm run figur -- --zweimal` | baut zweimal und vergleicht; muss gleich sein |
| Alles zusammen | `npm run figur` | Kette mit den gemessenen Stellschrauben je Vorlage |

**Die Montage läuft** (`npm run teile:vorschau`): Teile drehen sich um gesetzte
Gelenke, die Zeichenreihenfolge stimmt, eine Pose ist ein Satz Winkel.

**Die Vorlage ist gewechselt.** Grundlage ist jetzt das Anstoß-Bild statt des
Willkommensbildes — dort sind **beide Arme vom Körper weg, die Beine gespreizt und der
Schwanz völlig frei.** Im Willkommensbild liegt ein Arm über dem Rumpf und die Beine
stehen zusammen; daraus lassen sich keine Bauteile schneiden.

Schnittregeln und Drehpunkte liegen **bei der Vorlage**, nicht im Werkzeug
(`kunst/vorlage/regeln-anstoss.mjs`). Jede weitere Pose bekommt ihr eigenes Modul.

**Siebzehn Animationen**, alle auf 🔵 `abnahme`
([ADR 0012](decisions/0012-animationen-abnehmen.md)). Der Tritt steckte lange fest, bis
zwei Messungen nachgeholt waren: `werkzeug/huefte-messen.mjs` zeigt, dass die Hüfte bis
**±82°** trägt (−46/+40 war nie eine Grenze, nur eine Gewohnheit), und das Zählen der
neu belegten Fläche zeigt, dass **negativ vorn ist** — der erste Entwurf holte nach vorn
aus und traf nach hinten, er lief rückwärts.

Dasselbe Werkzeug misst jedes Gelenk: `--gelenk arm-vorn --weit` zeigt, dass die
Schulter bis **−100°** deckt. Und `werkzeug/hocke-messen.mjs` fährt ein Raster aus
Hüftsenkung × Kniebeugung ab — es zeigt, dass die beiden **gegeneinander ziehen**:
`hub` senkt die Hüfte, die Kniebeugung hebt den Fuß zur Hüfte hin. Wer beides
hochdreht, bekommt einen Wolf, der die Beine anzieht und in der Luft hockt. Weiter wäre möglich, aber darüber verschwindet die Pfote
hinter dem Kopf, und der Jubel ist nicht mehr zu sehen.

**Stand der Teile:** Alle neun sitzen. Arme und Beine sind an Ellbogen und Knie
geteilt und drehen sich getrennt; Gelenkscheiben und Überstände schließen die Nähte.
Was dabei gelernt wurde — und warum am Ellbogen nur der Überstand trägt, am Knie
dagegen die Scheibe — steht in
[wissen/](wissen/2026-12-13-2d-figuren-animieren.md).

**Bildgenerierung läuft.** Guthaben ist gedeckt, Monatsdeckel 12 € (rund 240 Bilder);
Einzelheiten in [wissen/](wissen/2026-12-13-bildgenerierung-kosten.md).

Für die Figur liegen Prompts in `kunst/vorlage/bauteile-szenen.txt` — gebraucht werden
sie nicht dringend, die neun vorhandenen Bilder liefern genug Material. Für **Kulisse**
(Boden, Plattformen, Hindernisse) gibt es ein eigenes Werkzeug, das **keinen Wolf**
mitschickt:

```bash
node werkzeug/kulisse-erzeugen.mjs --trocken       # Prompts prüfen, nichts senden
node werkzeug/kulisse-erzeugen.mjs --nur boden
```

Szenen stehen in `kunst/vorlage/kulisse-szenen.txt`, die Stilbausteine in
`kunst/vorlage/kulisse.md`. Was das Modell dabei liefert und was es grundsätzlich
nicht kann, steht in [wissen/](wissen/2026-12-14-spielgrafik-erzeugen.md).

Die handgebaute Figur in `kunst/wolf.mjs` bleibt vorerst liegen. Sie hat ihren Zweck
erfüllt — sie hat die Mechanik bewiesen und gezeigt, dass Nachbauen aus der Beschreibung
nicht trägt.

**Das Spiel läuft als vertikaler Schnitt.** Phaser 4 mit TypeScript, ein Probelevel mit
Laufen und Springen, Kojotenzeit, Sprungpuffer und variabler Sprunghöhe.
Die Spiellogik kennt Phaser nicht ([ADR 0006](decisions/0006-phaser-statt-eigenbau.md)):
Spielwerte und die Zuordnung Zustand → Animation liegen frameworkfrei in `src/logik/`.

Der Maßstab steht und ist gemessen, nicht geschätzt
([ADR 0013](decisions/0013-figurenhoehe-96-kachel-48.md)):

| | |
|---|---|
| Wolf im Stand | 96 px = zwei Kacheln |
| Kachel | 48 px, Bild zeigt 27 × 15 Kacheln |
| Sprung gehalten | 144 px = **drei Kacheln** |
| Sprung getippt | 48 px = eine Kachel |
| Sprungweite bei vollem Tempo | 308 px = **6,4 Kacheln** bei 0,72 s Flugzeit |

Diese Zahlen sind die Entwurfsgrenzen des Levelbaus: höchstens drei Kacheln hoch,
höchstens fünf Kacheln weit (eine Kachel Rand, damit kein Sprung auf den Pixel sitzen
muss).

**Gespielt wird auf dem Fehn** ([ADR 0015](decisions/0015-schauplatz-fehn.md)) — dem
Kanal- und Moorland um Großefehn, nicht auf dem Sportplatz. Dahinter steht ein
Grundsatz, der jede weitere Kulisse bindet:

> **Eine Plattform braucht einen Grund, oben zu sein.** Sie steht auf dem Boden, sie
> spannt oder schwimmt, oder sie *ist* der Boden. Etwas anderes gibt es nicht.

Den Großteil eines Levels trägt das Gelände; Gegenstände sind Akzente. Auf dem Fehn
kommt beides aus dem Ort: Hochmoorkante und Torfstich sind Gelände, Torfsodenstapel
stehen, Bohlenweg und Klappbrücke spannen, der Torfkahn schwimmt.

Die Sportplatz-Teile (Tor, Ballfangzaun, Reifenstapel, Hürden, Kisten) bleiben für eine
spätere Staffel liegen.

**Wasser ist aus** ([ADR 0016](decisions/0016-wasser-ist-aus.md)). Wer mit den Pfoten
eintaucht, hat verloren und fängt am Anfang des Abschnitts wieder an — nicht am Anfang
des Levels. Weil der Preis klein ist, darf die Mechanik gefährlich sein.

Der Spiegel liegt **ein Drittel Kachel unter der Lauflinie** und reicht unter das Land
hinein. Beides war nötig: Lag er genau auf der Kante, stand das Wasser *neben* dem Land
statt darunter und die Torfkante hatte keine Böschung; endete er genau an der
Kanalgrenze, schien zwischen Ufer und Wasser der **Himmel** durch. Was im Kanal steht,
sinkt per Regel mit — nicht als zwanzig nachgezogene Zahlen.

**Was sich bewegt:**

| | |
|---|---|
| Klappbrücke | hebt sich im Takt 4 s zu · 1,2 s hoch · 2 s offen · 1,2 s zurück; oben steht sie 72°. Wer darauf steht, wenn sie aufgeht, fällt in den Kanal. Waagebalken, Gegengewicht und Kette laufen mit wie beim Vorbild, drüben liegt sie auf einer festen Auffahrt (ADR 0037). |
| Torfkahn | treibt mit 55 px/s zwischen zwei Punkten; wer darauf steht, wird mitgenommen |
| Mühlenflügel | dreht in 16 s einmal herum, alle 4 s kommt einer. Rechts steigt er: aufspringen, mitfahren, darauf laufen. Steiler als 42° trägt er nicht mehr. |
| Walm des Gulfhofs | Dachschräge: Wer vom First darauf tritt, rutscht hinunter. Springen geht jederzeit. |

Die Regeln dazu liegen frameworkfrei in `src/logik/welt.ts` — `klappeAuf(t)` gibt eine
Zahl von 0 bis 1 zurück und weiß nichts von Sprites.

**Was auf Klappe oder Kahn liegt, fährt mit** (Plan „nichts schwebt“, R6). Ein
liegender Ball merkt sich nicht seine Weltlage, sondern seinen Platz am Deck; wo er
ist, folgt jeden Takt aus der Lage der Unterlage (`src/logik/mitfahren.ts`). Wer
mitfährt, wird beim Start aus der Lage erkannt, nicht aus den Leveldaten, und liegt
auf der **sichtbaren** Oberfläche — am Bug des Kahns auf der Bordwand, nicht 14 px
darüber auf dem Körper, der für die Ladung bemessen ist. Auf der Klappe liegen Ball
**und Wolf** auf den Bohlen: Ihr Körper beginnt an der gemessenen Bohlenlinie, nicht
mehr 11 px darüber auf dem weißen Band unter dem Geländer (`GELAENDER` in
`regeln-kulisse.mjs`; der Drehpunkt bleibt dort). Neigt sich ein Deck, rollt der Ball bergab bis an
den nächsten **Anschlag** und prallt dort ab wie jeder Ball. Auf der Klappe ist das
eine **Leiste** an seiner Talseite (Eigner, 18.12.): 16 px hoch, aus dem Holz eines
Geländerpfostens geschnitten, ohne Körper — der Wolf geht darüber hinweg. Der Ball
lehnt schon bei geschlossener Klappe an ihr und bleibt, wo er liegt. Treten und
Anstoßen gehen wie überall. `werkzeug/mitfahren-pruefen.mjs` misst die Luft zwischen
Ball und Deck über zwei Klappenzyklen und drei Kahnfahrten, ob er an seinem Platz und
an der Leiste bleibt, schickt den Wolf über die geschlossene Brücke (Sohle gegen
Bohlen, aus den Bildpixeln) und prüft, dass Anstoßen und Treten den Ball dort nicht
anheben.

**Ein Ball liegt im Weg** ([ADR 0018](decisions/0018-baelle-sind-hindernisse.md)). Er
hält den Wolf auf; mitnehmen kann man ihn nur, indem man ihn **wegtritt** (X oder K).
Wer nur anrempelt, **stößt den Ball an**: Er rollt weg und ist noch kurz zu treten,
danach ist er verloren. Wegdrücken bringt nichts, Wegschießen bringt den Punkt — und auf
einem Ball stehen kann man nicht, er ist ein Risiko und keine Trittstufe. Damit ist der
Tritt die Hauptmechanik, und jeder Ball ist eine Entscheidung — er kostet Schwung.

Daraus folgt die Platzierung: sechsundzwanzig Bälle, keiner in der Luft, und die teuren liegen
da, wo **Stehenbleiben selbst das Risiko ist** — auf einem Pfahl über dem Wasser, auf
dem fahrenden Kahn, auf der Klappbrücke, die gleich aufgeht. Die ersten beiden liegen
auf festem Boden: Man soll den Tritt lernen, bevor er etwas kostet.

**Der Pokal füllt sich.** Eine Währung, eine Anzeige — oben links ein Pokal, der sich
von unten füllt, mit drei Marken: Bronze 26, Silber 58, Gold 90. Gezeichnet in drei
gleich hohen Dritteln, nicht linear über die Zahlen, damit jeder Rang gleich weit
entfernt aussieht. Ein **versteckter** Pokal im Level füllt auf einen Schlag mit und ist
damit die Abkürzung — Gold liegt am Ende der oberen Sprungfolge.

**Das Stadiontor verlangt zweierlei** ([ADR 0032](decisions/0032-das-tor-verlangt-baelle.md)):
Bronze im Pokal **und** fünf weggetretene Bälle (`GRENZEN` in
den Leveldaten). Das Spiel sagt es dreimal: Am Anfang steht der Auftrag in der
Bildmitte, oben links zählt die Liste „Fürs Stadion“ beides mit Haken mit, und am Tor
steht auf dem Tuch und als Hinweis, was genau noch fehlt. Was wann zu lesen ist, rechnet
`src/logik/fortschritt.ts`. **Im Dorf** stehen statt der Bälle drei Dinge auf dem Zettel:
Tee, Sahne und Kluntje ([ADR 0039](decisions/0039-autos-halten-der-zettel-oeffnet-das-tor.md)).

**Platin misst etwas anderes** ([ADR 0026](decisions/0026-platin-ist-vollstaendigkeit.md)).
Bronze, Silber und Gold sagen, *wie viel* man getan hat, und dafür gibt es mehrere Wege.
Platin sagt, ob es **vollständig** war: Es gibt es nur, wenn jeder Ball des Levels
weggetreten wurde. Die Platinmarke über dem Pokal leuchtet von Beginn an und **erlischt
beim ersten verlorenen Ball** — Platin ist nichts, das man sammelt, sondern etwas, das
man behält.

**Zwei Torwarte stehen im Weg** ([ADR 0024](decisions/0024-der-torwart.md)) —
Keiler mit Handschuhen. Sie **fangen** jeden Ball, den man ihnen
entgegenschießt, und werfen ihn zurück; besiegen geht nur mit einem
Kopfsprung. Der Fang kostet keine Punkte, denn gezählt wird beim Tritt. Ihr
Wurf zielt auf den **tatsächlichen Rumpf im Augenblick des Wurfs** — auch auf
einen springenden: gemessen Rumpf 166, Ball kommt 161–165. Wer blind über ihn
springt, bekommt den Ball hinterher. Nah ducken, weit wegtreten. Ein Kopfsprung bringt 9 Bälle, ein Fuchs 4.

**Ein Fuchs nimmt Gelände.** Er schaut voraus statt zwischen zwei x-Werten zu
pendeln: Boden da — weiter, auch eine Stufe tiefer; Kante ins Wasser — umdrehen;
Stufe im Weg — hinaufhüpfen. Gemessen: Alle acht bleiben im Revier, und zwei
steigen von selbst auf eine Hochmoorkante.

**Am Timmeler Meer weht Wind** ([ADR 0051](decisions/0051-wind-am-timmeler-meer.md)). Level 6 hat
moorbraunes Wasser, Stege mit Motorbooten, einen Badestrand mit Badeinsel, die Landzunge am
Hundestrand und erfundene Ferienhäuser. Böen kommen nach der Uhr und kündigen sich eine Sekunde
vorher an: Wimpel heben sich, helle Streifen ziehen übers Wasser. Sie schieben nur den Wolf und nur
im Sprung. Tretboote pendeln, die Jolle fährt mit dem Wind schneller, und wer vom fahrenden Boot
springt, behält dessen Fahrt. Eine Bootsverleiherin am Steg erklärt die Fahnen.

**Seine Bälle gehen mit ihm.** Vorher rollten sie weiter und trafen noch, als er
längst in der Kabine war.

**Füchse sind die Quelle.** Gegnerbälle kommen nicht aus dem Nichts: Jeder hat einen
Fuchs im blauen Trikot, der auf seinem Stück hin und her geht und schießt, wenn der Wolf
in Sicht ist. Springt man ihm **auf den Kopf**, hält er sich den Kopf, läuft in die
Kabine und kommt nicht wieder. Wo ein Fuchs steht, ist keine Geschmacksfrage — jeder
steht so, dass ein Treffer **uferwärts** wirft.

Ein Treffer kostet drei Dinge auf einmal: fünf Bälle, die **sichtbar herausfliegen**,
und eine halbe Sekunde **Taumeln** ohne Steuerung. Kein Leben.

**„Durchs Fehn“ ist 504 Kacheln lang** ([ADR 0021](decisions/0021-schwerkraft-ducken-und-ein-langes-level.md),
[ADR 0036](decisions/0036-laenge-ist-eine-regel.md)) —
Kanal, Moortreppe, Klappbrücke und Kahn, dann die erste Sprungfolge, das
**Feld** mit Heuballen zum Draufspringen, das **Loregleis** mit einem niedrigen
Balken, eine **zweite Hochmoorkante** mit Silber, eine härtere zweite
Sprungfolge und die **Fuchsgasse**, wo Gold zwischen zwei Füchsen liegt. Dahinter
der **Torfhafen** mit Kähnen, das **Hochmoor** mit zwei Wegen übereinander, die
**Torfhalde** und ein letzter Kanal mit Kahn vor dem Stadion.

**Die ersten beiden der 43 Bälle liegen auf freiem Boden** — an ihnen lernt man
den Tritt. Die anderen liegen in der Regel auf etwas, auf das man springen
muss, unter einem Balken, durch den man kriechen muss, oder auf einem Tritt
über Wasser. Die Schwellen sind so gesetzt, dass **Gold ohne Bälle nicht geht**:
Gegner und gefundene Pokale ergeben zusammen 116, Gold steht bei 122. Das rechnet
`npm run level:pruefen` in jedem Bau nach.

**Die Bohlenstege sind zwei Routen, nicht ein Hindernis**
([ADR 0022](decisions/0022-ein-bohlenweg-ist-ein-weg.md)). Oben laufen,
unten ducken — der Körper ist genau das Brett. Auf den ersten Steg führt ein
Heuballenstapel (Oberkante 10,6; von dort 1,8 Kacheln hinauf), der zweite setzt
die Hochmoorkante fort und trägt das Gold.

**Ducken ist eine Mechanik.** Der Körper schrumpft von 96 auf 70 px, die Sohle
bleibt stehen, gekrochen wird mit 130 statt 430 px/s, und aufstehen geht nur,
wo über dem Kopf Platz ist. Zwei Balken mit **82 px lichter Höhe** lassen den
Geduckten durch und den Stehenden nicht; darunter liegen Bälle.

**Getreten wird auch in der Luft** ([ADR 0023](decisions/0023-der-volley.md)).
Ein Ball auf einem Heuballen oder auf dem Steg lässt sich im Vorbeispringen
nehmen; eine Flanke lässt sich volleyen statt nur unterlaufen. Gemessen:
`seitSchuss` startet, während `onFloor()` noch `false` meldet. Durch einen Ball
zu springen holt ihn weiterhin **nicht** — nur der Tritt sammelt ein.

**Zwei Schüsse, zwei Antworten:** Der Flachschuss rollt und will weggetreten
werden, die Flanke fliegt auf Kopfhöhe und will unterlaufen werden. Gemessen,
warum sie nur bis 2,4 Kacheln kommt: Bei 2000 px/s² ist ein Ball nur nahe am
Scheitel flach genug — bei 2,8 Kacheln trifft er auch den Geduckten.

**R startet neu**, überall; **Esc** führt im Level zur Levelauswahl und von dort ins Hauptmenü,
**Enter** am Ziel ins nächste Level ([ADR 0034](decisions/0034-levelauswahl-und-fortschritt.md),
[ADR 0045](decisions/0045-hauptmenue-vor-der-levelauswahl.md)). **H** schaltet die Landschaft
im Hintergrund aus und wieder ein ([ADR 0038](decisions/0038-eine-landschaft-hinter-dem-level.md)).
**I** zeigt den Auftrag des Levels noch einmal. Am Anfang steht er mit Levelnummer und Namen da,
bis der Wolf ein paar Kacheln vom Start weg ist, mindestens aber 14 Sekunden. Was Figuren sagen,
steht in einer Sprechblase (`src/spiel/sprechblase.ts`). Das Hauptmenü steht
([ADR 0045](decisions/0045-hauptmenue-vor-der-levelauswahl.md)); Editor und geteilte Level
sind vorgemerkt, nicht gebaut ([ADR 0043](decisions/0043-menue-editor-fanshop-teilen-vorgemerkt.md)).
Der **Fanshop** steht ([ADR 0048](decisions/0048-der-wolf-wird-im-spiel-umgefaerbt.md)): Kachel
im Hauptmenü (roter Punkt, wenn etwas Neues erreichbar ist), vier Reiter (Trikot, Schuhe, Kopf,
Fell), der Wolf zur Probe, ein großer Knopf für Kaufen, Anziehen, Ausziehen. Punkte gibt es nur
fürs Spielen allein: Ränge je Level einmalig (Bronze 10, Silber +10, Gold +15, Platin +25),
Meilensteine, 2 je Ziel; die Mütze (15) ist nach einem Level mit Silber erreichbar. Der
Kontostand wird gerechnet, nie gespeichert; Besitz und Wahl liegen als Menge im Profil (Teil
„fanshop“), abgleichbar zwischen Geräten. Im Level trägt Spieler 1 den Look seines Profils,
Spieler 2 vorerst den ausgelieferten Wolf. Umgefärbt wird über eine Bereichskarte, Mütze und
Kappe folgen einer Kopfmatrix je Atlasbild; die Bilder auf
Reitern und Karten des Ladens werden aus dem Rig gezeichnet. `npm run atlas` baut all das mit,
neu nur, wenn sich etwas geändert hat.
Beim Neustart ein Fallstrick: Phaser verwendet dieselbe Szeneninstanz wieder, die
Feldinitialisierungen der Klasse laufen also **nicht** erneut.

**Eckfahnen zeigen die Rettungspunkte** ([ADR 0019](decisions/0019-eckfahnen-als-rettungspunkte.md)) —
grau und schlaff, solange nicht geholt, rot und im Wind, sobald sie es sind. Wie viele
ein Level verträgt, hängt an seiner Länge: bei 504 Kacheln der Start und **fünf**
Zwischenstopps. Der letzte steht bei Kachel 429, vor der Torfhalde; von dort bis ins
Stadion gibt es keinen mehr.


**Gegner schlagen lohnt sich** ([ADR 0020](decisions/0020-gegner-schlagen-lohnt-sich.md)).
Ein Fuchs bringt **vier Bälle**, ein Treffer kostet **fünf** — die Rechnung sagt damit
klar, was sich lohnt. Besiegen geht auf zwei Wegen: auf den Kopf springen, oder **einen
Ball hineintreten.** Damit sind die eigenen Bälle zugleich die Munition.

Denn ein getretener Ball ist ein Ball: Er springt, rollt aus, fällt ins Wasser und haut
Füchse um. Er bleibt 2,6 s liegen, bevor er verschwindet — sonst sieht man das Springen
gar nicht, auf das es ankommt.

**Drei Treffer sind ein Platzverweis.** Zwei gelbe Karten unter dem Pokal, dann die
rote. Die Karten gelten für **einen Anlauf**: Ein Platzverweis schickt an die letzte
Eckfahne, und dort fängt man mit drei Karten neu an. Beide machen dabei ein Gesicht —
der Wolf kneift die Augen zu (`autsch`), der Fuchs stellt sich hin und freut sich.

**Durchs Tor ist Schluss.** Die Schranke am Stadiontor **schwenkt hoch**, sobald Bronze
und die fünf Bälle beisammen sind — sie ist ein eigenes Teil mit Drehpunkt, nicht ein Bild, das heller wird. Dahinter
bleibt der Wolf stehen, die Steuerung ist aus, und er tanzt. Ein Ziel, das man verlassen
kann, ist kein Ziel.

**Kulisse wird wie die Figur gebaut:** erzeugen → schneiden → messen.

```bash
node werkzeug/kulisse-erzeugen.mjs --nur torfstapel   # Vorlage erzeugen
npm run kulisse                                       # schneiden und Atlas bauen
```

`kulisse-schneiden.mjs` zerlegt einen Bogen in seine Einzelteile und benennt sie aus
`kunst/vorlage/regeln-kulisse.mjs`; stimmt die Zahl nicht, wird **nicht geraten**.
`kulisse-bauen.mjs` setzt sie auf Spielgröße, misst je Teil die **tragende Fläche**
(bei einem Bohlenweg das Brett, nicht die Pfähle) und schreibt Atlas plus
`kulisse-teile.json`, dazu die ausgelieferten Pakete `kulisse-<paket>.webp`
([ADR 0056](decisions/0056-laden-in-paketen-webp-fingerabdruck.md)). Eine **Nahtprobe** zeigt aneinandergereihte Bodenstücke, damit
sich beurteilen lässt, was man am Einzelstück nicht sieht.

**Wie eng es für einen Menschen ist, steht jetzt je Stelle im Lernbericht**
(`werkzeug/spielraum.mjs`, A6): Fenster in ms und Erfolgsquote für Erwachsene und
Kinder, deren Ungenauigkeit (σ 2 bzw. 4 Bilder) **angenommen** ist. Die Messung
ergibt an der Folge des Lückenberichts in 28 von 29 Lücken dieselbe Kategorie wie
er. Für ein Kind am schwersten sind die Kanäle 15–24, 214–232 und 262–278 — mit der
besten gemessenen Lösung kommt es dort in rund 70 % der Versuche durch, ein
Erwachsener in 88–98 %. Befunde und die eine Abweichung:
[`wissen/2026-12-16-ein-level-vermessen.md`](wissen/2026-12-16-ein-level-vermessen.md#spielraum-für-menschen-a6-18122026).

**Jeder Browser rechnet dasselbe Spiel.** sin, cos, atan2, acos und hypot im Spielablauf rechnet
`src/logik/gleich-rechnen.ts` selbst, korrekt gerundet und nur aus genau festgelegten
Grundrechenarten ([ADR 0050](decisions/0050-gleich-rechnen-korrekt-gerundet.md)). Phasers
Kreis-Trennung tut das ebenso (`src/spiel/gleich-physik.ts`). Chrome und Firefox rechnen alle
zehn Bestwege mit denselben Prüfsummen, und die Archive blieben gültig. Was davon und von Zeit
und Zufall für Online-Koop noch abhängt, steht in
[`wissen/2026-12-24-gleiches-rechnen.md`](wissen/2026-12-24-gleiches-rechnen.md).

**Das Spiel ist schnell da und scharf.** Beim ersten Besuch steht nach 0,2 s eine Ladeanzeige
in Vereinsfarben. Das Menü ist bei Fast 4G nach 1,5 s bedienbar (0,74 MB statt 16,8 MB und
18 s), Level 1 nach 4 s. Die Kulisse kommt in Paketen je Level, ausgeliefert als WebP
mit Fingerabdruck im Namen. Der Wolf bleibt dabei bitgleich
([ADR 0056](decisions/0056-laden-in-paketen-webp-fingerabdruck.md)). Der Canvas zeichnet mit so
vielen Bildpunkten, wie der Bildschirm hat, höchstens doppelt so viele wie Spielpixel. Gerechnet
wird weiter in Spielpixeln. Die kleinen Wölfe im Menü bekommen Mipmaps
([ADR 0057](decisions/0057-zeichnen-in-geraeteaufloesung.md)). Messwerte und Werkzeuge
(`ladezeit-pruefen`, `pakete-pruefen`, `bilder-vergleichen`, `schaerfe-fotos`):
[`wissen/2026-12-24-ladezeit.md`](wissen/2026-12-24-ladezeit.md).

**Backend ist noch nicht angefangen.** Das Level-Schema entsteht erst, wenn ein Level
existiert ([ADR 0005](decisions/0005-level-als-daten.md)); Reihenfolge und Begründung
stehen in [`decisions/`](decisions/).

## Was hier liegt

```
kunst/vorlage/   Referenzbild, freigestellt und nachgezeichnet
kunst/teile/     die zerschnittenen Koerperteile + teile.json
kunst/           wolf.mjs, laufzyklus.mjs - handgebaute Figur (liegt vorerst)
kunst/           atlas-raster.mjs  Ausschnitt und Bildzahlen des Wolf-Atlas, fuer Atlas und Karten
                 ausstattung.mjs   welcher Pfad Fell, Trikot oder Schuh ist; Muster, Kopfmatrix
kunst/muster/    Fellmuster je Koerperteil (Fanshop)
kunst/artikel/   Kopf-Artikel in Kopfkoordinaten (Fanshop)
werkzeug/        freistellen.mjs    Figur aus dem Szenenbild loesen
                 vektorisieren.mjs  Pixelbild zu Kurven, auf Markenpalette,
                                    mit Mehrheitsfilter gegen Dithering
                 zerschneiden.mjs   Kurven auf Koerperteile verteilen
                 teile-mischen.mjs  Teile aus mehreren Vorlagen zusammensetzen
                 loecher-fuellen.mjs verdeckte Flaechen rekonstruieren
                 strichwerk.mjs     das Schwarz der Vorlage auf die Teile
                                    auftragen
                 abgleich.mjs       Figur gegen Vorlage messen (npm run
                                    abgleich)
                 loecher-zaehlen.mjs wo fehlt Flaeche, die die Vorlage hat
                                    (npm run loecher)
                 scheiben-messen.mjs wie gross eine Gelenkscheibe sein darf,
                                    ohne beim Drehen hervorzustehen
                 figur-bauen.mjs    die ganze Kette (npm run figur)
                 film.mjs           eine Animation als FOLGE ansehen: GIF
                                    und nummerierter Streifen (npm run film)
                 lupe.mjs           Ausschnitte gross, auf hellem UND
                                    farbigem Grund
                 vergleich.mjs      Figur neben und ueber der Vorlage
                 wolf-vorschau.mjs  Einzelbilder, Streifen, Bewegtbild
                 atlas.mjs          Animationen aus dem Rig zu einem
                                    Sprite-Atlas fuer Phaser (npm run atlas)
                 symbol.mjs         App-Symbol und Manifest fuer den
                                    Home-Bildschirm (laeuft mit npm run atlas)
                 vorschau-bild.mjs  Vorschaubild fuer GitHub (Social Preview) aus
                                    dem Rig nach docs/social-preview.png
                 fanshop-atlas.mjs  Bereichs- und Musterkarten, Kopfmatrizen und
                                    Kopf-Artikel fuer den Fanshop (ADR 0048; laeuft
                                    mit npm run atlas, neu nur bei Aenderung)
                 fanshop-pruefen.mjs Punkte, Kauf, Speicher, Umfaerben ohne Browser
                 fanshop-messen.mjs was das Umfaerben im Browser kostet
                 fanshop-laden-pruefen.mjs der Laden mit Tasten, Maus und Finger
                 fanshop-film.mjs   Looks in Bewegung: laufende Bilder und Streifen
                 webp-bauen.mjs     ausgelieferte WebP neben jedes PNG (ADR 0056;
                                    laeuft mit npm run atlas und kulisse)
                 auslieferung-vite.mjs Vite-Plugin: Dateien mit Fingerabdruck
                                    unter assets/, virtual:dateien
                 ladezeit-pruefen.mjs Ladezeit mit gedrosseltem Netz messen
                 pakete-pruefen.mjs fehlt einem Level ein Kulissenteil?
                 bilder-vergleichen.mjs WebP gegen PNG: verlustfrei bitgleich,
                                    Kulisse je Teil mit Vergleichsbild
                 schaerfe-fotos.mjs Fotos in Geraeteaufloesung (ADR 0057)
decisions/       Architecture Decision Records - das Warum
wissen/          Recherchiertes - damit nichts zweimal gesucht wird
server/          abgleich-dienst.mjs  der Abgleich-Dienst: Node + Postgres, teilt src/logik/ (ADR 0052)
                 datenbank.mjs  Postgres (pg) oder PGlite, Schema als Migration
                 Dockerfile     der Dienst als Container, gebaut aus dem Wurzelordner
                 package.json   eigene Abhängigkeiten des Dienstes (npm install in server/)
deploy/          spiel.Dockerfile, Caddyfile  das Spiel als Image: Caddy, CSP, Zwischenspeicher (ADR 0054)
.github/workflows/images.yml  baut die beiden Images für srv1 (ADR 0054)
src/index.html   das Spiel
src/haupt.ts     Phaser-Start
src/logik/       werte.ts     alle Spielwerte, hergeleitet und nachgemessen
                 bewegung.ts  welche Animation zu welchem Zustand
                 level-liste.ts, level-<name>.ts  die Level (ADR 0033)
                 erfolge.ts   was geschafft ist und was offen steht (ADR 0034)
                 fanshop.ts   Punkte, Katalog-Schema, Kauf, Anlegen, "Neu" (ADR 0048)
                 fanshop-katalog.ts  die Artikel als Daten
                 umfaerben.ts den Atlas umfaerben, Kopf-Artikel platzieren (ADR 0048)
                 menue.ts     was "Weiter" startet, die Elternschranke, Pfeile zwischen Knöpfen (ADR 0045)
                 profile.ts   Profile auf dem Gerät: Liste, Namensraum, Umstellung, Bildcode (ADR 0047)
                 namen.ts     die Wortlisten für Profilnamen, gebeugt nach Geschlecht (ADR 0047)
                 abgleich.ts  zwei Stände eines Profils ohne Konflikt zusammenführen (ADR 0047, 0052)
                 kopplung.ts  was Spiel und Abgleich-Dienst teilen: Kurzcode, Geheimnis, Kartenlink, Prüfung (ADR 0052)
                 qr.ts        QR-Code für die Spielerkarte, selbst gebaut: Byte-Modus, Stufe M, Version 1-6 (ADR 0052)
                 einstellungen.ts  Landschaft, Touch: lesen, ändern, alte Merker übernehmen (ADR 0045)
                 schraegen.ts Mühlenflügel und Dächer als Linien (ADR 0035)
                 bruecke.ts   Maße und Gelenke der Klappbrücke (ADR 0037)
                 dorf.ts      Autos, Boßelkugeln, Heuwagen, Einkaufswagen (ADR 0039)
                 markt.ts     Riesenrad, Autoscooter, Wildwasserbahn, Waage (ADR 0040)
                 hafen.ts     Möwe, Netzbäume, Kräne, Schiff, Laderaum (ADR 0042)
                 wind.ts, meer.ts  Böen nach der Uhr, Tretboote, Jollen, Bootshaus (ADR 0051)
                 eingabe.ts   was ein Spieler je Takt will: fünf Schalter, ein Byte
                 bildformat.ts wie breit das Bild für ein Fenster wird (16:9 bis 21:9)
                 gleich-rechnen.ts sin, cos, atan2, acos, hypot: in jedem Browser dieselben Bits (ADR 0050)
                 - keine davon kennt Phaser (ADR 0006)
src/spiel/       szene-menue.ts    das Hauptmenü mit Profilwahl, Einstellungen, „Über“ und Elternschranke
                 szene-auswahl.ts  die Levelauswahl
                 szene-fanshop.ts  der Fanshop: Reiter, Artikel, Wolf zur Probe (ADR 0048)
                 wolf-look.ts      der Wolf in seinem Look: eine Textur je Aussehen
                 einstellungen.ts  der eine Speicherplatz für alle Einstellungen (ADR 0043, Regel 2)
                 profil-ablage.ts  die Profile im Browser; jeder Teil eines Kindes liegt in seinem Namensraum
                 erfolge-ablage.ts der Speicherplatz für den Fortschritt des aktiven Profils
                 fanshop-ablage.ts Fanshop-Besitz und Abschlüsse im Profil (Teil „fanshop“)
                 abgleich-ablage.ts Weiterspielen auf anderen Geräten: Abgleich, Karte, Kurzcode (ADR 0052)
                 karte-druck.ts    die Druckansicht der Spielerkarte
                 qr-kamera.ts      die Karte mit der Kamera lesen, wo der Browser QR-Codes kennt
                 szene-probe.ts    das Spiel, dieselbe Szene fuer jedes Level
                 dorf.ts           stellt Strasse, Wagen und Zettel ins Bild
                 markt.ts          stellt Fahrgeschaefte, Buden und Lampen ins Bild
                 hafen.ts          stellt Möwe, Kutter, Kräne und die gemalte Kaje ins Bild
                 meer.ts           Boote, Fahnen, Kräuseln, Verleiherin und Vögel am Timmeler Meer
                 eingabe-quellen.ts Tastatur, Gamepad, Touch je Spieler; allein steuern alle drei
                 touch-knoepfe.ts  die Knöpfe für Tablets; liest jedes Bild, was unter den Fingern liegt
                 vollbild.ts       Vollbild beim ersten Tippen und über den Knopf im Menü
                 buehne.ts         hält Menü und Auswahl auf breitem Bild mittig
                 sprechblase.ts    weisse Blase mit Spitze fuer alles, was Figuren sagen
                 hintergrund.ts    die Landschaft dahinter, reine Zierde (ADR 0038)
                 tageslauf.ts      vom Morgen bis zum Feuerwerk, reine Zierde (ADR 0040)
                 fluessig.ts       Zwischenbilder für Schirme über 60 Hz, reine Anzeige (ADR 0041)
                 gleich-physik.ts  Phasers Kreis-Trennung mit gleich-rechnen (ADR 0050)
kunst/bruecke.mjs, kunst/dorf.mjs, kunst/hintergrund.mjs  zeichnen Klappbruecke, Dorfteile und Landschaft
kunst/dorf-kulisse.mjs, kunst/markt-kulisse.mjs, kunst/hafen-kulisse.mjs, kunst/meer-kulisse.mjs  zeichnen Haeuser, Buden und Pflaster aus den Leveltabellen
ausgabe/         Renderergebnisse und Atlas, nicht eingecheckt
```

**Die Figur bewegt sich.** Dreizehn Animationen nach dem
[Kanon](wissen/2026-12-13-animations-kanon.md): `idle`, `gehen`, `rennen`, die fünf
Sprungphasen einzeln, fünf Leerlaufgesten. Dazu Blinzeln und eine Blickrichtung, die
der Bewegung folgt statt dem Spieler.

Vier der zwölf Grundsätze sind umgesetzt, nicht nur notiert:

| Grundsatz | wie |
|---|---|
| Slow In / Slow Out | Smoothstep beim Zwischenrechnen |
| Follow Through | je Teil ein Versatz beim Ablesen — der Schwanz hinkt 0,14 Zyklen nach |
| Anticipation | eigene Phase vor Sprung und Strecken |
| Squash and Stretch | Drehpunkt am **Boden**, sonst heben sich die Füße beim Landen |

**Die Reihenfolge der weiteren Arbeit steht**
([ADR 0010](decisions/0010-mechanik-vor-grafik-grauklotz-zuerst.md)): Mechanik vor
Grafik, aber getestet wird am echten Modell statt am Grauklotz.

## Spielen

```bash
npm install
npm run spielen     # baut den Atlas und startet den Entwicklungsserver
```

Das Spiel beginnt mit dem **Hauptmenü** ([ADR 0045](decisions/0045-hauptmenue-vor-der-levelauswahl.md)):
große Kacheln mit Bild und einem Wort.

| Kachel | |
|---|---|
| **Weiter** | ins nächste offene Level. Ohne Fortschritt heißt sie **Los!** und startet Level 1 |
| **Level** | zur Levelauswahl |
| **Zu zweit** | zur Levelauswahl zu zweit: zwei Wölfe an einem Gerät, siehe unten |
| Schild oben links | wer gerade spielt: Wolf vor seiner Farbe, Name. Antippen führt zu „Wer spielt?“. Eine kleine Wolke daran: noch nicht abgeglichen (siehe unten) |
| Zahnrad, oben rechts | Einstellungen: Landschaft an/aus, Touch-Knöpfe Auto/An/Aus, Bildcode des Profils an/aus |
| Vier Ecken, oben links | Vollbild an und aus; nur wo der Browser es kann |
| **i**, oben rechts | Über das Spiel, Version, Dank. Dahinter „Für Erwachsene“ |

**Profile** ([ADR 0047](decisions/0047-profile-auf-dem-geraet.md)): bis zu 8 je Gerät. Auf einem
frischen Gerät fragt das erste „Los!“ (oder „Level“) nach dem Namen: gewürfelt aus den
[Wortlisten](plaene/2026-12-24-namen-wortlisten.md), etwa „Flinker Wolf 7“, mit „Neu würfeln“ und
einer von acht Farben; eine freie Eingabe gibt es nicht. Gibt es mehrere Profile oder hat eines
einen Bildcode, beginnt das Spiel mit **„Wer spielt?“**: je Profil eine Kachel, dazu „Neu“. Der
Bildcode (drei von neun Bildern, zuerst aus) schützt vor Verwechslung unter Geschwistern, nicht
vor Angriffen. Ein „Neues Spiel“ gibt es nicht: Wer von vorn will, legt ein neues Profil an.

**„Für Erwachsene“** liegt hinter einer Rechenaufgabe (zweistellig mal einstellig, große
Zifferntasten; falsch führt zurück). Dort lassen sich unter „Profile“ ein vergessener Bildcode
ausschalten und Profile löschen (mit Rückfrage, „Nein“ vorgewählt). Dahinter stehen außerdem die
zwei getrennten Spendenwege und der Quellcode, alle drei noch als „kommt bald“ ohne Link ([ADR 0003](decisions/0003-keine-werbung-sondern-spenden.md),
[ADR 0044](decisions/0044-profile-koop-level-und-fell-im-fanshop.md)). Sonst gibt es nirgends
einen Spendenhinweis. Der Platz für „Freunde“ ist in
`szene-menue.ts` vorgesehen und ausgeblendet (`KACHELN`, `da: false`).

**Weiterspielen auf anderen Geräten** ([ADR 0052](decisions/0052-weiterspielen-auf-anderen-geraeten.md))
gibt es nur, wenn das Spiel mit einer Dienstadresse gebaut ist; sonst fehlen alle Knöpfe dafür und
das Spiel fragt nie ein Netz. Hinter der Elternschranke steht dann „Weiterspielen“: ein Schalter für
das Gerät, zuerst **aus**. Ist er an, gleicht jedes Profil still mit dem Abgleich-Dienst ab (beim
Öffnen des Menüs, nach jedem Erfolg, beim Profilwechsel). Unter „Profile“ zeigt „Weiterspielen“ die
**Spielerkarte**: Wolf, Name, acht Bildzeichen (10 Minuten gültig) und einen QR-Code (gilt bis
„Karte erneuern“), druckbar über eine eigene Druckansicht. Auf dem anderen Gerät: bei „Wer spielt?“
oder auf der Namensseite **„Ich spiele schon“** und die acht Bilder tippen, die Karte vor die
Kamera halten (nur wo der Browser QR-Codes kennt) oder den QR-Code mit der Handykamera scannen.
`?level=` gleicht nie ab.

```bash
(cd server && npm install)                # einmal: Abhängigkeiten des Dienstes, nur in server/
npm run abgleich-dienst                   # Dienst auf http://127.0.0.1:5290
VITE_ABGLEICH_DIENST=/api npx vite        # Spiel, das ihn kennt; Vite reicht /api/… an 5290 weiter
```

In Git Bash `MSYS_NO_PATHCONV=1` davor, sonst wird aus `/api` ein Windows-Pfad.

Der Dienst speichert in Postgres; ohne Datenbank-Variablen nimmt er PGlite in
`server/daten/pglite` (nicht eingecheckt): je Profil ID, Hash des Geheimnisses, den Stand und
den letzten Abgleich, keine IP. Das Schema legt er beim Start selbst an, auf die Datenbank wartet
er. Einstellungen nur über Umgebungsvariablen:

| Variable | |
|---|---|
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` | die Datenbank (oder `DATABASE_URL`) |
| `ABGLEICH_DB_PASSWORT_DATEI` | Datei mit dem Passwort (Docker-Secret) |
| `ABGLEICH_PORT`, `ABGLEICH_HOST` | 5290, 127.0.0.1 (im Container 0.0.0.0) |
| `ABGLEICH_PFAD` | Präfix vor allen Wegen, Vorgabe leer (`/profil/…`, `/gesund`) |
| `ABGLEICH_HERKUNFT` | wer per Browser fragen darf (CORS), kommagetrennt, genau verglichen; leer: niemand von woanders |
| `ABGLEICH_VERTRAUTER_PROXY` | wessen `X-Forwarded-For` zählt; leer: niemandes |

`GET /gesund` fragt die Datenbank (sonst 503); bei `SIGTERM` lässt der Dienst laufende Anfragen
zu Ende gehen.

**Auf srv1** ([ADR 0054](decisions/0054-spiel-und-abgleich-auf-srv1.md)) laufen Spiel und Dienst
als zwei Images: das Spiel unter `https://games.fehntjer-woelfe.de` (Caddy, `deploy/Caddyfile`,
mit CSP; einbetten darf die Vereinsseite), der Dienst unter `https://api.fehntjer-woelfe.de` mit
eigenem Postgres. **Phase 1** ist das Spiel ohne Dienstadresse – ohne Abgleich, ohne Knöpfe
dafür, ohne Anfragen ins Netz; **Phase 2** baut es mit
`VITE_ABGLEICH_DIENST=https://api.fehntjer-woelfe.de`. Die CI
(`.github/workflows/images.yml`) baut beide Images nach `ghcr.io/ftrauernicht/fehntjer-woelfe-spiel`
und `…-abgleich`, `:<commit>` bei jedem Push, `:betrieb` nur nach Freigabe.

```bash
docker build -f server/Dockerfile -t fehntjer-woelfe-abgleich .        # aus dem Wurzelordner
docker build -f deploy/spiel.Dockerfile -t fehntjer-woelfe-spiel .     # Phase 1
docker build -f deploy/spiel.Dockerfile --build-arg VITE_ABGLEICH_DIENST=https://api.fehntjer-woelfe.de -t fehntjer-woelfe-spiel .
```

Im Menü: **Pfeile** oder WASD wählen, **Enter** oder Leertaste nimmt, **Esc** geht eine Ebene
zurück. Maus und Finger lösen beim Loslassen aus, je Finger für sich: Ein aufliegender
Handballen oder ein zweiter Finger schluckt keinen Tipp (vier Zeiger von Anfang an,
[Fingertipps in Phaser](wissen/2026-12-24-fingertipps-in-phaser.md)). Gespeichert wird nur im Browser:

| Schlüssel | |
|---|---|
| `fehntjer-woelfe:einstellungen` | Landschaft, Touch und „Weiterspielen“, für das ganze Gerät (ein früher mit H gesetztes „Landschaft aus“ gilt weiter) |
| `fehntjer-woelfe:profile` | die Profile (höchstens 8) und wer gerade spielt ([ADR 0047](decisions/0047-profile-auf-dem-geraet.md)) |
| `fehntjer-woelfe:profil:<id>:erfolge` | der Fortschritt eines Profils; weitere Teile eines Kindes liegen daneben |
| `fehntjer-woelfe:profil:<id>:abgleich` | Geheimnis und letzter Abgleich des Profils; bleibt auf dem Gerät ([ADR 0052](decisions/0052-weiterspielen-auf-anderen-geraeten.md)) |

Wer nur öffnet, hinterlässt nichts. Ein Fortschritt unter dem früheren Schlüssel
`fehntjer-woelfe:erfolge` wird beim Laden das erste Profil. Alles, was zu einem Profil gehört, trägt
einen Änderungszeitpunkt und lässt sich ohne Konflikt zusammenführen (`src/logik/abgleich.ts`);
dieselbe Funktion rechnet im Spiel und im Abgleich-Dienst.

In der **Levelauswahl** ist offen das erste Level und jedes, dessen Vorgänger geschafft ist; je
Level merkt sich der Browser den besten Rang, die meisten Bälle und die beste Zeit. Esc oder der
Pfeil oben links führen zurück ins Menü. `?level=<name>` an der Adresse führt direkt ins Level,
auch in ein gesperrtes; ohne Menü und ohne Auswahl.

Pfeiltasten oder WASD, Leertaste springt, X tritt, unten hockt. Ein Gamepad geht ebenso:
Steuerkreuz oder Stick, A springt, X oder B tritt. Auf einem Tablet erscheinen bei der ersten
Berührung Knöpfe: links ◀ ▶ ▼, rechts Springen und Treten, oben rechts „?“ (Auftrag
nochmal), Neustart und Levelauswahl, am Ziel „weiter“. Eine Taste blendet sie wieder aus;
das Zahnrad im Menü stellt sie auf Auto, An oder Aus. Solange sie zu sehen sind, spricht
der Auftrag von Knöpfen statt von Tasten.

**Handy und Tablet:** Das erste Tippen mit dem Finger schaltet einmal ins Vollbild und, wo der
Browser es kann (Android), ins Querformat; der Knopf oben links im Menü schaltet es wieder ein.
Das iPhone kennt kein Vollbild für Webseiten: Dort „Teilen → Zum Home-Bildschirm“, dann startet
das Spiel mit eigenem Symbol ohne Browserleiste. Das Bild ist immer 720 hoch; auf einem
längeren Bildschirm wird es breiter statt mit Streifen (bis 21:9), man sieht seitlich etwas
mehr. Die Spielregeln hängen nicht an der Bildgröße. Die Einblendung oben links zeigt
die laufende Animation, Tempo und Kojotenzeit — sie ist zum Einstellen da, nicht fürs
fertige Spiel. **^** (die Taste links der 1) blendet sie aus und wieder ein, **F2**
öffnet das Debug-Menü (beides nur im Entwicklungsbau, siehe „Das Debug-Menü").

**Zu zweit** ([ADR 0049](decisions/0049-lokal-zu-zweit.md)) spielen zwei Kinder an einem Gerät
dasselbe Level, in jedem Level: Spieler 1 mit **WASD** und **F** (tritt), Spieler 2 mit den
**Pfeilen** und **L**, oder jeder mit seinem Gamepad. Touch bleibt bei Spieler 1, R, Enter und
Esc gelten für beide. Direkt: `?level=<name>&spieler=2`. Über jedem Wolf steht sein Schild
(„Spieler 1“ rot, „Spieler 2“ schwarz), oben links hat jeder seine Karten. Die Kamera schaut auf
die Mitte und zoomt bis 0,8 heraus; wer weiter zurückbleibt, wird vom Bildrand mitgenommen.
Wer ins Wasser fällt, die dritte Karte bekommt oder vors Auto läuft, schwebt in einer **Blase**
zum anderen und steht dann neben ihm – erst wenn beide draußen sind, geht es zurück an die Fahne.
Bälle, Punkte, Zettel und Tor zählen für beide; einer durchs Tor reicht. Zu zweit Geschafftes
geht nicht in die eigene Bestenliste. Die Regeln dahinter prüft `node werkzeug/koop-pruefen.mjs`
ohne Browser, das Spiel zu zweit `werkzeug/zuzweit-pruefen.mjs` mit echten Tastendrücken.

**Was nur zu zweit geht** ([ADR 0053](decisions/0053-koop-stellen-und-leveltyp.md)) steht nur in
Leveln mit `LEVELTYP: "zuzweit"`. Ein solches Level startet nur zu zweit. In der Auswahl steht es
in einer eigenen Reihe „Zu zweit“ unter der Saison, allein grau („Nur zu zweit“).
`npm run level:pruefen` wacht darüber. Vier Stellen gibt es, jede mit Schild:

| Stelle | was man tut |
|---|---|
| **Räuberleiter** | einer duckt sich (S oder ↓), der andere springt ihm auf den Kopf und kommt über die Mauer; drüben schiebt er den Riegel der Pforte auf |
| **Zwei Platten** | auf jeder Platte steht einer, dann senkt sich das Schleusentor; es bleibt kurz offen, schließt nie auf einem Wolf und bleibt offen, wenn beide durch sind |
| **Doppelpass** | den gelb umrandeten Ball dem anderen zuspielen, der schießt ihn ins Tor, jedes Stück binnen 3 s; dann geht das Tor dahinter auf |
| **Schleuse** | beide Platten auf dem oberen Ufer öffnen das obere Tor; stehen beide im Kahn und ist das Tor zu, fährt die Kammer hinunter („Alle an Bord!“), unten geht das untere Tor auf |

Dazu gibt es **Türme**, auf deren Plattform man nur mit Räuberleiter kommt.

Das erste Koop-Level ist **„An der Schleuse“** (`?level=schleuse&spieler=2`), in Westgroßefehn.
Man läuft am Kanal entlang und kommt am Haus des Schleusenwärters über die Gartenmauer. Dann
geht es durch die Schleuse und zum Doppelpass vor dem Scheunentor des Museums. Hinten liegen
die Wiesen am Fehntjer Tief mit Aussichtsturm, Siel und einem letzten Doppelpass. Es laufen
nur fünf Füchse, keiner an einer Koop-Stelle.

Ausprobieren lassen sich die Stellen einzeln auf der Bühne: `?level=koop-probe&spieler=2`, in
der Auswahl mit `?buehnen`. Prüfen:

- `node werkzeug/koop-stellen-pruefen.mjs`: ohne Browser.
- `node werkzeug/koop-buehne-pruefen.mjs`: im Browser, `--fotos <ordner>` für Bilder.

Dass ein Koop-Level **zu zweit zu schaffen** ist, beweist eine feste Tastenfolge für beide.
Eine Regie (`werkzeug/regie/<name>.mjs`) schreibt sie:
`node werkzeug/folge-zuzweit.mjs --regie werkzeug/regie/schleuse.mjs`.
Nachprüfen geht mit `--pruefen probe/schleuse-zuzweit.json`, Bilder gibt es mit
`--fotos <ordner> [--bei 1850,3180]`. `level:pruefen` misst daran die Länge.

**M nimmt deinen Lauf auf** (nur im Entwicklungsbau): Das Spiel startet neu, ab dem
ersten Bild wird mitgeschrieben; nochmal M beendet und lädt eine JSON-Datei herunter.
Nichts geht ins Netz. Wozu: siehe „Eingabefolgen und Mitschnitt".

Der Atlas wird bei jedem Start neu gebaut (`npm run atlas`, mit den Fanshop-Karten) und liegt in `ausgabe/` —
erzeugte Binärdateien gehören nicht in die Versionsgeschichte. **Quelle der Animationen
bleibt das Rig**, nicht der Atlas: Geändert wird in `kunst/animationen.mjs`, abgenommen
wird in der Animations-Schau ([ADR 0011](decisions/0011-animation-schau-als-verstaendigungswerkzeug.md)).

## Ein Level dazubauen

Ein Level ist eine Datei und eine Zeile ([ADR 0033](decisions/0033-level-sind-austauschbar.md)):

1. `src/logik/level-<name>.ts` nach dem Format in `src/logik/level.ts`. Vorlage ist
   `level-wieke.ts`; was die Zahlen bedeuten, steht im Kopf von `level-probe.ts`.
2. Eine Zeile mit Name und Titel in `src/logik/level-liste.ts`. Die Reihenfolge dort ist
   die Spielreihenfolge.

```bash
npm run schweben          # liegt jedes Teil auf? Nennt sonst die nächsten gültigen Plätze
npm run level:pruefen     # Pokalgrenzen, Torbälle, Land/Kanal, Gegner, Rettungspunkte
# ansehen: npm run spielen, dann /?level=<name>
node werkzeug/lerner.mjs <name> durchkommer --bis-geschafft --url <server>   # kommt man durch?
node werkzeug/lerner.mjs <name> sammler --minuten 5 --url <server>           # sind alle Bälle zu holen?
```

Die ersten beiden laufen in jedem Bau mit. Dass man durchkommt, beweist nur der Lerner.
Liegt ein Ball erst nach einem Umweg zurück und nach oben, hilft `werkzeug/wegweiser.mjs`:
Man nennt ihm die Etappen (`probe/<name>-etappen.json`), gesucht wird weiter mit Zufall,
und jede Etappe wird vom Levelanfang aus nachgespielt. Ist ein genannter Ball weggerollt,
sucht er ihn dort, wo er jetzt liegt.
Werkzeuge ohne eigenen Level-Schalter nehmen `LEVEL=<name>` aus der Umgebung.

| Level | Datei | Durchkommer | Sammler |
|---|---|---|---|
| Durchs Fehn | `level-probe.ts`, 504 Kacheln | 74 s | 43 von 43 Bällen (Platin), 93 s |
| An der Wieke | `level-wieke.ts`, 434 Kacheln | 58 s | 39 von 39 Bällen (Platin), 92 s |
| Im Dorf | `level-dorf.ts`, 446 Kacheln | 67 s | 49 von 49 Bällen (Platin), 109 s |
| Auf dem Gallimarkt | `level-gallimarkt.ts`, 468 Kacheln | 60 s | 50 von 50 Bällen (Platin), 111 s |
| Im Hafen | `level-hafen.ts`, 474 Kacheln | 68 s | 52 von 52 Bällen (Platin), 130 s |
| Am Timmeler Meer | `level-meer.ts`, 474 Kacheln | 66 s | 46 von 46 Bällen (Platin), 96 s |

`werkzeug/wind-pruefen.mjs` rechnet ohne Browser nach, dass jeder Wind fair ist: Zeichen vor Kraft,
eine Fahne vor jeder Strecke über Wasser, jede Pflichtlücke auch bei Flaute oder Gegenwind zu
schaffen, kein Gegner an einer Wasserkante ([ADR 0051](decisions/0051-wind-am-timmeler-meer.md)).
Es läuft in `npm run level:pruefen` mit.
`werkzeug/dorf-pruefen.mjs` prüft ohne Browser, dass Autos für Wartende halten.
`werkzeug/auswahl-pruefen.mjs` prüft Auswahl, Freischalten und Speicher mit echten
Tastendrücken. `werkzeug/menue-pruefen.mjs` prüft Hauptmenü, Einstellungen und Elternschranke
mit Tasten und Mausklicks; `--fotos <ordner>` legt von jeder Seite ein Bild ab.
`werkzeug/profile-pruefen.mjs` prüft Namen, Profilregel, Zusammenführen, Speicher (Umstellung,
kaputte Liste, neuere Fassung, Wechsel, Löschen) und die Profilwahl mit Tasten und Mausklicks;
`--ohne-browser` nur die Regel. `npm run dienst:pruefen` prüft den Abgleich-Dienst mit zwei
simulierten Geräten über HTTP (auseinander und wieder gleich, Kurzcode, Ablauf, Erneuern, Löschen,
Grenzen, Proxy und CORS, Gesundheit, Beenden, was in der Datenbank steht) gegen PGlite, einmal
direkt und einmal über den Treiber `pg`, und den QR-Code mit einem eigenen Leser;
mit `PGHOST`, `PGUSER`, `PGDATABASE` und `ABGLEICH_DB_PASSWORT_DATEI` (oder `DATABASE_URL`) prüft
`node werkzeug/dienst-pruefen.mjs` gegen ein echtes Postgres (die CI gegen Postgres 18).
`werkzeug/auslieferung-pruefen.mjs --phase 1|2` prüft das gebaute Spiel hinter dem echten
`deploy/Caddyfile` mit einem lokalen Caddy (`CADDY_PFAD`): Kopfzeilen und CSP, Abgleich über
einen zweiten Host, Druckseite, Kamera, Einbettung mit und ohne Vollbild, keine Einbettung bei
Fremden; in Phase 1, dass keine Anfrage das Gerät verlässt.
`werkzeug/weiterspielen-pruefen.mjs` prüft dasselbe im Spiel mit drei Browsern als drei Geräte,
über die Knöpfe; es braucht einen Entwicklungsserver mit `VITE_ABGLEICH_DIENST`. `werkzeug/namen-uebersicht.mjs`
schreibt die [Übersicht der Wortlisten](plaene/2026-12-24-namen-wortlisten.md) neu.

## Der Bot, der selbst spielt

Das Spiel kann sich selbst spielen — über dieselben Tasten wie ein Mensch,
angeschlossen an der einzigen Stelle, an der das Spiel nach einer Taste fragt.
Er findet, was keine Standmessung findet: wo man hängenbleibt, wo der
naheliegende Sprung der tödliche ist, was ein Fehlschlag kostet.

Gesteuert wird er über den Messhaken auf der laufenden Seite:

```js
const s = messhaken.scene.getScene("probe");
s.botStarten();                 // zusehen, in Echtzeit
s.botBericht();                 // Tode, Treffer, zäheste Abschnitte

// Eine Stelle so oft anfahren, bis klar ist, wie eng sie ist:
await s.botKampagne({ name: "Kanal 36-41", startKachel: 33, zielKachel: 42,
  versuche: 4, schrauben: [{ haltedauer: 0.1, absprungVor: 0.5 },
                           { haltedauer: 0.2, absprungVor: 0.5 }] });
```

**Gemessen wird im Schnelllauf**, der die Szene selbst Schritt für Schritt
treibt — rund achtmal so schnell wie Echtzeit und unabhängig vom Bildtakt des
Fensters. Echtzeit ist zum Zusehen da. Eine Messung, bei der das Spiel
gedrosselt lief, meldet sich selbst als `MESSUNG UNGÜLTIG`
([ADR 0028](decisions/0028-der-bot-spielt-selbst.md)).

Was dabei herauskommt, liegt **pro Level** in [`probe/`](probe/README.md):

```bash
node werkzeug/bot-gedaechtnis.mjs probe lesen
```

**Für Entwurfsfragen taugt der Bot aber nicht.** Wer reagiert, misst sich
selbst: Dieselbe Stelle, an der er 0 % meldete, hat in Wahrheit unbegrenzten
Spielraum. Dafür gibt es den Entwurfsbericht.

## Der Entwurfsbericht — wie eng ist jede Lücke

Nicht „schafft der Bot das Level", sondern **je Lücke eine Zahl**: wie weit
darf man den entscheidenden Tastendruck verschieben, bevor es bricht. Abgespielt
wird eine feste Tastenfolge, der Bot entscheidet nichts.

```bash
node werkzeug/level-bericht.mjs probe              # messen, Fenster sichtbar
node werkzeug/level-bericht.mjs probe 0 320 --kopflos
node werkzeug/vorfuehren.mjs probe                 # in Echtzeit ansehen
```

Das Fenster läuft **sichtbar mit**, damit man sieht, wenn etwas hängt.
Zusätzlich meldet das Werkzeug einen Hänger selbst: eine **Startprobe** vor
jeder Lücke prüft, ob die Figur dort überhaupt vom Fleck kommt, ein
**Zeitwächter** bricht nach 180 s ab und schreibt „keine Aussage" statt stumm
weiterzumahlen, und jede Generation nennt ihre Versuchszahl, jede Lücke ihre
Dauer.

| Spielraum | Urteil |
|---|---|
| unter 60 ms | SEHR ENG — Glückssache, auch für Geübte |
| 60–120 ms | ENG — für Geübte, nicht für Gelegenheitsspieler |
| 120–400 ms | GUT — spürbar, aber fair |
| über 400 ms | LASCH — niemand merkt, dass da eine Hürde war |

Findet eine Generation keine Folge, kommt die nächste mit größerem Vorrat: nur
laufen · ein bis drei Sprünge · erst zurück für Anlauf · anstoßen und aus dem
Stand · und zuletzt **fragen** — ein Modell bekommt Gelände, Spielregeln und die
gescheiterten Versuche und schlägt einen anderen *Ansatz* vor, keinen anderen
Zeitpunkt. Mit `ANTHROPIC_API_KEY` fragt es selbst, sonst legt es die Frage
unter `ausgabe/fragen/` ab.

Ein zweiter Lauf liest die Folgen des ersten aus `probe/<szene>-abschnitte.json`
und probiert sie zuerst. Das spart das Suchen, nicht das Ausmessen — der
Spielraum wird weiterhin vollständig gerastert, sonst stünde dort „geht noch"
ohne Zahl. Der eigentliche Zweck ist ein anderer: Fällt eine Folge durch, die
vorher trug, meldet der Bericht **welche Lücke deine Leveländerung getroffen
hat** und misst sie neu. Mit `--ohne-gedaechtnis` bleibt es aus,
mit `--nicht-speichern` unverändert.

Hilfswerkzeuge: `gelaende-lesen.mjs` (Tritte, Lücken, Höhen), `stand-pruefen.mjs`
(trägt dieser Startpunkt?), `mess-fenster-zu.mjs` (Notbremse für
stehengebliebene Messfenster; mit `--ports 9410-9419` nur die eines Strangs).
Wie die Zahlen zustande kommen und welche fünf
Fehler ein Messwerkzeug unglaubwürdig machen, steht in
[wissen/2026-12-16-ein-level-vermessen.md](wissen/2026-12-16-ein-level-vermessen.md).

## Nichts schwebt — die Auflage-Regel

**Was steht, steht auf etwas** ([ADR 0030](decisions/0030-was-steht-steht-auf-etwas.md)).
In den Leveldaten (`src/logik/level-probe.ts`) trägt ein Teil, das aufliegt,
keine Höhe — nur sein x (linke Bildkante, in Kacheln) und, wo unter ihm zwei
Ebenen liegen, `"oben"`, `"mitte"` (die zweite von oben) oder `"unten"`. Die Höhe rechnet `levelPlatzieren()` in
`src/logik/auflage.ts`, dieselbe Funktion für Szene und Prüfung.

Jedes Teil hat eine Auflage-Art (`AUFLAGE` in `kunst/vorlage/regeln-kulisse.mjs`,
ohne Eintrag `steht`):

| Auflage | Regel |
|---|---|
| `steht` | mindestens **80 %** der gemessenen Fußspanne liegen auf, höchstens **2 px** Luft — auf Gelände gemessen an der gemalten Narbe, Spalte für Spalte |
| `schwimmt` | Fuß zu mindestens 80 % über Wasser, auf dem Spiegel |
| `steckt` | um `eintauchen.wasser` bzw. `eintauchen.land` eingetaucht (Pfähle, Bülten, Eckfahnen) |
| `frei` | darf schweben — heute nur die Pokale |

Auf Klappe, Kahn und Schranke darf nichts stehen; nur Bälle liegen dort und
fahren mit.

**Prüfen:**

```bash
npm run schweben                            # Bauprobe, ohne Browser, unter 1 s
node werkzeug/auflage-vorab.mjs --alle      # jedes Teil mit Höhe und Unterlage
node werkzeug/auflage-faelle.mjs            # die festen Fälle der Regel, ausführlich
```

Im Entwicklungsbau zeigt die Szene jeden Verstoß als roten Rahmen am Teil und in
der Konsole; `npm run spielen` startet trotzdem, damit man die Stelle sieht.

**Was den Bau anhält:** `npm run spiel:bauen` läuft `kulisse` → `schweben` →
`atlas` → `vite build`. Rot und damit kein Bau bei

- einem Verstoß im Level (Meldung mit Tabelle, Eintrag, x und Grund),
- einer Ausnahme, zu der es keinen Verstoß gibt,
- einem roten festen Fall — dann rechnet die Regel selbst anders als festgelegt,
- fehlendem `ausgabe/atlas/kulisse-teile.json` (Exit 2).

Bekannte Ausnahmen und mitfahrende Bälle stehen in jeder Ausgabe, halten aber
nicht an.

**Ausnahme erklären** — nur, wenn Verschieben im Level nicht geht: in
`AUSNAHMEN` in `src/logik/level-probe.ts` ein Eintrag mit der Tabelle, dem x
**genau** wie in der Tabelle, und dem Grund:

```ts
{ tabelle: "SCHMUCK", x: 14.7, grund: "warum dieser Halm so stehen muss" },
```

**Nach einer Änderung an Kulissenbildern**, `regeln-kulisse.mjs` oder
`kulisse-bauen.mjs` zusätzlich im laufenden Spiel messen — die Bauprobe kennt
nur die Zahlen aus `kulisse-teile.json`, nicht das gerenderte Bild:

```bash
# Spielserver muss laufen; SPIEL_URL zeigt auf ihn (hier der von npm run spielen)
SPIEL_URL=http://localhost:5173/ node werkzeug/schweben-messen.mjs      # jedes gezeichnete Teil gegen die sichtbare Oberfläche
SPIEL_URL=http://localhost:5173/ node werkzeug/mitfahren-pruefen.mjs   # Bälle auf Klappe und Kahn, Wolf auf den Bohlen
SPIEL_URL=http://localhost:5173/ node werkzeug/auflage-abgleich.mjs    # Flächenmodell gegen die Körper der Szene
```

## Wiederholbar messen

Jede Messung beruht darauf, dass dieselben Tasten ab demselben Anfang denselben
Lauf ergeben. Dafür gilt:

- **Messung ankündigen** vor dem Neustart: `szene.messungAnkuendigen(startwert)`.
  Das legt den Zufall fest (ob ein Fuchs flach schießt oder flankt, wohin Bälle
  fliegen) und hält die Browserschleife ab dem Aufbau an — sonst laufen zwischen
  Neustart und Messung Bilder unbestimmter Zahl und Länge.
- **Messläufe takten die Szene selbst** und wecken die Schleife erst am Ende
  wieder (`messlauf`, auch bei einem Fehler).
- **Durchläufe sind verwundbar.** `botLauf` zählt Gegnertreffer wie im Spiel;
  nur Stellenmessungen (`botDrehbuch`, `botSpur`, `botKampagne`) schalten
  Gegner ab, damit die Stelle gemessen wird und nicht der Zufall.

```bash
node werkzeug/gleichlauf-pruefen.mjs probe                 # der gelernte Weg, 3 Läufe, Prüfsumme über die ganze Welt
node werkzeug/gleichlauf-pruefen.mjs probe --start 114     # ab einer Eckfahne, nach Marken
node werkzeug/zeichnen-pruefen.mjs probe                   # dasselbe Spiel mit und ohne Bild? (Der Lerner übt ohne)
node werkzeug/gleichlauf-pruefen.mjs probe --ohne-ankuendigung   # zum Vergleich: der alte Weg
```

Die Prüfung vergleicht alle 60 Bilder eine Prüfsumme über Wolf, Gegner, Bälle,
Kahn, Klappe, Uhr und Zufall und meldet die erste Abweichung. Mehrere Messungen
gleichzeitig brauchen getrennte Debug-Ports (`--port`) und, wenn am Code
gearbeitet wird, einen eigenen Spielserver (`SPIEL_URL=http://localhost:5190/`),
damit kein Neuladen per HMR in eine laufende Messung fährt.

### Gleich in jedem Browser

Für Online-Koop muss auch ein anderer Browser aus denselben Tasten dasselbe Spiel rechnen
([ADR 0050](decisions/0050-gleich-rechnen-korrekt-gerundet.md)):

```bash
SPIEL_URL=http://localhost:5190/ node werkzeug/gleichlauf-browser.mjs alle --browser chrome,firefox
SPIEL_URL=http://localhost:5190/ node werkzeug/gleich-rechnen-pruefen.mjs --chrome   # oder --firefox, ohne: Node
node werkzeug/gleich-rechnen-pruefen.mjs --regel     # kein Math.sin & Co. im Ablauf (in npm run level:pruefen)
```

Das erste spielt je Level den Weg aus dem Lerner-Archiv in jedem Browser und vergleicht die
Prüfsummen alle 60 Bilder. Firefox läuft kopflos mit frischem Profil
(`werkzeug/mess-firefox.mjs`). Safari geht von Hand, siehe
[Wissensblatt](wissen/2026-12-24-gleiches-rechnen.md#wie-man-es-misst).

### Spielstand: zurückkehren statt nachspielen

`szene.standSichern()` liefert die ganze Welt als reines JSON (Wolf, Gegner,
Bälle samt der zur Laufzeit erzeugten, feste Körper, Zähler, Zufall,
Ereignisbuch, Zeitgeber, Kamera), `szene.standLaden(stand)` setzt sie wieder
ein — in dieselbe oder in eine frisch gestartete Szene. Was dazugehört und
warum, steht in `src/spiel/spielstand.ts`. Bekommt die Szene ein neues Feld,
das dort nicht eingeordnet ist, **verweigert `standSichern` den Dienst** und
nennt es: Ein vergessenes Feld soll auffallen, nicht still einen anderen Lauf
ergeben.

```bash
node werkzeug/stand-treue.mjs --bilder 24000         # sichern, laden, gleiche Tasten: gleiche Welt?
node werkzeug/stand-treue.mjs --vergessen letzteRettung --ohne-zeit   # Gegenprobe: muss ROT werden
node werkzeug/stand-treue.mjs --folge probe/probe-archiv-durchkommer.json --ohne-zeit
#   Tasten = Zielweg des Lerners statt der Fahrregel: deckt das ganze Level ab,
#   auch wenn die Regel nach einer Levelaenderung irgendwo ertrinkt.
```

Geprüft wird nicht nur die Prüfsumme, sondern auch das Ereignisbuch und der
volle Stand 120 Bilder nach dem Laden — die Gegenprobe zeigt, dass ein
vergessener Haltezeit- oder Bildzähler **nur** dort auffällt. Laden kostet
rund 3 ms, Abspielen bis Kachel 250 rund 1 s in enger Schleife und über 40 s
so, wie `botLauf` heute taktet (`setTimeout` je Bild).

Gegnerbälle eines besiegten Gegners schrumpfen im Spieltakt, nicht mit einem
Phaser-Tween: Tweens rechnen mit der Wanduhr (`Date.now`) und waren im
Schnelllauf weder wiederholbar noch sicherbar.

### Eingabefolgen und Mitschnitt

- **`szene.botFolge(startKachel, folge, optionen)`** spielt eine Folge nach
  [`probe/archiv-schema.md`](probe/archiv-schema.md) (`[{t:"RJ", n:12}, …]`) Bild für
  Bild mit festen 1/60 s, nach demselben Vorlauf wie `botLauf` (9 Bilder ohne Taste
  nach dem Einsetzen), meldet alle 6 Bilder die Zelle und gibt das Ereignisbuch ab
  Bild 1 zurück. Mit `startwert` in den Optionen kündigt es selbst an und startet
  neu; `startKachel: null` heißt: nicht einsetzen, kein Vorlauf (Levelanfang, wie
  `create()` ihn stellt). Weitere Optionen: `pruefAlle`, `nachEnde`,
  `echtzeit`/`tempo` (auch als Funktion, unter 1 Zeitlupe), `echtzeitAb` (bis dahin
  ungezeichnet vorspulen), `halt` (Abbruch, Ende `abgebrochen`), `verwundbar`,
  `abbrechenBeiTod`, `spur`, `vorlauf`.
  Logik in `src/spiel/bot-folge.ts`, ohne Phaser — der Lerner kann `zelleVon` &
  Co. direkt aus Node laden.
- **Der Mitschnitt** (Taste M) schreibt je Bild die Tasten **und die tatsächliche
  Bildlänge** mit, dazu Startwert, Physikrest und `levelPruefsumme`
  (`src/logik/level-pruefsumme.ts`). Ein Mensch spielt mit ungleich langen Bildern;
  dieselben Tasten mit festen 1/60 s wären ein anderer Lauf.
  Das Ereignisbuch am Ende kommt mit (wo du gestorben bist, getroffen wurdest).
  `mitschnittAbspielen(daten)` spielt bitgenau nach, samt Ereignisbuch, `mitschnittAlsFolge(daten)` macht
  daraus eine Folge mit festen Bildern als Startgerüst für den Lerner — und misst, ab
  wann sie dem Original davonläuft (bisher nach 1–6 s, Toleranz 0,25 Kacheln).
- **Zu zweit** steht in einer Folge vor den Tasten von Spieler 2 ein Strich (`"RJ|LS"`); ohne
  Strich drückt Spieler 2 nichts. Der Mitschnitt schreibt zu zweit beide mit (`start.spieler: 2`).
  `szene.botRegie(waehle, bilder)` fragt je Bild eine Funktion nach den Tasten und gibt die
  gespielte Folge zurück. Darauf baut `werkzeug/folge-zuzweit.mjs` (siehe „Was nur zu zweit geht“).

```bash
node werkzeug/folge-pruefen.mjs        # jede Taste wirkt; 4x dieselbe Folge, 3x mit Füchsen
node werkzeug/mitschnitt-pruefen.mjs   # echte Tastendrücke, freie Schleife, Wiedergabe = Aufnahme
node werkzeug/mitschnitt-pruefen.mjs --zuzweit   # dasselbe mit zwei Spielern an einer Tastatur
```

**Wache gegen Tweens.** Phasers `TweenManager` rechnet mit der Wanduhr (`Date.now()`),
nicht mit der Bildlänge (siehe oben). Folge und Mitschnitt melden in `warnungen`, wenn
während eines Laufs ein Tween lief — heute läuft im Spiel keiner, ein neuer fiele so auf.

### Der Lerner: zurückkehren, erkunden, merken

`werkzeug/lerner.mjs` sucht wie Go-Explore: ein **Archiv aus Zellen** (Ort, Höhe,
Boden — beim Durchkommer dazu die **Füllstufe** des Pokals, sonst stünde er vor dem
geschlossenen Stadiontor), aus dem er eine Zelle wählt, ihren **Spielstand lädt**
und von dort 30–120 Bilder aus **Bausteinen** probiert (laufen, warten, kurz/lang
springen, Absprung verschieben, ducken, Anlauf nehmen, schießen …) — gewichtet nach
dem Grund, den die Szene dort zuletzt gemeldet hat. Der Wolf ist dabei verwundbar.

```bash
# Spielserver eines Strangs: npx vite --port 5191 --strictPort
SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs --minuten 10   # lernt, 3 Arbeiter (--arbeiter: höchstens halbe Threads minus 2)
SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs --bestweg 3    # Zielweg 3x vom Levelanfang
SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs --nur-pruefen  # jede Zelle nachspielen
SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs --vergessen-ab 325   # Level ab dort umgebaut
node werkzeug/lernkarte.mjs        # zusehen: http://localhost:5199/
node werkzeug/lern-bericht.mjs probe   # probe/probe-erkenntnisse.md
```

- **Das Archiv** `probe/probe-archiv-durchkommer.json` bleibt über Sitzungen und
  wird alle zwei Sekunden geschrieben (`laeuft`, Arbeiter, Versuche — die Lernkarte
  zeigt, wenn es steht). Es enthält **Folgen, keine Spielstände**: Ein Stand ist an
  den Bau gebunden; die Folge ist der Beweis. Beim Start und beim ersten Gebrauch
  einer Zelle wird ihre Folge vom Levelanfang nachgespielt — landet sie woanders,
  steht die **erste Abweichung** in `veraendert`, und alles dahinter auf diesem Weg
  fliegt aus dem Archiv und wird neu erschlossen.
- **Stichprobe** jede Minute: eine geladen gefundene Zelle am Stück nachspielen.
  Nur wenn das stimmt, beweisen die Folgen etwas.
- Sanft anhalten: Datei `probe/probe-archiv-durchkommer.json.halt` anlegen
  (Strg+C beendet sofort; geschrieben ist dann der Stand von vor höchstens 2 s).
  Der Lerner verbraucht die Datei und löscht sie. Solange er läuft, liegt daneben
  `….json.lauf` mit seiner pid — ein zweiter Lerner auf dasselbe Archiv startet
  dann nicht (Code 4).
- Schema und alle Erweiterungen: [`probe/archiv-schema.md`](probe/archiv-schema.md).

### Das Debug-Menü

Den Lerner aus dem laufenden Spiel starten, ihm zusehen und seine Wege im Spiel
abspielen — **nur im Entwicklungsbau** (`npm run spielen` oder `npx vite`); im
gebauten Spiel gibt es weder Menü noch Schnittstelle
([ADR 0031](decisions/0031-debug-menue-im-spiel.md)).

| Taste | |
|---|---|
| **F2** | Menü auf / zu. Solange es offen ist, gehen keine Tasten ins Spiel |
| **^** | Einblendung oben links aus / ein (Taste links der 1; gemerkt über den Neustart, nicht im Spielstand) |
| **Esc** | einen Bot-Lauf im Spiel anhalten |

Das Menü gilt dem Level, das im Spiel läuft. Für ein anderes erst dorthin wechseln.

Oben die **Lernkarte** (dieselbe wie `lernkarte.mjs`, eingebettet): Level als Streifen,
Zellen, Ereignisse, Bestwert, Arbeiter. Ein Klick ohne Ziehen wählt die Stelle für
„Lauf ab hier". Darunter vier Spalten:

- **Lerner starten** — Persona, *Aus Archiv weiterlernen* oder *Frisch anfangen*,
  Arbeiter 1–3, Minuten (0 = ohne Grenze), Startwert (gilt nur frisch — ein Archiv
  bringt seinen mit), *bis geschafft*, *Arbeiter sichtbar* (Chrome-Fenster),
  *nur nachprüfen* (nach einer Leveländerung), erster Debug-Port (Standard 9490).
  **Frisch schreibt in eine eigene Datei** `probe/<level>-archiv-<persona>-frisch.json`
  (in `.gitignore`) und überschreibt nur einen früheren Frisch-Lauf, nie das
  gewachsene Archiv. *Anhalten* legt die Halt-Datei an; der Lerner beendet seine
  Runde, schreibt das Archiv mit `laeuft: false` und schließt seine Chromes. Wirkt
  das nach 90 s nicht, wird der Prozessbaum beendet und das Archiv auf
  `laeuft: false` gesetzt (Stand des letzten Zwei-Sekunden-Schreibens).
  Es läuft immer nur ein Lerner; einer aus dem Terminal wird erkannt
  (Sperrdatei oder frisch geschriebenes `laeuft: true`) und kann von hier
  angehalten werden.
- **Stand** — Bestwert, durchs Stadiontor ja/nein, Pokal des Bestwegs gegen die
  Torgrenze, Versuche, Zellen, „Stand vor N s", Arbeiter mit Zelle und Dauer. Eine
  rote Warnung erscheint, wenn der Lerner läuft, das Archiv sich aber über 60 s
  nicht geändert hat (dann mit seiner letzten Ausgabezeile), oder wenn ein Archiv
  „läuft" sagt, aber niemand mehr schreibt.
- **Letzte Ereignisse** (mit Grund) und die **Ausgabe des Lerners**.
- **Im Spiel ansehen** — Tempo 0,5× / 1× / 2× / 4× (auch während des Laufs),
  *Bestlauf ansehen* (Zielweg, sonst der Weg zum Bestwert, vom Levelanfang),
  *Neueste Entdeckung ansehen* (Weg zur zuletzt gefundenen Zelle), *Lauf ab hier*
  (Weg zur gewählten Zelle; bis 3 s davor vorgespult, danach gehört die Tastatur
  dir — dort weiterspielen). Das Menü geht dabei zu, oben rechts zeigt eine
  Plakette „Bot spielt" mit Tempo und Stopp. Dazu der **Mitschnitt** (wie Taste M)
  starten/beenden und den letzten abspielen.

Die Schnittstelle (`werkzeug/debug-schnittstelle.mjs`, nur von diesem Rechner,
Starten/Anhalten nur als JSON ohne fremden Origin):

```text
GET  /__debug/lerner/stand?level=&persona=&quelle=archiv|frisch
POST /__debug/lerner/start   {level, persona, quelle, arbeiter, minuten, startwert, bisGeschafft, sichtbar, nurPruefen, port}
POST /__debug/lerner/stop    {level, persona, quelle}
GET  /__debug/lerner/weg?level=&persona=&quelle=&art=best|neueste|zelle[&zelle=|&x=]
GET  /__debug/lernkarte/?level=&persona=&quelle=&eingebettet=1
```

Zum Ausprobieren ohne das echte Archiv: `DEBUG_ARCHIV_ORDNER=<ordner mit einer Kopie>`
und `DEBUG_LERNER_PORT=<erster Port>` beim Start von Vite setzen.

### Wie eng ist es für einen Menschen?

Der Lerner drückt aufs Bild genau. `werkzeug/spielraum.mjs` fragt an jeder Stelle
des Berichts (Kanal, Steg, Kante, Gegnerhäufung) und an mehreren Lösungen des
Archivs (Zielweg plus die drei häufigsten), wie viel Ungenauigkeit sie verträgt:

- **Fenster:** Jedes Ereignis der Passage (Druck und Loslassen von Springen,
  Ducken, Schießen; jeder Richtungswechsel) wird allein um ±1…±12 Bilder
  verschoben. Das zusammenhängende Stück um 0 in ms, mit den Schwellen des
  Lückenberichts; das engste Ereignis ist das Fenster der Lösung. LASCH heißt
  „mindestens 400 ms".
- **Ungenauigkeit:** alle Ereignisse zugleich, normalverteilt, 200-mal je Persona
  mit fester Saat. σ = 2 Bilder (Erwachsener) und 4 Bilder (Kind) sind
  **Annahmen**, nicht gemessen (`--personen erwachsen:2,kind:4`).
- **Geglättet:** jede Lösung zusätzlich ohne die Tasten, die sie nicht braucht
  (Anhalten, kurzes Links, Schüsse ins Leere …) — der Lerner drückt sie, ein
  Mensch nicht, und im Modell wiegen sie schwer.
- **Methodenprobe:** die feste Folge des Lückenberichts, mit derselben Messung,
  dazu ein Nachbau seiner eigenen Rechnung. Sie muss dieselbe Kategorie ergeben,
  sonst misst A6 etwas anderes (`--nur-probe` rechnet nur sie neu, ~1 min).

```bash
# Spielserver eines Strangs: npx vite --port 5193 --strictPort
node werkzeug/spielraum.mjs --url http://localhost:5193/          # alles, 3 Chromes, ~25 min
node werkzeug/spielraum.mjs --url http://localhost:5193/ --nur-ziel --stellen kanal-214-232
node werkzeug/lern-bericht.mjs probe   # Spalte "Spielraum: Mensch (Lückenbericht)"
```

Gespielt wird aus Spielständen: Jeder Weg einmal vom Levelanfang, dann ein Stand
kurz vor der Stelle, und jede Variante lädt ihn. Vorher muss die unveränderte
Passage aus dem Stand im selben Bild ankommen wie am Stück. Ergebnis:
`probe/probe-spielraum.json`.

**Was das Modell nicht kann:** Der Mensch darin drückt blind nach der Uhr. Wer
einen Sprung verpatzt, gleicht beim nächsten nicht aus; solange er „rechts" hält,
ist das gleichgültig, bei Anhalten und Wenden unterschätzt es ihn. Die σ prüft erst
ein Mitschnitt (Taste M). Und gemessen werden Lösungen des Lerners — gibt es einen
bequemeren Weg, den er nicht kennt, kennt ihn auch diese Messung nicht.

## Ansehen

```bash
npm run wolf        # 8 Bilder; "npm run wolf -- 12" für mehr
npm run vergleich   # Figur neben und über der Vorlage
npm run teile       # freistellen, nachzeichnen, zerschneiden
node werkzeug/animation-schau.mjs   # Animationen als Seite bauen
```

**Die Animationen laufen im Browser.** `animation-schau.html` ist eigenständig, braucht
aber einen Server — `file:` reicht nicht:

```bash
python -m http.server 8787 --bind 127.0.0.1
# dann http://127.0.0.1:8787/ausgabe/animation-schau.html
```

Die Seite benutzt **denselben** Zeichencode wie die Standbilder (`figur-bau.mjs` wird
hineinkopiert, nicht nachgebaut). Hätte sie einen eigenen Weg, liefen die beiden
auseinander und man wüsste nicht mehr, welcher der richtige ist.

Ergebnis in `ausgabe/`:

| Datei | wofür |
|---|---|
| `einzel/*.png` | **Abnahme.** Jedes Bild in voller Größe |
| `lauf-streifen.png` | Rhythmus auf einen Blick |
| `lauf.webp` | Bewegung — zeigt das Zappeln, das im Streifen unsichtbar bleibt |
| `posen.png` | Stehen, Absprung, Steigen, Scheitel, Fallen |
| `vergleich.png` | **Abgleich mit der Vorlage.** Drittes Feld zeigt beides übereinander |
| `zuordnung.png` | **Prüfansicht der Teile.** Jedes Körperteil eingefärbt — Fehlzuordnungen sind sofort sichtbar |

**Die Trennung ist Absicht.** Der Markenleitfaden verlangt die Abnahme am Einzelbild in
voller Größe: *„jede Figur so groß, dass man Arme, Pfoten, Ohren, Schwänze und Finger
zählen kann"*. Ein Kontaktbogen taugt für den Rhythmus, nicht für die Abnahme. Bei
Animationen kommt die Bewegung als dritte Prüfung dazu — ein Zyklus kann als Streifen
stimmig aussehen und trotzdem zappeln.

## Die Figur ändern

Alles Gestalterische liegt in `kunst/`:

- **Aussehen** — die Teile in `kunst/teile-rig-figur/`, erzeugt aus den Vorlagen. Von
  Hand nachziehen geht über `kunst/teile-hand/` (siehe unten).
- **Zusammenbau** — `kunst/vorlage/regeln-rig.mjs`. Dort stehen Zeichenreihenfolge,
  Gelenkpunkte, Gelenkscheiben und die Überstände an Ellbogen und Knie — jeweils mit
  der Messung daneben, die den Wert begründet.
- **Bewegung** — `kunst/animationen.mjs`. Eine Animation ist eine Folge von Takten, ein
  Takt ist ein Satz Winkel. Die Zeitwerte sind eingestellt, nicht hergeleitet:
  angesehen, geändert, wieder angesehen.

`kunst/wolf.mjs` und `laufzyklus.mjs` sind die stillgelegte handgebaute Figur. Sie haben
bewiesen, dass die Mechanik trägt, und dass Nachbauen aus der Beschreibung es nicht tut.
Nichts davon fließt mehr ins Spiel.

Ein neuer freispielbarer Look ist ein Satz Farbwerte, kein neues Bild. Das ist der ganze
Zweck des Aufbaus.

### Ein einzelnes Teil von Hand nachziehen

Die Teile des Rigs sind normale SVGs im gemeinsamen Feld 608 × 780 und dürfen in jedem
Zeichenprogramm aufgemacht werden. Nur nicht in `kunst/teile-rig-figur/` — das Verzeichnis
schreibt `npm run figur` jedes Mal neu.

Stattdessen nach **`kunst/teile-hand/`** kopieren und dort bearbeiten. Was dort liegt,
legt der Bau ganz zum Schluss über das erzeugte Teil; es überlebt jeden Neubau.
Einzelheiten und die zwei Attribute, die Bedeutung tragen, stehen in
[`kunst/teile-hand/LIESMICH.md`](kunst/teile-hand/LIESMICH.md).

```bash
cp kunst/teile-rig-figur/rumpf.svg kunst/teile-hand/   # einmalig
# bearbeiten
npm run schau                                          # ansehen
```

## Regeln

Verbindlich für Mitarbeit — auch für KI-Agenten: [CLAUDE.md](CLAUDE.md).

Kurzfassung: Farben und Figurenbeschreibung sind gemessen und nicht Geschmackssache
(Vereinsrot `#BF0B02`, **beide Wölfe haben blaue Augen**), keine Reißzähne, keine echten
Nachbarvereine als Gegner, keine Sponsorenlogos im Repository.

## Verwandte Repositories

| | |
|---|---|
| [`fehntjer-woelfe`](https://github.com/ftrauernicht/fehntjer-woelfe) | Website, Markenleitfaden, später Login und Kabine |

## Lizenz

Der **Quellcode** steht unter der [MIT-Lizenz](LICENSE). Ausgenommen sind die Maskottchen
in jeder Form, die Kulissen- und Figurenbilder sowie Name und Wappen der Fehntjer Wölfe und
des SV Großefehn e.V.; für sie sind alle Rechte vorbehalten. Einzelheiten im
[Geltungsbereich der LICENSE](LICENSE).

**Herkunft der Bilder:** Die Vorlagen des Maskottchens und die Bogen, aus denen Kulissenteile
und Gegner geschnitten sind, wurden mit einem Bildgenerator (Gemini) erzeugt. Die Figur im
Spiel ist daraus vektorisiert und als Gelenkfigur gebaut; Häuser, Buden, Brücken und
Landschaften sind als Code gezeichnet. Fotos, Schriften oder Töne aus fremden Quellen
liegen hier nicht.

Sicherheitslücken bitte privat melden: [SECURITY.md](SECURITY.md).
