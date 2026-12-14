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
| Nachzeichnen | `vektorisieren.mjs --palette` | Kurven in den Markenfarben, Dithering herausgefiltert |
| Zerschneiden | `zerschneiden.mjs` | acht bewegliche Teile plus Ball |
| Strichwerk auftragen | `strichwerk.mjs` | das Schwarz JEDER Vorlage, Teil fuer Teil, beweglich |
| Nachmessen | `npm run abgleich` | Abstand zur Vorlage je Stelle, gegen den letzten Stand |
| Wiederholbarkeit | `npm run figur -- --zweimal` | baut zweimal und vergleicht; muss gleich sein |
| Alles zusammen | `npm run figur` | Kette mit den gemessenen Stellschrauben je Vorlage |

**Die Montage läuft** (`npm run teile:vorschau`): Teile drehen sich um gesetzte
Gelenke, die Zeichenreihenfolge stimmt, eine Pose ist ein Satz Winkel.

**Die Vorlage ist gewechselt.** Grundlage ist jetzt das Anstoß-Bild statt des
Willkommensbildes — dort sind **beide Arme vom Körper weg, die Beine gespreizt und der
Schwanz völlig frei.** Im Willkommensbild liegt ein Arm über dem Rumpf und die Beine
stehen zusammen; daraus lassen sich keine Bauteile schneiden.

Schnittregeln und Drehpunkte liegen **bei der Vorlage**, nicht im Werkzeug
(`kunst/vorlage/regeln-anstoss.mjs`). Jede weitere Pose bekommt ihr eigenes Modul.

**Stand der Teile:** Kopf, Trikot und Schwanz sitzen sauber. Die Gliedmaßen nicht:

| Fehler | Ursache |
|---|---|
| Beine zerfallen beim Drehen | mitten durch die Form geschnitten, kein Überstand |
| Weiße Schlieren neben den Teilen | Reste des gemeinsamen Sticker-Randes |
| Kein Ellbogen, kein Knie | jede Gliedmaße ist noch **ein** Teil |

Nötig sind 2–5 px Überlappung und abgerundete Enden — siehe
[wissen/](wissen/2026-12-13-2d-figuren-animieren.md).

**Bildgenerierung steht derzeit nicht zur Verfügung:** Das Gemini-Guthaben ist
aufgebraucht (HTTP 402). Prompts für Referenzposen liegen fertig in
`kunst/vorlage/bauteile-szenen.txt`; Einzelheiten in
[wissen/](wissen/2026-12-13-bildgenerierung-kosten.md). Gebraucht werden sie nicht
dringend — die neun vorhandenen Bilder liefern genug Material.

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
decisions/       Architecture Decision Records - das Warum
wissen/          Recherchiertes - damit nichts zweimal gesucht wird
src/             Spielcode (noch leer)
ausgabe/         Renderergebnisse, nicht eingecheckt
```

**Die Figur bewegt sich.** Zwölf Animationen nach dem
[Kanon](wissen/2026-12-13-animations-kanon.md): `idle`, `gehen`, `rennen`, die fünf
Sprungphasen einzeln, vier Leerlaufgesten. Dazu Blinzeln und eine Blickrichtung, die
der Bewegung folgt statt dem Spieler.

Vier der zwölf Grundsätze sind umgesetzt, nicht nur notiert:

| Grundsatz | wie |
|---|---|
| Slow In / Slow Out | Smoothstep beim Zwischenrechnen |
| Follow Through | je Teil ein Versatz beim Ablesen — der Schwanz hinkt 0,14 Zyklen nach |
| Anticipation | eigene Phase vor Sprung und Strecken |
| Squash and Stretch | Drehpunkt am **Boden**, sonst heben sich die Füße beim Landen |

**Die Reihenfolge der weiteren Arbeit steht**
([ADR 0010](decisions/0010-mechanik-vor-grafik-grauklotz-zuerst.md)): Mechanik vor
Grafik, aber getestet wird am echten Modell statt am Grauklotz. Hindernisse, Ball,
Gegner und Hintergrund sind noch nicht gestaltet.

## Ansehen

```bash
npm install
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

- **Aussehen** — `wolf.mjs`. Farben stehen oben in `FARBEN`, Gelenkpunkte in `G`,
  Gliedmaßenlängen in `LAENGE`. Jedes Körperteil ist eine eigene Funktion.
- **Bewegung** — `laufzyklus.mjs`. Die Konstanten in `EINSTELLUNG` sind zum Drehen da.
  Sie sind nicht hergeleitet, sondern eingestellt: angesehen, geändert, wieder angesehen.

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
