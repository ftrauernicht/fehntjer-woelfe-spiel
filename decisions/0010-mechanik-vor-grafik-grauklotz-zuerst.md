# 0010 — Mechanik zuerst im Grauklotz, Grafik danach in Reihenfolge der Blickzeit

- **Status:** akzeptiert
- **Datum:** 2026-12-13
- **Betrifft:** Arbeitsreihenfolge des gesamten Projekts

## Kontext

Figur, Hintergründe, Gegenstände, Hindernisse, Ball und Gegner — nichts davon ist fertig,
und die Frage ist, in welcher Reihenfolge. Erst alles Optische, dann die Mechanik? Oder
erst die Mechanik und die Grafik wird „nur draufgelegt"?

Das ist die erste Spielidee des Betreibers. Die Frage ist deshalb nicht rhetorisch.

## Entscheidung

**Mechanik zuerst, im Grauklotz.** Plattformen sind Rechtecke, der Ball ist ein Kreis,
Gegner sind Kästen. Gespielt wird, bevor irgendetwas davon hübsch ist.

**Eine Ausnahme geht voran:** Die Maße der Figur müssen feststehen, bevor der Grauklotz
beginnt. Wie viele Pixel ist der Wolf hoch? Daraus folgen Kachelgröße, Sprunghöhe,
Laufgeschwindigkeit, Kameraausschnitt und Levelgröße. Ändert sich die Figurengröße
später, ändert sich alles mit.

**Danach die Grafik in der Reihenfolge, wie lange der Spieler sie ansieht:**

1. **Figur** — ist immer im Bild, trägt das Spielgefühl. Erledigt
2. **Hindernisse und Plattformen** — werden ununterbrochen gelesen; sie müssen auf einen
   Blick sagen „hier kann ich stehen" oder „das tut weh"
3. **Ball** — das Spielziel, muss immer auffindbar sein
4. **Gegner** — müssen sich von Hindernissen unterscheiden
5. **Hintergrund — zuletzt.** Er ist das Einzige, was wirklich nur draufgelegt wird

## Begründung

**Grafik, die für eine Mechanik gemacht wurde, die sich noch ändert, ist weggeworfene
Grafik.** Und sie ändert sich: Sprunghöhe, Abstände, Gegnergrößen stehen erst fest, wenn
man gespielt hat. Grafik ist der teure Teil; Mechanik ist billig wegzuwerfen.

**Ob ein Spiel Spaß macht, sieht man nicht an einem Bild.** Man merkt es beim Spielen.
Ein Grauklotz, der sich gut anfühlt, wird mit Grafik großartig. Ein hübsches Spiel, das
sich falsch anfühlt, bleibt falsch.

**Warum die Figur trotzdem zuerst kam — und das war richtig:** Nicht wegen der
Reihenfolge, sondern zur Risikoabschätzung. Der Betreiber wollte wissen, *ob* der Look
überhaupt erreichbar ist, bevor er den Rest baut. Das war die offene Frage des Projekts
([ADR 0001](0001-vektorfigur-statt-generierter-sprites.md), [0007](0007-figur-vektorisieren-statt-nachbauen.md)),
und sie ist jetzt beantwortet. Damit entfällt der Grund, weiter an der Optik zu sitzen.

## Nachtrag vom 13.12.2026 — der Grauklotz entfällt, das Prinzip bleibt

**Der Betreiber hat widersprochen, und die Entscheidung ist seine.** Er will nicht mit
grauen Kästen testen, sondern mit dem echten Modell — optisch immer direkt ein Ergebnis
sehen.

Das Prinzip oben bleibt unberührt: Die Mechanik wird zuerst gebaut und am Spielen
eingestellt, nicht an Bildern. Geändert hat sich nur, **womit** dabei getestet wird.

Das ist hier möglich, weil die Figur bereits fertig ist. Der Grauklotz schützt vor
weggeworfener Grafik — ist die Grafik schon da, schützt er vor nichts mehr.

**Die Regel für alles, was noch nicht existiert** (Hindernisse, Ball, Gegner,
Hintergrund):

1. Solange das Monatskontingent für Bildgenerierung reicht: **echtes Modell sofort**
2. Ist es aufgebraucht: **Platzhalter mit einem TODO**, das festhält, was beim nächsten
   Rendern gebraucht wird — Maße, Blickrichtung, Zustände

Damit wird der Platzhalter zur Ausnahme statt zur Regel, und das Kontingent steuert den
Takt. Die Kosten stehen in [wissen/2026-12-13-bildgenerierung-kosten.md](../wissen/2026-12-13-bildgenerierung-kosten.md):
12 € Monatsdeckel, rund 240 Bilder.

## Konsequenzen

**Positiv**

- Spielgefühl wird früh geprüft, solange Ändern billig ist
- Levelbau kann beginnen, ohne auf Grafik zu warten
- Jedes Grafikstück entsteht gegen eine Mechanik, die schon steht

**Negativ**

- **Der Grauklotz sieht hässlich aus.** Das ist kein Mangel, sondern der Zweck — aber es
  fühlt sich während der Arbeit nach Rückschritt an
- Die laufende Feinarbeit an der Figurenanimation ist zum Teil verfrüht: Das *System*
  lohnt sich jetzt, die *Zeitwerte* lassen sich erst am laufenden Spiel einstellen

**Danach zu tun**

1. Figurenhöhe in Spielpixeln festlegen, daraus Kachelgröße ableiten
2. Grauklotz: Plattformen, Schwerkraft, Sprung, Laufen/Rennen
3. Spielen und einstellen
4. Grafik in der Reihenfolge oben
