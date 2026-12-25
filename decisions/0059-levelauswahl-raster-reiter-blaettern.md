# 0059 — Levelauswahl: Raster aus der Kachelzahl, Reiter für „Nur zu zweit“, Blättern erst über zwölf

- **Status:** Angenommen
- **Datum:** 2026-12-25
- **Ersetzt:** in [0053](0053-koop-stellen-und-leveltyp.md) die „eigene Reihe“ der Koop-Level unter der Saison
- **Ergänzt:** [0034](0034-levelauswahl-und-fortschritt.md) (Levelauswahl und Fortschritt)
- **Betrifft:** `src/logik/auswahl.ts`, `src/spiel/szene-auswahl.ts`, `werkzeug/auswahl-pruefen.mjs`

## Kontext

Die Auswahl legte Kacheln fest zu fünf je Reihe (224 × 206), darunter in neuer Reihe die
Koop-Level. Mit dem sechsten Level stand „Am Timmeler Meer“ allein in Reihe zwei, die Koop-Kachel
„An der Schleuse“ ragte unten aus dem Bild, und der Hinweis „Dieses Level ist noch zu.“ lag fett
über ihr. Geplant sind etwa zwölf Saisonlevel und weitere Koop-Level. Kinder bedienen die Auswahl
auch per Finger auf dem iPad. Dort wird das Spielbild (1280 × 720) mit etwa 0,8 gezeigt.

Platz für Kacheln ist zwischen den Reitern (bis y 156) und den Ohren der Wölfe links unten
(ab y 545), seitlich zwischen den Blätterpfeilen: 1080 × 366 Spielpixel.

## Entscheidung

1. **Das Raster rechnet sich aus der Zahl der Kacheln** (`rasterRechnen` in `logik/auswahl.ts`):
   höchstens 4 Spalten × 3 Reihen je Seite, jede Kachel mindestens 240 × 110 und höchstens
   300 × 200 Spielpixel. Was auf eine Seite passt, steht auf einer, so groß es geht. Eine
   angefangene letzte Reihe steht mittig. Ergebnis: 6 Kacheln sind 3 × 2 (300 × 176),
   7 und 8 sind 4 × 2 (258 × 176), 9 sind 3 × 3, 10 bis 12 sind 4 × 3 (258 × 112).
2. **Geblättert wird erst über zwölf, und dann gleichmäßig:** 13 sind 7 + 6, 14 sind 7 + 7,
   25 sind 9 + 8 + 8. Rundpfeile links und rechts neben dem Raster, darunter ein Punkt je Seite.
3. **Zwei Zeichnungen einer Kachel:** ab 170 Pixeln Höhe untereinander (Nummer, Titel, Pokal,
   Ergebnis), darunter flach (Schrift links, Pokal rechts unten). Ein langer Titel wird kleiner,
   nie umgebrochen.
4. **Reiter oben:** „Saison“ und „Nur zu zweit“, mit `?buehnen` dazu „Probebühnen“. Jeder
   Abschnitt hat sein eigenes Raster. Ein leerer Abschnitt bekommt keinen Reiter.
5. **Ein Band unten auf der Wiese** sagt, was gerade gilt: die Tasten, oder warum ein Level zu
   ist. Warnungen stehen weiß auf Vereinsrot. Das Band liegt unter den Pfoten der Wölfe und
   unter jeder Kachel und kann keine überdecken.
6. **Bedienung:** Links und rechts gehen in Spielreihenfolge von Kachel zu Kachel, auch über den
   Seitenrand (umblättern). Hoch und runter bleiben auf der Seite und nehmen die nächste Kachel
   der Nachbarreihe; bei Gleichstand die in derselben Spalte. Hoch aus der obersten Reihe führt
   auf die Reiter, dort wechseln links und rechts den Abschnitt, runter oder Enter führt zurück.
   Bild auf/ab blättert, Tab wechselt den Abschnitt. Maus und Finger lösen beim Loslassen auf
   demselben Ding aus, wie im Hauptmenü.

## Begründung

- **Eine Saison auf einen Blick.** Ein Kind sieht, wie weit es ist, ohne zu blättern. Mit
  zwölf Leveln bleibt eine flache Kachel noch 258 × 112 Spielpixel groß, auf dem iPad gut
  206 × 90 Punkte. Das ist mehr als das Doppelte der 44 Punkte, die Apple als kleinste
  Fingerfläche nennt.
- **Blättern ist für Kinder ein verstecktes Prinzip.** Darum erst, wenn es sein muss, und dann
  mit großen Pfeilen statt nur mit Wischen. Gleichmäßige Seiten verhindern eine zweite Seite mit
  einer einzelnen Kachel.
- **Die Regel liegt in der Logik** und wird ohne Browser für 1 bis 30 Kacheln geprüft: alles in
  der Fläche, nichts übereinander, Mindestgröße, Blättern gleichmäßig.
- **Ein Reiter statt einer Reihe darunter:** Koop-Level sind kein Anhängsel der Saison, sie
  haben eigene Regeln (nur zu zweit, kein Speichern). Ein eigener Abschnitt sagt das, und die
  Saison behält ihren ganzen Platz.

## Verworfene Alternativen

- **Immer Seiten zu sechs (3 × 2):** gleich große Kacheln, aber schon bei sieben Leveln eine
  zweite Seite mit einer Kachel, und die halbe Saison wäre stets verdeckt.
- **4 × 3 immer, auch bei sechs Leveln:** kleine Kacheln und viel leere Fläche, obwohl Platz ist.
- **Fünf Spalten:** 14 Kacheln passten auf eine Seite, aber eine Kachel würde etwa 200 breit, und
  Titel wie „Auf dem Gallimarkt“ müssten auf 16 Pixel schrumpfen.
- **Wischen zum Blättern:** Die Kachel startet beim Loslassen. Ein Wisch, der auf einer Kachel
  beginnt, ist dann schwer von einem Tipp zu trennen. Pfeile genügen.
- **Hinweis als Text über den Kacheln:** genau das hat die Koop-Kachel verdeckt.

## Konsequenzen

- Weitere Level und Koop-Level brauchen keine Änderung an der Auswahl. Ab dem 13. Saisonlevel
  wird geblättert.
- Kacheln werden kleiner, sobald eine Seite neun oder mehr trägt. Wird der Platz knapp, sind die
  Stellschrauben `KACHEL_REGEL` und `KACHEL_FLAECHE` in `logik/auswahl.ts`.
- Ein Gamepad bedient die Auswahl nicht, wie das ganze Menü. Es steuert nur im Level
  (`spiel/eingabe-quellen.ts`).
