# 0013 — Der Wolf ist 96 Spielpixel hoch, die Kachel misst 48

- **Status:** akzeptiert
- **Datum:** 2026-12-14
- **Betrifft:** Kachelgröße, Sprunghöhe, Laufgeschwindigkeit, Kameraausschnitt, Levelgröße, Atlasmaße

## Kontext

[ADR 0010](0010-mechanik-vor-grafik-grauklotz-zuerst.md) nennt das als allererste
Aufgabe, noch vor der ersten Zeile Spielcode:

> Die Maße der Figur müssen feststehen, bevor der Grauklotz beginnt. Wie viele Pixel ist
> der Wolf hoch? Daraus folgen Kachelgröße, Sprunghöhe, Laufgeschwindigkeit,
> Kameraausschnitt und Levelgröße. Ändert sich die Figurengröße später, ändert sich
> alles mit.

Im Rig ist der Wolf **731 px hoch** (Scheitel 49 bis Sohle 779) und 576 breit. Das ist
eine Bauzahl, keine Spielzahl — die Frage ist, auf welche Höhe er im Spiel kommt.

Die Grenze nach unten ist nicht der Geschmack, sondern die **Lesbarkeit**. Die Figur
trägt feines Strichwerk, eine Trikotteilung in Rot und Weiß, blaue Augen und
Turnschuhe mit Sohle — Dinge, die laut [Markenleitfaden](../CLAUDE.md) erkennbar sein
müssen. Beim Verkleinern geht das nicht gleichmäßig verloren, sondern kippt.

Vier Größen wurden gerendert und am Bildschirm in echter Pixelgröße verglichen, jede
auf einer vollen 1280×720-Bühne mit Kachelraster:

| Höhe | Kachel | Bild zeigt | Befund |
|---|---|---|---|
| 64 px | 32 | 40 × 22 Kacheln | Gesicht ist Matsch. Augen, Schnauze und Trikotteilung nicht mehr lesbar |
| **96 px** | **48** | **27 × 15 Kacheln** | **Trägt. Strichwerk weg, Silhouette und Farben halten es** |
| 128 px | 64 | 20 × 11 Kacheln | Augen, Schnauze, Trikot, Schuhstreifen lesbar |
| 160 px | 80 | 16 × 9 Kacheln | Am schönsten, kostet aber viel Bildfläche |

## Entscheidung

**Der Wolf ist im Stand 96 Spielpixel hoch. Die Kachel misst 48. Der Wolf ist damit
genau zwei Kacheln hoch.**

Daraus folgt der Maßstab vom Rig ins Spiel:

```
masz = 96 / 731 = 0,131327
```

Und die Ankerpunkte, in Rig-Koordinaten gemessen:

| Größe | Wert | Bedeutung |
|---|---|---|
| Sohle | y = 779 | Bodenkontakt. Der Sprite hängt hier, nicht an seiner Bildmitte |
| Standfläche | x 234 … 491, Mitte **363** | wo die Schuhe aufsetzen — die senkrechte Achse der Figur |
| Scheitel im Stand | y = 49 | 731 px über der Sohle |
| Größter Ausschlag über alle dreizehn Animationen | x −34 … 619, y −65 … 821 | der Rahmen, den **jedes** Atlasbild haben muss |

Der größte Ausschlag ist **654 × 887** Rig-Pixel — breiter und deutlich höher als die
stehende Figur. Oben ragt `abdruck` heraus (die Streckung beim Absprung), unten
`gehen` und `landung`.

**Der Bezugspunkt ist die Sohle, nicht die Bildmitte.** Jedes Atlasbild benutzt
denselben Ausschnitt in Rig-Koordinaten; damit liegt die Figur in allen Bildern an
derselben Stelle und der Sprite zappelt beim Animationswechsel nicht.

## Begründung

**96 statt 128.** 128 ist lesbarer — das steht so in der Tabelle und ist nicht strittig.
Dafür zeigt der Bildschirm nur 20 Kacheln Breite. Bei 96 sind es 27, und das ist der
Unterschied zwischen „ich sehe, wo ich hinspringe" und „ich springe ins Ungewisse". Für
ein Jump-und-Run ist Übersicht Spielmechanik, nicht Komfort.

**96 statt 64.** Bei 64 ist das Gesicht nicht mehr lesbar, und damit fällt der Grund
weg, warum die Figur überhaupt vektorisiert statt generiert wurde
([ADR 0001](0001-vektorfigur-statt-generierter-sprites.md),
[0007](0007-figur-vektorisieren-statt-nachbauen.md)). Eine Figur, deren Sorgfalt man
nicht sieht, hätte man auch würfeln können.

**Kachel 48 und Wolf = 2 Kacheln.** Ein Maß, das man im Kopf rechnet: Eine Plattform
drei Kacheln über dem Boden ist anderthalb Wölfe hoch. Beim Levelbau in Tiled
([ADR 0005](0005-level-als-daten.md)) ist das der Unterschied zwischen Entwerfen und
Ausprobieren.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| 128 px / Kachel 64 | Lesbarer, aber nur 20 Kacheln Bildbreite. Übersicht wiegt hier schwerer |
| 64 px / Kachel 32 | Gesicht nicht mehr lesbar. Macht die ganze Vektorkette sinnlos |
| 160 px / Kachel 80 | 16 Kacheln Bildbreite. Zu eng für ein Spiel, in dem gesprungen wird |
| Krumme Kachel (z. B. 50) | Tiled und Phaser können es, aber jede Rechnung im Kopf wird mühsam |
| Figurenhöhe offen lassen und später skalieren | Genau das, wovor ADR 0010 warnt. Sprunghöhen und Levelabstände, die auf eine Größe eingestellt sind, überleben die Skalierung nicht |

## Konsequenzen

**Positiv**

- Jede weitere Zahl des Projekts hat jetzt einen Bezug: Sprunghöhe, Schrittweite,
  Plattformabstand, Kameraausschnitt
- Der Atlas kann gebaut werden — vorher war seine Bildgröße unbestimmt
- Der Levelbau in Tiled kann beginnen, sobald der vertikale Schnitt steht

**Negativ**

- **Das Strichwerk ist bei 96 px praktisch nicht mehr zu sehen.** Die feine Zeichnung,
  die viel Arbeit gekostet hat, trägt im Spiel nur noch indirekt — über Silhouette und
  Farbflächen. Sie bleibt richtig für große Darstellungen (Titelbild, Website,
  Animations-Schau), aber sie ist nicht der Grund, warum die Figur im Spiel funktioniert
- Wird die Größe später doch geändert, müssen alle eingestellten Spielwerte neu
  eingestellt werden. Das ist der Preis dafür, dass man sie überhaupt einstellen kann

**Danach zu tun**

1. Atlas-Bauskript gegen diese Maße schreiben
2. Vertikaler Schnitt: Boden, Plattformen, laufen und springen
3. Spielwerte am Spielen einstellen und aufschreiben
