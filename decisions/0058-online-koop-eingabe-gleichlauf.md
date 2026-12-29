# 0058 — Online-Koop im Eingabe-Gleichlauf: Tasten je Bild über einen eigenen Vermittler, Prüfsumme alle 60 Bilder, Stand vom Gastgeber

- **Status:** Angenommen für den lokalen Bau (Stufen C2 bis C5, siehe „Umsetzung“ unten). In
  Betrieb geht es erst nach der Rechtsklärung (Datenschutz für Kinder) und der Freigabe des
  Betreibers (C6). Ohne `VITE_TREFF_DIENST` beim Bauen fehlt die Funktion ganz. **C6 am
  25.12.2026 ausgeliefert**, als Proof of Concept vor der Rechtsklärung: Treff unter
  `wss://api.fehntjer-woelfe.de/treff`, siehe [0064](0064-online-funktionen-als-poc-im-betrieb.md).
- **Datum:** 2026-12-25 (Vorschlag und Befund C1), Umsetzung C2 bis C5 am 2026-12-25
- **Schalter geändert durch:** [0066](0066-ein-schalter-online.md) („Online“ schaltet jetzt alles an, was der Bau kennt, nicht nur zu zweit)
- **Abschnitt 1, Punkte 2 bis 4 geändert durch:** [0077](0077-online-zu-zweit-fluessig.md) (D 3 bis 8 und im Lauf nach der Laufzeit, gleicher Takt, höchstens drei Bilder je Browserbild, Zwischenbilder auch online)
- **Setzt fort:** [0049](0049-lokal-zu-zweit.md) (zu zweit an einem Gerät),
  [0050](0050-gleich-rechnen-korrekt-gerundet.md) (jeder Browser rechnet dasselbe),
  [0053](0053-koop-stellen-und-leveltyp.md) (Koop-Stellen und Koop-Level); Stufe 7 im
  [Plan](../plaene/2026-12-23-menue-profile-koop-shop-touch.md), „Online-Koop“
- **Hält fest an:** [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst),
  [0052](0052-weiterspielen-auf-anderen-geraeten.md) (Riegel, Elternschranke, nichts gespeichert),
  [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) (eigene Images, eigener Server des Betreibers in
  Deutschland, CI)
- **Betrifft:** neu `src/logik/fern-protokoll.ts`, `src/logik/fern.ts`, `src/logik/fern-sitzung.ts`,
  `src/spiel/fern-verbindung.ts`, `src/spiel/fern-spiel.ts`, `src/spiel/fern-anzeige.ts`, `treff/`,
  `werkzeug/fern-logik-pruefen.mjs`, `werkzeug/treff-pruefen.mjs`, `werkzeug/fern-pruefen.mjs`,
  `werkzeug/bau-kennung.mjs`; geändert `src/spiel/szene-probe.ts` (`init`, `create`,
  `fernAnschluss`), `src/spiel/spielstand.ts` (`fern`, ohne `body.angle`), `src/spiel/szene-menue.ts`,
  `src/spiel/szene-auswahl.ts`, `src/logik/einstellungen.ts` (`online`), `vite.config.ts`
  (`__SPIEL_BAU__`); dazu `werkzeug/browser-gleich.mjs` (C1)

## Kontext

Zwei Kinder sollen auf zwei Geräten zusammen ein Level spielen, jedes bei sich zu Hause. Heute
geht zu zweit nur an einem Gerät (0049), und die Koop-Level (0053) verlangen den zweiten Wolf.

Was der Code dafür schon mitbringt:

- **Eine Eingabe sind fünf Schalter.** `Eingabe` in `src/logik/eingabe.ts` hat links, rechts,
  springen, hocken und schiessen. `alsByte` und `ausByte` packen sie in ein Byte, mit Bit 0 bis 4
  in der Reihenfolge von `SCHALTER`. Die Datei nennt den Online-Koop schon als Zweck.
- **Die Szene fragt an genau einer Stelle nach Tasten:** `eingabe(nr)` in
  `src/spiel/szene-probe.ts`, aufgerufen über `gedrueckt()`. Fährt der Bot, antwortet
  `bot.tasten` für Spieler 1 und `bot.tastenZwei` für Spieler 2. Sonst antwortet die
  `EingabeQuelle` des Spielers (`spiel/eingabe-quellen.ts`: Tastatur, Gamepad, Touch).
- **Der Bot rechnet schon im Gleichschritt.** `folgeAnschluss()` setzt je Bild die Tasten
  (`tasten`, Schreibweise `"RJ|LS"` für zwei Spieler, `bot-folge.ts` `tastenAus`) und rechnet
  dann genau einen Schritt mit `sys.step(botTakt, BILD_MS)`, also 1000/60 ms. `abspielen` in
  `src/spiel/bot-folge.ts` ist die Schleife dazu. Sie nimmt ihre Tasten aus einer `Bildquelle`
  (`tasten(i)`). Eine Netzverbindung ist nichts anderes als eine solche Quelle, die auf die Tasten
  des anderen warten muss.
- **Der Mensch rechnet dagegen nach der Wanduhr.** `update()` in `szene-probe.ts` nimmt die Zeit
  seit dem letzten Rechenbild (`angespart`, höchstens 50 ms) als `dt`, und Arcade macht je
  Browserbild null, einen oder zwei feste Schritte (`fluessig.rechnen`). Auf zwei Geräten liefe
  das auseinander. ADR 0050 hat das schon als Aufgabe der Netzstufe vermerkt.
- **Die Prüfsumme.** `zustandsPruefsumme()` in `szene-probe.ts` ist FNV-1a (32 Bit) über
  `zustandsTeile()`: alle Wölfe, Füchse, Bälle, Kahn, Klappe, die Stände von Dorf, Markt, Hafen,
  Meer und Koop-Stellen, Uhr, Zähler und Zufall, jede Zahl ungerundet als `String(zahl)`.
  `lerner.mjs --bestweg` holt sie über `__lerner.nachspielen` mit `pruefAlle: 60`: `abspielen`
  schreibt alle 60 Bilder eine Summe mit (`pruefsummen`) und am Ende `endPruefsumme`. Was die
  Summe nicht sieht (Sprungpuffer, Kojotenzeit, Körperreihenfolge), zeigt sich erst, wenn es
  wirkt.
- **Spielstand speichern und laden gibt es.** `spielstandSichern` und `spielstandLaden` in
  `src/spiel/spielstand.ts` (Szene: `standSichern`, `standLaden`). Der Stand ist reines JSON
  (`kodieren` rettet `-0`, `NaN`, `Infinity`, `undefined`). Er ordnet jedes Feld der Szene ein,
  sichert alle einfachen Felder jedes Arcade-Körpers und die Reihenfolge der Körper.
  `werkzeug/stand-treue.mjs` weist nach, dass ein geladener Lauf derselbe Lauf ist. Der Lerner
  nutzt das Tausende Male je Sitzung, hält die Stände aber nur im Speicher: Ein Stand ist an
  genau diesen Bau gebunden.
- **Zufall und Rechnen sind festgelegt.** `logik/zufall.ts` (mulberry32) startet aus einem
  Startwert (`messungAnkuendigen`, sonst `freierStartwert`). Winkelfunktionen und `hypot` laufen
  über `src/logik/gleich-rechnen.ts`, Phasers Kreistrennung über `src/spiel/gleich-physik.ts`
  (0050).

## Entscheidung

### 1. Eingabe-Gleichlauf statt Rollback

1. **Übertragen werden nur die Tasten je Bild.** Jedes Gerät rechnet das ganze Spiel selbst,
   beide mit zwei Wölfen (`?spieler=2`). Der Gastgeber ist Spieler 1, der Gast Spieler 2. Jedes
   Kind steuert seinen Wolf mit allem, was das Gerät hat: Tastatur, Gamepad und Touch zusammen
   wie allein (`BELEGUNG_ALLEIN`).
2. **Eingabeverzögerung D = 4 Bilder (67 ms), erlaubt 3 bis 5.** Was das Kind in Bild f drückt,
   gilt in Bild f + D, auf beiden Geräten. Der Gastgeber legt D beim Start aus der gemessenen
   Laufzeit fest: die halbe Ping-Zeit über den Vermittler in Bildern, plus 2, begrenzt auf 3 bis 5.
   Während eines Levels bleibt D fest.
3. **Ein Bild wird erst gerechnet, wenn beide Eingaben dafür da sind.** Fehlt die des anderen,
   steht die Rechnung, und das Bild bleibt stehen. Liegen mehrere Bilder bereit, rechnet ein
   Browserbild höchstens zwei davon, damit ein langsames Gerät aufholt, ohne zu springen.
4. **Ein Netztakt statt der Wanduhr.** Im Online-Spiel ist ein Takt genau ein `sys.step(…,
   BILD_MS)` mit den Tasten dieses Bilds, wie im Bot-Weg (`folgeAnschluss().schritt`). Gezeichnet
   wird im Browsertakt, die Zwischenbilder von `spiel/fluessig.ts` bleiben reine Anzeige. Allein
   und lokal zu zweit bleibt `update()`, wie es ist: Bestwege, Lerner und Mitschnitt hängen daran.
5. **Die Tasten des Netzes kommen durch dieselbe Tür wie die des Bots:** eine `NetzQuelle`
   (`EingabeQuelle`) je Spieler, an `eingabe(nr)` angeschlossen. Die Szene merkt keinen
   Unterschied, so wie heute beim Bot.
6. **R, Enter und Esc gehen heute an der Eingabe vorbei** (`VERLAESST`, `gedrueckt`). Online
   werden sie zu Steuernachrichten mit Bildnummer (Pause, Neustart, Verlassen), damit beide
   Geräte im selben Bild anhalten oder neu beginnen.

### 2. Ein eigener Vermittler statt WebRTC

1. **Beide Geräte verbinden sich per WebSocket (TLS) mit einem kleinen Vermittler** auf dem
   eigenen Server des Betreibers in Deutschland: `fehntjer-woelfe-treff`, ein eigenes Image neben
   Spiel und Abgleich (0054). Er kennt keine Spiellogik. Er vergibt Räume und reicht jede
   Nachricht unverändert an den anderen Platz weiter.
2. **Kein Peer-to-Peer.** Die Geräte sehen nur den Vermittler, nie die IP des anderen Kindes. Ein
   TURN-Server entfällt, weil der Vermittler selbst weiterleitet.
3. **Ein Raum hat höchstens zwei Plätze und läuft 30 Minuten nach dem Öffnen ab**, gleich, was
   darin passiert. Er schließt auch, sobald beide weg sind.

### 3. Protokoll

Steuerung geht als JSON-Text, Eingaben und Stände gehen als Binärnachricht. Jede Nachricht hat
eine Art. Wer eine Art nicht kennt oder eine Grenze überschreitet, verwirft die Nachricht. Das
Spiel zeigt nie Text an, der über das Netz kam.

**Zum Vermittler** (nur diese sieht er an):

| Nachricht | Inhalt | Antwort |
|---|---|---|
| `oeffnen` | `fassung` (Protokoll) | `raum` mit `code` und `platz: 0`, oder `fehler` |
| `beitreten` | `code`, `fassung` | `raum` mit `platz: 1`, oder `fehler` (`unbekannt`, `voll`, `abgelaufen`, `zu-oft`) |
| (Verbindung zu) | – | der andere bekommt `weg` |

Danach reicht der Vermittler alles unverändert durch, höchstens 64 Byte je Eingabe-Nachricht,
256 KB je Stand und 200 Nachrichten je Sekunde und Platz.

**Zwischen den Geräten:**

| Nachricht | Richtung | Inhalt |
|---|---|---|
| `hallo` | beide | `bau` (Kennung des Baus), `name` und `fell` als Nummern in den Wortlisten |
| `start` | Gastgeber → Gast | `level`, `levelPruefsumme` (`logik/level-pruefsumme.ts`), `startwert`, `verzoegerung` (D) |
| `bereit` | Gast → Gastgeber | – ; danach beginnt Bild 1 auf beiden |
| EINGABE (binär) | beide | Art `0x01`, erstes Bild als u32 (little endian), Anzahl n (1 bis 8), n Masken zu je einem Byte |
| `summe` | beide | `bild`, `summe` (8 Hex-Zeichen aus `zustandsPruefsumme`), alle 60 Bilder |
| STAND (binär) | Gastgeber → Gast | Art `0x02`, Bild als u32, dann der Stand als JSON, mit `deflate-raw` gepackt |
| `geladen` | Gast → Gastgeber | `bild`, `summe` nach dem Laden |
| `pause`, `weiter` | beide | `bild`, ab dem es gilt (frühestens jetzt + D) |
| `neustart` | Gastgeber → Gast | `bild`, `startwert` (wer R drückt, fragt beim Gastgeber an) |
| `tschuess` | beide | `grund`: `verlassen`, `geschafft`, `fehler` |

- **Bildnummern** zählen ab dem Start des Levels, Bild 1 ist das erste gerechnete. u32 reicht:
  Ein Raum lebt höchstens 30 Minuten, das sind 108 000 Bilder.
- **Eingabe-Bitmaske** wie `alsByte`: Bit 0 links, 1 rechts, 2 springen, 3 hocken,
  4 schiessen. Bit 5 bis 7 sind 0, sonst wird die Nachricht verworfen. Normal geht ein Bild je
  Nachricht: 7 Byte Nutzlast, mit WebSocket-Rahmen rund 13 Byte, also unter 1 KB/s je Richtung.
  Mehrere Bilder in einer Nachricht gibt es nach einer Pause oder beim Aufholen. Weil WebSocket
  über TCP läuft, geht nichts verloren und nichts kommt doppelt. Wiederholungen braucht es nicht.
  Verlust zeigt sich als Verspätung.
- **Prüfsumme** alle 60 Bilder, also einmal je Sekunde. Beide schicken sie, der Gastgeber
  vergleicht. Eine Summe kostet bis 0,3 ms (Befund C1). Das ginge auch jedes Bild, bringt aber wenig, weil eine Abweichung ohnehin erst mit dem Stand behoben wird.
- **Neu-Synchronisation.** Weicht die Summe ab, sichert der Gastgeber im nächsten Bild h seinen
  Stand (`standSichern`) und schickt ihn. Der Gast lädt ihn (`standLaden`) und setzt seinen
  Bildzähler auf h. Die Eingaben ab h + 1 behält er: Sie hängen nicht vom Stand ab. Beide halten
  bis zu `geladen` an, das ist ein Stocken von einigen Zehntelsekunden. Danach vergleicht die
  nächste Summe wieder. Drei Neu-Synchronisationen in fünf Minuten beenden das Spiel, mit einer
  freundlichen Meldung. Dann stimmt etwas Grundsätzliches nicht, und das gehört in eine Prüfung,
  nicht vor die Kinder.
- **Abbruch.** Kommt drei Sekunden lang keine Eingabe des anderen, zeigt das Spiel „Warte auf
  …“. Die Rechnung steht ohnehin. Nach 20 Sekunden oder bei `tschuess` oder `weg` endet das Level
  für beide, und es geht zurück ins Menü. Bau oder Levelprüfsumme ungleich: kein Start, sondern
  „Bitte beide die Seite neu laden“.

### 4. Datenschutz

1. **Der Vermittler speichert nichts.** Räume leben nur im Speicher. Kein Konto, keine
   Profil-ID, kein Geheimnis aus dem Abgleich (0052) geht über diese Verbindung.
2. **IPs werden nicht geloggt.** Für die Begrenzung (Raumcode-Versuche je IP, wie 0052 Punkt 6)
   liegen sie nur im Speicher und nur für ihr Zeitfenster. Der Vermittler zählt höchstens, wie
   viele Räume offen sind.
3. **Kein Chat, keine freie Eingabe.** Namen und Fell gehen als Nummern in den Wortlisten
   (`src/logik/namen.ts`). Das andere Gerät setzt den Namen aus seiner eigenen Liste zusammen.
4. **Raumcodes aus Wortlisten:** drei Wörter aus einer Liste mit 64 kindgerechten Wörtern
   (262 144 Codes), gezeigt mit Bild wie der Kurzcode aus 0052. Ein Code ist vergeben, solange
   sein Raum lebt. Höchstens 10 Fehlversuche je IP in 10 Minuten.
5. **Drei Riegel wie beim Abgleich (0052 Punkt 7):** Ohne Vermittleradresse beim Bauen
   (`VITE_TREFF_DIENST`) gibt es die Funktion nicht, auch keine Knöpfe. Mit `?level=` geht nie
   etwas ins Netz. Der Menüpunkt „Online zu zweit“ steht hinter der Elternschranke, und sein
   Schalter steht zuerst auf Aus, je Gerät.

### 5. Offline-Regel

Offline bleibt der Standard (0004). Allein und lokal zu zweit ändert sich nichts und fragt nie ein
Netz. Online zu zweit ist ein Zusatz und kein Weg, ohne den etwas nicht geht. Ohne Netz sagt die
Kachel „Kein Netz“ und führt zurück. Online-Ergebnisse zählen wie lokal zu zweit nicht für die
eigene Bestenliste (0049 Punkt 7).

## Befund C1

Gemessen am 25.12.2026 mit `werkzeug/browser-gleich.mjs` (Playwright außerhalb des Repos,
kopflos, frische Profile). Einzelheiten und Zahlen im
[Wissensblatt](../wissen/2026-12-25-online-koop-machbarkeit.md).

1. **Alle Engines rechnen dasselbe Spiel.** Chromium 136, Google Chrome 159, Firefox 137 und
   WebKit 18.4 (Windows) haben auf den Zielwegen aller sechs Saisonlevel und auf den festen
   Folgen zu zweit (Schleuse, `koop-probe`) dieselben Prüfsummen. Das gilt alle 60 Bilder vom
   ersten bis zum letzten, dazu dieselbe Endsumme und dasselbe Ereignisbuch. Es gibt kein „ab
   Bild …“. Gegenproben: `lerner.mjs --bestweg` (Chrome) und `gleichlauf-browser.mjs` mit dem
   installierten Firefox 162 liefern dieselben Endsummen. Die Schleuse endet überall auf
   `5503f588`, wie in `probe/schleuse-zuzweit.json`.
2. **Ohne ADR 0050 ginge es nicht.** Die eingebaute Mathematik ist in jeder Engine anders, sogar
   zwischen Chromium 136 und Chrome 159: Von 20 000 Eingaben weichen bei atan2 3597 ab
   (Chromium 136, Firefox), 28 (WebKit) und 0 (Chrome 159).
3. **Ein Stand reist zwischen Engines.** Den Stand, den Chromium in der Mitte sichert, laden
   Firefox, WebKit und Chrome, und der Rest läuft mit denselben Prüfsummen bis ins Ziel. Der
   eigene Stand jeder Engine ist an derselben Stelle gleich, **bis auf `koerper.angle`** der
   Gegner. Das Feld legt Phasers `Body.update` mit dem eingebauten `Math.atan2` ab, gelesen wird
   es nie (`Body.js` Zeile 1220). Chromium 136 und Firefox runden es wie fdlibm, Chrome 159 und
   WebKit korrekt. Für die Rechnung ist das ohne Folge. Nicht behoben, siehe Offene Fragen.
4. **Andere Ursachen gibt es nicht.** Gleitkommareihenfolge, Sortierung und Zahl-zu-Text
   verhalten sich in allen Engines gleich. Die Wanduhr spielt im Bot-Weg keine Rolle. Im
   menschlichen Takt (`update`) schon, darum der Netztakt (Entscheidung 1.4).
5. **Kosten des Stands:** 110 bis 220 KB JSON in den Leveln (Bühne 41 KB), gepackt
   mit `deflate` 8 bis 11 KB. Sichern 5 bis 13 ms, `JSON.stringify` 1 bis 3 ms, `JSON.parse`
   1 bis 2 ms, Laden 5 bis 22 ms (WebKit am langsamsten). Eine Prüfsumme kostet 0,1 bis 0,3 ms in
   Chrome, in Firefox und WebKit unter der Messgenauigkeit von 1 ms. Ein Bild ohne Zeichnen
   kostet 0,6 bis 3 ms. Für eine Neu-Synchronisation ist das ein Stocken unter 100 ms plus
   Laufzeit. Für Rollback (ein Stand je Bild) ist es zu viel.
6. **Offen:** Safari auf echtem Gerät (macOS und iOS, Apple-Chip). WebKit unter Windows ist
   dieselbe JS-Engine, aber nicht dieselbe Systembibliothek. Weil das Spiel im Ablauf keine
   eingebaute Winkelfunktion mehr ruft, ist Gleichheit zu erwarten, gemessen ist sie nicht.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| **Rollback** (sofort reagieren, bei verspäteter Eingabe zurück und neu rechnen) | Braucht je Bild einen Stand und bei jeder Verspätung bis zu D Bilder Nachrechnen in einem Browserbild. Ein Stand kostet 5 bis 13 ms (Befund C1), das sprengt auf einem Tablet die 16,7 ms. Dazu kämen Ton, Animationen und Sprechblasen, die zurückgenommen werden müssten. Für ein gemeinsames Jump'n'Run ohne Duell sind 67 ms Verzögerung tragbar. Bleibt eine spätere Ausbaustufe (Plan, Stufe 7) |
| **WebRTC, Peer-to-Peer** | Die Geräte tauschen ihre Adressen aus (ICE), ein Kind sähe die IP des anderen. Hinter Mobilfunk- und symmetrischem NAT braucht es ohnehin TURN, also einen Weiterleiter, plus einen Signalisierungsserver. Unzuverlässige Datenkanäle helfen dem Gleichlauf nicht, er braucht jede Eingabe |
| **WebRTC nur über eigenen TURN** (`iceTransportPolicy: "relay"`) | Verbirgt die IPs, braucht aber TURN, Signalisierung und WebRTC in jedem Browser. Das sind drei Bausteine für das, was ein WebSocket-Vermittler allein leistet |
| **WebTransport** | Safari erst ab 26.4 ([Wissensblatt](../wissen/2026-12-23-koop-in-plattformspielen.md)). Datagramme braucht der Gleichlauf nicht |
| **Der Server rechnet** (autoritativ, etwa Colyseus) | Spiel und Arcade-Physik müssten auf dem Server laufen, beide Kinder hätten die volle Laufzeit als Verzögerung, und der Server bräuchte Rechenzeit je Raum. Der Gleichlauf braucht nur Weiterreichen |
| **Zustand statt Tasten schicken** | Ein Stand ist 110 bis 220 KB JSON, 60-mal je Sekunde. Auch gepackt und als Differenz ein Vielfaches der Tasten, und die Physik des Gasts kämpfte gegen die Korrekturen |
| **Fertige Bibliothek** (NetplayJS, PeerJS) | Beide setzen auf WebRTC; NetplayJS seit Oktober 2024 ohne Commit. Der eigene Anteil ist klein, weil `abspielen` und `folgeAnschluss` den Gleichschritt schon haben |
| **Prüfsumme jedes Bild oder über den ganzen Stand** | Jedes Bild kostet je Bild bis 0,3 ms ohne Nutzen. Der ganze Stand kostet 5 bis 13 ms und sieht zudem `body.angle`, das je Engine anders ist. Einmal je Sekunde findet eine Abweichung schnell genug, und der Stand reist ohnehin erst, wenn sie abweicht |
| **Freie Namen, Chat, Zahlencodes** | Freitext zwischen fremden Kindern ist ausgeschlossen (0044, 0047). Zahlen merkt sich ein Kind schlechter als drei Bilder |

## Folgen

- **Die Netzstufe braucht einen eigenen Takt** in `szene-probe.ts`, getrennt von `update()` mit
  Wanduhr. Allein und lokal zu zweit darf sich dabei kein Bit ändern. Das prüfen die Bestwege
  (`lerner.mjs --bestweg`) und `stand-treue.mjs`.
- **Beide Geräte brauchen denselben Bau.** Heute kennt der Bau nur `__SPIEL_VERSION__` aus
  `package.json`. Für `hallo` braucht es eine Kennung je Bau (Commit oder Fingerabdruck,
  `vite.config.ts`). Ein Gerät mit altem Bau im Zwischenspeicher bekommt „neu laden“.
- **Der Stand reist zwischen verschiedenen Browsern.** Dass das trägt, zeigt Befund C1. Er
  enthält die Kamera des Gastgebers. Der Gast muss sie nach dem Laden nachführen, weil sein
  Bild andere Maße haben kann (0046).
- **`body.angle` unterscheidet sich je Engine**, im Stand, nicht in der Rechnung (Befund C1).
  Werkzeuge, die ganze Stände vergleichen, nehmen das Feld aus.
- **Rechenzeit:** Ohne Zeichnen braucht ein Bild auf dem Entwicklungsrechner 0,6 bis 3 ms. Ein
  Tablet ist langsamer, und beim Aufholen kommen zwei Bilder in eines. Vor C4 auf einem echten
  Tablet messen.
- **CSP:** `connect-src` braucht später die Adresse des Vermittlers (`wss://…`), wie beim
  Abgleich (0054 Punkt 6).
- Lerner, Bots, Mitschnitt und Messwerkzeuge bleiben unberührt. Sie spielen nie online.

## Stufenplan

| Stufe | Inhalt | Fertig, wenn |
|---|---|---|
| **C1 Machbarkeit** | `werkzeug/browser-gleich.mjs`: Bestwege und Folgen zu zweit in Chromium, Chrome, Firefox und WebKit; Kosten von Stand sichern und laden; [Wissensblatt](../wissen/2026-12-25-online-koop-machbarkeit.md) | erledigt, siehe Befund C1 |
| **C2 Netzcode, lokal** | `src/logik/fern.ts` ohne Phaser: Nachrichten kodieren und lesen, Eingabepuffer mit D, Summenvergleich, Neu-Synchronisation, Abbruch. In der Szene Netztakt und `NetzQuelle`. Transport austauschbar: im selben Prozess, über `BroadcastChannel` zwischen zwei Tabs, über WebSocket | Zwei simulierte Geräte in Node spielen eine Folge GLEICH. Zwei Tabs spielen ein Koop-Level zu Ende, mit erzwungener Abweichung und Neu-Synchronisation. Bestwege und Stand-Treue unverändert |
| **C3 Vermittler** | `server/treff/` als eigenes Image `fehntjer-woelfe-treff`: Node 26 alpine, eigene UID, schreibgeschütztes Dateisystem, nur Speicher, `SIGTERM` schließt Räume sauber. CI baut es neben Spiel und Abgleich (0054 Punkt 9) | Prüfung des Vermittlers in der CI grün: Räume, Ablauf nach 30 Minuten (Uhr vorgestellt), zwei Plätze, Grenzen, keine IP in der Ausgabe |
| **C4 Oberfläche** | Kachel „Online zu zweit“ hinter der Elternschranke, Schalter je Gerät, Raum öffnen oder beitreten mit Bildwörtern, Warten, Verbindungsanzeige, Abbruch | `menue-pruefen` und ein Durchlauf mit zwei Browsern über die Knöpfe. Phase 1 ohne `VITE_TREFF_DIENST` zeigt nichts davon |
| **C5 Prüfwerkzeug** | `werkzeug/fern-pruefen.mjs`: zwei kopflose Browser, ein lokaler Vermittler, dazwischen ein Störer mit künstlicher Latenz, Schwankung, Stau (so zeigt sich Paketverlust über TCP) und Abriss; dazu zwei verschiedene Engines. Läuft in der CI | GLEICH auf allen Koop-Folgen bei 0, 80 und 200 ms, mit Neu-Synchronisation und sauberem Abbruch |
| **C6 Betrieb** | Vermittler auf dem eigenen Server des Betreibers hinter der Kante (WebSocket-Upgrade), CSP, Überwachung ohne IP, Datenschutzerklärung, Freigabe | nach der Rechtsklärung und mit Freigabe des Betreibers |

## Umsetzung C2 bis C5 (25.12.2026)

### Entscheidungen des Betreibers

Am 25.12.2026 hat der Betreiber die Offenen Fragen 1 bis 7 entschieden:

1. **Drei feste Emotes**, kein Chat, kein freier Text. Gebaut: „Hierher!“, „Super!“, „Warte!“,
   als Sprechblase über dem Wolf, der es schickt, bei beiden Geräten (Tasten 1 bis 3, Gamepad Y,
   LB, RB, Knöpfe rechts im Bild). Höchstens eines je 400 ms.
2. **Wiederkommen binnen 20 Sekunden.** Der Treff hält den Platz frei; wer mit dem Schlüssel
   seines Platzes wiederkommt (32 Hex-Zeichen, nur im Speicher), sitzt wieder drin. Beide
   schicken danach nach, was der andere noch nicht hat, und der Lauf geht weiter, wo er stand.
3. **Bricht die Verbindung ab, spielt der Verbliebene allein weiter.** Nach 20 Sekunden ohne den
   anderen (oder sofort mit „Allein weiterspielen“) drückt der andere Wolf ab dem nächsten Bild
   nichts mehr. Ersetzt den Satz „endet das Level für beide“ in Abschnitt 3. Außerhalb eines
   Laufs (Levelwahl, Warten) endet die Sitzung dann. R, Enter und Esc gelten danach wie in jedem
   Spiel allein.
4. **Raumcode aus drei Bildwörtern**, gezeigt als Bild mit Wort, leicht zu tippen.
5. **Es gibt eine weltweite Online-Bestenliste** (eigener Strang, ADR 0060). Ein Lauf online wird
   darum mit beiden Eingabeströmen und Startzustand aufgezeichnet, im Format der festen Folgen
   zu zweit: `fern-lauf`, beschrieben in [probe/archiv-schema.md](../probe/archiv-schema.md),
   Abschnitt 5. Die Bestenliste spielt ihn mit `botFolge` nach.
6. **Playwright darf Entwicklungsabhängigkeit werden.** Noch nicht eingebaut, siehe unten.
7. **`body.angle` kommt aus dem Spielstand.** `spielstand.ts` lässt das Feld aus
   (`KOERPER_UNGELESEN`); das nächste `Body.update` schreibt es ohnehin neu.

### Wie es gebaut ist

- **Kein eigener Netztakt in `update()`, keine `NetzQuelle`:** Online rechnet die Szene über
  denselben Anschluss wie `botFolge` (`folgeAnschluss().tasten` und `.schritt`). Ein Lauf beginnt
  wie ein Bot-Lauf mit angekündigtem Startwert (`messungAnkuendigen`), Phasers Schleife schläft,
  und eine eigene Bildschleife in `spiel/fern-spiel.ts` rechnet je Browserbild höchstens zwei
  Spielbilder, oder sie zeichnet nur, wenn der andere noch fehlt. So ist ein Lauf online Bild für
  Bild derselbe wie seine Aufzeichnung, nachgespielt mit `botFolge(null, folge, { startwert })`.
  Allein und lokal zu zweit rechnen unverändert; `update()` ist nicht angefasst. R, Enter und Esc
  erreichen die Szene online nicht (`gedrueckt` fragt sie nur ohne Bot ab).
- **R, Enter und Esc sind Wünsche an den Gastgeber** (`wunsch`), keine Steuerung mit Bildnummer:
  Der Gastgeber beginnt neu, geht ins nächste Level oder zurück zur Wahl, und zwar für beide mit
  einem neuen `start`. Eine Pause gibt es online nicht (siehe unten).
- **Drei Schichten ohne Phaser:** `logik/fern-protokoll.ts` (Nachrichten, Grenzen, Raumcode),
  `logik/fern.ts` (`Gleichlauf`: Eingabepuffer mit Lücken, D, Summenvergleich,
  Neu-Synchronisation, allein weiter, Aufzeichnung) und `logik/fern-sitzung.ts` (`Sitzung`: hallo,
  Laufzeit messen, Start, Wünsche, Emotes, Abriss, Abschied). Der Treff nimmt dieselbe
  Protokolldatei.
- **Der Vermittler heißt Treff und liegt in `treff/`** (eigenes `package.json` mit `ws`, eigenes
  Dockerfile), nicht in `server/treff/`: Er teilt nichts mit dem Abgleich-Dienst außer
  `src/logik/`. Image `fehntjer-woelfe-treff`, Node 26 alpine, UID 10001, schreibt nirgends hin,
  `GET /gesund`, `SIGTERM` sagt allen Räumen „zu“. `images.yml` baut es mit; `:betrieb` bekommt es
  erst mit C6.
- **Kennung des Baus:** `__SPIEL_BAU__` aus `werkzeug/bau-kennung.mjs`, Version plus SHA-256 über
  alle Dateien in `src/` (Zeilenenden vereinheitlicht). Kein Commit-Hash, weil der Container-Bau
  kein `.git` hat.
- **Beide Wölfe tragen online den ausgelieferten Look.** Das andere Gerät kennt den eigenen nicht.
- **Online Geschafftes zählt nicht** für Erfolge und Fanshop (der Lauf fährt über den Bot,
  `botDabei`), wie lokal zu zweit.
- **Ohne Netz oder Treff** endet der Versuch mit einer Seite „Der Treff-Dienst ist gerade nicht
  erreichbar.“ und „OK“; allein und lokal zu zweit bleiben, wie sie sind.
- **Geht ein Tab in den Hintergrund,** steht die Rechnung bei beiden (der Browser ruft keine
  Bilder mehr ab); nach 20 Sekunden spielt der andere allein weiter.

### Protokoll, wie gebaut (ersetzt die Tabellen in Abschnitt 3)

**Zum Treff** (JSON, alles andere vor dem Raum schließt die Verbindung):

| Nachricht | Inhalt | Antwort |
|---|---|---|
| `oeffnen` | `fassung` | `raum` (`code`, `platz: 0`, `schluessel`, `andere`) oder `fehler` (`fassung`, `voll`, `zu-oft`) |
| `beitreten` | `fassung`, `code` (drei Bildwörter) | `raum` mit `platz: 1`; der andere bekommt `da`. Oder `fehler` (`unbekannt`, `voll`, `zu-oft`) |
| `wiederkommen` | `fassung`, `code`, `platz`, `schluessel` | `raum`; der andere bekommt `zurueck`. Oder `fehler` (`abgelaufen`, `schluessel`) |
| Verbindung zu, Code 4000 | – | endgültig: beide bekommen `zu` (`verlassen`), der Raum ist weg |
| Verbindung zu, sonst | – | der andere bekommt `weg`; nach 20 s ohne Rückkehr `zu` (`weg`) |
| – | – | `zu` (`abgelaufen`) nach 30 Minuten, oder nach 10 Minuten ohne Gast; `zu` (`ende`) bei `SIGTERM` |

Ein Raum nimmt genau einen Gast, einmal; danach kommt nur zurück, wer den Schlüssel hat. Danach
reicht der Treff weiter, was `weiterreichbar` erlaubt: JSON bis 1024 Zeichen mit einer Art der
Geräte, Eingaben bis 64 Byte, Stände bis 256 KB. Je Verbindung ein Vorrat von 400 Nachrichten, der
mit 200 je Sekunde nachwächst; wer ihn leert, fliegt (4008), sein Platz bleibt frei.

**Zwischen den Geräten:**

| Nachricht | Richtung | Inhalt |
|---|---|---|
| `hallo` | beide | `fassung`, `bau`, `name` (Nummer in `alleNamen()`), `zahl` |
| `ping`, `pong` | Gastgeber ↔ Gast | `t`; fünfmal nach `hallo`, der Median gibt D |
| `start` | Gastgeber → Gast | `lauf` (0 bis 255), `level`, `levelPruefsumme`, `startwert`, `verzoegerung` |
| `bereit` | beide | `lauf`; sind beide bereit, nimmt jedes Gerät seine Eingaben für Bild 1 bis D |
| EINGABE (binär) | beide | `0x01`, `lauf` (u8), erstes Bild (u32 LE), n (1 bis 32), n Masken wie `alsByte` |
| `empfangen` | beide | `lauf`, `bis`: nach dem Wiederkommen, was angekommen ist; der andere schickt den Rest |
| `summe` | beide | `lauf`, `epoche`, `bild`, `summe`, alle 60 Bilder |
| STAND (binär) | Gastgeber → Gast | `0x02`, `lauf`, `epoche` (u8), Bild (u32 LE), Stand als JSON mit `deflate-raw` |
| `geladen` | Gast → Gastgeber | `lauf`, `epoche`, `bild`, `summe` nach dem Laden |
| `emote` | beide | `nr` (0 bis 2) |
| `wunsch` | Gast → Gastgeber | `was`: `nochmal`, `weiter`, `auswahl` |
| `wahl` | Gastgeber → Gast | zurück zur Levelwahl |
| `tschuess` | beide | `grund`: `verlassen`, `allein`, `bau`, `level`, `zu-oft-abgewichen`, `fehler` |

Eingaben gehen gesammelt einmal je Browserbild, nicht je Spielbild. Eine Neu-Synchronisation
erhöht `epoche`; Summen einer alten Epoche zählen nicht mehr.

### Vom Bau gewählt, vom Betreiber am 25.12.2026 bestätigt

1. **Raumcode: drei aus den 16 Bildzeichen des Kurzcodes** (`KOPPELZEICHEN`, 4096 Codes) statt
   aus 64 Wörtern (ersetzt Abschnitt 4 Punkt 4). Die Bilder gibt es schon gezeichnet und kindgerecht, ein Kind tippt sie auf
   einer Seite. 4096 reichen, weil ein Raum nur bis zu 10 Minuten auf seinen Gast wartet, ein
   Code nur einmal einen Gast nimmt und Fehlversuche begrenzt sind (10 je IP in 10 Minuten, 200
   aller IPs zusammen). Mehr Bilder (32) oder vier Zeichen lassen sich ohne neues Protokoll
   nachziehen (`RAUM_ZEICHEN`, `RAUM_LAENGE`).
2. **Keine Pause online.** Wer anhalten will, geht zurück zur Levelwahl.
3. **Die Wörter der Emotes:** „Hierher!“, „Super!“, „Warte!“.
4. **Ohne Laufzeitmessung D = 4.** Der Gastgeber misst fünfmal; wählt er schneller ein Level,
   gilt die Voreinstellung.
5. **Die Aufzeichnung des Gastgebers gilt.** Nach einer Neu-Synchronisation stehen in der des
   Gasts bis zum geladenen Bild seine eigenen, abweichenden Summen.
6. **Playwright** kommt noch nicht dazu. `werkzeug/fern-pruefen.mjs` nimmt zwei Chrome über CDP
   (`mess-chrome.mjs`); dass Firefox und WebKit dasselbe rechnen, zeigt Befund C1. Mit Playwright
   ließe sich einer der beiden Browser durch Firefox oder WebKit ersetzen.
7. **`fern-pruefen.mjs` läuft nicht in der CI**, nur lokal: Es braucht einen Spielserver, der mit
   `VITE_TREFF_DIENST` gebaut ist, und der Job „oberflaeche“ prüft gerade den Bau ohne. In der CI
   laufen die Prüfungen ohne Browser (`fern-logik-pruefen.mjs`, `treff-pruefen.mjs`, Job „bauen“).

### Prüfungen

| Werkzeug | was es zeigt |
|---|---|
| `werkzeug/fern-logik-pruefen.mjs` | ohne Browser, in der CI: Nachrichten und Grenzen, D, zwei Sitzungen bei 0, 80 und 200 ms mit Schwankung und Stau, erzwungene Abweichung, Abriss mit Wiederkommen, langer Abriss (allein weiter), drei Abweichungen beenden, anderer Bau, Wünsche, Emotes; jede Aufzeichnung nachgespielt |
| `werkzeug/treff-pruefen.mjs` | ohne Browser, in der CI: Räume, zwei Plätze, Weiterreichen, Fehlversuche, Wiederkommen mit Schlüssel, Fristen mit vorgestellter Uhr, Ratengrenze, Größe, Herkunft, `/gesund`, `SIGTERM`, keine IP in der Ausgabe |
| `werkzeug/fern-pruefen.mjs` | zwei kopflose Chrome, lokaler Treff, je Browser ein Störer (Laufzeit, Schwankung, Stau, Abriss): Schleuse bitgleich zu `probe/schleuse-zuzweit.json` (5532 Bilder, `5503f588`), Koop-Probe bei 200 ms, mit Abweichung und mit Abriss bitgleich zu `probe/koop-probe-zuzweit.json`, der Bestweg von „probe“ online geschafft und von einem frischen Spiel aus der Aufzeichnung nachgespielt, Gast geht und der Gastgeber spielt allein weiter |

## Offene Fragen

Die Fragen 1 bis 7 hat der Betreiber am 25.12.2026 entschieden (oben). Offen bleiben 8 und 9:

1. *(Entschieden, siehe „Umsetzung“.)* **Feste Zeichen statt Chat?** Etwa „Daumen hoch“, „Hier!“ oder „Warte“ als Bild. Oder gar
   nichts?
2. *(Entschieden, siehe „Umsetzung“.)* **Wiederverbinden:** Darf ein Kind nach einem kurzen Abriss (bis 20 Sekunden) mit einem
   Platz-Schlüssel zurück in denselben Raum? Oder endet es sofort?
3. *(Entschieden, siehe „Umsetzung“.)* **Nach einem Abbruch:** Endet das Level für beide, oder spielt der Verbliebene allein weiter?
   Allein weiter geht in einem Koop-Level nicht.
4. *(Entschieden, siehe „Umsetzung“.)* **Raumcode:** drei aus 64 Bildwörtern oder vier aus den 16 Bildzeichen des Kurzcodes (65 536)?
5. *(Entschieden, siehe „Umsetzung“.)* **Eine Online-Bestenliste** für Koop-Zeiten, wenn die lokale kommt?
6. *(Entschieden, siehe „Umsetzung“.)* **Playwright als Entwicklungsabhängigkeit** für C5, damit die CI auch WebKit prüft?
7. *(Entschieden, siehe „Umsetzung“.)* **`body.angle` aus dem Spielstand nehmen?** Die Rechnung ändert sich dadurch nicht, aber
   `spielstand.ts` ist spielnah.
8. **Safari auf echtem Gerät** (iPad, Mac mit Apple-Chip) einmal messen. Wer hat eins?
9. **Rechtsklärung:** derselbe Weg wie beim Abgleich (0052)? Gibt es eine gemeinsame
   Datenschutzerklärung für beide Dienste?

## Nachtrag 25.12.2026: C6 ausgeliefert

Stufe C6 ist als Proof of Concept umgesetzt ([0064](0064-online-funktionen-als-poc-im-betrieb.md)):
Der Treff läuft auf dem Server des Betreibers hinter der Kante, unter
`wss://api.fehntjer-woelfe.de/treff` — unter dem Host des Dienstes, ohne eigenen DNS-Eintrag. Er
nimmt nur Verbindungen mit der Herkunft `https://games.fehntjer-woelfe.de` an; eine fremde
Herkunft bekommt beim Handshake 403. Das ausgelieferte Spiel ist mit `VITE_TREFF_DIENST` gebaut,
die CSP erlaubt `wss://api.fehntjer-woelfe.de`. Der Schalter hinter der Elternschranke steht
zuerst auf Aus. Offen aus der Zeile C6: Überwachung von außen, Datenschutzerklärung (Frage 9).
