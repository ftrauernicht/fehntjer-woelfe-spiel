# Abgleich-Dienst und QR-Code ohne Pakete – was beim Bau gelernt wurde

**Stand:** 24.12.2026, Node 25.6.1, Chrome 14x unter Windows 11. Gehört zu
[ADR 0052](../decisions/0052-weiterspielen-auf-anderen-geraeten.md).

## node:sqlite

- In Node 25 eingebaut (`import { DatabaseSync } from "node:sqlite"`), synchron, ohne Paket. Gibt
  beim ersten Laden eine `ExperimentalWarning` aus; `node --no-warnings=ExperimentalWarning`
  schweigt sie weg, ohne andere Warnungen zu verschlucken.
- Zeilen kommen als Objekte ohne Prototyp (`[Object: null prototype]`) – für `JSON.stringify` und
  Feldzugriff egal, für `assert.deepEqual` gegen ein normales Objekt nicht.
- Ein gelöschter Datensatz steht ohne weiteres noch in der Datei (freie Seiten).
  `PRAGMA secure_delete = ON` überschreibt ihn; `werkzeug/dienst-pruefen.mjs` prüft das, indem es den
  Namen vor und nach dem Löschen in den Rohbytes der Datei sucht.

## Node-HTTP: zu große Anfragen

- `req.destroy()` beim Überschreiten der Größe schließt den Socket, bevor eine Antwort rausgeht:
  `fetch` meldet dann nur „other side closed“ statt 413. Besser: sofort mit 413 antworten, den Rest
  des Körpers verwerfen und erst bei sehr viel mehr (16-fach) die Verbindung kappen.
- Node-Skripte können `src/logik/*.ts` direkt importieren (Typen werden gestrippt), solange die
  Logikdateien einander mit `.ts`-Endung importieren. So teilt der Dienst die Zusammenführung mit
  dem Spiel, ohne Bau-Schritt.

## Browser

- **`BarcodeDetector`** gibt es in Chrome unter Windows **nicht** (auch kopflos: `"BarcodeDetector"
  in window` ist `false`), wohl aber in Chrome auf Android und macOS; Safari nur hinter einem
  Schalter. Darum ist die Kamera im Spiel eine Zugabe, das Tippen der Weg. Wer die Karte mit der
  Kamera-App des Handys scannt, braucht ihn ohnehin nicht: Der QR-Code ist ein Link.
- **Ein Link mit `#…` auf dieselbe Seite lädt nicht neu**, wenn sie im Tab schon offen ist – auch
  nicht über CDP `Page.navigate`. Das Spiel hört darum zusätzlich auf `hashchange`.
- **Das Geheimnis hinter `#`:** Der Teil nach `#` geht nie an einen Webserver und steht in keinem
  Serverprotokoll. Das Spiel nimmt ihn mit `history.replaceState` sofort aus der Adresszeile.
- **Druckfenster:** `window.open` muss im Augenblick des Tippens laufen, sonst blockt der Browser.
  Ein Phaser-Knopf (Loslassen) reicht dafür. Der Inhalt kommt danach mit `document.write`, wenn
  `renderer.snapshotArea` das Bild geliefert hat (ein Bild später).
- `Content-Type: application/json` löst eine CORS-Vorabfrage (`OPTIONS`) aus; der Dienst muss sie
  beantworten, sonst kommt die eigentliche Anfrage nie an.

## QR-Code selbst bauen

Für einen Link von 60 bis 100 Zeichen genügt ein kleiner Ausschnitt von ISO/IEC 18004: Byte-Modus,
eine Fehlerkorrekturstufe, Version 1 bis 6. Ab Version 7 käme ein Versionsfeld dazu, ab Version 3
bei Stufe M ungleich lange Blöcke – beides fällt so weg.

| Version | Module | Datenbytes (M) | Blöcke × Korrektur | Nutzlast Byte-Modus |
|---|---|---|---|---|
| 1 | 21 | 16 | 1 × 10 | 14 |
| 2 | 25 | 28 | 1 × 16 | 26 |
| 3 | 29 | 44 | 1 × 26 | 42 |
| 4 | 33 | 64 | 2 × 18 | 62 |
| 5 | 37 | 86 | 2 × 24 | 84 |
| 6 | 41 | 108 | 4 × 16 | 106 |

Prüfwerte, gegen die sich der Kodierer testen lässt (beide in `werkzeug/qr-pruefen.mjs`):

- Korrekturbytes für „HELLO WORLD“, 1-M, Datenwörter `32 91 11 120 209 114 220 77 67 64 236 17 236 17 236 17`:
  `196 35 39 119 235 215 231 226 93 23` – <https://www.thonky.com/qr-code-tutorial/error-correction-coding>
- Formatbits Stufe M, Maske 0 bis 7: `101010000010010`, `101000100100101`, `101111001111100`,
  `101101101001011`, `100010111111001`, `100000011001110`, `100111110010111`, `100101010100000` –
  <https://www.thonky.com/qr-code-tutorial/format-version-tables>

Fallstricke:

- Die Masken der Norm rechnen mit **i = Zeile, j = Spalte**. Wer `(x, y)` schreibt, muss bei
  Maske 1 (`i mod 2`), 2 (`j mod 3`) und 4 (`⌊i/2⌋ + ⌊j/3⌋`) die Achsen tauschen.
- Die Formatbits stehen zweimal, und um die Zeitleiste (Spalte und Zeile 6) herum versetzt.
  Das dunkle Modul bei (8, Größe − 8) gehört dazu.
- Die Maske hat Strafregeln (lange Läufe, 2×2-Blöcke, finderähnliche Muster, Dunkelanteil). Sie
  machen den Code leichter lesbar, nicht richtiger – ein Fehler darin bleibt unbemerkt.
- Ein selbst geschriebener Leser prüft nur, was er selbst versteht. Er rechnet hier die
  Reed-Solomon-Syndrome nach (müssen alle null sein) und liest Formatbits gegen alle 32 gültigen
  Wörter; den letzten Beweis liefert eine echte Kamera (`node werkzeug/qr-pruefen.mjs --bild` legt
  `ausgabe/qr-probe.svg` ab). **Mit einer echten Handykamera noch nicht geprüft.**
