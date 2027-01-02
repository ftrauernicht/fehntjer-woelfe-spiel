# fehntjer-woelfe-spiel

[![CI](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/ci.yml/badge.svg)](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/ci.yml)
[![Images](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/images.yml/badge.svg)](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/images.yml)
[![Lizenz: MIT (Code)](https://img.shields.io/badge/Lizenz-MIT%20(Code)-blue.svg)](LICENSE)

Jump’n’Run im Browser mit dem Maskottchen der **Fehntjer Wölfe**, einer
Nachwuchsmannschaft des SV Großefehn e.V. Gespielt wird in Ostfriesland: auf dem Fehn,
an der Wieke, im Dorf, auf dem Gallimarkt, im Hafen, am Timmeler Meer und beim Boßeln im Winter,
zu zweit auch an der Schleuse, im Wallheckenland und in der Mühle. Für Kinder gemacht: ohne Werbung, ohne Konto, offline.

Ein Spiel von Eltern und Fans für die Jugend des SV Großefehn, mit Wissen des Vereins. Es wird
**privat** betrieben und ist kein offizielles Angebot des Vereins. Es läuft unter [games.fehntjer-woelfe.de](https://games.fehntjer-woelfe.de); die
[Seite der Mannschaft](https://github.com/ftrauernicht/fehntjer-woelfe) darf es einbetten.

> **In English:** A browser platformer starring the mascot of a youth football team in East
> Frisia, Germany, built for children: no ads, no accounts, works offline. Phaser 4 and strict
> TypeScript, with game rules kept apart from the engine and a fixed-step simulation that
> produces the same bits in every browser. A self-learning bot (Go-Explore) plays each level,
> and CI replays its best runs bit for bit on every push. Decisions are recorded as ADRs.
> Documentation is in German.

![Das Hauptmenü: Profilschild, Los!, Level, Zu zweit und Fanshop, oben Hilfe, Einstellungen und Info, vor der Landschaft von Spetzerfehn](docs/hauptmenue.png)

## Auf einen Blick

| | |
|---|---|
| **Level** | sieben in der Saison, jedes an einem echten Ort, neu gezeichnet: Durchs Fehn, An der Wieke, Im Dorf, Auf dem Gallimarkt, Im Hafen, Am Timmeler Meer, Boßeln im Winter; dazu die Koop-Level An der Schleuse, Im Wallheckenland und In der Mühle |
| **Spielen** | Tastatur, Gamepad oder Touch; allein oder zu zweit an einem Gerät, im Koop-Level nur zu zweit |
| **Fortschritt** | Bronze, Silber, Gold und Platin je Level; bis zu acht Profile je Gerät, Namen aus Wortlisten, keine freie Eingabe |
| **Fanshop** | Trikot, Schuhe, Mütze oder Kappe, Augenfarbe, Fellfarbe und Muster für den eigenen Wolf, frei kombinierbar, bezahlt mit Punkten aus dem Spiel |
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
lernende Bot, die Bestweg-Prüfung und „Online zu zweit“ ([ADR 0058](decisions/0058-online-koop-eingabe-gleichlauf.md)).

## Prüftore

| Workflow | Job | prüft |
|---|---|---|
| [CI](.github/workflows/ci.yml) | Typen, Level, Atlas, Build | `tsc`, Level-Regeln, Kulisse, Atlas, Produktions-Build, Abgleich-Dienst auf PGlite, Fehlerberichte im gebauten Spiel (`fehlerbericht-pruefen`), Ersteinrichtung im gebauten Spiel (`ersteinrichtung-pruefen`), anonyme Zähler (`statistik-pruefen`), Rückfragenummer und signierte Namen im Spiel (`rueckfrage-spiel-pruefen`) |
| | Bestweg *Level* | je Saison-Level (sechs) die Bestwege beider Personas zweimal in kopflosem Chrome: bitgleich, und der Durchkommer kommt an; in probe dazu Bälle auf Klappe und Kahn, auch angestoßene (`mitfahren-pruefen`) |
| | Menü, Auswahl, Profile, Fanshop, zu zweit, Levelmaker | die Oberfläche mit echten Tasten, Klicks und Fingern; der Levelmaker mit einem Beispiellevel, das die Prüfseite bitgleich nachspielt (`levelmaker-pruefen`) |
| | Markt | Einreichen nach eigenem Durchspielen (allein und zu zweit, von Hand Bild für Bild), echter Prüf-Arbeiter, dreimal gemeldet ausgeblendet, Favorit ohne Netz, Punkte nur beim ersten Mal, Profil löschen nimmt alles mit; zwei Geräte bauen über einen Treff zusammen, probieren zu zweit, beide Namen im Markt, auch die Namen vom Betreiber; ein signierter Name vom Betreiber erscheint beim anderen Gerät und in den Sätzen zum Markt, ein gefälschter nicht (`levelmarkt-pruefen`, `zuzweit-bauen-pruefen`) |
| | Leitstand (Passkeys, Rollen, Seite) | der Verwaltungsbereich des Betreibers auf PGlite, über den Draht und gegen Postgres 18 mit echten Rollen (`leitstand-pruefen`), die Seite in Chrome mit virtuellem Authenticator (`leitstand-seite-pruefen`), samt Markt-Moderation und anonymen Zählern ([ADR 0096](decisions/0096-leitstand.md), [0101](decisions/0101-markt-moderation-im-leitstand.md), [0103](decisions/0103-leitstand-stufe-3.md)) |
| | Abhängigkeiten auf Schwachstellen prüfen | `npm audit` |
| [CodeQL](.github/workflows/codeql.yml) | Statische Analyse | wöchentlich und bei jedem Pull Request |
| [Images](.github/workflows/images.yml) | Abgleich-Dienst gegen Postgres 18, Image *abgleich* / *spiel* | Dienst und Leitstand gegen echtes Postgres, dann die Container-Images (Spiel, Abgleich, Treff, Prüfer, Leitstand) nach GHCR; `:betrieb` bei jedem Push auf `main` ([ADR 0062](decisions/0062-betrieb-folgt-main.md)); die Quellkarten des Spiels als eigenes Image für den Leitstand, geprüft gegen das Spiel-Image, und als Artefakt, 90 Tage ([ADR 0088](decisions/0088-fehlerberichte.md), [0108](decisions/0108-quellkarten-fuer-den-leitstand.md)) |

Abhängigkeiten hält [Dependabot](.github/dependabot.yml) aktuell; Patch-Updates und Werkzeuge
führt [ein Workflow](.github/workflows/dependabot-zusammenfuehren.yml) nach grüner CI selbst
zusammen, Phaser-Minor und Majors bleiben für einen Menschen. Parkt GitHub einen Lauf auf einem
Dependabot-Zweig hinter seiner Freigabeschranke, gibt [ein zweiter](.github/workflows/dependabot-freigeben.yml)
ihn frei, solange der Pull Request keine Workflow-Datei ändert. Mitarbeit:
[CONTRIBUTING.md](CONTRIBUTING.md) und die verbindlichen Regeln in [CLAUDE.md](CLAUDE.md).

## Stand

Spielbar sind acht Level der Saison und zwei Koop-Level. Hier steht, was das Spiel heute kann;
wie es dazu kam und warum es so ist, steht in den [ADRs](decisions/).

| | Level | Ort und was es lehrt | ADR |
|---|---|---|---|
| 1 | Durchs Fehn | Spetzerfehn: Kanal, Moor, Klappbrücke und Torfkahn; Treten, Ducken, Bohlenwege | [0015](decisions/0015-schauplatz-fehn.md), [0021](decisions/0021-schwerkraft-ducken-und-ein-langes-level.md) |
| 2 | An der Wieke | Ostgroßefehn: Klappbrücken, Mühlenflügel zum Mitfahren, das Dach des Gulfhofs | [0035](decisions/0035-schraegen-und-die-obere-ebene.md), [0037](decisions/0037-die-klappbruecke-ist-gezeichnet.md) |
| 3 | Im Dorf | Autos halten für Wartende, der Einkaufszettel (Tee, Sahne, Kluntje) öffnet das Tor | [0039](decisions/0039-autos-halten-der-zettel-oeffnet-das-tor.md) |
| 4 | Auf dem Gallimarkt | Leer: Riesenrad, Autoscooter und Wildwasserbahn nach der Uhr, vom Morgen bis zum Feuerwerk | [0040](decisions/0040-fahrgeschaefte-fahren-nach-der-uhr.md) |
| 5 | Im Hafen | Greetsiel: Kutter, Kräne, Laderaum und eine Möwe, die aufs Brötchen aus ist | [0042](decisions/0042-die-moewe-kommt-wenn-man-wegschaut.md) |
| 6 | Am Timmeler Meer | Wind, den Fahnen ankündigen; Stege, Tretboote, Jollen | [0051](decisions/0051-wind-am-timmeler-meer.md) |
| 7 | Boßeln im Winter | Großefehn: Kanalstraße mit Raureif; Glatteis, auf dem man rutscht, und Kugeln einer Boßelgruppe in Warnwesten, über die man springt; für das Auto warten alle am Rand | [0090](decisions/0090-glatteis-und-kloots-beim-bosseln.md) |
| 8 | Im Moor | Am Ewigen Meer bei Eversmeer: Bohlenweg durchs Hochmoor, Torfmoos-Soden, die einsinken, wenn man stehen bleibt, und eine Lore der Moorbahn | [0093](decisions/0093-soden-und-lore-im-moor.md) |
| Koop 1 | An der Schleuse | Westgroßefehn: Räuberleiter, zwei Platten, Doppelpass, Schleusenkammer; nur zu zweit | [0053](decisions/0053-koop-stellen-und-leveltyp.md) |
| Koop 2 | Im Wallheckenland | Strackholt: Räuberleiter über Wallhecken, Weidegatter mit zwei Platten, Doppelpass in den Gulfhof, Heuboden und Baumhaus; öffnet sich nach der Schleuse | [0091](decisions/0091-koop-level-in-einer-reihe.md) |
| Koop 3 | In der Mühle | Ostgroßefehn: Flügelbremse, auf dem Flügel zur Galerie, zwei Sackaufzüge bis zum Kappenboden; öffnet sich nach dem Wallheckenland | [0089](decisions/0089-sackaufzug-und-fluegelbremse.md) |

Jedes Saison-Level ist vom Bot mit Platin durchgespielt; Länge und Bestzeiten stehen unter
[Ein Level dazubauen](docs/level-bauen.md#ein-level-dazubauen).

**Die Regeln in einem Satz je Teil:**

- Laufen, Springen, Ducken, Treten, auch in der Luft ([0021](decisions/0021-schwerkraft-ducken-und-ein-langes-level.md), [0023](decisions/0023-der-volley.md)).
- Bälle liegen im Weg, nur ein Tritt holt sie ([0018](decisions/0018-baelle-sind-hindernisse.md)). Der Pokal füllt sich bis Bronze, Silber und Gold; Platin gibt es nur, wenn kein Ball verloren geht ([0026](decisions/0026-platin-ist-vollstaendigkeit.md)).
- Das Stadiontor öffnet Bronze plus fünf getretene Bälle, im Dorf der Zettel ([0032](decisions/0032-das-tor-verlangt-baelle.md)).
- Füchse schießen und weichen dem Wasser aus, Torwarte fangen und werfen zurück. Ein Fuchs bringt vier Bälle, ein Treffer kostet fünf, drei Treffer sind ein Platzverweis ([0020](decisions/0020-gegner-schlagen-lohnt-sich.md), [0024](decisions/0024-der-torwart.md), [0027](decisions/0027-gegner-die-reagieren.md)). Der Rückstoß eines Treffers endet an der Kante, er stößt nicht ins Wasser ([0073](decisions/0073-rueckstoss-endet-an-der-kante.md)).
- Wasser ist aus; weiter geht es an der letzten Eckfahne ([0016](decisions/0016-wasser-ist-aus.md), [0019](decisions/0019-eckfahnen-als-rettungspunkte.md)).
- Was steht, steht auf etwas; was auf Klappe oder Kahn liegt, fährt mit ([0030](decisions/0030-was-steht-steht-auf-etwas.md)).

**Spielmodi.** Allein spielt man die Saison der Reihe nach, mit Fortschritt je Profil. Zu zweit
an einem Gerät geht jedes Level, mit Kamera für zwei und Blase statt Neustart
([0049](decisions/0049-lokal-zu-zweit.md)); Spieler 2 wählt vorher sein Profil oder spielt ohne, beide
Profile bekommen ihre Punkte, und zu zweit Geschafftes öffnet das nächste Level
([0083](decisions/0083-zu-zweit-oeffnet-level-und-profil-fuer-spieler-2.md)). Jeder Wolf trägt den
Look seines Profils, am selben Gerät und online
([0086](decisions/0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md)), auch im Menü, in der
Levelauswahl und in der Bestenliste, dort so, wie er beim Lauf angezogen war
([0100](decisions/0100-profil-wolf-ueberall-im-eigenen-look.md)). Koop-Level stehen in einer eigenen Reihe und starten
nur zu zweit ([0053](decisions/0053-koop-stellen-und-leveltyp.md)). „Online“ unter „Zu zweit“ ist für zwei
Geräte gebaut: Raum mit drei Bildwörtern, Spielnamen über den Wölfen, drei feste Emotes, kein Chat; der
Raum bleibt über mehrere Level, oben zeigt eine Ampel, ob der andere da ist, und neu gestartet wird
nur, wenn beide zustimmen (auch an einem Gerät). Nur in einem Bau mit Treff-Adresse und mit dem
Schalter „Online“ ([0058](decisions/0058-online-koop-eingabe-gleichlauf.md), [0076](decisions/0076-raum-bleibt-und-zustimmung-zu-zweit.md)).
Das ausgelieferte Spiel hat die Treff-Adresse.
Tasten und Ablauf: [Spielen](#spielen).

**Menü, Profile, Fanshop.** Ein Hauptmenü mit großen Kacheln, Einstellungen an einer Stelle
(Hintergrund, Knöpfe zum Antippen, Geheimbilder) und darunter „Für Erwachsene“ hinter einer Elternschranke: eine Zahl als Wort oder, wenn Eltern sie
festlegen, eine vierstellige Eltern-PIN für das Gerät
([0045](decisions/0045-hauptmenue-vor-der-levelauswahl.md), [0065](decisions/0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md), [0074](decisions/0074-elternschranke-zahl-als-wort.md), [0106](decisions/0106-eltern-pin.md)). Unter „i“ stehen für Eltern Impressum und
Datenschutz als eigene, am Handy lesbare Seiten, sobald die Angaben des Betreibers eingesetzt sind
([0070](decisions/0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md)). Bis zu acht Profile je Gerät, Namen
aus Wortlisten, keine freie Eingabe ([0047](decisions/0047-profile-auf-dem-geraet.md)). Beim ersten Start
wählt das Kind den Namen seines Wolfs, danach stellen die Eltern auf einer Seite Online, die Klasse fürs
Bonus-Quiz, Fehlerberichte und „Als App“ ein oder lassen es bei „Später“; danach bietet ein kurzer Schritt die Eltern-PIN an ([0092](decisions/0092-ersteinrichtung.md), [0106](decisions/0106-eltern-pin.md)).
Am Handy hochkant stehen die Elternseiten in einer Spalte über die ganze Breite, ohne „Quer halten“
([0107](decisions/0107-elternseiten-hochkant-und-testrunde.md)). Im Fanshop
kauft man mit Punkten aus dem Spiel Trikot, Schuhe, Kopfbedeckung, Augenfarbe, Fellfarbe und Muster,
jeder Platz frei mit jedem anderen kombinierbar und vor dem Kauf zusammen anzuprobieren. Die Trikots
gibt es in den Vereinsfarben Heim (rot), Auswärts (grau) und Ausweich (dunkelgrau) und in fünf
weiteren Farben, Mütze und Kappe in sieben Farben. Der Wolf wird im Spiel umgefärbt
([0044](decisions/0044-profile-koop-level-und-fell-im-fanshop.md),
[0048](decisions/0048-der-wolf-wird-im-spiel-umgefaerbt.md), [0071](decisions/0071-augenfarben-im-fanshop.md),
[0081](decisions/0081-fanshop-als-baukasten.md), [0095](decisions/0095-vereinsfarben-und-farbvarianten.md)). Neue Artikel sind Einträge im Katalog
([Artikel anlegen](docs/fanshop-artikel-anlegen.md)). In einem Bau mit Online-Funktionen
geht der Fanshop mit dem Schalter „Online“ auf; Punkte sammelt man auch ohne.

**Bonus-Quiz.** Nach einem Level allein kann ein Kind freiwillig fünf Fragen beantworten: Mathe
nach dem Kerncurriculum Niedersachsen für seine Klasse, mit Lernkartei und Anpassung, und Fußball ab
Klasse 1 (Regeln der eigenen Jugend, allgemeine Regeln, Deutschland und WM, Großefehn und Ostfriesland). Jede richtige Antwort bringt Punkte für den Fanshop, höchstens zehn
Bonusrunden am Tag; die Bestenliste bleibt unberührt. Kein Zeitdruck, kein Rot, „Fast! So geht's:“
mit der Lösung. Zu zweit gibt es kein Quiz. Klasse und Quiz an oder aus stehen unter „Für Erwachsene“
([0087](decisions/0087-bonus-quiz-nach-dem-level.md), [Fragen für das Bonus-Quiz](docs/quiz-fragen.md)).

**Online.** Ein Schalter hinter der Elternschranke, zuerst aus, schaltet alles an, was der Bau
kennt: Weiterspielen auf anderen Geräten, Online zu zweit, die Bestenliste, Levelmaker, Markt und
den Fanshop. Die Seite ist die Einwilligung der Eltern: Sie zählt vor dem Einschalten ohne
Fachwörter auf, was an den Server geht, der Knopf heißt „Ich bin erwachsen und schalte Online ein“,
und das Gerät merkt sich Zeitpunkt und Fassung, ohne sie zu senden. Ohne Einwilligung zur aktuellen
Fassung ruht „Online“, und das Spiel bittet beim Start einmal die Eltern. Ohne Eltern-PIN empfiehlt
es vorher, eine festzulegen. Beim Ausschalten wählen Eltern, ob die Kopie auf dem Server bleibt oder
gleich gelöscht wird; Löschaufträge wiederholt das Spiel, bis der Dienst sie bestätigt
([0109](decisions/0109-einwilligung-und-sicheres-loeschen.md)). Ist er aus, sagen Fanshop, Levelmaker, Markt, Bestenliste
und „Ich hab schon einen Wolf“ dem Kind: „Dafür muss ein Erwachsener „Online“ einschalten.“
([0066](decisions/0066-ein-schalter-online.md), [0107](decisions/0107-elternseiten-hochkant-und-testrunde.md)). Ein Bau ohne Dienste hat keinen Schalter, und der
Fanshop ist offen.

**Fehlerberichte.** Hängt das Spiel oder stürzt es ab, schickt es einen kurzen technischen Bericht
an den eigenen Abgleich-Dienst: gesäuberter Fehlertext, Stelle im Code, Szene, Level, Stand,
Zeichenweg und Browser, ohne Profil, Name oder Spielstand. Jeder Fehler einmal je Aufruf, höchstens
fünf am Tag je Gerät, offline nichts. Der Schalter steht unter „Für Erwachsene“, zuerst an, und
gilt unabhängig von „Online“. Der Dienst fasst je Fehler zusammen und löscht nach 90 Tagen; die
Stellen zeigt der Leitstand mit den Quellkarten des Baus lesbar an, auf der Kommandozeile
`werkzeug/fehler-aufloesen.mjs`. Die Karten liegen nie beim Spiel, sondern in einem eigenen
Image `fehntjer-woelfe-quellkarten` mit demselben Tag, das der Server für den Leitstand
auspackt ([0088](decisions/0088-fehlerberichte.md), [0108](decisions/0108-quellkarten-fuer-den-leitstand.md),
[Spielen](docs/spielen.md)).

**Touch und Bildschirm.** Auf Tablet und Handy erscheinen Knöpfe bei der ersten Berührung, jeder
Finger zählt für sich. Das erste Tippen schaltet ins Vollbild; das Bild wird auf langen
Bildschirmen breiter statt mit Streifen, bis 21:9 ([0046](decisions/0046-vollbild-und-breites-bild-auf-dem-handy.md)).
Das Spiel lässt sich als App auf den Home-Bildschirm legen und startet dann auch ohne Internet. Nach
dem ersten geschafften Level fragt es die Eltern einmal danach
([0079](decisions/0079-als-app-auf-tablet-und-handy.md)). Auf Android sagt der Knopf „Family Link“
unter „Für Erwachsene“ → „Als App installieren“ in drei Schritten, wie Eltern Chrome unter Google
Family Link nur für das Spiel freigeben ([0105](decisions/0105-spielen-unter-family-link.md)).

**Laden und Schärfe.** Eine Ladeanzeige steht sofort. Die Kulisse kommt in Paketen je Level als
WebP mit Fingerabdruck im Namen, das nächste Level wird vorgeholt; bei Fast 4G ist das Menü nach
etwa 1,5 s bedienbar ([0056](decisions/0056-laden-in-paketen-webp-fingerabdruck.md)). Scheitert
der Start, zeigt die Ladeanzeige „Noch mal versuchen“ und einen kurzen Fehlercode, statt stehen zu bleiben. Gezeichnet
wird in Geräteauflösung, gerechnet weiter in Spielpixeln
([0057](decisions/0057-zeichnen-in-geraeteaufloesung.md)). Messwerte:
[`wissen/2026-12-24-ladezeit.md`](wissen/2026-12-24-ladezeit.md).

**Figur und Kulisse.** Der Wolf ist aus der vorhandenen Grafik vektorisiert, siebzehn Animationen
sind einzeln abgenommen ([0007](decisions/0007-figur-vektorisieren-statt-nachbauen.md),
[0012](decisions/0012-jede-animation-wird-einzeln-abgenommen.md)), eine achtzehnte (`winken`, für die
Ersteinrichtung) wartet auf die Abnahme. `npm run figur` baut die Figur,
`npm run kulisse` schneidet die Kulissenbogen und baut ihren Atlas; Häuser, Buden, Brücken und
Landschaften sind Code.

**Weiterspielen auf anderen Geräten:** Abgleich-Dienst, Karte zum Weiterspielen mit QR-Code, Kurzcode aus
Bildzeichen, eingeschaltet mit „Online“
([0052](decisions/0052-weiterspielen-auf-anderen-geraeten.md)). Ein Spiel ohne Dienstadresse
zeigt keinen Knopf dafür und fragt nie ein Netz.

**Die weltweite Bestenliste:** eine Liste je Level für allein und zu zweit (auch online), Namen
aus den Wortlisten mit Nummer, zu zweit beide Namen in einem Eintrag
([0086](decisions/0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md)), eingetragen wird nur, was ein Prüf-Arbeiter in kopflosem Chromium
nachgespielt hat. Sie braucht den Bauschalter `VITE_BESTENLISTE=an` und den Schalter „Online“
([0060](decisions/0060-weltweite-bestenliste.md)).

**Der Markt:** selbst gebaute Level aus dem Levelmaker teilen und die von anderen spielen. Einreichen
geht erst, wenn das Kind sein Level selbst vom Start bis ins Ziel geschafft hat; der Prüf-Arbeiter
spielt diesen Lauf bitgleich nach, erst dann steht das Level im Markt. Reiter „Neu“, „Beliebt“,
„Beste“ und „Meine“, ein bis fünf Fußbälle je Profil, Favoriten (auch ohne Netz spielbar, unter
„Level“), Melden mit drei festen Gründen (nach drei Meldungen ausgeblendet). Name und Merkmale nur
aus Wortlisten. Er braucht den Bauschalter `VITE_MARKT=an`, im Dienst `ABGLEICH_MARKT=an` und den
Schalter „Online“; Eltern können das Teilen abschalten
([0099](decisions/0099-levelmarkt.md)).

**Zu zweit bauen:** Im Levelmaker öffnet „Zu zweit bauen“ einen Raum im Treff, das andere Kind tippt unter
„Mitbauen“ die drei Bilder ein. Beide bauen gleichzeitig am selben Level und sehen, wo der andere
zeigt. Den Entwurf hält das Gerät, das den Raum geöffnet hat; Rückgängig nimmt nur das Eigene. Ein
Level zu zweit probieren beide zusammen online, ein Lauf „Von vorn“ daraus geht in den Markt. Dort stehen beide
Namen, wenn die Eltern des anderen Kinds das Teilen erlauben
([0102](decisions/0102-zu-zweit-bauen.md)).

**Betrieb.** Das Spiel läuft unter `https://games.fehntjer-woelfe.de`, einbetten darf es die
Vereinsseite. Weiterspielen, Online zu zweit und die Bestenliste sind **als Proof of Concept in
Betrieb**, bevor Rechtsgrundlage und Texte stehen; die Absprachen folgen am Ende des PoC
([0064](decisions/0064-online-funktionen-als-poc-im-betrieb.md)). Dienst und Bestenliste laufen
unter `https://api.fehntjer-woelfe.de`, der Treff unter `wss://api.fehntjer-woelfe.de/treff`, der
Prüfer spielt eingereichte Läufe nach. Für den Betreiber gibt es einen eigenen Verwaltungsbereich,
den Leitstand, mit Passkey als einzigem Zugang. Dort lassen sich Online-Profile ansehen und Punkte,
Name und Levelfortschritt korrigieren, ebenso Einträge der Bestenliste, jeweils mit Grund, Protokoll und
Rückgängig. Gemeldete Level aus dem Markt lassen sich dort ansehen, zurückholen, herausnehmen oder löschen
und Erbauer für den Markt sperren ([0101](decisions/0101-markt-moderation-im-leitstand.md)). Die Änderungen kommen beim nächsten Abgleich als eigener Teil ins Spiel, ohne den
gespeicherten Stand zu überschreiben ([0096](decisions/0096-leitstand.md)). Mit „Online“ zählt das Spiel
anonym, wo der Wolf in einem Level „Aus!“ ist und wie oft es geschafft wird, und schickt Tagessummen ohne
Profil; nach 90 Tagen werden sie zu Wochensummen verdichtet, nach zwei Jahren gelöscht. Der Leitstand zeigt
daraus Wärmekarte, Abbruch je Level, Räume im Treff und Spielversionen für 7, 30 oder 90 Tage oder zwei
Jahre je Woche, jede Gruppe erst ab fünf Meldungen. Eltern finden im Elternbereich beim Profil eine Rückfragenummer, mit der der
Betreiber das Profil ohne Namen findet. Mit einem öffentlichen Schlüssel im Bau (`BETREIBER_SCHLUESSEL`)
zeigt das Spiel Namen vom Betreiber nur mit gültiger Signatur; online zu zweit geht der Name samt Signatur an das
andere Gerät, das sie selbst prüft und sonst den Namen aus der Wortliste zeigt ([0103](decisions/0103-leitstand-stufe-3.md)).
Im Markt stehen Erbauer und Miterbauer mit dem Namen vom Betreiber, wenn es einen gibt, wie in der Bestenliste ([0099](decisions/0099-levelmarkt.md)). Die CI baut Spiel, Abgleich, Treff, Prüfer und Leitstand als
Container-Images; jeder Push auf `main` setzt `:betrieb`
([0054](decisions/0054-spiel-und-abgleich-im-eigenen-betrieb.md),
[0062](decisions/0062-betrieb-folgt-main.md)). Die Adressen kommen beim Bauen aus den
Repository-Variablen `ABGLEICH_DIENST`, `TREFF_DIENST`, `BESTENLISTE` und `MARKT`; leer gebaut, zeigt das
Spiel keine Online-Funktion und fragt kein Netz.

**Offen:**

- Rechtsgrundlage und Prüfung der Datenschutzerklärung (Entwurf in `src/datenschutz.html`): vor dem Ende des PoC; die Einwilligung steht ([0109](decisions/0109-einwilligung-und-sicheres-loeschen.md)) ([0064](decisions/0064-online-funktionen-als-poc-im-betrieb.md), [0070](decisions/0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md))
- Überwachung von Dienst und Treff von außen ([0064](decisions/0064-online-funktionen-als-poc-im-betrieb.md))
- Läufe aus Firefox und Safari im Betrieb beobachten ([0060](decisions/0060-weltweite-bestenliste.md))
- Ob das eingebettete Spiel dieselben Profile sieht wie der direkte Aufruf, ist ungeprüft ([0054](decisions/0054-spiel-und-abgleich-im-eigenen-betrieb.md))
- Levelmaker und Markt: die Grundlage steht. Ein Level lässt sich als Bauplan laden, ein strenger Leser prüft ihn, und die Bauregeln laufen im Browser ([0094](decisions/0094-levelmaker-und-markt.md), [Plan](plaene/2026-12-31-levelmaker.md)). Der Levelmaker allein ist gebaut: Bausteine antippen und ziehen, Sprunganzeige grün und rot, Probieren „Von vorn“ und „Ab hier“ ohne Punkte, Entwürfe auf dem Gerät, frei nach allen Saison-Leveln oder durch die Eltern. Alles, was in den eingebauten Leveln vorkommt, gibt es dort als Baustein, in acht Reitern ([0097](decisions/0097-alle-elemente-im-levelmaker.md)); die Bauansicht und die Bauleiste zeigen jeden Baustein so, wie das Spiel ihn malt ([0098](decisions/0098-spielbild-im-levelmaker.md)). Der Markt ist gebaut ([0099](decisions/0099-levelmarkt.md)), mit Moderation im Leitstand ([0101](decisions/0101-markt-moderation-im-leitstand.md)). Zu zweit bauen über den Treff ist gebaut ([0102](decisions/0102-zu-zweit-bauen.md)). Die Kacheln „Levelmaker“ und „Markt“ sind für alle da; `?levelmaker=aus` blendet sie auf einem Gerät aus ([0104](decisions/0104-levelmaker-fuer-alle.md)); die Kachel „Freunde“ ist ausgeblendet ([0045](decisions/0045-hauptmenue-vor-der-levelauswahl.md))
- Datenschutzerklärung: gebaut, aber noch nicht ausgeliefert, bis sie geprüft ist; das Impressum ist ausgeliefert ([0070](decisions/0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md))
- Spendenwege: „Für die Entwicklung“ (privat an den Betreiber) und „Für den SV Großefehn“ (Seite des Fördervereins), gesetzt als Repo-Variablen `SPENDE_ENTWICKLUNG` und `SPENDE_VEREIN` ([0003](decisions/0003-keine-werbung-sondern-spenden.md), [0070](decisions/0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md))
- Weitere Level der Saison: grob verteilt, nicht entschieden ([Plan](plaene/2026-12-19-zwoelf-level.md))
- Online zu zweit: Safari auf einem echten Gerät messen ([0058](decisions/0058-online-koop-eingabe-gleichlauf.md), Frage 8)

## Spielen

| | allein | zu zweit |
|---|---|---|
| laufen | ← → oder A D | Spieler 1: A D · Spieler 2: ← → |
| springen | ↑, W oder Leertaste | W · ↑ |
| ducken | ↓ oder S | S · ↓ |
| Ball treten | X oder K | F · L |
| nochmal, Pause, Aufgabe | R, Esc, I | |

Ein Gamepad mit Standardbelegung geht ebenso (Steuerkreuz oder Stick, A springt, X oder B tritt),
zu zweit jeder mit seinem. Auf Tablet und Handy erscheinen Knöpfe bei der ersten Berührung. Die
Hilfe im Hauptmenü („?“) erklärt dasselbe für Kinder.

Menü, Profile, zu zweit, Koop-Stellen, Fanshop und die Debug-Hilfen im Einzelnen:
[docs/spielen.md](docs/spielen.md).

## Mehr Dokumentation

| | |
|---|---|
| [Spielen](docs/spielen.md) | Menü, Profile, Steuerung, zu zweit, Koop-Stellen, Fanshop, Debug-Menü |
| [Einen Fanshop-Artikel anlegen](docs/fanshop-artikel-anlegen.md) | Katalogeintrag, Muster als Maske, Preise, Prüfungen |
| [Ein Level dazubauen](docs/level-bauen.md) | Leveldaten, Prüfungen, Länge und Bestzeiten je Level |
| [Bot, Lerner und Prüfwerkzeuge](docs/bot-und-pruefen.md) | lernender Bot, Entwurfsbericht, Auflage-Regel, wiederholbar messen, gleich in jedem Browser |
| [Figur und Animationen](docs/figur.md) | Animations-Schau, Figur und einzelne Teile ändern |
| [Mit Google Family Link spielen](docs/family-link.md) | für Eltern: nur das Spiel in Chrome freigeben, als App installieren; iPhone, iPad, Amazon Kids |
| [Was wo liegt](docs/dateien.md) | Dateibaum mit einer Zeile je Datei |
| [Entscheidungen](decisions/) | das Warum, als Architecture Decision Records |
| [Wissen](wissen/) | Recherchiertes mit Quellen und Datum |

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
