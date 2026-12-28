# 0068 — Auf dem Handy: Dreh-Hinweis, deutlichere Knöpfe, Auftrag bis zum ersten Schritt

- **Status:** Angenommen
- **Datum:** 2026-12-28
- **Anlass:** Testspieler (Kinder und Eltern an Handy und Tablet) meldeten drei Dinge: Hochkant
  ist das Spiel nur ein schmaler Streifen, und nichts sagt, dass man das Handy drehen soll. Das
  Zeichen auf den Touch-Knöpfen, vor allem der Sprungpfeil, ist kaum zu erkennen. Der Auftrag
  verdeckt die Bildmitte, bis der Wolf ein Stück gelaufen ist, und kommt nach jedem Neustart
  wieder.
- **Ändert:** Punkt 1 von [0032](0032-das-tor-verlangt-baelle.md) (wie lange der Auftrag am
  Anfang steht); die blassen Knöpfe vom 24.12.2026 (`src/spiel/touch-knoepfe.ts`)
- **Hält fest an:** [0046](0046-vollbild-und-breites-bild-auf-dem-handy.md) (Vollbild und
  Querformat beim ersten Tippen, Bild immer 720 hoch)
- **Betrifft:** `src/index.html`, `src/spiel/dreh-hinweis.ts`, `src/haupt.ts`,
  `src/spiel/touch-knoepfe.ts`, `src/spiel/szene-menue.ts` (Hilfe „Tablet“),
  `src/spiel/szene-probe.ts`, `src/spiel/spielstand.ts`, `src/logik/werte.ts`,
  `werkzeug/menue-pruefen.mjs`

## Entscheidung

1. **Dreh-Hinweis ohne Wort.** Mit dem Finger und hochkant steht im leeren Band über dem
   Spielbild ein gezeichnetes Handy. Es dreht sich quer, und das kleine Spielbild darin wird
   bildschirmgroß; ein Bogenpfeil zeigt die Richtung. Der Hinweis steht in `index.html`, also
   schon während des Ladens, und CSS entscheidet, wann er zu sehen ist
   (`(orientation: portrait) and (pointer: coarse)`). Er verdeckt nichts vom Spiel: Hochkant
   bleibt alles bedienbar. Antippen schiebt ihn weg; beim nächsten Levelstart und bei jedem
   neuen Drehen ins Hochformat kommt er wieder (`src/spiel/dreh-hinweis.ts`). Bei
   „Bewegung reduzieren“ steht das Handy still.
2. **Das Spielbild steht wirklich mittig.** Das Raster in `index.html` und Phasers
   `autoCenter` rückten es beide in die Mitte, zusammen also doppelt; hochkant lag es dadurch
   weit unter der Mitte. Jetzt stellt nur noch das Raster mittig (`autoCenter: NO_CENTER`).
3. **Touch-Knöpfe: Fläche zurückhaltend, Zeichen deutlich.** Bisher war der ganze Knopf halb
   durchsichtig, das Zeichen mit ihm. Jetzt bleibt nur die Füllung schwach (20 %); Ring und
   Zeichen sind voll deckend weiß mit dunklem Saum. Laufen, Ducken und Springen sind gezeichnete
   Flächen statt Schriftzeichen; der Sprung ist ein dicker Pfeil nach oben. Die Hilfe im Menü
   zeigt dieselben Zeichen.
4. **Der Auftrag steht bis zur ersten Bewegung.** Laufen, Springen, Ducken oder Treten (Tasten,
   Gamepad, Finger) nimmt ihn weg. Taste I und der ?-Knopf holen ihn zurück, bis zur nächsten
   Bewegung, höchstens 14 Sekunden. Nach einem Neustart mit R oder ↻ kommt er im selben Level
   nicht wieder groß; wer das Level neu wählt, sieht ihn wieder. Gezählt wird nur ein neuer
   Druck: Ein Gamepad-Knopf, der vom Menü her noch unten ist, räumt ihn nicht ab.

## Begründung

- **Hinweis statt Sperre:** Ein Bildschirm „Bitte drehen“, der das Spiel verdeckt, hält
  Erwachsene auf, die hochkant etwas lesen oder einstellen wollen. Das leere Band über dem
  Streifen ist auf jedem Handy groß genug für ein deutliches Bild.
- **Ohne Text:** Ein Kind von sieben liest „Drehen“ vielleicht, versteht ein sich drehendes
  Handy aber sofort. Dass das Spielbild im Handy dabei groß wird, sagt auch, warum.
- **Fläche und Zeichen getrennt:** Die Rückmeldung vom 24.12.2026 betraf die verdeckte
  Fläche; ein Ring und ein Zeichen verdecken wenig, auch voll deckend. Schriftzeichen wie „⤒“
  sind auf manchem Gerät dünn oder fehlen.
- **Auftrag:** Wer losläuft, hat den Auftrag gelesen oder will ihn nicht lesen. Wer ihn
  nochmal braucht, hat I und den ?-Knopf. Es bleibt reine Anzeige; die Spielrechnung und die
  Bestwege ändern sich nicht.

## Verworfen

- **Hochformat sperren oder das Spiel hochkant ausblenden:** iPhone kennt keine Sperre für
  Webseiten, und ein ausgeblendetes Spiel lässt Erwachsene nicht an Einstellungen.
- **Ein Hinweis mitten über dem Spielbild:** müsste weggetippt werden, bevor man spielt; das
  Band darüber ist ohnehin leer.
- **Knöpfe wieder voll gefüllt:** genau das war am 24.12.2026 zu viel.

## Folgen

- `werkzeug/menue-pruefen.mjs` prüft den Auftrag (weg beim ersten Schritt, I holt ihn, nach R
  nicht wieder) und den Dreh-Hinweis (nur Handy hochkant, über dem Bild, wegtippen, Levelstart,
  Drehen).
- Die neuen Felder in `szene-probe.ts` sind in `spielstand.ts` als reine Anzeige eingetragen.
