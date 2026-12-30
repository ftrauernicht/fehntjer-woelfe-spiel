# Figur und Animationen

Die Animations-Schau ansehen und die Figur ändern.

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

## Eine Animation als Folge ansehen

```bash
npm run film -- winken --bilder=27                                  # ausgabe/film-winken.gif und .png
npm run film -- winken --bilder=27 --feld=280,60,380,520 --zoom=1.5 # eng auf Arm und Kopf
```

Das GIF läuft mit den echten Zeiten, der Streifen daneben ist nummeriert. `--bilder` so wählen
wie im Atlas (`BILDER` in `kunst/atlas-raster.mjs`), dann zeigt der Film genau die Bilder, die
das Spiel zeigt.

## Welche Animationen es gibt

| Animation | wo | Bilder |
|---|---|---|
| `idle`, `gehen`, `rennen` | Level, Menü (Standbilder) | 72, 18, 16 |
| `hocke`, `abdruck`, `scheitel`, `fallen`, `landung` | Sprung im Level | 4, 4, 6, 8, 5 |
| `ducken`, `schuss`, `autsch`, `jubel` | Level | 7, 12, 10, 18 |
| `winken` | Ersteinrichtung („Hallo! Wie heißt dein Wolf?“ und „Alles fertig!“) | 27, eigenes Blatt statt Atlas |
| `fragen`, `uhr`, `strecken`, `fuss-wippen`, `umsehen` | nur in der Schau | – |

`winken` grüßt mit der nahen Pfote neben dem Kinn. Höher läge die Pfote
hinter dem Kopf, und über den Kopf reicht der Arm nicht. Die Messungen dazu stehen am Eintrag in
`kunst/animationen.mjs`. Anfang und Ende sind das Standbild `idle-00`. Das Winken steht nicht im
Atlas `wolf`, sondern nur im eigenen Blatt `wolf-winken` (Standard-Look), das das Menü erst
nachlädt, wenn die Seite schon steht. In der Ersteinrichtung hat das Profil keinen Fanshop-Look,
darum genügt das. Soll der Wolf einmal an einer Stelle mit Look winken, gehört `winken` in
`IM_SPIEL` (`kunst/atlas-raster.mjs`) und kostet dort eine Atlaszeile, siehe
[ADR 0092](../decisions/0092-ersteinrichtung.md), Nachtrag.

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
[`kunst/teile-hand/LIESMICH.md`](../kunst/teile-hand/LIESMICH.md).

```bash
cp kunst/teile-rig-figur/rumpf.svg kunst/teile-hand/   # einmalig
# bearbeiten
npm run schau                                          # ansehen
```
