# 0007 — Die Figur wird aus der vorhandenen Grafik vektorisiert, nicht nachgebaut

- **Status:** akzeptiert
- **Datum:** 2026-12-13
- **Betrifft:** Figurendarstellung, Asset-Pipeline
- **Ergänzt:** [ADR 0001](0001-vektorfigur-statt-generierter-sprites.md)

## Kontext

ADR 0001 entschied: Vektorfigur mit Gelenken statt generierter Sprites. Diese
Entscheidung steht und hat sich bestätigt. Offen blieb, **woher die Vektorformen
kommen.**

Der erste Versuch war, sie von Hand zu schreiben — Pfadkoordinaten in JavaScript, gegen
die Beschreibung im Markenleitfaden. Das Ergebnis sah dem Maskottchen nicht ähnlich.
Urteil des Betreibers im Wortlaut: *„das sieht ja null so aus wie unser bisheriger
Charakter."*

Die Diagnose hält einer Prüfung stand. Der Abgleich mit der Vorlage ergab:

| Vorlage | Nachbau aus dem Gedächtnis |
|---|---|
| Kopf ist 45 % der Figur, breiter als der Körper | Kopf zu klein, Körper zu lang |
| große gespreizte Ohren mit Fellzacken | zwei magere Dreiecke |
| vorstehende Schnauze, Nase obendrauf | flache Fläche mit Nasenklecks |
| zackige Fellsilhouette | glatte Rundungen |
| Handschuhe mit Fingern, Turnschuhe | Ellipsen |
| dicker weißer Sticker-Rand | keiner |

Drei Korrekturrunden brachten die Figur in die Nähe, aber nicht ans Ziel. Jede Runde
reparierte etwas und brach etwas anderes.

**Der entscheidende Gedanke:** Der Wolf muss gar nicht gezeichnet werden. Er existiert
und sieht richtig aus — nur als Pixelbild.

## Entscheidung

Die Vektorformen entstehen durch **Nachzeichnen der vorhandenen Grafik**, nicht durch
Nachbauen von Hand.

Zweistufig, und die erste Stufe ist die wichtige:

1. **Auf die Markenpalette reduzieren.** Jedes Pixel wird auf den nächsten der elf
   festgelegten Farbwerte gezogen, bevor nachgezeichnet wird.
2. **Nachzeichnen** mit `@neplex/vectorizer` (Node-Bindung an vtracer), eingestellt auf
   flächige Cartoon-Grafik mit harter Kontur.

Werkzeug: `werkzeug/vektorisieren.mjs`, Aufruf mit `--palette`.

**Die Teile sind das Vermögen, nicht das Rig.** Wie animiert wird — eigene Formel,
Spine, DragonBones — bleibt austauschbar. Die geschnittenen Körperteile sind es nicht.
Deshalb wird in sie investiert und nicht in die Animationsmechanik.

## Begründung

Gemessen am selben Ausgangsbild:

| | Pfade | Größe |
|---|---|---|
| ohne Palettenreduktion | 1203 | 619 KB |
| **mit Palettenreduktion** | **312** | **212 KB** |

Der Unterschied ist nicht nur Größe. Ohne Reduktion zerfällt jede weiche Schattierung in
Dutzende überlappender Schnipsel — ein Ergebnis, das sich **nicht in Körperteile
zerlegen lässt**. Mit Reduktion entstehen flächige Formen, die Körperteilen
entsprechen.

Als Nebenwirkung fällt der Bildhintergrund beim Reduzieren weitgehend weg: Die Grün- und
Blautöne der Szene haben in der Markenpalette keine Entsprechung und kippen auf nahezu
Weiß. Die Figur steht dadurch fast frei.

Und der eigentliche Punkt: **Es ist per Konstruktion dieselbe Figur.** Die Frage „sieht
das aus wie unser Wolf?" stellt sich nicht mehr, weil es derselbe Wolf ist.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Weiter von Hand nachbauen | Drei Runden, jede reparierte eines und brach ein anderes. Pfadkoordinaten zu tippen ist kein Zeichnen |
| Beschreibung verfeinern und neu versuchen | Der Fehler lag nicht an unklaren Vorgaben, sondern daran, dass eine Beschreibung keine Zeichnung ersetzt |
| Sprites generieren | Siehe ADR 0001. Unverändert gültig: Deckungsgleichheit über 40 Bilder ist nicht erreichbar |
| 3D-Modell | Für diesen flächigen Stil mehr Aufwand bei schlechterem Ergebnis |

## Konsequenzen

**Positiv**

- Der Stil ist nicht mehr interpretiert, sondern übernommen
- Beliebig skalierbar — für die APK über alle Android-Auflösungen hinweg entscheidend
- Die Farben sind durch die Palette erzwungen, nicht erhofft

**Negativ**

- Die Vorlagen zeigen **einzelne Posen**. Verdeckte Stellen — die abgewandte Körperseite,
  Gelenkinnenseiten — sind auf keinem Bild zu sehen und müssen ergänzt werden
- Das Zerschneiden in bewegliche Teile ist Handarbeit und bleibt der kritische Pfad
- Nachgezeichnete Kurven sind unsauberer als gezeichnete: mehr Stützpunkte, leicht
  zittrige Kanten

**Danach zu tun**

1. Figur sauber freistellen
2. In bewegliche Teile schneiden, verdeckte Flächen ergänzen
3. Erst dann wieder animieren

**Offen und bewusst offen:** ob für das Rig später [Spine](http://esotericsoftware.com/)
oder DragonBones eingesetzt wird. Diese Frage wird erst entschieden, wenn geschnittene
Teile vorliegen — vorher fehlt die Grundlage, und beide Werkzeuge setzen dieselben Teile
voraus.
