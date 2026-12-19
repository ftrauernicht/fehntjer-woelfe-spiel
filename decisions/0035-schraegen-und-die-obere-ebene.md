# 0035 — Schrägen sind Linien, und ein Level darf nach oben wachsen

- **Status:** Angenommen
- **Datum:** 2026-12-19
- **Baut auf:** [0015](0015-schauplatz-fehn.md) (jede Plattform hat einen Grund), [0030](0030-was-steht-steht-auf-etwas.md), [0033](0033-level-sind-austauschbar.md)
- **Betrifft:** `src/logik/schraegen.ts`, Auflage-Regel, Kamera, Level „An der Wieke“

## Anlass

Wunsch des Eigentümers: auf einem Windmühlenflügel in eine Höhe fahren, die kein Sprung
erreicht, mitlaufen und sich mitdrehen. Arcade-Körper können aber nicht schräg stehen.

## Entscheidung

1. **Eine Schräge ist eine Linie, kein Körper.** `logik/schraegen.ts` rechnet aus der
   Spieluhr, wo Flügel und Dachschrägen liegen. Die Szene schiebt dem Wolf genau unter
   den Sohlen einen schmalen waagerechten Tritt unter. Für Springen, Schießen, Treffer
   und Bot steht er damit auf gewöhnlichem Boden.
2. **Wer mitfährt, behält seinen Platz auf der Linie.** Daraus folgt beides: Er dreht
   sich mit, und wer läuft, läuft auf dem Flügel entlang. Getragen wird zwischen 55° unter
   und 42° über der Waagerechten; darüber rutscht er ab.
3. **Auf dem Dach wird gerutscht, auf dem Flügel gestanden.**
4. **Ein Level darf nach oben wachsen** (`OBEN`, in Kacheln). Ohne die Angabe bleibt die
   Welt einen Bildschirm hoch, alles wie vorher.
5. **Galerie und First sind Einwegböden** (`einweg` in der Auflage-Regel): von unten
   hindurch, von oben tragend. Bälle, Säcke und Nest liegen dort nach derselben Regel wie
   überall.
6. **Der obere Weg ist freiwillig.** Er bringt Bälle und den Goldpokal, das Stadion liegt
   unten. Wer danebentritt, fällt auf den unteren Weg, nicht ins Aus.

## Nachweis

| Lerner, Level „An der Wieke“ | Versuche | auf dem First |
|---|---|---|
| Flügel tragen | 5.460 | ja |
| Flügel drehen, tragen aber nicht | 18.784 | nie; höchster Standplatz 5 Kacheln über dem Boden |

Platin (19 Bälle, alle Pokale) in 43 s, dreimal identisch abgespielt. Spielstände mitten
auf Flügel und Walm laden treu (`stand-treue.mjs`). Level 1 ist bitgleich geblieben.

## Verworfen

- **Eine Reihe kleiner Tritte je Flügel** (so stand es im Plan). Vier Flügel ergäben
  Dutzende bewegte Körper, zwischen denen man hängen bleibt, und jeder müsste in den
  Spielstand.
- **Andere Physik (Matter).** Sie kann Schrägen, aber jeder Sprung, jede Messung und
  jeder gelernte Weg begänne von vorn.

## Folgen

- Maße kommen vom Bild, nicht umgekehrt: Trittkante des Flügels, First und Walm sind an
  `muehlenfluegel` und `gulfhof` gemessen. Wer die Bilder tauscht, misst neu.
- Die Bauten selbst sind Schmuck. Was an ihnen trägt, steht in `MUEHLEN` und `DAECHER`.
- `LOECHER` in `regeln-kulisse.mjs`: Auf diesen Bögen wird auch eingeschlossenes
  Bogengrau entfernt, sonst wären die Flügel zwischen den Sprossen grau statt durchsichtig.
