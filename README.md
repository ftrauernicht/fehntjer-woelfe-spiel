# fehntjer-woelfe-spiel

Web-Jump-und-Run mit den Maskottchen der **Fehntjer Wölfe**, einer Nachwuchsmannschaft
des SV Grossefehn e.V.

> **Privat und in Entwicklung.** Nichts hiervon ist veröffentlicht. Das Spiel trägt das
> Vereinswappen; die Abstimmung mit Verein und Sponsoren steht aus.

## Stand

**Was trägt:** die Figurenmechanik. Der Wolf ist eine Vektorfigur mit Gelenken, eine
Pose ist ein Satz Winkel, und ein Laufzyklus entsteht aus einer Formel. Acht Bilder
rendern in unter einer Sekunde, und das Gesicht ist über alle Bilder hinweg identisch —
genau das, was mit generierten Sprites nicht zu haben ist ([ADR 0001](decisions/0001-vektorfigur-statt-generierter-sprites.md)).

**Was die Figur zeigt:** Sie ist gegen `kunst/vorlage/spieler-wolf.png` gebaut und
erkennbar dasselbe Maskottchen — Kopfanteil, gespreizte Ohren, vorstehende Schnauze,
Turnschuhe, weißer Sticker-Rand. Die erste Fassung war das nicht; sie entstand aus dem
Gedächtnis und sah aus wie eine beliebige graue Figur in Vereinsfarben.

**Was noch offen ist**, abgelesen an der Überlagerung:

| Mangel | was fehlt |
|---|---|
| Arme sind kaum lesbar | Schultern liegen innerhalb der Rumpfsilhouette, die Arme haben keinen Ansatzpunkt |
| Trikot und Hose sind eine rote Masse | es fehlt die Trennung am Bund |
| Schnauze zu breit | sie verschmilzt mit der Gesichtsmaske statt vorzustehen |
| Schwanz liest sich als Sack | Flammenform und Fellzacken sind noch zu weich |
| Brustkrause liest sich als Zackenborte | zu regelmäßig, zu spitz |

Das sind Formfragen, keine Konstruktionsfragen — jede ist ein paar Pfadkoordinaten.

Phaser, Level und Backend sind noch nicht angefangen. Begründung und Reihenfolge stehen
in [`decisions/`](decisions/).

## Was hier liegt

```
kunst/        wolf.mjs         die Figur, aus benannten Teilen mit Gelenken
              laufzyklus.mjs   Posen als Formel - Laufen, Stehen, Springen
werkzeug/     wolf-vorschau.mjs  rendert Einzelbilder, Streifen und Bewegtbild
              vergleich.mjs      stellt die Figur neben und ueber die Vorlage
kunst/vorlage/                   Referenzbild, gegen das gebaut wird
decisions/    Architecture Decision Records - das Warum
src/          Spielcode (noch leer)
ausgabe/      Renderergebnisse, nicht eingecheckt
```

## Ansehen

```bash
npm install
npm run wolf        # 8 Bilder; "npm run wolf -- 12" für mehr
npm run vergleich   # Figur neben und über der Vorlage
```

Ergebnis in `ausgabe/`:

| Datei | wofür |
|---|---|
| `einzel/*.png` | **Abnahme.** Jedes Bild in voller Größe |
| `lauf-streifen.png` | Rhythmus auf einen Blick |
| `lauf.webp` | Bewegung — zeigt das Zappeln, das im Streifen unsichtbar bleibt |
| `posen.png` | Stehen, Absprung, Steigen, Scheitel, Fallen |
| `vergleich.png` | **Abgleich mit der Vorlage.** Drittes Feld zeigt beides übereinander |

**Die Trennung ist Absicht.** Der Markenleitfaden verlangt die Abnahme am Einzelbild in
voller Größe: *„jede Figur so groß, dass man Arme, Pfoten, Ohren, Schwänze und Finger
zählen kann"*. Ein Kontaktbogen taugt für den Rhythmus, nicht für die Abnahme. Bei
Animationen kommt die Bewegung als dritte Prüfung dazu — ein Zyklus kann als Streifen
stimmig aussehen und trotzdem zappeln.

## Die Figur ändern

Alles Gestalterische liegt in `kunst/`:

- **Aussehen** — `wolf.mjs`. Farben stehen oben in `FARBEN`, Gelenkpunkte in `G`,
  Gliedmaßenlängen in `LAENGE`. Jedes Körperteil ist eine eigene Funktion.
- **Bewegung** — `laufzyklus.mjs`. Die Konstanten in `EINSTELLUNG` sind zum Drehen da.
  Sie sind nicht hergeleitet, sondern eingestellt: angesehen, geändert, wieder angesehen.

Ein neuer freispielbarer Look ist ein Satz Farbwerte, kein neues Bild. Das ist der ganze
Zweck des Aufbaus.

## Regeln

Verbindlich für Mitarbeit — auch für KI-Agenten: [CLAUDE.md](CLAUDE.md).

Kurzfassung: Farben und Figurenbeschreibung sind gemessen und nicht Geschmackssache
(Vereinsrot `#BF0B02`, **beide Wölfe haben blaue Augen**), keine Reißzähne, keine echten
Nachbarvereine als Gegner, keine Sponsorenlogos im Repository.

## Verwandte Repositories

| | |
|---|---|
| [`fehntjer-woelfe`](https://github.com/ftrauernicht/fehntjer-woelfe) | Website, Markenleitfaden, später Login und Kabine |
