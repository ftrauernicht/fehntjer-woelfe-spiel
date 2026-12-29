# 0081 — Der Fanshop als Baukasten: Plätze als Unterreiter, Probe für den ganzen Wolf, Muster als Maske auf jeder Fellfarbe

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Ändert:** [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md) („Der Laden“: Antippen wählt nur,
  Fell oben Farben, unten Muster; ein Muster hat einen festen Verlauf),
  [0071](0071-augenfarben-im-fanshop.md) Punkt 2 (Augen als zweite Reihe im Reiter „Kopf“)
- **Betrifft:** `src/logik/fanshop.ts`, `src/logik/fanshop-katalog.ts`, `src/logik/umfaerben.ts`,
  `src/spiel/szene-fanshop.ts`, `src/spiel/wolf-look.ts`, `src/spiel/szene-menue.ts`,
  `werkzeug/fanshop-atlas.mjs`, `werkzeug/fanshop-pruefen.mjs`, `werkzeug/fanshop-laden-pruefen.mjs`,
  `werkzeug/fanshop-kombinationen.mjs`, `docs/fanshop-artikel-anlegen.md`

## Kontext

Rückmeldung des Betreibers: Augenfarbe und Kopfbedeckung ließen sich nicht kombinieren, ebenso
Fellfarbe und Muster („ein gestreiftes, blaues Fell sollte möglich sein“). Gewünscht sind mehr
Kategorien und Unterkategorien, damit neue Varianten für Kopf, Fell, Schuhe usw. eine Frage der
Kreativität werden und nicht der Technik.

### Befund (nachgestellt im Spiel, alle Level auf Platin)

| Paar | gekauft | nur zur Probe |
|---|---|---|
| Mütze + grüne Augen | beides am Wolf | Augen antippen nimmt die Mütze wieder ab |
| blaues Fell + Streifen | beides am Wolf, Streifen aber **dunkelbraun** | Streifen antippen macht das Fell wieder grau |
| Fell + Flecken | Flecken immer **dunkelgrau**, auf jedem Fell | wie oben |
| Trikot, Schuhe, Kopf, Augen, Fell, Muster untereinander | alles zugleich | immer nur ein Teil zur Probe |

Logik und Zeichnen konnten schon jede Kombination (sechs unabhängige Plätze seit 0048/0071), und
ein Aufsatz verdeckt die Augen in keinem Bild. **Ursache:** Die Vorschau probierte immer nur
den einen zuletzt angetippten Artikel an (`anprobieren(stand, gewaehlt)`); wer etwas noch nicht
besaß, sah es nie zusammen mit einem zweiten, ebenfalls nicht gekauften Teil. Dazu hatte jedes
Muster eine feste Farbe, die nicht zur Fellfarbe passte.

## Entscheidung

1. **Bereiche und Plätze sind Daten.** `BEREICHE` im Katalog nennt die großen Reiter und je Reiter
   seine Plätze als Unterreiter: Trikot; Schuhe; Kopf → Mützen, Augen; Fell → Farbe, Muster. Jeder
   Reiter und Unterreiter zeigt das Kartenbild eines seiner Artikel (`bild`), braucht also kein
   eigenes Bild. Ein Platz mit nur einem Unterreiter zeigt keine Unterreiter. Mehr Reiter werden
   schmaler; hat ein Platz mehr als acht Artikel, wird die achte Karte zu „Mehr“ und blättert.
   Das Feld `kategorie` am Artikel entfällt: Der Bereich ergibt sich aus dem Platz.
2. **Jeder Platz hat eine Technik** (`TECHNIK`: Fellfarbe, Fellmuster, Trikot, Schuhe, Aufsatz,
   Augen). Ein neuer Artikel ist ein Katalogeintrag (bei neuem Muster oder Aufsatz dazu eine
   SVG). Ein neuer Platz mit vorhandener Technik, etwa eine Brille als zweiter Aufsatz, ist eine
   Zeile in `PLAETZE`/`TECHNIK` und eine in `BEREICHE`. Darum trägt der Look jetzt eine Liste
   `aufsaetze` statt eines einzelnen Kopf-Artikels; die Reihenfolge der Plätze ist die der Ebenen.
   Code braucht nur eine neue Technik.
3. **Antippen legt an, nur auf seinem Platz.** Was einem gehört, zieht der Wolf beim Antippen
   sofort an; was man nicht hat, kommt zur **Probe** auf seinen Platz. Die Probe (`Probe`, je Platz
   eine Wahl, nie gespeichert) bleibt, während man auf anderen Plätzen weitersucht: Die Vorschau
   zeigt immer den ganzen Wolf mit allem Angelegten und allen Proben. Antippen kauft nie; der große
   Knopf kauft das zuletzt Angetippte. Beim Verlassen fallen die Proben ab. Pfeile und
   Steuerkreuz bewegen nur den Rahmen, erst Enter oder A ist ein Antippen; sonst zöge der Wolf auf
   dem Weg zum großen Knopf alles an, was dazwischen liegt. Reiter und Unterreiter gehen schon beim
   Darüberfahren auf; von einem großen Reiter führt „runter“ immer auf den offenen Unterreiter.
   Das Gamepad bedient den Laden wie die Bestenliste (Steuerkreuz oder Stick, A, B).
4. **Ein Muster ist eine Maske auf jeder Fellfarbe.** Sein Ton ist entweder eine Stufe der
   getragenen Fellfarbe (`ton`, −1 bis 1: dunkler zu Schwarz, heller zu Weiß, `abstufen` in
   `umfaerben.ts`) oder eine eigene feste Farbe (`verlauf`). `look()` rechnet den Verlauf des
   Musters aus der Fellfarbe dieses Looks; `wolf-look.ts` zeichnet wie bisher. Blau gestreift
   heißt jetzt dunkelblaue Streifen auf blauem Fell. Die Töne sind so gewählt, dass die Muster dort
   aussehen wie vorher, wofür sie gemacht waren: Flecken −0,56 (auf Wolfsgrau #44474B statt
   #43464E), Streifen −0,46 (auf Braun #4B3221 statt #4A3324).
5. **Konflikte stehen im Katalog** (`nichtMit` am Artikel: Kennungen von Artikeln oder Namen von
   Plätzen, gilt in beide Richtungen). Entschieden wird beim Lesen (`getrageneAlle`): vom
   Jüngsten zum Ältesten bleibt jeder Artikel, der sich mit keinem gebliebenen beißt; die
   anderen Plätze fallen auf ihre Grundausstattung. Proben sind jünger als alles Angelegte. So
   stimmt es auch nach einem Abgleich zweier Geräte. Heute beißt sich nichts; die Regel ist mit
   einem Probe-Artikel geprüft.
6. **„Ausziehen“ hängt am Katalog:** Wo die Grundausstattung `leer` ist („Ohne“, „Ohne Muster“),
   lässt sich alles auf dem Platz ausziehen.
7. **Drei neue Artikel nur über den Katalog**, ohne neues Bild: blaue Schuhe (20, dieselben Töne
   wie das Auswärtstrikot), lila Augen (25, #8E5BD0), helle Flecken (50, dieselbe Maske wie die
   Flecken mit Ton +0,55). Preise in den Stufen von 0048: kleine Stücke 15–25, Muster 50. Der ganze
   Katalog kostet 500 Punkte, alles Platin ohne Wiederholen bringt 570.
8. **Musterkarten in der Fellfarbe des Wolfs.** Das Blatt `fanshop-bilder` hat je Muster ein Bild
   je Fellfarbe (`<muster>@<fell>`, gebaut von `fanshop-atlas.mjs` wie die anderen Kartenbilder).
   Die Karten zeigen das Muster in der Fellfarbe, die der Wolf gerade hat, getragen oder zur
   Probe; auf Wolfsgrau das bisherige Bild.
9. **Mit der Vorschau in Scheiben (0085) zusammen:** Eine Seite ist ein Platz (bei mehr als acht
   Artikeln eine seiner Seiten), mit den Unterreitern ihres Bereichs. Sie wird je Ladenbesuch
   einmal gebaut, im Hintergrund wie in 0085. Was sich an einer Karte ändert (getragen, gehört dir,
   Preis, zur Probe, gewählt, neu, Fellfarbe des Musters), wird an der fertigen Karte umgestellt,
   und nur bei den Karten, an denen sich etwas ändert. Neu gebaut wird nichts, auch nicht, wenn
   Antippen etwas Eigenes anlegt. `look-probe.ts` zeichnet die Aufsätze als Liste wie
   `wolf-look.ts`. Im Bild des Tipps ändern sich nur der rote Rand der alten und der neuen Wahl
   und der große Knopf. Die übrigen Karten und der Auftrag für die Vorschau folgen, wenn dieses
   Bild gezeichnet ist; in ihm läuft auch nichts nebenher. Probe und Anlegen sind als Rechnung
   sofort richtig. Anlass: In der CI kam die Markierung zuerst im Median nach 111 ms (Grenze aus
   0085: 100 ms bei vierfach gebremster CPU), als ein Tipp alle Karten der Seite umstellte und
   die Vorschau im selben Aufruf bestellte.

## Geprüft

| | Ergebnis |
|---|---|
| alle Kombinationen aus je einem Artikel pro Platz, Logik (`fanshop-pruefen.mjs`) | 1920, jede trägt jeden ihrer Artikel, 1920 verschiedene Looks |
| dieselben 1920 im Browser gerechnet, Bild `idle-00`, Punkt für Punkt (`fanshop-kombinationen.mjs`) | Iris überall in ihrer Farbe (100 %); Fell, Muster, Trikot, Schuhe ohne Aufsatz 100 % in ihrem Verlauf; mit Aufsatz Fell ≥ 80 %, Muster ≥ 64 % (der Aufsatz deckt den Oberkopf); ohne Aufsatz kein fremder Punkt, mit Aufsatz 917–1106; rund 17 s |
| Mütze und Kappe in allen 175 Atlasbildern mit Augen | die Iris bleibt in jedem Bild ganz frei |
| Probe im Laden: blaues Fell und Streifen, nichts gekauft | Fell blau, Streifen dunkelblau |
| Probe im Laden: eigene Mütze, lila Augen zur Probe | Iris lila, Mütze auf |
| alter Speicherstand (`augen-bernstein`, Streifen) | gilt unverändert, wird unverändert zurückgeschrieben |

## Begründung

- **Probe je Platz statt „ein Artikel zur Probe“:** Ein Kind baut seinen Wolf aus Teilen. Wer die
  Mütze zur Probe aufsetzt und dann Augen sucht, will beides sehen, bevor es Punkte ausgibt.
- **Antippen legt an, was einem gehört:** Der Umweg über „Anziehen“ auf dem großen Knopf war bei
  eigenen Sachen ein Schritt ohne Nutzen. Kaufen bleibt beim großen Knopf, damit beim Umsehen
  nichts aus Versehen gekauft wird.
- **Unterreiter statt Reihen:** Zwei Reihen je Reiter hießen höchstens zwei Plätze mit je vier
  Artikeln. Unterreiter tragen beliebig viele Plätze, die Karten darunter beliebig viele Artikel.
- **Ton aus der Fellfarbe statt fester Farbe:** Eine feste Musterfarbe passt zu einem Fell und zu
  den anderen nicht. Eine Stufe derselben Farbe passt immer; wer eine eigene Farbe will (goldene
  Streifen), schreibt einen `verlauf`.
- **Konflikte beim Lesen statt beim Anlegen:** Beim Anlegen müsste jede Stelle, die anlegt
  (Kauf, Abgleich, ältere Fassung), die Regel kennen. Beim Lesen gilt sie überall.
- **Musterkarten vorab je Fellfarbe statt zur Laufzeit:** Zur Laufzeit hieße es je Karte ein
  Rig-Ausschnitt mehr im Browser, auf dem Tablet bei jedem Fellwechsel. Vorab kostet es ein paar
  Bilder mehr im Blatt (Muster mal Fellfarben).

## Konsequenzen

- Gespeichert wird wie bisher; Kennungen, Preise und `VERSION` bleiben. Ein `trage:`-Eintrag für
  einen Platz, den erst eine neuere Fassung kennt, bleibt beim Schreiben erhalten (vorher fiel er
  weg).
- Wer Streifen auf Wolfsgrau trägt, sieht jetzt dunkelgraue statt dunkelbraune Streifen.
- Look-Texturen behalten ihren Schlüssel, solange höchstens ein Aufsatz getragen wird.
- `fanshop-bilder` enthält keine eigenen Reiterbilder mehr (`reiter-*`); Reiter zeigen
  Artikelbilder.
- Wie ein Artikel angelegt wird: [docs/fanshop-artikel-anlegen.md](../docs/fanshop-artikel-anlegen.md).
- Eine neue Fellfarbe oder ein neues Muster bringt seine Musterkarten von selbst mit; das Blatt
  wächst mit Muster mal Fellfarben.
- Offen: ein Platz „Brille“, sobald es eine Zeichnung gibt (der Aufsatz läge über den Augen; die Augenprüfung bräuchte dann eine Ausnahme).
