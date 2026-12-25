# 0040 — Fahrgeschäfte fahren nach der Uhr, und man steigt ein, wo man einsteigt

- **Status:** Angenommen
- **Datum:** 2026-12-20
- **Baut auf:** [0033](0033-level-sind-austauschbar.md), [0035](0035-schraegen-und-die-obere-ebene.md), [0036](0036-laenge-ist-eine-regel.md), [0039](0039-autos-halten-der-zettel-oeffnet-das-tor.md)
- **Betrifft:** `src/logik/markt.ts`, `src/spiel/markt.ts`, Level „Auf dem Gallimarkt“

## Anlass

Der Betreiber hat den [Entwurf](../plaene/2026-12-20-gallimarkt.md) freigegeben: Ablauf
wie beschrieben, Geisterbahn bleibt, vorerst Level 4, und es darf ruhig etwas länger sein.

## Entscheidung

1. **Wo ein Fahrgeschäft steht, ist eine Rechnung aus der Spieluhr, kein Zustand.** Nur die
   Waage (Bälle in der Schale, Höhe), die Dosen und ein laufender Schubs merken sich etwas
   und stehen im Spielstand.
2. **Getragen wird auf Gondel, Wagen und Baumstamm, sonst nirgends.** Gestell und Dach der
   Fahrgeschäfte tragen nicht. Die Fahrgeschäfte in Leer sind echt, das Spiel ist für Kinder.
3. **Der Autoscooter schubst, er foult nicht.** Wer am Boden angefahren wird, fliegt gut
   drei Kacheln weg und behält seine Punkte. Solange er fliegt, gelten weder das Bremsen am
   Boden noch „Taste losgelassen kürzt den Sprung“; beides hatte den Schubs erstickt.
4. **Die Waage ist festgestellt, bis einer auf der Platte steht.** Sonst führe sie leer
   hinauf und wäre außer Reichweite. Zwei Bälle genügen, einer liegt links der Schale, einer
   rechts; ein dritter ist Reserve.
5. **Der Wolf steht immer waagerecht,** auch auf dem Stamm in der Abfahrt. Schrägen bleiben
   Mühle und Dach vorbehalten.
6. **Die Geisterbahn verrät von außen nichts.** Sie ist dicht, bis man drin steht. Die
   meisten Augen sind Pappe, die anderen gehören den Füchsen und bewegen sich mit ihnen.
7. **Das Tor verlangt 10 Bälle.** Zuerst waren es 15; die Bots kamen mit 12 ans Tor, und
   die anderen Level verlangen 8.
8. **Dieses Level darf 90 bis 150 s lang sein** (`laengstens` in `level-liste.ts`). Für alle
   anderen gilt weiter ADR 0036.
9. **Der Tag vergeht mit dem Ort, nicht mit der Uhr** (`src/spiel/tageslauf.ts`). Vorn ist
   Morgen, am Stadion Nacht mit Feuerwerk, egal wie lange man braucht. So sieht jeder
   Abschnitt immer gleich aus, und der Spielstand braucht dafür kein Feld. Dunkler werden
   nur Landschaft und Bauten; Figuren, Bälle und alles Bewegliche bleiben hell.
10. **Nichts Echtes bekommt einen Namen.** Fahrgeschäfte, Buden und die drei Herolde sind
    erfunden. Belegt ist, dass drei Herolde (Ausrufer, Trommler, Hellebardenträger) von der
    Rathaustreppe eröffnen; die Farben ihrer Kleider sind nicht belegt, sondern gewählt.

## Gemessen

Anteil fester Tastenfolgen, die den jeweiligen Platz erreichen: Gondel 47 %, vom Rad aufs
erste Budendach 23 %, Heuwagen 14 %, Baumstamm 11 %, von dort auf die Aussicht 2 %, von der
Waage aufs Dach 49 %. Die Aussicht ist damit das schwerste Versteck.

Alle 50 Bälle sind in 111 s zu holen, zweimal bildgenau nachgespielt. Gefunden hat den Weg
der Wegweiser mit vorgegebenen Etappen, nicht der freie Lerner: Der kam in 45 Minuten auf
25 Bälle.

## Verworfen

- **Beide Waagenbälle links der Schale.** Der liegende zweite hält den ersten auf: In 81
  Folgen kamen nur einmal beide an, jetzt in 65 von 144.
- **Geschlossene Gondelböden von allen Seiten.** Sie drückten jeden beiseite, der unter dem
  Rad steht. Alle Böden hier tragen nur von oben.
