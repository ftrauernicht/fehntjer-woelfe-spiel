# 0095 — Vereinsfarben und Farbvarianten: acht Trikots, Mütze und Kappe in sieben Farben, Blättern im Laden

- **Status:** Angenommen
- **Datum:** 2026-12-31
- **Ändert:** [0081](0081-fanshop-als-baukasten.md) Punkt 1 (statt der Karte „Mehr“ wird mit
  zwei Pfeilen geblättert)
- **Ergänzt:** [0081](0081-fanshop-als-baukasten.md) (ein Aufsatz kann umgefärbt werden),
  [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md) (Streifen des Trikots)
- **Betrifft:** `src/logik/fanshop-katalog.ts`, `src/logik/fanshop.ts`, `src/logik/umfaerben.ts`,
  `src/spiel/szene-fanshop.ts`, `src/spiel/wolf-look.ts`, `src/spiel/look-probe.ts`,
  `kunst/ausstattung.mjs`, `werkzeug/fanshop-atlas.mjs`, `werkzeug/fanshop-pruefen.mjs`,
  `werkzeug/fanshop-laden-pruefen.mjs`, `werkzeug/fanshop-kombinationen.mjs`,
  `docs/fanshop-artikel-anlegen.md`, `docs/spielen.md`

## Kontext

Entscheidung des Betreibers vom 31.12.2026: Die echten Vereinsfarben sind Heim rot, Auswärts grau
und Ausweich dunkelgrau (#BF0B02 / #8A9099 / #18181B). Der Laden hatte zwei Trikots, „Heim“ (rot)
und „Auswärts“ (blau), und je eine rote Mütze und Kappe. Gewünscht:

1. Trikots Heim (rot, Grundausstattung), Auswärts (grau), Ausweich (dunkelgrau, aber mit sichtbaren
   Falten und klar anders als Schwarz), das bisherige blaue als „Blau“ mit unveränderter Kennung,
   dazu Grün, Gelb, Schwarz und Weiß, je 40 Punkte.
2. Mütze (15) und Kappe (25) zusätzlich in Grau, Dunkelgrau, Blau, Grün, Gelb und Schwarz, die roten
   mit ihren alten Kennungen; gelöst durch Umfärben, nicht durch Kopien der Zeichnung.
3. Keine echten Vereine oder Marken, keine generierten Bilder, die Figur bleibt.
4. Tablet mit 2 GB, WebGL1, Texturen bis 4096: nicht mehr Atlas als nötig, und der Laden darf nicht
   langsamer aufgehen (heute etwa 1 s).

Zwei Dinge gingen mit der bisherigen Technik nicht. Die weißen Streifen des Trikots gehörten in der
Bereichskarte zu keinem Bereich: Auf einem weißen Trikot wären sie verschwunden, und auf jedem
anderen blieben sie weiß. Ein Aufsatz war ein festes Bild ohne Farbe. Und 15 Kopfbedeckungen passen
nicht auf eine Seite mit acht Karten.

## Entscheidung

1. **Die Farben.** Gemeinsame Verläufe im Katalog, damit Grau am Trikot dasselbe Grau ist wie an
   der Mütze:

   | Farbe | Schatten | Grundton | Licht | Akzent |
   |---|---|---|---|---|
   | Heim (Vorlage) | #8F0801 | #BF0B02 | #E4675C | |
   | Auswärts / Grau | #656B74 | #8A9099 | #B6BCC4 | |
   | Ausweich / Dunkelgrau | #2A2D33 | #40444C | #6B707A | |
   | Blau | #0F2F6E | #1B4FA6 | #5F8FDA | |
   | Grün | #1E6B2E | #2E8B3D | #6CBF78 | |
   | Gelb | #C98A00 | #F2B705 | #FFD95C | |
   | Schwarz | #121316 | #1E1F24 | #45474F | |
   | Weiß (nur Trikot) | #B4BAC3 | #E9ECF0 | #FFFFFF | #BF0B02 |

   Ausweich nimmt als Grundton #40444C statt #18181B: So dunkel gingen Falten und Schatten in der
   Kontur unter, und es sähe aus wie Schwarz. Schwarz ist dafür dunkler als vorher geplant. Der
   Abstand der Grundtöne beträgt 36 Helligkeitsstufen, die Spanne des Ausweich-Verlaufs 67 (die
   Prüfung verlangt 25 und 50).

2. **Die Streifen gehören zum Trikot.** `kunst/ausstattung.mjs` ordnet reines Weiß (alle Kanäle ab
   250) an Rumpf und Armen dem Trikot zu. Das trifft genau die drei Streifen; Pfoten (#EFEDE8),
   Brustfell (#EEECE7), Schnauze und das Weiß der Schuhe bleiben, wo sie waren. Ein Streifen nimmt
   damit das Licht des Verlaufs an, wie vorher am roten Trikot. Ein Trikot kann zusätzlich `akzent`
   nennen: Reines Weiß wird dann zu dieser Farbe, alles bis Helligkeit 240 färbt sich wie ohne
   Akzent (`AKZENT_AB`). Das weiße Trikot hat so rote Streifen; ohne Akzent wäre es vom Brustfell
   kaum zu unterscheiden. Die Karte im Laden zeichnet die Streifen in derselben Farbe.

3. **Ein Aufsatz in Farbe ist dieselbe Zeichnung.** `{ art: "aufsatz", bild, verlauf }`. Die
   Zeichnungen sind in den drei Rottönen der Vorlage gemalt. Jeder Bildpunkt, in dem Rot deutlich
   überwiegt (`istAufsatzRot`: Rot mindestens 12 über Grün und Blau), nimmt über seine Helligkeit den
   Ton des Verlaufs an, wie beim Trikot. Weiß (Bommel, Umschlag), der graue Schatten am Bommel und die
   Kontur bleiben. Das Spiel färbt das eine geladene rote Bild zur Laufzeit (`aufsatzQuelle` in
   `wolf-look.ts`, je Farbe einmal, 221 × 158 Punkte); es wird kein weiteres Bild geladen. Die
   Ladenkarten färben dieselbe Regel auf den Füllfarben der SVG (`aufsatzFarbe`). Die Bauprüfung
   vergleicht beide Wege für jede Farbe auf drei Bildern (höchstens 1,02 % abweichend, Grenze 3 %).

4. **Der Look trägt die Farbe mit.** `Look.aufsatzVerlauf` ordnet einem Aufsatz seinen Verlauf zu;
   `aufsaetze` bleibt eine Liste von Zeichnungen. Der Look-Schlüssel nennt die Farbe nur, wenn es eine
   gibt (`kappe:#C98A00#F2B705#FFD95C`). Ein Look ohne Farbe hat denselben Schlüssel wie vorher, also
   dieselbe Textur. Geteilt wird weiter über Kennungen (ADR 0081).

5. **Bestehende Spielstände.** `trikot-blau`, `kappe` und `muetze` behalten ihre Kennungen und ihr
   Aussehen. Ein Stand mit diesen Käufen liest sich, rechnet denselben Look und denselben Schlüssel
   und schreibt sich unverändert zurück (`fanshop-pruefen.mjs`, „Vereinsfarben“).

6. **Blättern statt „Mehr“.** Hat ein Platz mehr als acht Artikel, rücken die Karten zusammen (144
   statt 166 breit), und links und rechts davon steht je ein runder Pfeil mit der Seitenzahl. Die
   Seiten sind gleich voll wie in der Levelauswahl ([0059](0059-levelauswahl-raster-reiter-blaettern.md)): 15 sind
   8 und 7. Beide Pfeile gehen rundherum. Die Reihenfolge im Katalog ist die im Laden: Seite 1 Ohne
   und die sieben Mützen, Seite 2 die sieben Kappen. Die bisherige Karte „Mehr“ (nie gebraucht)
   entfällt. Auf der engen Karte ist das Schild „NEU“ kleiner, damit es die Mütze nicht verdeckt.

7. **Prüfen im Browser: jedes Paar statt jeder Kombination.** Mit 8 Trikots und 15 Kopfbedeckungen
   wären es 38 400 Kombinationen, im Browser rund sechs Minuten. `fanshop-kombinationen.mjs` rechnet
   jede Kombination der kleineren Plätze mit jedem Trikot, die Kopfbedeckung reihum und je Durchgang
   versetzt: 2560 Kombinationen, darin jedes Paar aus zwei Plätzen (619 von 619), etwa 17 s. Die volle
   Liste prüft die Logik ohne Browser. Die Iris unter dem Aufsatz wird je Zeichnung in allen Bildern
   geprüft; die Farbe ändert nicht, was ein Aufsatz verdeckt.

## Messung (gebautes Spiel)

Laden vom Tipp auf die Kachel bis `data-spiel="fanshop"` und bis 500 ms ohne lange Aufgabe,
1280 × 800, fünf Läufe, Median:

| | vorher | nachher |
|---|---|---|
| CPU vierfach gebremst: Laden da / ruhig | 882 ms / 1348 ms | 855 ms / 939 ms |
| CPU ungebremst: Laden da / ruhig | 185 ms / 356 ms | 190 ms / 332 ms |

Einzelne Läufe streuen stark (vierfach gebremst 700 bis 1260 ms bis „da“, vorher wie nachher); im
Rahmen dieser Streuung ist der Laden nicht langsamer geworden. Ohne Grafikkarte
(`--disable-gpu --disable-software-rasterizer`) geht der gebaute Laden ebenso auf.

Das Blatt der Ladenbilder wächst von 1600 × 2292 auf 1600 × 2827 Punkte (unter 4096; als Textur
etwa 3,4 MB mehr), die Datei von 110 auf 128 KB. Die Bereichskarte bleibt gleich groß. Für die
farbigen Aufsätze kommt keine Datei dazu.

## Erwogen und verworfen

- **Je Farbe eine eigene Zeichnung** (`muetze-gruen.svg` …): zwölf Dateien, die bei jeder Änderung
  an der Form gleich mitgeändert werden müssten, und zwölf Bilder mehr zum Laden.
- **Die Streifen als eigener Bereich der Karte** (vierter Kanal): Die Karte hat nur drei Farbkanäle,
  und Alpha trägt die Kontur. Die Streifen nehmen ohnehin das Licht des Trikots an; nur das weiße
  Trikot braucht etwas anderes, und dafür genügt der Akzent.
- **Mützen und Kappen als eigene Unterreiter:** Ein Platz mit zwei Unterreitern hieße zwei Plätze,
  und dann ließen sich Mütze und Kappe zugleich tragen. Mit dem Blättern bleibt es ein Platz.
- **Die Kopfbedeckungen gemischt nach Farbe** (rote Mütze, rote Kappe, graue Mütze …): Auf einer
  Seite stünden zwei Formen durcheinander. Eine Form je Seite ist leichter zu überblicken.

## Konsequenzen

- Neue Farben für Mütze, Kappe oder einen späteren Aufsatz sind ein Eintrag im Katalog.
- Das Kartenblatt wächst je Aufsatzfarbe um eine Karte. Bei rund 30 weiteren Karten wäre die Grenze
  von 4096 erreicht; dann wird das Blatt in zwei geteilt.
- Das Symbol des Reiters „Kopf“ und des Unterreiters „Mützen“ ist weiter die rote Kappe, obwohl
  Seite 1 die Mützen zeigt.
