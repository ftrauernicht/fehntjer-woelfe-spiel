# Plan: Die Mühle, die obere Ebene und das Dorf

*Entwurf vom 19.12.2026, noch nicht freigegeben. Ideen des Eigentümers: auf einem
Mühlenflügel in eine Höhe fahren, die kein Sprung erreicht; Level 3 im Dorf, mit
Straße, Autos und Einkaufsmarkt. Grundlage:
[Großefehn als Schauplatz](../wissen/2026-12-19-grossefehn-als-schauplatz.md).*

## A. Die Mühle (Level 2, „An der Wieke“)

**Weg hinauf:** Mehlsäcke → Galerie → Flügel → Dächer. Jede Stufe hat ihren Grund, oben zu
sein ([ADR 0015](../decisions/0015-schauplatz-fehn.md)): Die Galerie hat die Mühle, damit
der Müller an die Flügel kommt.

| Maß (Kacheln über dem Boden) | Wert | warum |
|---|---|---|
| Sprunghöhe | 3 | gemessen |
| Galerie | 3 | über einen Mehlsack zu erreichen |
| Flügellänge, Nabe | 6, 9 | Die Flügelspitze streift knapp über die Galerie |
| Flügel trägt | 35° unter bis 35° über der Waagerechten | steiler steht niemand; darüber rutscht er ab |
| Aufsteigen | 5,6 | von der Galerie im Sprung zu schaffen |
| Absteigen | 12,4 | dazu der Sprung: **15,4** |
| ohne Mühle erreichbar | 6 | Der obere Bereich ist also wirklich nur so zu haben |
| Umdrehung | 12 s, vier Flügel | alle 3 s kommt einer, die Fahrt dauert gut 2 s |

**Oben:** Mühlenkappe, ein Storchennest auf dem Pfahl, der First eines Gulfhofs. Am Ende
führt die Dachschräge als Rutsche wieder hinunter auf den Hauptweg. Der Bereich ist ein
**freiwilliger Umweg**: Dort liegen Bälle und ein Fundpokal, der Weg ins Stadion bleibt
unten. Wer oben danebentritt, fällt auf den unteren Weg, nicht ins Aus.

**Was die Engine dafür braucht**

1. *Höhere Welt.* Heute ist sie genau einen Bildschirm hoch, die Kamera fährt nur
   seitlich. Das Level bekommt eine Angabe, wie weit es nach oben reicht; ohne sie bleibt
   alles wie bisher (Beweis wie bei ADR 0033: gespeicherte Wege bitgleich).
2. *Drehende Trittfläche.* Arcade-Körper können nicht schräg stehen. Der Flügel trägt
   deshalb eine Reihe kleiner waagerechter Tritte entlang seiner Sprossen, jeder bewegt
   wie der Kahn.
3. *Auflage-Regel, Spielstand, Lernkarte* lernen die Mühle als dritte Sorte Unterlage.
   Wie Klappen und Kähne eine Liste.
4. *Bilder:* Turm mit Galerie, Flügel, Mehlsäcke, Storchennest, Gulfhof mit Dach.

**Nachweis:** Der Lerner kommt hinauf, und eine Suche *ohne* Flügel kommt es nicht.

## B. Level 3: Im Dorf

Drei Abschnitte, angelehnt an die Kanalstraße in Ostgroßefehn, ohne sie nachzubauen:

1. **Am Kanal.** Straße, Vorgärten, das vertäute Plattbodenschiff mit Mast.
2. **Die Straße.** Autos, Zebrastreifen, ein Trecker mit Heuanhänger zum Mitfahren, eine
   Boßelkugel, die über den Asphalt rollt und übersprungen werden will.
3. **Der Fehn-Markt.** Man geht *hindurch*: Regale als Stufen, Einkaufswagen, die ins
   Rollen kommen, das Kassenband, das einen trägt. Dahinter der Sportplatz.

**Mehr als Fußball: der Einkaufszettel.** Nach dem Spiel gibt es Tee, und es fehlen
**Tee, Kluntje und Sahne**. Die drei liegen im Level verteilt, und das Stadiontor verlangt
sie statt der Mindestzahl Bälle. Bronze bleibt Bedingung. Dafür wird die Torregel
(ADR 0032) eine Angabe des Levels.

**Zwei Regeln, die ich dort setzen würde**

- *Autos sind Verkehr, kein Spielgerät.* Sie halten am Zebrastreifen für den, der wartet.
  Auf Autos springen geht nicht, mitfahren nur auf dem langsamen Anhänger. Das Spiel ist
  für Kinder, und die Straße draußen ist echt. Berührung: Hupe und Rückstoß, ein Treffer.
- *Keine echten Marken.* Die Märkte im Ort sind Vorbild, Name und Schild sind erfunden
  ([ADR 0003](../decisions/0003-keine-werbung-sondern-spenden.md), Markenregeln in
  CLAUDE.md).

## C. Reihenfolge

| | Schritt | fertig, wenn |
|---|---|---|
| 1 | Welt nach oben öffnen, Kamera folgt | Level 1 und 2 bitgleich wie vorher |
| 2 | Mühle als Grauklotz, spielbar | Lerner kommt hinauf, ohne Flügel nicht |
| 3 | Grafik dazu, oberer Bereich in „An der Wieke“ | Auflage-Regel grün, Platin erneut bewiesen |
| 4 | Torregel je Level, Einkaufszettel | Level 1 und 2 unverändert |
| 5 | Straße, dann Fehn-Markt | Lerner kommt durch, Eigentümer hat es gespielt |

Nach Schritt 2 wird angesehen, bevor Grafik entsteht
([ADR 0010](../decisions/0010-mechanik-vor-grafik-grauklotz-zuerst.md)).

## D. Vorrat für später

Schleuse als Aufzug aus Wasser · die alte Kleinbahn · das Timmeler Meer mit Strand ·
ein Sonderlevel zu den Mühlentagen mit Bootsrennen.
