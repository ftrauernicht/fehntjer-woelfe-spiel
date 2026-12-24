# Plan: Am Timmeler Meer

*Entwurf vom 24.12.2026, **freigegeben und gebaut** am selben Tag (alle sieben Fragen wie empfohlen; [ADR 0051](../decisions/0051-wind-am-timmeler-meer.md) hält fest, was beim Bauen anders wurde). Vom Eigentümer gesetzt: Level 6, Stege, Tretboote
und Segelboote als bewegliche Plattformen, neu ist **Wind**: Böen schieben den Wolf im Sprung, man sieht
sie an Wimpeln, Fahnen und Schilf kommen. Mario/Sonic, „kein Dark Souls“, Platin 90 bis 120 s. Wer aus
Großefehn kommt, soll den See auf den ersten Blick erkennen (CLAUDE.md, „Was die Level verlangen“).
Fakten und Street-View-Befunde: [Das Timmeler Meer](../wissen/2026-12-24-timmeler-meer.md).*

## Die eine Idee

**Der Wind kündigt sich an, und wer ihn liest, springt weiter.** Bevor eine Böe kommt, heben sich
Wimpel, Fahnen und Eckfahnen, das Schilf legt sich, und über das braune Wasser zieht ein dunkler
Kräuselstreifen heran. Eine Sekunde später schiebt die Böe den Wolf, solange er in der Luft ist: von
hinten weiter, von vorn kürzer. Wer wartet, bis sie vorbei ist, springt wie immer.

So machen es auch Segler: Sie sehen eine Böe vorher an dunklen Flecken auf dem Wasser und an Booten, die
sich vor ihnen neigen.

## Der Wind als Regel

| | Vorschlag | warum |
|---|---|---|
| **Wann** | fester Takt je Windstrecke, Beispiel: 2,4 s ruhig, 1,2 s Ankündigung, 1,6 s Böe (5,2 s je Runde) | Ein Kind lernt den Takt wie bei Klappbrücke und Riesenrad. Zufall gibt es nicht |
| **Wo** | nur in Windstrecken des Levels (`WINDE`, von–bis in Kacheln), dazwischen ist es still | Jede Strecke ist eine Aufgabe, nicht Dauerrauschen |
| **Ankündigung** | 1,2 s vorher: Wimpel und Fahnen heben sich in Windrichtung, Schilf neigt sich, ein dunkler Streifen zieht übers Wasser auf den Wolf zu, die Fontäne weht schräg | Fair: Man sieht es kommen, bevor es wirkt. Mehrere Zeichen zugleich, damit es auch nebenbei auffällt |
| **Wirkung** | **nur in der Luft.** Der Wind schiebt den Wolf mit bis zu 2,5 Kacheln je Sekunde zusätzlich zu seinem eigenen Tempo; Steuerung und Sprung bleiben, wie sie sind | Vorgabe: „im Sprung“. Am Boden zu schieben hieße, dass Stehen auf einem Steg gefährlich wird |
| **Wie stark** | ein voller Sprung (0,72 s) versetzt um höchstens etwa 1,8 Kacheln: mit Rückenwind 8 statt 6,4 Kacheln weit, mit Gegenwind gut 4,5 | Spürbar, aber nie ein Abwurf. Zahl wird im Grauklotz nachgemessen |
| **Verlauf** | steigt in 0,25 s an, hält, fällt in 0,35 s ab, alles geradlinig | Kein Ruck, und keine Winkelfunktionen in der Logik |
| **Richtung** | meist von links (Westwind, Rückenwind); ab der Mitte gibt es Strecken mit Gegenwind und eine, in der die Böen abwechselnd von links und rechts kommen | Steigerung in drei Stufen |
| **Wen** | nur den Wolf. Bälle, Gegner und ihre Würfe spürt er nicht | Sonst lägen Bälle nach jeder Böe woanders, und die Ballzahl für Platin hinge vom Takt ab. Offene Frage 1 |
| **Spielstand** | keiner. Wie stark es gerade weht, ist eine Rechnung aus der Spieluhr | Wie Fahrgeschäfte (ADR 0040): geladene Stände und Bot-Wege bleiben bildgenau |

**Drei Bauregeln für Fairness:**

1. **Warten geht immer.** Jeder Sprung, den man machen *muss*, geht auch bei Flaute. Rückenwind macht es
   leichter oder öffnet einen freiwilligen Weg (Pokal, Bälle oben). Nur freiwillige Verstecke verlangen
   eine Böe.
2. **Erst helfen, dann fordern.** Die ersten Böen wehen über Land, und wer danebenspringt, landet auf
   Rasen oder Sand. Wasser kommt erst, wenn man den Wind kennt. Vor jeder Windstrecke über Wasser steht
   eine Eckfahne.
3. **Kein Gegner an einem Windsprung.** Wo man auf die Böe wartet oder landet, steht kein Fuchs.

## Die Boote

| | Wie es fährt | Mitfahren | schon da / neu |
|---|---|---|---|
| **Tretboot** | pendelt nach der Uhr zwischen Steg und Badeinsel, wie der Kahn an der Wieke, etwas schneller | Deck trägt; man fährt mit | Kahn-Rechnung da, Bild **neu** |
| **Segeljolle** | fährt nur, wenn jemand an Bord ist, und **mit dem Wind**: bei Flaute langsam, in der Böe schnell. Ist keiner an Bord, kommt sie nach 0,8 s zurück und holt ihn ab | wie der Kutter im Hafen (`schiffSchritt`), mit Windtempo | Schiff-Logik da, Wind **neu** |
| **Motorboote im Hafenbecken** | liegen fest, dümpeln nach der Uhr um eine Achtelkachel auf und ab | Kajütdach und Vordeck tragen | **neu**, klein |
| **Badeinsel** | schwimmt fest verankert, schaukelt nach der Uhr ein wenig auf und ab | trägt, mit Leiter | **neu** |
| **Ruderboote und Kanus** an den Privatstegen | liegen fest, dümpeln | Ruderboot trägt, Kanu nicht (zu schmal) | **neu** |

Stege stehen auf Pfählen (Bohlenweg und Auflage-Regel gibt es), Schwimmstege liegen auf Schwimmkörpern.
Bojenkette und Fontäne tragen **nicht**: Die Badeordnung verbietet, darauf zu klettern, und das Spiel
lehrt es nicht anders. Die Bojen liegen als Schmuck im Wasser.

## Fünf Abschnitte

Länge etwa 480 Kacheln, wie Hafen (474) und Gallimarkt (468). `OBEN` etwa 5 für Dächer und Turm.

| | Ort | was man spielt | Wind | Woran man es erkennt |
|---|---|---|---|---|
| 1 | **Am Hafenbecken** (0–100) | Holzsteg am langen, geraden Becken, Motorboote mit Persenning dicht an dicht. Oben über Kajütdächer und das Dach des Hafenhauses | **lernen:** erste Böen über der Wiese, nur von hinten. Mit ihr kommt man vom Hafenhausdach auf das Dach der roten Hütte (Bronze). Wer zu kurz springt, landet auf Rasen | langes Becken, blaue, grüne und weinrote Persenning, grüne Bogenlaternen, weiße Rettungsleitern, Seerosen, flaches Klinker-Hafenhaus, ein großer einzelner Baum, Wohnmobile dahinter |
| 2 | **Am Strand** (100–190) | heller Sand im Bogen, Hochsitz der Badeaufsicht, Kletterturm am Spielplatz, Strandsauna. Vom Steg mit T-Kopf zur **Badeinsel**: per Tretboot, oder mit Rückenwind direkt | **nutzen:** Die grüne Badeflagge ist die große Windfahne. Am Stegkopf weht es zum ersten Mal von vorn: warten | Halbmondstrand, zwei Bojenketten, grüne und rote Flagge, kleine weiße Badeinsel, Fontäne, Campingplatz mit weißen Wohnwagen hinten |
| 3 | **Übers offene Meer** (190–300) | zwei Segeljollen und ein Tretboot über moorbraunes Wasser; dazwischen die **Landzunge am Hundestrand** mit Zaun und kleiner Sandbucht | **wechseln:** Böen abwechselnd von links und rechts, angekündigt am Wimpel der Jolle und am Kräuseln. Die Jolle fährt in der Böe schneller | dunkelbraunes Wasser, Gittermast und Stromleitung über dem See, Hundestrand, grünes Gebüsch ringsum, Seenkette nach Süden |
| 4 | **An der Ferienhaus-Halbinsel** (300–410) | von Privatsteg zu Privatsteg, Ruderboote, oben über rote Ziegeldächer. Zwischen den Häusern pfeift es durch. Am Ende die **Aussichtsplattform** aus Holz am Schilf | **fordern:** kurze, kräftige Böen in den Lücken; die Plattform (Gold) erreicht nur, wer vom letzten Dach mit Rückenwind springt | niedrige Klinkerhäuser mit roten und orangen Dächern, jeder Garten mit eigenem Steg, Kanus, Kanäle zwischen den Zeilen, Schild am Schilf „Naturschutzgebiet“ |
| 5 | **Zum Stadion** (410–480) | über Wiese und Graben, kurz durchatmen | still | Wiesen mit Gräben, Windräder in einer Reihe am Horizont |

## Gegner

- **Füchse** auf Uferweg, Strand und Stegen, wie gewohnt; keine auf Booten und an Windsprüngen.
- **Keiler** auf der Landzunge am Hundestrand (breit genug zum Fangen und Werfen) und vor dem Stadion.
- Neue Gegner gibt es nicht: Die neue Idee ist der Wind.
- Tiere sind Zuschauer: Enten, ein Haubentaucher, ein Graureiher im Schilf, Hunde hinter dem Zaun am
  Hundestrand. Keinem geschieht etwas, keines ist ein Hindernis.

## Sammeln und Suchen

- **Etwa 48 Bälle,** ein Drittel oben (Kajütdächer, Hafenhaus, Kletterturm, Ziegeldächer), drei fahren
  auf den Jollen mit.
- **Fünf Pokale:** Bronze auf der roten Hütte (erste Böe), Silber auf dem Hochsitz der Badeaufsicht,
  Bronze im Versteck unter dem Steg, Silber auf der Badeinsel, Gold auf der Aussichtsplattform.
- **Zwei Verstecke, die man vom Hauptweg aus ahnt:**
  - **Unterm Steg** im Hafenbecken: Zwischen Steg und Wasser liegt eine Kante, geduckt kommt man hinein.
    Ein Ball schaut heraus (der Kluntje unterm Steg aus dem Zwölf-Level-Plan).
  - **Das Bootshaus** in einem Ferienhausgarten: Die Tür steht offen, drinnen ein Kanu mit Bällen.
- Ein drittes, schweres: **die Aussichtsplattform** (Gold), nur mit Rückenwind.

## Tor und Auftrag

Das Tor verlangt wie in Level 1, 2, 4 und 5 **Bronze und 10 weggetretene Bälle**. Kein Zettel, kein
Brötchen.

Der Auftrag am Start bekommt **eine Zeile mehr**, weil Wind neu ist (Rückmeldung vom 23.12.: Hinweise
stehen zu kurz da, Schilder in der Welt versteht man gut):

> **Am Timmeler Meer**
>
> So kommst du ins Stadion:
> Tritt mindestens 10 Bälle weg (Taste X)
> und fülle den Pokal bis Bronze (… Punkte).
>
> **Neu: Wind!** Heben sich die Fahnen, kommt gleich eine Böe.
> Im Sprung schiebt sie dich – von hinten weiter, von vorn kürzer.

Dazu **in der Welt:** ein Schild vor der ersten Böe („Fahnen hoch? Gleich kommt Wind!“) und am Steg
des Strand-Abschnitts ein Bootsverleiher mit Sprechblase („Warte auf Rückenwind, oder nimm das
Tretboot!“). Die Zeile hängt am Level-Eintrag (`tipp` in `level-liste.ts`), nicht an der Geometrie:
Sie ändert keine Prüfsumme.

## Kulisse und Hintergrund

**Gemalt wie Hafen und Gallimarkt,** aus den Leveltabellen, in Weltkoordinaten (`kunst/meer.mjs` für
die Teile, `kunst/meer-kulisse.mjs` für die Lagen). Strich und Saum nur, wo man stehen kann.

- **Das Wasser ist moorbraun,** fast schwarz mit rotbraunem Glanz. So sieht es auf allen Drohnenbildern
  aus, und es unterscheidet den See sofort von Hafen und Wieke. Offene Frage 3.
- **Neue Landschaft `timmel`** in `kunst/hintergrund.mjs`:
  - fern: flache Wiesen mit Gräben, eine lange Reihe kleiner Windräder, die **Hochspannungsleitung**
    mit Gittermasten
  - mittel: Gebüschkante aus Erlen und Weiden, die Seenkette des Boekzeteler Meers, weiße Wohnwagen des
    Campingplatzes, rote Klinkerhäuser
  - nah: Schilf, Seerosen, ein Segel und ein Motorboot mit Bugwelle in der Ferne
  - Wahrzeichen einmal im Level: der Gittermast mit Leitung (über Abschnitt 3), der große Baum am
    Hafenhaus, die Kirche von Timmel (Backstein, eigener Glockenturm; das Aussehen vor dem Zeichnen an
    Bildern prüfen)
- **Keine Namen:** kein Campingplatz-, Lokal-, Boots- oder Verleihername, keine Kennzeichen am Boot,
  keine Schrift an Hafenhaus und Hütte. Die Torftjalk, die dort wirklich fährt, kommt nicht vor.

## Bildteile

**Gezeichnet** (wie `kunst/hafen.mjs`, weil Decks und Kanten auf den Pixel zur Rechnung passen müssen):
Tretboot, Segeljolle mit Wimpel, Motorboote mit Persenning (drei Farben), Ruderboot, Kanu,
Schwimmsteg, Steg mit T-Kopf, Badeinsel mit Leiter, Bojen, Fontäne, Hochsitz der Badeaufsicht mit
Flagge, Kletterturm, Strandsauna, Hafenhaus, rote Hütte, grüne Bogenlaterne, Rettungsleiter,
Ferienhäuser, Bootshaus, Aussichtsplattform, Wimpel und Flaggen in mehreren Stellungen.

**Mit dem Bildgenerator,** weil es Lebewesen sind und im Stil von Fuchs und Hafenfiguren stehen sollen:

| Szene | Inhalt | Bilder |
|---|---|---|
| `meer-figur` | der Bootsverleiher: erfundener, freundlicher Mann oder Frau in Fleecejacke, ohne Schrift und Logo, zwei Haltungen (zeigt aufs Wasser, winkt) | 2 |
| `meer-voegel` | Stockente, Haubentaucher, Graureiher, Höckerschwan, je allein, von der Seite | 2 |

Zusammen 4 Bilder, rund 0,20 USD. Jedes wird einzeln in voller Größe geprüft.

## Was neu zu bauen ist

| Datei | Inhalt |
|---|---|
| `src/logik/wind.ts` | `WINDE`-Tabelle, Stärke und Ankündigung aus der Spieluhr, abschnittsweise gerade |
| `src/logik/meer.ts` | Jollen (mit Windtempo), Dümpeln, Badeinsel, `MeerStand` |
| `src/logik/level-meer.ts` | das Level |
| `src/spiel/meer.ts` | Aufbau, Mitfahren, Wimpel und Flaggen stellen, Kräuselstreifen |
| `src/spiel/spielstand.ts` | `MeerStand` (nur die Jollen) |
| `kunst/meer.mjs`, `kunst/meer-kulisse.mjs`, `src/logik/meer-zier.ts` | Teile und Lagen |
| `kunst/hintergrund.mjs` | Landschaft `timmel` |
| `werkzeug/wind-pruefen.mjs` | ohne Browser: Jeder Pflichtsprung geht bei Flaute; vor jeder Windstrecke über Wasser steht eine Fahne; kein Fuchs an einem Windsprung |
| ADR 0051 | Wind wirkt nur im Sprung, nach der Uhr, nur auf den Wolf |

Tretboote nutzen die Kahn-Rechnung, Stege die Auflage-Regel. Bestehende Level spüren nichts davon:
ohne `WINDE` kein Wind.

## Länge

| Abschnitt | geschätzt |
|---|---|
| Hafenbecken mit Dächern | 20 s |
| Strand, Badeinsel, Hochsitz | 25 s |
| Übers Meer mit Jollen | 25 s |
| Ferienhäuser, Versteck, Plattform | 25 s |
| Zum Stadion | 8 s |
| **Platin-Weg** | **etwa 100 s** |

Gewartet wird höchstens eine Windrunde (5,2 s) je Stelle; der Lerner wird lernen, wann er losläuft.
Ist der Weg länger als 120 s, werden Takte gekürzt, nicht Abschnitte gestrichen.

## Reihenfolge

1. Graue Klötze mit Wind, der Eigentümer spielt
2. Lerner: durchkommen, dann Platin, Länge messen; `wind-pruefen` grün
3. Grafik: Kulisse, Landschaft `timmel`, Bilder
4. Bestwege von Level 1 bis 5 unverändert, Zusammenführen

## Offene Fragen an den Eigentümer

1. **Wind nur auf den Wolf?** Vorschlag ja. Bälle in der Luft mitzuschieben wäre echter, macht aber die
   Ballzahl für Platin vom Takt abhängig.
2. **Tretboote nach der Uhr** (Vorschlag, wie der Kahn) **oder selbst treten** (wer auf dem Boot links
   oder rechts drückt, fährt dorthin)? Selbst treten ist ein Spaß mehr, aber eine zweite neue Idee.
3. **Moorbraunes Wasser** statt des blauen aus den anderen Leveln, so wie es dort wirklich aussieht?
4. **Die Ferienhaus-Halbinsel** als Abschnitt: Dort wohnen Leute in Privathäusern. In Ordnung, wenn nichts
   Erkennbares an einem einzelnen Haus hängt? Sonst wird Abschnitt 4 der Campingplatz.
5. **Bojenkette und Fontäne bleiben unbetretbar**, weil die Badeordnung es verbietet. Einverstanden?
6. **Ein Bootsverleiher als Figur** mit Sprechblase, oder reichen Schild und Auftrag?
7. Soll die **Torftjalk**, die am See Ausflüge fährt, als namenloses Schiff in den Hintergrund? Sie
   ist bekannt, aber ein echtes, benanntes Schiff.
