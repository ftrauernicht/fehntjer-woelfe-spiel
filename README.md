# fehntjer-woelfe-spiel

Web-Jump-und-Run mit den Maskottchen der **Fehntjer Wölfe**, einer Nachwuchsmannschaft
des SV Grossefehn e.V.

> **Privat und in Entwicklung.** Nichts hiervon ist veröffentlicht. Das Spiel trägt das
> Vereinswappen; die Abstimmung mit Verein und Sponsoren steht aus.

## Stand

**Entschieden ist die Optik.** Der Wolf wird nicht nachgebaut, sondern aus der
vorhandenen Grafik nachgezeichnet ([ADR 0007](decisions/0007-figur-vektorisieren-statt-nachbauen.md)).
Damit ist es per Konstruktion dasselbe Maskottchen — die Frage „sieht das aus wie unser
Wolf?" stellt sich nicht mehr.

Die Kette läuft durch:

| Schritt | Werkzeug | Ergebnis |
|---|---|---|
| Freistellen | `freistellen.mjs` | Figur ohne Hintergrund, Sticker-Rand erhalten |
| Nachzeichnen | `vektorisieren.mjs --palette` | 291 Pfade in genau den Markenfarben |
| Zerschneiden | `zerschneiden.mjs` | acht bewegliche Teile plus Ball |

**Was noch fehlt, bevor animiert werden kann:**

- **Überlappung an den Gelenken.** Die Teile sind an Farbgrenzen geschnitten, nicht mit
  Überstand. Beim Drehen klaffen die Gelenke auf. Nötig sind 2–5 Pixel Überlappung und
  abgerundete Enden — siehe [wissen/](wissen/2026-12-13-2d-figuren-animieren.md).
- **Verdeckte Flächen.** Die Vorlage zeigt eine Pose; die abgewandte Körperseite und die
  Gelenkinnenseiten sind auf keinem Bild zu sehen.
- **Drehpunkte.** Noch nicht gesetzt.
- Kleinigkeiten: Der Ball hat die dahinterliegende Hand mitgenommen, und am rechten Rand
  klebt eine Pfote des Trainer-Wolfs aus dem Nachbarbild.

Die handgebaute Figur in `kunst/wolf.mjs` bleibt vorerst liegen. Sie hat ihren Zweck
erfüllt — sie hat die Mechanik bewiesen und gezeigt, dass Nachbauen aus der Beschreibung
nicht trägt.

Phaser, Level und Backend sind noch nicht angefangen. Begründung und Reihenfolge stehen
in [`decisions/`](decisions/).

## Was hier liegt

```
kunst/vorlage/   Referenzbild, freigestellt und nachgezeichnet
kunst/teile/     die zerschnittenen Koerperteile + teile.json
kunst/           wolf.mjs, laufzyklus.mjs - handgebaute Figur (liegt vorerst)
werkzeug/        freistellen.mjs    Figur aus dem Szenenbild loesen
                 vektorisieren.mjs  Pixelbild zu Kurven, auf Markenpalette
                 zerschneiden.mjs   Kurven auf Koerperteile verteilen
                 vergleich.mjs      Figur neben und ueber der Vorlage
                 wolf-vorschau.mjs  Einzelbilder, Streifen, Bewegtbild
decisions/       Architecture Decision Records - das Warum
wissen/          Recherchiertes - damit nichts zweimal gesucht wird
src/             Spielcode (noch leer)
ausgabe/         Renderergebnisse, nicht eingecheckt
```

## Ansehen

```bash
npm install
npm run wolf        # 8 Bilder; "npm run wolf -- 12" für mehr
npm run vergleich   # Figur neben und über der Vorlage
npm run teile       # freistellen, nachzeichnen, zerschneiden
```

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
