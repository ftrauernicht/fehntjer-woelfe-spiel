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

**Was nicht trägt:** die Zeichnung. Nach zwei Durchgängen sitzt der Kopf, aber der
Körper nicht. Die bekannten Mängel:

| Mangel | Ursache |
|---|---|
| Die Figur wirkt sitzend statt laufend | Beine setzen zu hoch am Rumpf an und schwingen zu flach zur Seite |
| Der Schwanz liest sich als abgelegte Wurst | Form und Ansatzpunkt stimmen noch nicht |
| Arme lesen sich als ein durchgehendes Rohr | Ober- und Unterarm sind gleich dick, der Ellbogen ist nicht ablesbar |
| Gliedmaßen wirken wie PVC-Rohre | gleichmäßig dicke Kapseln ohne Verjüngung und ohne Überschneidungslogik |
| Kein Bodenkontakt | kein Bild hat einen überzeugend aufgesetzten Fuß |

Das ist kein Rückschlag, sondern der erwartete kritische Pfad — ADR 0001 benennt ihn
ausdrücklich. **Der nächste Schritt ist eine saubere Durchzeichnung der Figur**, keine
weitere Parameterrunde.

Phaser, Level und Backend sind noch nicht angefangen. Begründung und Reihenfolge stehen
in [`decisions/`](decisions/).

## Was hier liegt

```
kunst/        wolf.mjs         die Figur, aus benannten Teilen mit Gelenken
              laufzyklus.mjs   Posen als Formel - Laufen, Stehen, Springen
werkzeug/     wolf-vorschau.mjs  rendert Einzelbilder, Streifen und Bewegtbild
decisions/    Architecture Decision Records - das Warum
src/          Spielcode (noch leer)
ausgabe/      Renderergebnisse, nicht eingecheckt
```

## Ansehen

```bash
npm install
npm run wolf        # 8 Bilder; "npm run wolf -- 12" für mehr
```

Ergebnis in `ausgabe/`:

| Datei | wofür |
|---|---|
| `einzel/*.png` | **Abnahme.** Jedes Bild in voller Größe |
| `lauf-streifen.png` | Rhythmus auf einen Blick |
| `lauf.webp` | Bewegung — zeigt das Zappeln, das im Streifen unsichtbar bleibt |
| `posen.png` | Stehen, Absprung, Steigen, Scheitel, Fallen |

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
