# Kulisse erzeugen: was den Unterschied macht

**Erster Lauf am 14.12.2026.** Sechs Szenen, sechs brauchbare Bilder, keine Wiederholung
nötig, rund 0,30 USD. Das ist eine andere Trefferquote als bei der Figur (dort lag sie
bei 70–80 %, siehe [ADR 0001](../decisions/0001-vektorfigur-statt-generierter-sprites.md)),
und der Grund dafür ist einfach: **Ein Bretterstapel hat keine Anatomie, die falsch sein
kann.** Ein Wolf hat Ohren, Pfoten, Augenfarbe und eine Schnauze, die jeweils einzeln
misslingen können. Eine Bank hat nichts davon.

Daraus folgt nichts gegen ADR 0001 — die Figur bleibt gebaut, nicht gewürfelt. Es heißt
nur: **Für Dinge ist Erzeugen der richtige Weg, für die Figur nicht.** Die Entscheidung
hängt am Gegenstand, nicht am Verfahren.

## Die drei Sätze, die alles entschieden haben

Nachgewiesen nicht durch Vergleichsläufe, sondern durch Überlegung vorweg und ein
Ergebnis, das auf Anhieb saß. Wenn ein späterer Lauf schiefgeht, sind das die Stellen,
an denen zuerst zu drehen ist.

### 1. Strenge Seitenansicht, mehrfach und negativ

```
Everything is drawn in STRICT ORTHOGRAPHIC SIDE ELEVATION, as if looked at
straight from the side: no perspective, no vanishing point, no three-quarter
view, no top surfaces visible, no foreshortening.
```

Dazu in der Negativliste nochmals `isometric view, perspective view,
three-quarter view`. Das Spiel läuft im Profil
([ADR 0009](../decisions/0009-seitenansicht-statt-frontalem-gesicht.md)) — eine Bank mit
Fluchtpunkt steht im Level schief und ist unbrauchbar. Das ist der Fehler, der eine
ganze Serie wertlos macht, und er ist beim flüchtigen Hinsehen leicht zu übersehen.

### 2. Getrennte Gegenstände auf leerem Grund

```
fully separated from every other object with clear empty space around it,
never overlapping and never touching ... on a single flat plain background
of uniform light grey
```

Was sich überlappt, lässt sich nicht ausschneiden. Das ist derselbe Grund, aus dem die
Anstoß-Vorlage die Willkommensvorlage abgelöst hat
([ADR 0008](../decisions/0008-teile-je-koerperteil-aus-bester-quelle.md)) — dort lag ein
Arm über dem Rumpf, und daraus ließ sich kein Bauteil schneiden.

### 3. Kein Wolf

```
Avoid: any wolf, any animal, any character, any person, any mascot, any face
```

Das Website-Skript `generate.py` **erzwingt** eine Figur: `build_prompt` setzt je nach
Besetzung einen Charakterblock davor, und Besetzung ist Pflichtfeld. Für Kulisse ist das
genau verkehrt. Deshalb ein eigenes Werkzeug in diesem Repo
(`werkzeug/kulisse-erzeugen.mjs`) statt eines Kniffs im fremden.

## Was von selbst kam, ohne dass es verlangt war

- **Die Vereinsfarben.** Auf den Holzplattformen liegen rote und weiße Bänder, obwohl
  die Szenenzeile nur „wooden plank platforms" sagt. Der Stilblock nennt die Farben, und
  das Modell hat sie verteilt. Angenehm, aber nicht steuerbar — wer es braucht, schreibt
  es in die Szenenzeile.
- **Ein Erdsockel unter Tor, Zaun und Ballfangzaun.** Nicht verlangt, hilft beim
  Einordnen der Größe, muss aber beim Ausschneiden weg.
- **Der weiße Sticker-Rand.** Steht im Stilblock und kam zuverlässig — er ist dasselbe
  Merkmal, das die Figur trägt, und damit passen Kulisse und Figur im Bild zusammen.

## Was ein Bildmodell hier NICHT liefert

Und zwar grundsätzlich, nicht wegen eines schlechten Prompts:

| gebraucht | warum es nicht kommt |
|---|---|
| kachelbare Kanten | links und rechts stoßen nicht aneinander; jede Kachel ist ein Einzelbild |
| pixelgenaue Maße | 48 px Kachelraster ist eine Rechengröße, keine Bildeigenschaft |
| gleiche Höhe über mehrere Bilder | jedes Bild hat seinen eigenen Maßstab |

Deshalb ist das Ergebnis eine **Vorlage, kein Erzeugnis**. Nachgezeichnet und geschnitten
wird danach, mit derselben Kette wie bei der Figur
([ADR 0007](../decisions/0007-figur-vektorisieren-statt-nachbauen.md)). Wer erwartet,
dass ein Bildmodell einen Kachelsatz ausgibt, hat die Aufgabe falsch verstanden.

## Kosten in dieser Größenordnung

Sechs Bilder in 2K: rund 0,30 USD. Bei 12 € Monatsdeckel sind das etwa 240 Bilder im
Monat. **Die Kostenfrage stellt sich hier nicht** — die Zeitfrage schon: Jedes Bild
muss einzeln und in voller Größe angesehen werden (Markenleitfaden), und das Schneiden
danach ist die eigentliche Arbeit.
