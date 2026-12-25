# fehntjer-woelfe-spiel

[![CI](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/ci.yml/badge.svg)](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/ci.yml)
[![Images](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/images.yml/badge.svg)](https://github.com/ftrauernicht/fehntjer-woelfe-spiel/actions/workflows/images.yml)
[![Lizenz: MIT (Code)](https://img.shields.io/badge/Lizenz-MIT%20(Code)-blue.svg)](LICENSE)

Jump’n’Run im Browser mit dem Maskottchen der **Fehntjer Wölfe**, einer
Nachwuchsmannschaft des SV Großefehn e.V. Gespielt wird in Ostfriesland: auf dem Fehn,
an der Wieke, im Dorf, auf dem Gallimarkt, im Hafen und am Timmeler Meer, zu zweit auch an
der Schleuse. Für Kinder gemacht: ohne Werbung, ohne Konto, offline.

Das Spiel wird **privat** von einem Fan betrieben und ist kein offizielles Angebot des
Vereins. Später läuft es unter `games.fehntjer-woelfe.de` und auf der
[Seite der Mannschaft](https://github.com/ftrauernicht/fehntjer-woelfe).

![Das Hauptmenü: Los!, Level, Zu zweit und Fanshop vor der Landschaft von Spetzerfehn](docs/hauptmenue.png)

## Auf einen Blick

| | |
|---|---|
| **Level** | sechs in der Saison, jedes an einem echten Ort, neu gezeichnet: Durchs Fehn, An der Wieke, Im Dorf, Auf dem Gallimarkt, Im Hafen, Am Timmeler Meer; dazu das Koop-Level An der Schleuse |
| **Spielen** | Tastatur, Gamepad oder Touch; allein oder zu zweit an einem Gerät, im Koop-Level nur zu zweit |
| **Fortschritt** | Bronze, Silber, Gold und Platin je Level; bis zu acht Profile je Gerät, Namen aus Wortlisten, keine freie Eingabe |
| **Fanshop** | Trikot, Schuhe, Mütze oder Kappe, Fellfarbe und Muster für den eigenen Wolf, bezahlt mit Punkten aus dem Spiel |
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
| | Bestweg *Level* | je Saison-Level (sechs) die Bestwege beider Personas zweimal in kopflosem Chrome: bitgleich, und der Durchkommer kommt an |
| | Menü, Auswahl, Profile, Fanshop, zu zweit | die Oberfläche mit echten Tasten, Klicks und Fingern |
| | Abhängigkeiten auf Schwachstellen prüfen | `npm audit` |
| [CodeQL](.github/workflows/codeql.yml) | Statische Analyse | wöchentlich und bei jedem Pull Request |
| [Images](.github/workflows/images.yml) | Abgleich-Dienst gegen Postgres 18, Image *abgleich* / *spiel* | Dienst gegen echtes Postgres, dann beide Container-Images nach GHCR; `:betrieb` nur von `main` mit Freigabe ([ADR 0054](decisions/0054-spiel-und-abgleich-im-eigenen-betrieb.md)) |

Abhängigkeiten hält [Dependabot](.github/dependabot.yml) aktuell; Patch-Updates und Werkzeuge
führt [ein Workflow](.github/workflows/dependabot-zusammenfuehren.yml) nach grüner CI selbst
zusammen, Phaser-Minor und Majors bleiben für einen Menschen. Parkt GitHub einen Lauf auf einem
Dependabot-Zweig hinter seiner Freigabeschranke, gibt [ein zweiter](.github/workflows/dependabot-freigeben.yml)
ihn frei, solange der Pull Request keine Workflow-Datei ändert. Mitarbeit:
[CONTRIBUTING.md](CONTRIBUTING.md) und die verbindlichen Regeln in [CLAUDE.md](CLAUDE.md).

## Stand

Spielbar sind sechs Level der Saison und ein Koop-Level. Hier steht, was das Spiel heute kann;
wie es dazu kam und warum es so ist, steht in den [ADRs](decisions/).

| | Level | Ort und was es lehrt | ADR |
|---|---|---|---|
| 1 | Durchs Fehn | Spetzerfehn: Kanal, Moor, Klappbrücke und Torfkahn; Treten, Ducken, Bohlenwege | [0015](decisions/0015-schauplatz-fehn.md), [0021](decisions/0021-schwerkraft-ducken-und-ein-langes-level.md) |
| 2 | An der Wieke | Ostgroßefehn: Klappbrücken, Mühlenflügel zum Mitfahren, das Dach des Gulfhofs | [0035](decisions/0035-schraegen-und-die-obere-ebene.md), [0037](decisions/0037-die-klappbruecke-ist-gezeichnet.md) |
| 3 | Im Dorf | Autos halten für Wartende, der Einkaufszettel (Tee, Sahne, Kluntje) öffnet das Tor | [0039](decisions/0039-autos-halten-der-zettel-oeffnet-das-tor.md) |
| 4 | Auf dem Gallimarkt | Leer: Riesenrad, Autoscooter und Wildwasserbahn nach der Uhr, vom Morgen bis zum Feuerwerk | [0040](decisions/0040-fahrgeschaefte-fahren-nach-der-uhr.md) |
| 5 | Im Hafen | Greetsiel: Kutter, Kräne, Laderaum und eine Möwe, die aufs Brötchen aus ist | [0042](decisions/0042-die-moewe-kommt-wenn-man-wegschaut.md) |
| 6 | Am Timmeler Meer | Wind, den Fahnen ankündigen; Stege, Tretboote, Jollen | [0051](decisions/0051-wind-am-timmeler-meer.md) |
| Koop | An der Schleuse | Westgroßefehn: Räuberleiter, zwei Platten, Doppelpass, Schleusenkammer; nur zu zweit | [0053](decisions/0053-koop-stellen-und-leveltyp.md) |

Jedes Saison-Level ist vom Bot mit Platin durchgespielt; Länge und Bestzeiten stehen unter
[Ein Level dazubauen](#ein-level-dazubauen).

**Die Regeln in einem Satz je Teil:**

- Laufen, Springen, Ducken, Treten, auch in der Luft ([0021](decisions/0021-schwerkraft-ducken-und-ein-langes-level.md), [0023](decisions/0023-der-volley.md)).
- Bälle liegen im Weg, nur ein Tritt holt sie ([0018](decisions/0018-baelle-sind-hindernisse.md)). Der Pokal füllt sich bis Bronze, Silber und Gold; Platin gibt es nur, wenn kein Ball verloren geht ([0026](decisions/0026-platin-ist-vollstaendigkeit.md)).
- Das Stadiontor öffnet Bronze plus fünf getretene Bälle, im Dorf der Zettel ([0032](decisions/0032-das-tor-verlangt-baelle.md)).
- Füchse schießen und weichen dem Wasser aus, Torwarte fangen und werfen zurück. Ein Fuchs bringt vier Bälle, ein Treffer kostet fünf, drei Treffer sind ein Platzverweis ([0020](decisions/0020-gegner-schlagen-lohnt-sich.md), [0024](decisions/0024-der-torwart.md), [0027](decisions/0027-gegner-die-reagieren.md)).
- Wasser ist aus; weiter geht es an der letzten Eckfahne ([0016](decisions/0016-wasser-ist-aus.md), [0019](decisions/0019-eckfahnen-als-rettungspunkte.md)).
- Was steht, steht auf etwas; was auf Klappe oder Kahn liegt, fährt mit ([0030](decisions/0030-was-steht-steht-auf-etwas.md)).

**Spielmodi.** Allein spielt man die Saison der Reihe nach, mit Fortschritt je Profil. Zu zweit
an einem Gerät geht jedes Level, mit Kamera für zwei und Blase statt Neustart
([0049](decisions/0049-lokal-zu-zweit.md)). Koop-Level stehen in einer eigenen Reihe und starten
nur zu zweit ([0053](decisions/0053-koop-stellen-und-leveltyp.md)). Tasten und Ablauf: [Spielen](#spielen).

**Menü, Profile, Fanshop.** Ein Hauptmenü mit großen Kacheln, Einstellungen an einer Stelle
(Landschaft, Touch-Knöpfe, Bildcode) und „Für Erwachsene“ hinter einer Rechenaufgabe
([0045](decisions/0045-hauptmenue-vor-der-levelauswahl.md)). Bis zu acht Profile je Gerät, Namen
aus Wortlisten, keine freie Eingabe ([0047](decisions/0047-profile-auf-dem-geraet.md)). Im Fanshop
kauft man mit Punkten aus dem Spiel Trikot, Schuhe, Kopfbedeckung und Fell; der Wolf wird im
Spiel umgefärbt ([0044](decisions/0044-profile-koop-level-und-fell-im-fanshop.md),
[0048](decisions/0048-der-wolf-wird-im-spiel-umgefaerbt.md)).

**Touch und Bildschirm.** Auf Tablet und Handy erscheinen Knöpfe bei der ersten Berührung, jeder
Finger zählt für sich. Das erste Tippen schaltet ins Vollbild; das Bild wird auf langen
Bildschirmen breiter statt mit Streifen, bis 21:9 ([0046](decisions/0046-vollbild-und-breites-bild-auf-dem-handy.md)).

**Laden und Schärfe.** Eine Ladeanzeige steht sofort. Die Kulisse kommt in Paketen je Level als
WebP mit Fingerabdruck im Namen, das nächste Level wird vorgeholt; bei Fast 4G ist das Menü nach
etwa 1,5 s bedienbar ([0056](decisions/0056-laden-in-paketen-webp-fingerabdruck.md)). Gezeichnet
wird in Geräteauflösung, gerechnet weiter in Spielpixeln
([0057](decisions/0057-zeichnen-in-geraeteaufloesung.md)). Messwerte:
[`wissen/2026-12-24-ladezeit.md`](wissen/2026-12-24-ladezeit.md).

**Figur und Kulisse.** Der Wolf ist aus der vorhandenen Grafik vektorisiert, siebzehn Animationen
sind einzeln abgenommen ([0007](decisions/0007-figur-vektorisieren-statt-nachbauen.md),
[0012](decisions/0012-jede-animation-wird-einzeln-abgenommen.md)). `npm run figur` baut die Figur,
`npm run kulisse` schneidet die Kulissenbogen und baut ihren Atlas; Häuser, Buden, Brücken und
Landschaften sind Code.

**Weiterspielen auf anderen Geräten** ist gebaut und geprüft: Abgleich-Dienst, Spielerkarte mit
QR-Code, Kurzcode aus Bildzeichen, ein Schalter hinter der Elternschranke, voreingestellt aus
([0052](decisions/0052-weiterspielen-auf-anderen-geraeten.md)). Ein Spiel ohne Dienstadresse
zeigt keinen Knopf dafür und fragt nie ein Netz.

**Betrieb.** Das Spiel soll unter `https://games.fehntjer-woelfe.de` laufen, einbetten darf es die
Vereinsseite. Die CI baut Spiel und Abgleich-Dienst als Container-Images; in Betrieb geht nur, was
der Eigentümer freigibt ([0054](decisions/0054-spiel-und-abgleich-im-eigenen-betrieb.md)). Phase 1 ist das
Spiel ohne Abgleich, Phase 2 schaltet „Weiterspielen“ über `https://api.fehntjer-woelfe.de` ein.

**Offen:**

- Phase 2 des Betriebs: wartet auf Rechtsgrundlage und Texte ([0052](decisions/0052-weiterspielen-auf-anderen-geraeten.md))
- Ob das eingebettete Spiel dieselben Profile sieht wie der direkte Aufruf, ist ungeprüft ([0054](decisions/0054-spiel-und-abgleich-im-eigenen-betrieb.md))
- Spieler 2 trägt den ausgelieferten Wolf, noch keinen eigenen Look ([0048](decisions/0048-der-wolf-wird-im-spiel-umgefaerbt.md))
- Level-Editor und geteilte Level: vorgemerkt, nicht gebaut ([0043](decisions/0043-menue-editor-fanshop-teilen-vorgemerkt.md)); die Kachel „Freunde“ ist ausgeblendet ([0045](decisions/0045-hauptmenue-vor-der-levelauswahl.md))
- Spendenwege und Link zum Quellcode hinter der Elternschranke: noch „kommt bald“ ([0003](decisions/0003-keine-werbung-sondern-spenden.md))
- Weitere Level der Saison: grob verteilt, nicht entschieden ([Plan](plaene/2026-12-19-zwoelf-level.md))
- Koop über das Netz: vorgeschlagen als Eingabe-Gleichlauf über einen eigenen Vermittler ([0058](decisions/0058-online-koop-eingabe-gleichlauf.md)). Chromium, Chrome, Firefox und WebKit rechnen alle Bestwege gleich, und ein Spielstand lässt sich zwischen ihnen übertragen. Der Netzcode fehlt noch ([`wissen/2026-12-25-online-koop-machbarkeit.md`](wissen/2026-12-25-online-koop-machbarkeit.md))

## Was hier liegt

```
kunst/vorlage/   Referenzbild, freigestellt und nachgezeichnet
kunst/teile/     die zerschnittenen Koerperteile + teile.json
kunst/           wolf.mjs, laufzyklus.mjs - handgebaute Figur (stillgelegt)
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
.github/workflows/images.yml  baut die beiden Images für den Betrieb (ADR 0054)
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
                 auswahl.ts   Raster, Seiten, Reiter und Pfeiltasten der Levelauswahl (ADR 0059)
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
                 szene-auswahl.ts  die Levelauswahl: Reiter, Raster, Blätterpfeile, Band (ADR 0059)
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

**Die Figur bewegt sich.** Siebzehn Animationen nach dem
[Kanon](wissen/2026-12-13-animations-kanon.md), alle einzeln abgenommen
([ADR 0012](decisions/0012-jede-animation-wird-einzeln-abgenommen.md)): `idle` und fünf
Leerlaufgesten, `gehen`, `rennen`, `ducken`, die fünf Sprungphasen einzeln, `schuss`, `autsch`
und `jubel`. Dazu Blinzeln und eine Blickrichtung, die der Bewegung folgt statt dem Spieler.

Vier der zwölf Grundsätze der Animation sind umgesetzt:

| Grundsatz | wie |
|---|---|
| Slow In / Slow Out | Smoothstep beim Zwischenrechnen |
| Follow Through | je Teil ein Versatz beim Ablesen — der Schwanz hinkt 0,14 Zyklen nach |
| Anticipation | eigene Phase vor Sprung und Strecken |
| Squash and Stretch | Drehpunkt am **Boden**, sonst heben sich die Füße beim Landen |

Neue Mechanik kommt vor neuer Grafik, getestet wird aber am echten Modell statt am Grauklotz
([ADR 0010](decisions/0010-mechanik-vor-grafik-grauklotz-zuerst.md)).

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
| **?**, oben rechts | Hilfe in fünf Reitern: Ziel (Bälle, Pokal, Stadion, Karten, Taste I), Tasten allein, zu zweit, Touch-Knöpfe, Gamepad |
| Zahnrad, oben rechts | Einstellungen: Landschaft an/aus (nur hier, eine Taste dafür gibt es nicht), Touch-Knöpfe Auto/An/Aus, Bildcode des Profils an/aus |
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

**Im Betrieb** ([ADR 0054](decisions/0054-spiel-und-abgleich-im-eigenen-betrieb.md)) laufen Spiel und Dienst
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
| `fehntjer-woelfe:einstellungen` | Landschaft, Touch und „Weiterspielen“, für das ganze Gerät |
| `fehntjer-woelfe:profile` | die Profile (höchstens 8) und wer gerade spielt ([ADR 0047](decisions/0047-profile-auf-dem-geraet.md)) |
| `fehntjer-woelfe:profil:<id>:erfolge` | der Fortschritt eines Profils; weitere Teile eines Kindes liegen daneben |
| `fehntjer-woelfe:profil:<id>:abgleich` | Geheimnis und letzter Abgleich des Profils; bleibt auf dem Gerät ([ADR 0052](decisions/0052-weiterspielen-auf-anderen-geraeten.md)) |

Wer nur öffnet, hinterlässt nichts. Alles, was zu einem Profil gehört, trägt
einen Änderungszeitpunkt und lässt sich ohne Konflikt zusammenführen (`src/logik/abgleich.ts`);
dieselbe Funktion rechnet im Spiel und im Abgleich-Dienst.

In der **Levelauswahl** ist offen das erste Level und jedes, dessen Vorgänger geschafft ist; je
Level merkt sich der Browser den besten Rang, die meisten Bälle und die beste Zeit. Oben stehen
zwei Reiter, **„Saison“** und **„Nur zu zweit“** (mit `?buehnen` dazu „Probebühnen“). Die Kacheln
stehen in einem Raster, das sich nach ihrer Zahl richtet: bis acht groß in zwei Reihen, bis zwölf
flacher in drei Reihen zu vier. Erst darüber wird geblättert, in gleich vollen Seiten, mit den
Rundpfeilen links und rechts ([ADR 0059](decisions/0059-levelauswahl-raster-reiter-blaettern.md)).
Ein Band unten auf der Wiese nennt die Tasten oder sagt, warum ein Level zu ist; es überdeckt nie
eine Kachel. Pfeiltasten wählen, links und rechts auch über den Seitenrand; hoch aus der oberen
Reihe führt auf die Reiter. Bild auf/ab blättert, Tab wechselt den Reiter. Maus und Finger tippen
Kachel, Reiter und Pfeil direkt an. Esc oder der Pfeil oben links führen zurück ins Menü.
`?level=<name>` an der Adresse führt direkt ins Level, auch in ein gesperrtes; ohne Menü und ohne
Auswahl.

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
mehr. Die Spielregeln hängen nicht an der Bildgröße.

**Anzeige im Level:** oben links in der Ecke, oben und links 20 Spielpixel vom Rand, die
Platinmarke, der Pokal, der sich füllt, die Karten (zu zweit je Spieler eine Reihe mit seiner
Farbe darunter) und „Fürs Stadion“. **Debugzeilen** (Animation, Tempo, Brücken, Stürze, Tor,
Platin, Tasten) sind zum Einstellen da, nicht fürs fertige Spiel, und darum zuerst aus:
**F3** im Spiel schaltet sie ein und aus, `?debug` an der Adresse schaltet sie gleich ein. Sie
liegen halb durchsichtig über der Anzeige und verschieben nichts. Im Entwicklungsbau geht es
auch mit **^** (siehe „Das Debug-Menü“), und dort merkt der Browser sich die Wahl; im gebauten
Spiel gilt sie bis zum Neuladen. Kein Werkzeug und kein Bot liest diese Zeilen; verborgen schreibt
das Spiel sie nicht neu. **F2** öffnet das Debug-Menü (nur im Entwicklungsbau).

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
unter dem Reiter „Nur zu zweit“, allein grau („Nur zu zweit“).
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
| Am Timmeler Meer | `level-meer.ts`, 474 Kacheln | 64 s | 46 von 46 Bällen (Platin), 96 s |

`werkzeug/wind-pruefen.mjs` rechnet ohne Browser nach, dass jeder Wind fair ist: Zeichen vor Kraft,
eine Fahne vor jeder Strecke über Wasser, jede Pflichtlücke auch bei Flaute oder Gegenwind zu
schaffen, kein Gegner an einer Wasserkante ([ADR 0051](decisions/0051-wind-am-timmeler-meer.md)).
Es läuft in `npm run level:pruefen` mit.
`werkzeug/dorf-pruefen.mjs` prüft ohne Browser, dass Autos für Wartende halten.
`werkzeug/auswahl-pruefen.mjs` prüft Auswahl, Freischalten und Speicher mit echten
Tastendrücken, dazu das Raster ohne Browser (1 bis 30 Kacheln), Reiter, Band und Blättern mit
Taste, Mausklick und Finger. `werkzeug/menue-pruefen.mjs` prüft Hauptmenü, Hilfe, Einstellungen und Elternschranke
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
node werkzeug/gleichlauf-pruefen.mjs probe --ohne-ankuendigung   # zum Vergleich: ohne Ankündigung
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

Mit WebKit und mit Spielständen über Engines hinweg, Playwright außerhalb des Repos
([ADR 0058](decisions/0058-online-koop-eingabe-gleichlauf.md), Befund C1):

```bash
SPIEL_URL=http://localhost:5194/ PLAYWRIGHT_PFAD=<ordner> node werkzeug/browser-gleich.mjs alle \
  --engines chromium,firefox,webkit,chrome
```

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
so, wie `botLauf` taktet (`setTimeout` je Bild).

Gegnerbälle eines besiegten Gegners schrumpfen im Spieltakt, nicht mit einem
Phaser-Tween: Tweens rechnen mit der Wanduhr (`Date.now`) und sind im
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
  wann sie dem Original davonläuft (gemessen nach 1–6 s, Toleranz 0,25 Kacheln).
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
| **F3** oder **^** | Debugzeilen oben links an / aus, zuerst aus (^ ist die Taste links der 1; gemerkt über den Neustart, nicht im Spielstand) |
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
