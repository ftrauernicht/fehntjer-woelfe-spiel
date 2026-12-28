# 0069 — Pause im Level, Karten und der Weg zurück sichtbar

- **Status:** Angenommen
- **Datum:** 2026-12-28
- **Ändert:** die Belegung von Esc und ☰ im Level aus [0045](0045-hauptmenue-vor-der-levelauswahl.md)
  (bisher direkt zur Levelauswahl)
- **Hält fest an:** dem festen Takt und dem Laufbuch aus [0060](0060-weltweite-bestenliste.md),
  dem Wunsch-Weg online aus [0058](0058-online-koop-eingabe-gleichlauf.md), den Regeln für
  Treffer, Karten und Rückkehr an die Fahne
- **Betrifft:** `src/spiel/szene-pause.ts` (neu), `src/spiel/schiri.ts` (neu),
  `src/spiel/szene-probe.ts`, `src/spiel/spielstand.ts`, `src/spiel/fern-spiel.ts`,
  `src/spiel/fern-anzeige.ts`, `src/spiel/szene-menue.ts` (Hilfe), `src/haupt.ts`,
  `werkzeug/menue-pruefen.mjs`, `werkzeug/auswahl-pruefen.mjs`,
  `werkzeug/bestenliste-spiel-pruefen.mjs`, `werkzeug/fern-pruefen.mjs`

## Kontext

Im Test tippten Kinder auf ☰ oben rechts und waren sofort aus dem Level, der Lauf war weg. Auf
dem Handy ist das der häufigste Fall: Der Knopf liegt dort, wo der Daumen beim Halten ohnehin
hinkommt. Auch Esc warf bisher ohne Rückfrage hinaus.

Zweitens verstanden Kinder nicht, was bei einem Treffer passiert. Die Karte erschien klein oben
links, der Wolf stand nach dem dritten Treffer plötzlich woanders, und dass Punkte verloren gingen,
sah man nur an einer Zahl.

## Entscheidung

1. **Esc, ☰ und Start am Gamepad öffnen die Pause.** Drei große Knöpfe (210 Spielpixel hoch):
   **▶ Weiterspielen** (vorgewählt), **↻ Nochmal**, **☰ Levels**. Zeichen zuerst, darunter ein
   Wort. Pfeile und Enter, Finger, Gamepad. In der Pause heißt Esc „weiterspielen“, damit zweimal
   Esc nie aus dem Level führt.
2. **Am Ziel** (geschafft) führen Esc und ☰ weiter direkt zur Levelauswahl. Dort ist nichts mehr zu
   verlieren.
3. **Verschwindet die Seite** (anderer Tab, Anruf, Bildschirm aus), geht die Pause von selbst auf.
4. **Die Pause hält die ganze Szene an** (`scene.pause()`): kein Rechenschritt, keine Physik, keine
   Spieluhr, kein Bild im Laufbuch. Ein Lauf mit Pause endet bitgleich mit einem ohne.
5. **Keine Pause, wenn das Spiel sich selbst taktet:** Bot, Messung, Nachspielen eines Mitschnitts,
   Bestweg-Prüfung, menschlicher Takt der Bestenliste. Lokal zu zweit hält die Pause beide an.
6. **Online gibt es keine Pause.** Esc oder ☰ zeigen drei Sekunden lang „☰ Levels?“, das Spiel
   läuft für beide weiter. Ein zweites Esc oder ☰, Enter oder ein Tipp auf die Frage schickt den
   bisherigen Wunsch „zur Wahl“ an den Gastgeber, und beide gehen zur Levelwahl. Am Ziel gilt der
   Wunsch sofort.
7. **Treffer, Karten und Rückkehr werden gezeigt, die Regeln bleiben.** Ein „Schiri“
   (`spiel/schiri.ts`) zeichnet nur:
   - die Karte springt groß über dem Wolf auf, wackelt kurz und fliegt in ihr Feld oben links
     (gelb, die dritte und die fürs Auto rot);
   - die verlorenen Punkte fallen als Tropfen mit „−5“ aus dem Pokal;
   - beim Zurücksetzen läuft eine Punktspur im Bogen vom Platz des Unglücks zur Eckfahne, die
     Kamera gleitet mit (allein; zu zweit führt die gemeinsame Kamera), an der Fahne gehen zwei
     Ringe auf.

## Begründung

- **Esc als Pause ist Spielgewohnheit.** Kinder drücken Esc auch aus Versehen. Ein Knopf, der
  ohne Rückfrage den ganzen Lauf wegwirft, ist für Siebenjährige zu hart. Eine Rückfrage ist für
  Esc wie für ☰ derselbe Weg; das hält die Bedienung einheitlich.
- **`scene.pause()` statt eigener Sperren.** Phaser ruft für eine angehaltene Szene weder
  `preupdate` noch `update` auf. Damit schreiben Laufbuch und Mitschnitt nichts, die Physik rechnet
  nicht, die Uhr steht. Eine Sperre an jeder Stelle einzeln wäre leicht zu vergessen.
- **Online hält nichts an,** weil der Gleichlauf beider Geräte am festen Takt hängt und ein Kind
  das andere nicht anhalten soll. Die alte Wunsch-Logik bleibt, eine kurze Nachfrage verhindert
  nur das versehentliche Verlassen. Sie verschwindet von selbst, das Spiel ändert sich nicht.
- **Der Schiri ist reine Anzeige.** Er läuft an der Spieluhr (kein `Date.now`, keine Tweens,
  keine `time`-Ereignisse), wird im Spielstand als Anzeige geführt und verändert keine Prüfsumme.
  Die Bestwege bleiben bitgleich. An der Pokalanzeige ändert er nichts außer den Tropfen darüber
  und dem kurz verdeckten Kartenfeld; so passt er zu einer späteren neuen Pokalanzeige.

## Verworfene Alternativen

- **Nur ☰ pausiert, Esc führt direkt zur Auswahl.** Für Tastatur-Spieler bliebe die Falle; zwei
  Bedeutungen für „hinaus“ sind schwerer zu erklären als eine.
- **Esc zweimal hintereinander verlässt das Level.** Kinder drücken mehrfach. Genau das soll nicht
  hinauswerfen.
- **Online eine gemeinsame Pause.** Bräuchte Absprache beider Geräte über einen angehaltenen
  Takt und gäbe einem Kind die Macht, das andere anzuhalten.
- **Eigene Sperren statt `scene.pause()`** (Laufbuch, Physik, Uhr je einzeln anhalten). Mehr Stellen,
  an denen ein späterer Fehler den Lauf verändert.
- **Ein Hinweistext „Zurück zum Start“.** Kinder der Zielgruppe lesen ihn nicht; Bewegung zeigt es.

## Konsequenzen

- Prüfungen, die mit Esc aus dem Level gingen, gehen jetzt über die Pause („Levels“).
- `menue-pruefen.mjs` prüft Pause, Tasten, Maus und den bitgleichen Lauf mit 150 Bildern Pause;
  `auswahl-pruefen.mjs` die Pause mit dem Finger; `bestenliste-spiel-pruefen.mjs` ein Laufbuch mit
  Pause in der Mitte; `fern-pruefen.mjs` (Lauf `nachfrage`) die Nachfrage online.
- R und ↻ starten weiterhin ohne Rückfrage neu.
- Die Hilfe im Menü nennt Esc und ☰ jetzt „Pause“.
