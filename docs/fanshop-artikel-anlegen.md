# Einen neuen Artikel für den Fanshop anlegen

Der Fanshop ist ein Baukasten ([ADR 0081](../decisions/0081-fanshop-als-baukasten.md)): Jeder
Platz (Trikot, Schuhe, Mütze, Augen, Fellfarbe, Muster) lässt sich mit jedem anderen
kombinieren. Ein neuer Artikel ist ein Eintrag in
[`src/logik/fanshop-katalog.ts`](../src/logik/fanshop-katalog.ts), manchmal dazu eine Zeichnung.
Code braucht er nicht.

## In sechs Schritten

1. **Platz wählen.** Der Platz bestimmt, wie der Artikel den Wolf ändert:

   | Platz | `aussehen` | was es braucht |
   |---|---|---|
   | `trikot`, `schuhe`, `fellfarbe` | `{ art: "trikot" \| "schuhe" \| "fellfarbe", verlauf }` | drei Farben: Schatten, Grundton, Licht; beim Trikot wahlweise `akzent` für die Streifen |
   | `augen` | `{ art: "augen", farbe: "#RRGGBB" }` | eine Farbe für die Iris |
   | `fellmuster` | `{ art: "fellmuster", muster, ton }` oder `{ …, verlauf }` | eine Maske in `kunst/muster/` und ein Ton |
   | `kopf` | `{ art: "aufsatz", bild }`, in anderer Farbe `{ …, verlauf }` | eine Zeichnung in `kunst/artikel/` |

2. **Eintrag schreiben**, beim passenden Platz im Katalog:

   ```ts
   { id: "augen-lila", platz: "augen", name: "Lila", preis: 25, aussehen: { art: "augen", farbe: "#8E5BD0" } },
   ```

   - `id`: nur `a-z`, `0-9`, `-`. **Nie wieder ändern**, sie steht in Spielständen und auf dem Server.
   - `name`: ein Wort oder zwei, höchstens 14 Zeichen, für Kinder.
   - `preis`: in den Stufen von [ADR 0048](../decisions/0048-der-wolf-wird-im-spiel-umgefaerbt.md):
     kleine Stücke (Schuhe, Augen, Mütze) 15 bis 25, Fellfarbe 30, Trikot 40, Muster 50, Auffälliges 60.
   - Farben als `#RRGGBB` mit großen Buchstaben.

3. **Farbvarianten ohne neue Zeichnung** ([ADR 0095](../decisions/0095-vereinsfarben-und-farbvarianten.md)).

   - *Mütze oder Kappe in einer anderen Farbe:* derselbe `bild` mit `verlauf`. Die Zeichnung ist
     in den drei Rottönen der Vorlage gemalt; jede Fläche, in der Rot deutlich überwiegt, nimmt den
     Ton des Verlaufs gleicher Helligkeit an. Weiß (Bommel, Umschlag), Schatten am Bommel und
     Kontur bleiben. Die rote Form behält ihre Kennung ohne `verlauf`; Varianten heißen
     `<bild>-<farbe>` (die Liste steht in `farbig()` im Katalog).
   - *Helles Trikot:* Die weißen Streifen gehören zum Trikot und nehmen das Licht des Verlaufs an.
     Auf einem weißen oder sehr hellen Trikot verschwinden sie; `akzent` gibt ihnen eine eigene
     Farbe (Weiß: Vereinsrot). Nur reines Weiß wird zur Akzentfarbe, das cremefarbene Brustfell nicht.
   - *Dunkel:* Ein sehr dunkler Grundton verschluckt Falten in der Kontur. Licht mindestens 50
     Helligkeitsstufen über dem Schatten halten, siehe Dunkelgrau und Schwarz im Katalog.

4. **Muster: Ton statt Farbe.** Ein Muster ist eine Maske, die auf jeder Fellfarbe sitzt. `ton`
   sagt, wie viel dunkler (unter 0) oder heller (über 0) als das Fell es ist: Flecken −0,56,
   Streifen −0,46, helle Flecken +0,55. Dieselbe Maske mit anderem Ton ist ein neuer Artikel ohne
   neues Bild. Nur wer eine feste eigene Farbe will, schreibt `verlauf` statt `ton`.

5. **Bilder bauen:** `npm run atlas`. Das zeichnet aus dem Rig die Karte für den Laden (ein
   Muster zusätzlich je Fellfarbe, eine Fellfarbe bringt je Muster ein Bild mit) und, bei
   neuer Maske oder neuem Aufsatz, die Karten fürs Spiel. Eine neue Maske ist eine SVG je
   Körperteil in `kunst/muster/`, ein neuer Aufsatz eine SVG in Kopfkoordinaten in
   `kunst/artikel/` (Vorbilder: `streifen.svg`, `kappe.svg`).

6. **Prüfen:**

   ```bash
   node werkzeug/fanshop-pruefen.mjs                 # Katalog, Aufbau, jede Kombination (ohne Browser)
   SPIEL_URL=http://localhost:<port>/ node werkzeug/fanshop-laden-pruefen.mjs --port <cdp-port>
   ```

   Die erste Prüfung rechnet jede Kombination. Die zweite rechnet im Browser eine Auswahl, in der
   jedes Paar aus zwei Plätzen vorkommt, und sieht nach, ob die Augen frei bleiben und jede Farbe
   stimmt. Dann im Laden ansehen, in voller Größe, am Wolf mit
   verschiedenen Fellfarben.

## Mehr als acht Artikel auf einem Platz

Eine Seite im Laden zeigt acht Karten. Hat ein Platz mehr, rücken die Karten zusammen, und links
und rechts stehen runde Pfeile zum Blättern. Die Seiten sind gleich voll (15 Artikel: 8 und 7),
nie eine einzelne Karte allein. Die Reihenfolge im Katalog ist die Reihenfolge im Laden: Was
zusammengehört (alle Mützen, dann alle Kappen), steht hintereinander.

## Regeln für den Wolf

- Blaue Augen bleiben die Grundausstattung. Keine Reißzähne, Pfoten statt Handschuhe.
- Keine echten Vereine, keine Marken, keine Werbung. Vereinsrot ist `#BF0B02`.
- Keine generierten Bilder: Zeichnungen sind SVG und werden aus dem Rig gebaut ([ADR 0001](../decisions/0001-vektorfigur-statt-generierter-sprites.md)).

## Wenn zwei Dinge nicht zusammenpassen

`nichtMit` am Artikel nennt Kennungen anderer Artikel oder ganze Plätze:

```ts
{ id: "taucherbrille", platz: "brille", …, nichtMit: ["kappe"] },
```

Es bleibt, was zuletzt angelegt wurde; der andere Platz fällt auf seine Grundausstattung zurück.

## Ein neuer Platz

Ein neuer Platz mit vorhandener Technik (etwa `brille` als zweiter Aufsatz) braucht drei Zeilen:
in `PLAETZE` und `TECHNIK` in [`src/logik/fanshop.ts`](../src/logik/fanshop.ts) und als Unterreiter
in `BEREICHE` im Katalog, dazu eine Grundausstattung (`grund: true`, bei „nichts“ auch `leer: true`).
Nur eine neue Technik braucht Code in `look()` und `src/spiel/wolf-look.ts`.
