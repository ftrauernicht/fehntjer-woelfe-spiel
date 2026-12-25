# Bestenliste: Läufe auf dem Dienst nachspielen – Browser oder Node?

Stand 25.12.2026. Grundlage für [ADR 0060](../decisions/0060-weltweite-bestenliste.md).

Die weltweite Bestenliste trägt nur ein, was der Dienst selbst nachgerechnet hat. Das Gerät
schickt Startzustand und Eingaben, der Dienst spielt den Lauf nach und übernimmt Pokal, Bälle
und Zeit aus dem Nachspielen. Dafür muss das Nachspielen auf dem Server **bitgleich** zum
Browser des Kindes rechnen. Zwei Wege wurden gebaut und gemessen.

## Die Prüfseite

Beide Wege laden dieselbe Seite: `src/pruefen.html` mit `src/pruefen.ts`, gebaut mit
`npx vite build --mode pruefen` nach `ausgabe/pruefen/` (eine JS-Datei, Bilder mit
Fingerabdruck). Sie startet Phaser ohne Menü, legt je Lauf die Spielszene für Level und
Spielerzahl an und ruft `SzeneProbe.laufAbspielen` – denselben Ablauf (`abspielen` in
`src/spiel/bot-folge.ts`) wie Bestweg, Folge und Mitschnitt. Gezeichnet wird nicht:
`scene.render` und die Vor-/Nachbereitung des Zeichners sind leer.

Stolperstein beim Abschalten des Zeichnens: Phasers `SceneManager.isProcessing` wird nur in
`render()` zurückgesetzt. Ersetzt man `render` durch eine leere Funktion, landet jedes spätere
`scene.add` für immer in der Warteschlange. Abhilfe: `render = () => { isProcessing = false; }`.

## Weg 1: kopfloses Chromium

Chrome 159 mit `--headless=new`, gesteuert über das DevTools-Protokoll (`server/pruefer/chromium.mjs`,
ohne Puppeteer). Gemessen unter Windows 11, je Lauf dreimal hintereinander in derselben Seite:

| Lauf | Bilder | Ergebnis | Endprüfsumme | ms (1./2./3.) |
|---|---|---|---|---|
| probe / Durchkommer | 4423 | geschafft, Bronze, 11 Bälle | d943395d | 2630 / 1897 / 1888 |
| probe / Sammler | 5501 | geschafft, Platin, 43 | eb5dba4c | 2242 / 2167 / 2036 |
| wieke / Durchkommer | 3478 | geschafft, Bronze, 8 | 163fe7ff | 1646 / 1455 / 1476 |
| wieke / Sammler | 5541 | geschafft, Platin, 39 | 1425641e | 2186 / 2175 / 2163 |
| dorf / Durchkommer | 4012 | geschafft, Bronze, 8 | 9513945b | 2213 / 2074 / 1844 |
| dorf / Sammler | 6552 | geschafft, Platin, 49 | 148c904b | 2780 / 3003 / 2885 |
| gallimarkt / Durchkommer | 3581 | geschafft, Bronze, 13 | d590acc3 | 2234 / 1636 / 1694 |
| gallimarkt / Sammler | 7307 | geschafft, Platin, 50 | 9b56801f | 3310 / 3314 / 3170 |
| hafen / Durchkommer | 4059 | geschafft, Bronze, 10 | f1163926 | 2461 / 1727 / 1693 |
| meer / Durchkommer | 3821 | geschafft, Bronze, 10 | 2163f50e | 2037 / 1625 / 1632 |
| meer / Sammler | 5736 | geschafft, Platin, 46 | 2e0cf235 | 2295 / 2301 / 2308 |
| schleuse / zu zweit | 5532 | geschafft, Silber, 28 | 5503f588 | 2442 / 2351 / 2241 |

Die Endprüfsummen sind dieselben wie die der Bestwege im Spiel. (hafen/Sammler hat im Archiv
keinen Zielweg und fehlt darum.) Das sind 0,3 bis 0,6 ms je Bild; der längste erlaubte Lauf
(130 000 Bilder) bräuchte rund 60 bis 80 s. Speicher: JS-Heap der Seite nach drei Läufen 55 MB;
alle Chromium-Prozesse zusammen nach dem Laden 0,8 GB und bis 1,3 GB (Windows, Summe der
Arbeitssätze – gemeinsam genutzter Speicher zählt dabei mehrfach).

## Weg 2: Node mit Phaser HEADLESS und jsdom

Phaser kennt `type: Phaser.HEADLESS`, braucht aber trotzdem `window`, `document`, `Image`,
Canvas und XHR. Für den Versuch (Node 25, jsdom 26 außerhalb des Repos):

- jsdom mit `pretendToBeVisual`, alle Eigenschaften von `window` nach `globalThis` kopiert
  (auch `MutationObserver` – Vites Modulvorlade-Hilfe braucht ihn schon beim Import);
- ein eigenes `Image`, das Breite und Höhe aus dem PNG- bzw. WebP-Kopf liest (jsdom lädt
  ohne das Paket `canvas` keine Bilder);
- ein Schein-2D-Kontext für Canvas (`getImageData` liefert Nullen);
- `loader.imageLoadType: "HTMLImageElement"` und ein Flicken an `TextureSource.update`:
  Phaser 4.3 fragt dort `renderer.gl`, obwohl es ohne Zeichner keinen gibt;
- die logischen Dateinamen (`wolf.png`) auf die gebauten mit Fingerabdruck umgeleitet.

Ergebnis: **alle zwölf Läufe bitgleich zu Chromium**, Endprüfsumme und jede
Zwischenprüfsumme (alle 60 Bilder), dazu Ergebnis, Bilder, Pokal und Bälle. Zeiten
1,8 bis 4,1 s je Lauf, also gleich schnell oder etwas langsamer als Chromium.

Dazu vier Läufe im **Takt eines Menschen** (Bildlängen je Bild gespeichert): zitternde
Bildlängen mit Rucklern (probe), 120 Hz (meer), zu zweit mit 80-ms-Rucklern (schleuse),
genau 1/60 s (wieke). Auch hier stimmen Zwischenprüfsummen, Endprüfsumme und Spieluhr
zwischen Chromium und Node überein.

Speicher: Während eines Laufs wächst der JS-Heap in Node auf bis zu 860 MB (wieke/Sammler)
und fällt danach auf 45 MB zurück; über zwölf Läufe stieg der Prozess auf 2,7 GB. Mit
`--max-old-space-size=600` brach Node beim vierten Lauf ab („heap out of memory“). Woher das
Wachstum kommt, ist nicht untersucht – in Chromium bleibt der Heap bei 55 MB.

## Ein Fehler, den erst der Vergleich fand

Beim ersten Vergleich der menschlichen Läufe stimmten Endprüfsumme und Zwischenprüfsummen,
aber nicht die Spieluhr – und das je Umgebung verschieden. Ursache: `laufAbspielen` las
Uhr, Pokal und Bälle **nach** dem Ende des Messlaufs ab. Das Wecken der Browserschleife
rechnet aber sofort ein Bild mit der Uhr des Rechners (`beiZelle` in `bot-folge.ts`). Seitdem
wird innerhalb des Messlaufs abgelesen, solange die Schleife noch schläft.

## Was das Mitschreiben im Spiel betrifft

`werkzeug/bestenliste-spiel-pruefen.mjs` spielt im echten Spiel (ohne `?level=`) 1500 Bilder
mit unregelmäßigen Bildlängen und Tasten, greift das Laufbuch mitten im Lauf ab und spielt es
auf der Prüfseite nach: gleicher Zustand. Ein ganzer Lauf mit den Tasten des gelernten Wegs
im Takt 1/60 s kommt durchs Tor, wird abgelegt, eingereicht, nachgespielt und eingetragen.

Zwei Fallen beim Steuern des Spiels von außen:

- Phaser legt die Tasten in `create()` neu an. Wer `addKey` **vor** einem Neustart ruft, setzt
  danach `isDown` an toten Objekten – der Wolf rührt sich nicht.
- Ein Neustart lädt asynchron. `game.step` von Hand direkt nach `scene.restart()` zeichnet eine
  halb abgebaute Szene. Abhilfe im Entwicklungsbau: `globalThis.__nachCreate` wird am Ende von
  `create()` gerufen; dort die Schleife schlafen legen, dann von Hand rechnen.

## Entscheidung

Nachgespielt wird in **kopflosem Chromium** in einem eigenen Arbeiter
(`server/pruefer/arbeiter.mjs`, Container-Vorlage `deploy/pruefer.Dockerfile`):

- Es rechnet die Engine, in der die meisten Kinder spielen, ohne Nachbau von DOM, Bild und
  Canvas. Dass Chrome unter Windows und Linux gleich rechnet, zeigt die CI seit
  [ADR 0050](../decisions/0050-gleich-rechnen-korrekt-gerundet.md) bei jedem Bestweg.
- Der Node-Weg hängt an fünf selbstgebauten Nachbildungen und einem Flicken in Phaser. Jede
  Phaser- oder Vite-Fassung kann ihn still brechen, und er prüft nicht, was ausgeliefert wird.
  Dazu käme jsdom als neue Abhängigkeit.
- Der Speicherbedarf in Node ist während eines Laufs viel größer.

Der Node-Weg bleibt als gemessene Möglichkeit festgehalten: Er rechnet bitgleich, wäre also
ein Ausweg, wenn ein Browser im Betrieb nicht ginge.
