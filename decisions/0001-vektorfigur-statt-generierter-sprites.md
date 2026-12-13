# 0001 — Vektorfigur statt generierter Sprites

- **Status:** akzeptiert
- **Datum:** 2026-12-13
- **Betrifft:** gesamte Figurendarstellung, Freischaltungen, Asset-Pipeline

## Kontext

Die Maskottchen der Fehntjer Wölfe existieren als KI-generierte Einzelbilder. Der
naheliegende Weg wäre, auf demselben Weg Animationsbilder zu erzeugen.

**Das scheitert, und zwar nicht an Sorgfalt.** Der Markenleitfaden des Website-Projekts
protokolliert die Fehlerquote der Bildgenerierung über zwei Durchläufe:

> „Bei einem Durchlauf von fünfzehn Motiven waren vier unbrauchbar, bei einem späteren
> von zehn immerhin noch drei."

Aufgetretene Fehler: fehlender Arm, zwei Schwänze, drei Ohren, braune statt blauer
Augen, zwei Bälle, erfundene Stadien. Und ausdrücklich:

> „Denselben Prompt neu zu würfeln hilft meistens nicht, es tauscht den Fehler nur aus."

Das sind Zahlen für **einzelne, statische Bilder**. Ein Jump'n'Run braucht pro Figur
etwa 40 bis 60 Einzelbilder — Laufzyklus, Absprung, Steigen, Fallen, Landen, Idle,
Schuss, Treffer — und die müssen **Bild für Bild deckungsgleich** sein. Ein Pixel
Versatz an der Schnauze, und der Wolf zappelt beim Laufen. Multipliziert mit der Zahl
der freispielbaren Looks ist das keine Fleißaufgabe, sondern unmöglich.

## Entscheidung

Der Wolf wird **einmal als Vektorfigur gebaut**, zerlegt in benannte Teile: Kopf, Ohren,
Schnauze, Rumpf, Ober- und Unterarm, Ober- und Unterschenkel, Pfoten, Schwanz, Trikot.

Animiert wird durch **Verschieben und Drehen dieser Teile**, nicht durch neue Bilder.
Eine Pose ist ein Satz Winkel, kein Bild.

Freischaltbare Looks sind **Farbwerte und Zusatzteile**, keine neuen Figuren.

Zur Laufzeit liegen daraus erzeugte Sprite-Atlanten vor, gebaut aus den SVG-Quellen
durch ein Skript. Die Quelle der Wahrheit ist die Vektorfigur, nicht der Atlas.

## Begründung

| | |
|---|---|
| **Konsistenz** | garantiert durch Konstruktion. Die Augenfarbe ist eine Konstante im Code, keine Hoffnung an ein Modell. Die Regeln des Markenleitfadens werden ausführbar statt ermahnend |
| **Freischaltungen** | ein neuer Look kostet ein paar Farbwerte statt eines Generierungslaufs mit anschließender Einzelprüfung. Hundert Varianten kosten so viel wie eine |
| **Schärfe** | auf jedem Display scharf — für die spätere APK über alle Android-Auflösungen hinweg entscheidend |
| **Größe** | ein paar hundert Kilobyte statt Megabyte an Sprite-Blättern |
| **Stiltreue** | das vorhandene Material ist flächig mit harter schwarzer Kontur und weißem Sticker-Rand. Dieser Stil ist praktisch eine Bauanleitung für eine Vektorfigur — er ist bereits so gedacht |

Der Aufwand verschwindet nicht, er verschiebt sich: Die Figur muss einmal sauber
aufgebaut werden. Danach ist sie für immer erledigt.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Sprites generieren und die schlechten aussortieren | Die Fehlerquote gilt für Einzelbilder. Deckungsgleichheit über 40 Bilder hinweg ist kein Aussortier-, sondern ein Kategorienproblem |
| Einen Illustrator beauftragen | Löst die Konsistenz, aber jeder neue Look kostet wieder Geld und Wartezeit. Genau das soll das Freischalt-System nicht |
| Generierte Einzelbilder nur für Standbilder, Animation separat | Zwei Stilregister in einem Spiel. Der Markenleitfaden warnt ausdrücklich davor, zwischen zwei Registern zu liegen: „erzeugt schlanke Huskys statt Maskottchen" |
| 3D-Modell statt Vektor | Für ein 2D-Spiel in diesem Stil deutlich mehr Aufwand, und der flächige Look ginge verloren |

## Konsequenzen

**Positiv**

- Jede Figur in jeder Pose ist reproduzierbar. Derselbe Lauf ergibt dasselbe Bild
- Ein Look ist eine Datenzeile
- Die Regeln des Markenleitfadens (blaue Augen, Vereinsrot `#BF0B02`, keine Reißzähne)
  stehen als Konstanten im Code und können nicht „driften"

**Negativ**

- Die Erstanlage der Figur ist Handarbeit und der kritische Pfad des Projekts
- Posen müssen gestaltet werden. Ein Laufzyklus, der gut aussieht, ist Können, nicht
  Rechnen
- Extreme Verformungen (Squash and Stretch) sind mit starren Teilen begrenzt

**Danach zu tun**

1. Die Figur aufbauen und **in Bewegung** ansehen — nicht als Einzelbild. Das ist der
   erste Test des Projekts und entscheidet, ob der Ansatz trägt
2. Erst danach Phaser, Level und alles Weitere

**Prüfpflicht bleibt bestehen.** Der Markenleitfaden verlangt, jedes Bild einzeln und
vergrößert anzusehen. Für Animationen gilt beides: die Einzelbilder in voller Größe
**und** der Bewegungsablauf. Ein Kontaktbogen taugt für den Rhythmus, nicht für die
Abnahme.
