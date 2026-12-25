# CodeQL-Funde in den Werkzeugen: was die Abfragen wirklich prüfen

Erhoben am 25.12.2026, als 38 offene Funde aus `security-extended` abzuarbeiten waren
(fast alle in `werkzeug/`). Nachgelesen in den Abfragen selbst, nicht nur im Hilfetext.

## js/bad-code-sanitization ist eine Textregel

Quelle ist jeder Aufruf von `JSON.stringify` (und HTML-Bereiniger). Senke ist ein Stück einer
String-Verkettung oder eines Template-Strings, wenn **davor im selben Ausdruck** etwas steht, das
nach Code aussieht: `function(`, `eval(`, `new Function(` oder `(…) =>`. Ob der Text je
ausgeführt wird, prüft die Abfrage nicht. Darum wurde `${JSON.stringify(x)}` nach einem
`(() => {` gemeldet, dasselbe ohne Pfeil davor nicht.

Als Barriere zählt **jeder** Aufruf von `String.prototype.replace`. Der zentrale Helfer
`jsWert(v)` in `werkzeug/mess-chrome.mjs` wandelt mit `JSON.stringify` um und schreibt dann
`< > /`, U+2028/U+2029 und Steuerzeichen als `\u`-Folge (Zeichentabelle wie im Hilfetext).
Der Wert in der Seite bleibt gleich; die Bestwege liefen danach bitgleich.

Regel für Werkzeuge: Werte in CDP-Ausdrücke (`Runtime.evaluate`,
`Page.addScriptToEvaluateOnNewDocument`) nur über `jsWert`, auch Levelnamen statt
`"${name}"`. Noch nicht umgestellt sind die Werkzeuge, die bei der Bereinigung nicht gemeldet und
nicht angefasst wurden (u. a. `lerner.mjs`, `spielraum.mjs`, `wegweiser.mjs`).

- https://github.com/github/codeql/blob/main/javascript/ql/lib/semmle/javascript/security/dataflow/ImproperCodeSanitizationCustomizations.qll

## js/log-injection will ein Ersetzen durch nichts

Barriere ist nur ein `replace`, das `"\n"` durch `""` ersetzt (`replaces(s, "")`), oder ein
`JSON.stringify`. Ein Ersetzen durch `" "` oder `" | "` zählt nicht. In
`auslieferung-pruefen.mjs` werden Zeilenumbrüche darum erst zu `" | "` und danach mit
`.replace(/\n|\r/g, "")` die übrigen CR entfernt: lesbar und von der Abfrage erkannt.
Als Quelle galt dort ein Antwortkopf von `fetch`.

- https://github.com/github/codeql/blob/main/javascript/ql/lib/semmle/javascript/security/dataflow/LogInjectionQuery.qll

## Die übrigen

- **js/file-system-race**: `existsSync`/`statSync` auf einen Namen, danach lesen oder schreiben.
  Abhilfe: direkt lesen und `ENOENT` abfangen, oder die Datei einmal öffnen und `fstatSync` und
  `readFileSync` auf demselben Deskriptor (Lernkarte, Debug-Schnittstelle: Zeit und Inhalt
  passen dann sicher zusammen). `readdirSync(…, { withFileTypes: true })` statt `statSync` je
  Eintrag.
- **js/stack-trace-exposure**: Ein abgefangener Fehler darf nicht in die HTTP-Antwort, auch nicht
  als `f.message`. Die Lernkarte schreibt ihn ins Protokoll und antwortet mit einer festen Meldung.
- **js/unvalidated-dynamic-method-call**: `offen.get(n.id)?.(n)` mit einer Nummer aus der
  CDP-Antwort. Mit `offen.has(n.id)` vorher (wie in `mess-chrome.mjs`) ist es erledigt.
- **js/xss-through-dom** (iframe-`src` aus Auswahlfeldern): jeden Wert mit
  `encodeURIComponent`.
- **js/incomplete-sanitization**: Wer für einen RegExp maskiert, muss den Backslash mit
  maskieren; `kunst/kulisse-pakete.mjs` hat jetzt `alsMuster` für alle Metazeichen.
- **js/file-access-to-http / js/http-to-file-access**: Melden gewollte Abläufe (Prompt und Schlüssel
  an die Gemini-API, Bild von dort speichern, Schriften laden, Bild aus dem Bau an das eigene
  kopflose Chrome). Eingebaut, was sinnvoll prüft (Bild mit sharp dekodiert und als PNG neu
  geschrieben, Größe, Szenenname, Zielordner, feste SHA-256 bei den Schriften); was danach
  bleibt, ist mit Begründung geschlossen.
