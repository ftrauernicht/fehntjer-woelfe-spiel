# Namen für Profile: die Wortlisten

**Stand:** 24.12.2026. **Zur Durchsicht durch den Eigentümer**, bevor die Oberfläche sie benutzt.
**Erzeugt** von `werkzeug/namen-uebersicht.mjs` aus [`src/logik/namen.ts`](../src/logik/namen.ts). Wer ein Wort
ändert, ändert es dort und lässt das Werkzeug neu schreiben. **Entscheidung:** [ADR 0044](../decisions/0044-profile-koop-level-und-fell-im-fanshop.md),
[ADR 0047](../decisions/0047-profile-auf-dem-geraet.md).

## So entsteht ein Name

Ein Adjektiv, ein Nomen und eine Zahl: **„Flinker Wolf 7“**. Das Adjektiv richtet sich nach dem Geschlecht
des Nomens: „Flinker Wolf“, „Flinke Möwe“, „Flinkes Reh“. Jedes Paar ist gleich wahrscheinlich.

- Eine freie Eingabe gibt es nicht. So entsteht kein Klarname, und kein Kind kann einem anderen einen gemeinen Namen geben.
- Doppelte Namen sind erlaubt. Heißen zwei Profile auf einem Gerät gleich, bekommen sie verschiedene Zahlen.
- Die Zahl läuft von 1 bis 99, ohne 14, 18, 28, 69, 74, 84, 88 (Codes für Rechtsextremes, 69 anzüglich).

## Wie viele

|  | Zahl |
| --- | ---: |
| Adjektive | 54 |
| Nomen | 137 (72 der, 39 die, 26 das) |
| gesperrte Paare | 3 |
| **Namen ohne Zahl** | **7.395** |
| Zahlen | 92 |
| Namen mit Zahl | 680.340 |

Der längste Name hat 27 Zeichen („Blitzschnelles Eichhörnchen“).
Auf einer Kachel steht er in zwei Zeilen: Adjektiv oben, Nomen und Zahl darunter.

## 30 Beispiele

Gezogen wie im Spiel, mit festem Startwert:

- Prächtiges Boot 66 · Munterer Rasen 6 · Pfiffiger Kutter 2
- Wendiges Pferd 93 · Gewitzter Sturm 49 · Stürmische Birke 51
- Quirliges Polarlicht 64 · Hellwache Düne 56 · Wilde Eckfahne 53
- Schlaues Boot 93 · Hellwacher Kanal 48 · Freundliche Amsel 17
- Goldenes Finale 94 · Schlaue Boje 20 · Cleverer Meteor 16
- Strahlender Stollen 72 · Freundlicher Pass 60 · Kunterbuntes Dribbling 29
- Kunterbunter Delfin 52 · Plietsche Wolke 54 · Zauberhafter Funke 56
- Flinke Boje 41 · Gewitzter Fußball 77 · Clevere Welle 27
- Ballsichere Torlinie 32 · Strahlender Vulkan 12 · Muntere Düne 50
- Wendiger Wimpel 8 · Schnelles Flutlicht 38 · Leuchtender Gecko 3

## Die Adjektive

| Grundform | der … | die … | das … |
| --- | --- | --- | --- |
| flink | Flinker | Flinke | Flinkes |
| schnell | Schneller | Schnelle | Schnelles |
| blitzschnell | Blitzschneller | Blitzschnelle | Blitzschnelles |
| pfeilschnell | Pfeilschneller | Pfeilschnelle | Pfeilschnelles |
| wendig | Wendiger | Wendige | Wendiges |
| geschickt | Geschickter | Geschickte | Geschicktes |
| sportlich | Sportlicher | Sportliche | Sportliches |
| sprungstark | Sprungstarker | Sprungstarke | Sprungstarkes |
| ballsicher | Ballsicherer | Ballsichere | Ballsicheres |
| torhungrig | Torhungriger | Torhungrige | Torhungriges |
| fair | Fairer | Faire | Faires |
| stark | Starker | Starke | Starkes |
| schwungvoll | Schwungvoller | Schwungvolle | Schwungvolles |
| mutig | Mutiger | Mutige | Mutiges |
| tapfer | Tapferer | Tapfere | Tapferes |
| furchtlos | Furchtloser | Furchtlose | Furchtloses |
| schlau | Schlauer | Schlaue | Schlaues |
| klug | Kluger | Kluge | Kluges |
| clever | Cleverer | Clevere | Cleveres |
| pfiffig | Pfiffiger | Pfiffige | Pfiffiges |
| gewitzt | Gewitzter | Gewitzte | Gewitztes |
| plietsch | Plietscher | Plietsche | Plietsches |
| neugierig | Neugieriger | Neugierige | Neugieriges |
| hellwach | Hellwacher | Hellwache | Hellwaches |
| fleißig | Fleißiger | Fleißige | Fleißiges |
| treu | Treuer | Treue | Treues |
| fröhlich | Fröhlicher | Fröhliche | Fröhliches |
| lustig | Lustiger | Lustige | Lustiges |
| witzig | Witziger | Witzige | Witziges |
| munter | Munterer | Muntere | Munteres |
| heiter | Heiterer | Heitere | Heiteres |
| quirlig | Quirliger | Quirlige | Quirliges |
| frech | Frecher | Freche | Freches |
| wild | Wilder | Wilde | Wildes |
| cool | Cooler | Coole | Cooles |
| lässig | Lässiger | Lässige | Lässiges |
| gelassen | Gelassener | Gelassene | Gelassenes |
| gemütlich | Gemütlicher | Gemütliche | Gemütliches |
| verträumt | Verträumter | Verträumte | Verträumtes |
| freundlich | Freundlicher | Freundliche | Freundliches |
| glücklich | Glücklicher | Glückliche | Glückliches |
| golden | Goldener | Goldene | Goldenes |
| silbern | Silberner | Silberne | Silbernes |
| bunt | Bunter | Bunte | Buntes |
| kunterbunt | Kunterbunter | Kunterbunte | Kunterbuntes |
| strahlend | Strahlender | Strahlende | Strahlendes |
| leuchtend | Leuchtender | Leuchtende | Leuchtendes |
| funkelnd | Funkelnder | Funkelnde | Funkelndes |
| sonnig | Sonniger | Sonnige | Sonniges |
| magisch | Magischer | Magische | Magisches |
| zauberhaft | Zauberhafter | Zauberhafte | Zauberhaftes |
| prächtig | Prächtiger | Prächtige | Prächtiges |
| fabelhaft | Fabelhafter | Fabelhafte | Fabelhaftes |
| stürmisch | Stürmischer | Stürmische | Stürmisches |

## Die Nomen

**Tiere**

- *der:* Wolf, Otter, Igel, Dachs, Biber, Luchs, Adler, Falke, Delfin, Pinguin, Hamster, Panda, Koala, Tiger, Löwe, Bär, Eisbär, Elch, Storch, Kiebitz, Spatz, Specht, Rabe, Frosch, Gecko
- *die:* Eule, Hummel, Libelle, Giraffe, Ameise, Amsel, Lerche, Elster, Gazelle, Raupe, Forelle
- *das:* Reh, Pony, Küken, Lama, Alpaka, Erdmännchen, Eichhörnchen, Känguru, Nashorn, Pferd, Murmeltier, Glühwürmchen

**Fußball**

- *der:* Ball, Fußball, Elfmeter, Kopfball, Volley, Pass, Doppelpass, Freistoß, Eckball, Pokal, Wimpel, Schal, Pfiff, Konter, Tunnel, Lupfer, Treffer, Torjubel, Hattrick, Stollen, Rasen
- *die:* Flanke, Eckfahne, Torlinie, Abwehr
- *das:* Tor, Trikot, Netz, Stadion, Flutlicht, Dribbling, Finale

**Küste und Fehn**

- *der:* Seehund, Deich, Kanal, Kutter, Leuchtturm, Torf, Anker, Kompass, Strandkorb, Seestern, Hafen, Kluntje
- *die:* Möwe, Robbe, Krabbe, Wieke, Klappbrücke, Mühle, Windmühle, Welle, Brise, Ebbe, Flut, Fähre, Sandburg, Düne, Boje
- *das:* Boot, Segel, Kanu, Watt, Leuchtfeuer, Nordlicht

**Natur**

- *der:* Blitz, Sturm, Wind, Donner, Stern, Komet, Mond, Regenbogen, Wirbelwind, Funke, Polarstern, Meteor, Planet, Vulkan
- *die:* Sonne, Wolke, Pusteblume, Sonnenblume, Eiche, Kastanie, Birke, Rakete, Sternschnuppe
- *das:* Polarlicht

## Gesperrte Paare

Beide Wörter sind allein harmlos, erst das Paar meint etwas anderes.

- **Goldener Bär:** Preis der Berlinale und nah an einer Süßigkeiten-Marke
- **Silberner Bär:** Preis der Berlinale
- **Goldener Kompass:** Titel eines Romans und Films

## Gestrichen, und warum

Geprüft wurde jedes Wort gegen jedes Wort der anderen Liste. Ein Wort, das auch nur in einem Paar
beleidigend, anzüglich, peinlich oder zweideutig wird, ist ganz gestrichen; Sperrpaare gibt es nur, wo das zu viel wäre.

**Adjektive**

- heiß, scharf, süß, geil, sexy, kess, flott: anzüglich, sobald ein Tier dahintersteht („flotte Biene“, „heiße Schnecke“)
- fix: „Fixer“ ist auch ein Wort für Drogenabhängige
- blau: heißt auch betrunken
- rot, schwarz, braun, grün, gelb, grau: politisch oder rassistisch belegt; „Roter Stern“ ist ein echter Verein, „Grauer Wolf“ das Zeichen einer rechtsextremen Bewegung
- dick, dünn, klein, groß, lahm, langsam, faul, dumm, böse, einsam: Spott über Körper oder Können, oder düster („einsamer Wolf“, „böser Wolf“, „lahme Ente“)
- hell: „ein Helles“ ist ein Bier
- frisch: vor einem Tier klingt es nach Fleisch
- weise: klingt wie „Waise“
- nordisch: rassistisch belegt
- friesisch, ostfriesisch: Herkunft als Eigenschaft; dazu die Ostfriesenwitze
- kühn: so heißt auch eine Lebensmittelmarke
- windig, listig, zappelig: abwertend („windiger Typ“)
- sausend: „einen sausen lassen“
- lieb, brav, putzig, winzig: für Zehn- bis Zwölfjährige peinlich
- edel, dunkel, müde, hoch: Beugung mit Sonderregel (edler, dunkle, müder, hoher) – lieber gar nicht als einmal falsch
- prima, super, spitze, klasse, lila, rosa: lassen sich nicht beugen

**Nomen**

- Schnecke, Biene, Maus, Katze, Hase, Muschel, Eichel, Pflaume, Gurke, Banane, Nuss: anzüglich oder Schimpfwort, sobald ein Adjektiv davorsteht
- Gans, Kuh, Sau, Schwein, Ziege, Esel, Affe, Ratte, Huhn, Pute, Zicke, Schaf, Kamel, Ochse, Hund, Qualle, Kröte: gängige Schimpfwörter (nur der Seehund ist drin)
- Walross, Hering, Wattwurm: Spott über den Körper
- Hengst, Stute, Bock: anzüglich
- Kater: auch das Gefühl nach zu viel Alkohol
- Meise, Kauz: „eine Meise haben“, „komischer Kauz“
- Faultier, Seepferdchen: Spott: faul; Schwimmabzeichen der Kleinsten
- Fuchs, Keiler: Gegner im Spiel
- Uhu, Kicker, Mannschaft: Markennamen (Klebstoff, Zeitschrift, Nationalmannschaft)
- Fohlen, Kleeblatt, Zebra: Spitznamen echter Vereine
- Schwalbe: im Fußball das vorgetäuschte Foul
- Latte, Torlatte, Pfosten: anzüglich bzw. Schimpfwort
- Schuss, Torschuss: „goldener Schuss“ (Drogen), „einen Schuss haben“
- Fahne: „eine Fahne haben“; dafür steht die Eckfahne drin
- Sieg: Nähe zu Nazi-Parolen
- Moor: klingt wie ein rassistisches Wort
- Tee, Kristall, Krokodil, Pilz: klingt nach Drogen oder ist der Name einer
- Schneeflocke: Schimpfwort für Empfindliche
- Tornado, Orkan, Hai: Kampfflugzeug, Unglück, Horrorfilm („Weißer Hai“)
- Torwart, Stürmer, Kapitän, Schiri: Personen tragen ein Geschlecht, Tiere und Dinge nicht
- Käfer, Ente: Automarken; „flotter Käfer“, „lahme Ente“
- Kahn, Torfkahn: Oliver Kahn, ein echter Torwart
- Taube, Elf: mehrdeutig (die Taube = gehörlose Frau; der Elf, die Elf)
- Grätsche, Abseits: Foul bzw. „ins Abseits geraten“
- Löwenzahn: Titel einer Fernsehsendung

## Grenzfälle, die drin sind

Bewusst aufgenommen. Wenn eines davon nicht passt: streichen.

- **Möwe:** ist im Hafen-Level die, die den Ball holt (ADR 0042). Gehört trotzdem an die Küste.
- **Adler, Löwe, Storch:** im Plural Spitznamen echter Vereine (Frankfurt, 1860, Kiel). Einzeln und mit Adjektiv kein Vereinsname.
- **Goldener Ball:** heißt auch ein Fußballpreis. Kein Markenname, darum drin.
- **frech, wild:** für Kinder eher Lob („frecher Lupfer“, „wilde Hummel“).
- **gemütlich, verträumt:** freundlich gemeint, vor einem Fußballwort aber leicht ironisch („gemütlicher Konter“).
- **Torf, Watt, Kluntje, Wieke:** Fehn und Küste; Kinder von dort kennen sie, andere lernen sie.
- **Rabe, Elster:** „Unglücksrabe“, „diebische Elster“ – mit den Adjektiven hier nicht gemeint.

## Was nicht geprüft werden kann

- Ob ein Name an einer bestimmten Schule ein Spitzname für jemanden ist. Dafür gibt es „Neu würfeln“.
- Zwei Profile nebeneinander ergeben keinen Satz; jedes steht auf seiner eigenen Kachel.
