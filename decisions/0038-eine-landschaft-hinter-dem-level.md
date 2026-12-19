# 0038 — Hinter dem Level liegt eine blasse Landschaft

- **Status:** Angenommen
- **Datum:** 2026-12-19
- **Baut auf:** [0015](0015-schauplatz-fehn.md), [0033](0033-level-sind-austauschbar.md)
- **Betrifft:** `kunst/hintergrund.mjs`, `src/spiel/hintergrund.ts`, `src/logik/level-liste.ts`

## Anlass

Hinter den Leveln war eine einfarbige Fläche. Der Eigentümer wünscht sich Tiefe, in der
man sich wohlfühlt, ohne dass sie ablenkt, und Dinge, bei denen jemand von hier sagt:
„Hey, das kenne ich doch.“

## Entscheidung

1. **Himmel, Wolken und drei Ebenen,** die mit 0,05 / 0,15 / 0,3 / 0,5 des Spielfelds
   laufen. Senkrecht weniger, damit man vom Dach aus noch Land unter sich sieht.
2. **Kein schwarzer Strich und kein weißer Saum im Hintergrund,** und alles heller als das
   Spielfeld. Strich und Saum heißen im Spiel: Das kann man anfassen.
3. **Jedes Level nennt seine Kulisse** in `level-liste.ts`. Streifen mit Bäumen und Häusern
   wiederholen sich, Wahrzeichen stehen nur an wenigen festen Stellen. Level 1 zeigt
   Spetzerfehn (Kirche, Mühle, weiße Brücke), Level 2 Ostgroßefehn (Schiffsmast im Ort,
   Gulfhöfe, Segelboote auf dem Kanal).
4. **Reine Zierde.** Kein Körper, kein Zufall, kein Feld im Spielstand. Wolken und Flügel
   folgen der Spieluhr. Ein geladener Stand zeigt dasselbe Bild, Läufe bleiben bildgenau.
5. **Abschaltbar mit H,** im Spiel und in der Levelauswahl, gemerkt im Browser. Bewegung
   hinter dem Spielfeld verträgt nicht jeder.
6. **Gezeichnet, nicht generiert,** nach eigenen Skizzen. Bilder aus Street View waren nur
   zum Ansehen da.

## Verworfen

- **Nur Himmel und Wolken:** freundlich, aber man ist nirgendwo.
- **Kräftige Farben:** Säcke und Bälle versanken im Grün, ein Dach im Hintergrund sah aus
  wie eines zum Draufspringen.
- **Vögel, Autos, laufende Kühe:** Was sich bewegt, zieht den Blick. Erst wenn es fehlt.

## Folgen

- Ein neues Level kann eine vorhandene Kulisse nehmen. Eine neue ist ein Eintrag in
  `KULISSEN` und im Typ von `LevelEintrag`.
- Die Bilder entstehen mit `npm run kulisse` und liegen nicht im Repo.
