# Start hängt bei „100 %“, nur im gebauten Spiel: Vorausholen, Service Worker, was half

Erhoben am 30.12.2026. Auf einem älteren Android-Tablet (LineageOS 19, Browser Jelly auf der
Android System WebView, Chrome 133, Mali-T830, 2 GB) blieb die Ladeanzeige nach einem Update bei
„100 %“ stehen, auch nach dem Löschen der Websitedaten. In Firefox am PC und auf einem neuen
Android-Handy lief derselbe Stand. Was daraus gebaut wurde: die Startwache
(`src/spiel/start-wache.ts`, ADR 0056, Nachtrag), die Weiche in `karteLaden` (`wolf-look.ts`), der
Mitschreiber für jede Lade-Methode in `vorholen` (`laden.ts`) und die Teile 5 und 6 von
`werkzeug/app-pruefen.mjs`.

## Die Ursache

- **Der Fehlercode der Startwache nannte sie sofort:**
  `TypeError: e.load.addFile is not a function @index-….js:4000:7853 · menue · WebGL1 4096 · 2 GB · Chrome 133`.
- **`vorholen()`** gibt der preload-Arbeit der nächsten Szene einen Mitschreiber statt eines
  Laders, um die Adressen ins Zwischenspeicher-Vorausholen zu legen. Der Mitschreiber kannte nur
  `atlas`, `image` und `json`. Seit den Farbkarten als eigene Dateiart (ADR 0085, 29.12.2026) ruft
  `lookLaden` für jeden Look mit Fell, Trikot, Schuhen, Muster oder Augen `karteLaden`, und das
  ruft `load.addFile`. Das Menü ruft `vorholen` in `create()` (das Level auch, für das nächste),
  also warf `create()`, und die Ladeanzeige blieb stehen.
- **Gerät, WebView und Speicher spielen keine Rolle.** Betroffen ist jedes Profil, dessen Wolf
  einen eigenen Look trägt: Im kopflosen Chrome 131 am PC kommt mit so einem Profil genau derselbe
  Fehlercode. Warum es auf dem Tablet auch nach dem Löschen der Websitedaten hing, ist nicht
  geklärt.
- **Warum keine Prüfung es sah:** `vorholen` kehrte im Entwicklungsserver sofort zurück (dort gibt
  es keine Fingerabdrücke). Alle Oberflächenprüfungen laufen gegen den Entwicklungsserver, nur
  `app-pruefen` gegen den Bau, und dort hatte kein Profil einen Look.

## Was daraus folgt

- **Pfade, die nur im gebauten Spiel laufen, brauchen eine Prüfung im gebauten Spiel.** Weichen
  auf `import.meta.env.DEV`/`PROD` im Bestand (Stand 30.12.2026): `vorholen` (jetzt läuft
  `bedarf` auch im Entwicklungsserver und wirft dort laut; nur das Holen bleibt dem Bau), der
  Service Worker (`app.ts`), die Prüfhaken für Werkzeuge (`appZurProbe`, `fuer-eltern.ts`,
  `messhaken`, Debug-Menü), Meldungen auf der Konsole und der Stolperdraht für Kulissenteile.
  Außer `vorholen` und dem Service Worker ändert keine davon den Ablauf im Bau.
- **Ein Ersatzobjekt für eine Bibliotheksschnittstelle veraltet still.** Der Mitschreiber ist
  jetzt ein `Proxy`: Jede Lade-Methode schreibt ihre Zeichenketten mit, Felder und Listen in
  Konfigurationen auch. Was keine Datei des Spiels ist, etwa der Schlüssel, fällt beim Abgleich
  mit dem Verzeichnis heraus. Nur `addFile` fehlt mit Absicht, weil eine eigene Dateiart einen
  echten Lader braucht. Was `bedarf` sonst an der Szene anfasst, ist geprüft: `textures` und
  `cache`, beide echt. Alle Lader im Bedarf eines Levels (Hintergrund, Tageslauf, Markt, Hafen,
  Meer, Dorf, Look) rufen nur `load.image`, `load.json`, `load.atlas` und `karteLaden`.
- **Prüfung in `app-pruefen`, Teil 6:** Ein Profil mit blauem Fell, grünen Augen und Flecken,
  der Fanshop-Stand so geschrieben, wie das Spiel ihn schreibt (`kaufen`, `alsText`). Im gebauten
  Spiel muss das Menü kommen, ohne `data-startfehler`, und die Farbkarten
  `wolf-bereiche`, `wolf-augen` und `wolf-muster-flecken` müssen angefragt sein, weil nur das
  Vorausholen sie holt. Gegenprobe ohne den Fix: rot mit genau dem Code vom Tablet.

## Der Service-Worker-Verdacht: nachgestellt und verworfen

Der erste Verdacht war ein Mischstand nach dem Update. Feste Dateinamen gehen im Service Worker
zuerst ans Netz und fallen nach 3 s auf den gemerkten Stand zurück. Langsame große Dateien
hätten dann alt kommen können, kleine schon neu.

- **Feste Namen gibt es nur für `index.html`, Manifest und Symbole.** Im Bau trägt jedes Bild
  und jede JSON-Datei einen Fingerabdruck unter `assets/` (ADR 0056) und kommt aus dem Vorrat.
  Mischen kann sich höchstens `index.html`, und die nennt immer ihr eigenes JavaScript.
- **Die Bilder waren in beiden Ständen dieselben Dateien.** Gebaut wurden #46 und #51 mit
  demselben Atlas: Nur `index-….js` unterschied sich.
- **Nachgestellt im kopflosen Chrome:** erst der alte Stand mit aktivem Service Worker, dann der
  neue Stand vom Server. Einmal kam `index.html` 4 s verzögert, einmal war alles auf 150 KB/s mit
  300 ms je Anfrage gedrosselt. Beide Male kam das Menü ohne Fehler, einmal mit altem, einmal mit
  neuem Stand.
- **Auch die Gerätebedingungen ergaben nichts:** Canvas statt WebGL, `MAX_TEXTURE_SIZE` 4096
  (über `getParameter` emuliert), `deviceMemory` 2, CPU 6× gedrosselt, Tablet 1280×800 mit
  DPR 1,5, auch alles zusammen. Das Menü kam jedes Mal, in 1 bis 5 s. Keine Textur ist größer als
  4096 px. Vite 8 baut für Chrome 111 und neuer.

Zwei Schwächen des Service Workers fielen dabei auf. Sie haben das Hängen nicht verursacht und
sind nicht umgebaut:

- **`netzZuerst` merkt sich eine späte Antwort im Zwischenspeicher des laufenden Stands.** Kommt
  `index.html` nach der Frist doch noch, landet die NEUE Seite im Vorrat des ALTEN Stands. Startet
  das Gerät danach offline, bevor der neue Service Worker aktiv ist, nennt sie Dateien, die dort
  nicht liegen.
- **`cacheZuerst` hat keine Zeitgrenze.** Eine Anfrage, die im Netz hängen bleibt, hängt für
  immer. Die Ladeanzeige zeigt das inzwischen nach 60 s ohne Daten, oder 15 s ab 99 % (ADR 0056,
  Nachtrag).

## Was beim Nachstellen half

- **Ein Fehler in `create()` kommt als `error`-Ereignis am Fenster an, nicht als abgelehnte
  Promise.** Phaser ruft `create()` aus dem Ladeereignis heraus auf. Wirft eine Browserfunktion,
  die das Spiel aufruft (im Versuch ein ersetztes `measureText`), steht als `filename` das
  eingeschleuste Skript da. Darum erkennt die Startwache eigenen Code am Stapel: eine Zeile mit
  der eigenen Herkunft.
- **„100 %“ ist gerundet.** Fehlt eine kleine Datei des Menüs (`wolf-titel.json`, unter 1 KB),
  steht der Balken auf 99 oder 100 %. Darum zählt die Zeitgrenze ab 99 %.
- **Eine Anfrage festhalten:** `Fetch.enable` mit einem Muster, die `requestPaused`-Kennungen
  merken und später mit `Fetch.continueRequest` freigeben. So lässt sich eine hängende Datei und
  ihr spätes Eintreffen in einem Lauf prüfen.
- **Kontextverlust auslösen:** `getExtension("WEBGL_lose_context").loseContext()` am Canvas des
  Spiels, zurück mit `restoreContext()`. Den Kontext des Spiels bekommt man mit
  `getContext("webgl2") || getContext("webgl")`, denn ein Canvas gibt seinen schon angelegten
  Kontext zurück. In der CI zeichnet Chrome ohne Grafikkarte mit Canvas, dort geht es nicht.
