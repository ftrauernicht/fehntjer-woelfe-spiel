# 0056 — Laden: sofort eine Anzeige, Kulisse in Paketen, WebP, Fingerabdruck im Namen

- **Status:** Angenommen
- **Datum:** 2026-12-24
- **Ergänzt:** [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) (Auslieferung, Zwischenspeicher im
  Caddyfile)
- **Betrifft:** `src/index.html`, `src/spiel/laden.ts`, `src/spiel/ladeanzeige.ts`,
  `src/spiel/dateien.ts`, die Szenen (`preload`), `kunst/kulisse-pakete.mjs`,
  `kunst/atlas-raster.mjs`, `werkzeug/kulisse-bauen.mjs`, `werkzeug/atlas.mjs`,
  `werkzeug/auslieferung-*.mjs`, `werkzeug/webp-bauen.mjs`, `vite.config.ts`, `deploy/Caddyfile`
- **Messwerte und Fundstellen:** [`wissen/2026-12-24-ladezeit.md`](../wissen/2026-12-24-ladezeit.md)

## Kontext

Bevor das Menü erschien, lud das Spiel **16,8 MB**: den ganzen Kulissen-Atlas (`kulisse.png`,
12 MB, 111 Teile) und den ganzen Wolf (`wolf.png`, 4,5 MB, 384 Bilder). Die Seite zeigte dabei
nur Himmelblau. Gemessen mit `werkzeug/ladezeit-pruefen.mjs` (kopfloses Chrome mit gedrosseltem
Netz): Bei Fast 4G (9 Mbit/s) kam das Menü nach **17,6–18,3 s**, bei Slow 4G (1,6 Mbit/s) nach
**94 s**. Bis dahin sah man nichts, was nach einem Spiel aussah.

Das Menü zeigt davon 15 Kulissenteile und drei Wolfsbilder. Ein Level braucht ein Drittel der
Kulisse. Fünf der 17 Animationen (fragen, uhr, strecken, fuss-wippen, umsehen) spielt keine Szene.

## Entscheidung

1. **Sofort sichtbar:** `index.html` bringt eine Ladeanzeige in reinem HTML/CSS mit
   (Vereinsrot, Titel, Balken). Der Balken folgt den **geladenen Bytes** (Größen aus dem Bau),
   nicht der Zahl der Dateien. Bei einem Fehler erscheint „Noch mal versuchen“. Kein Bild
   der Figur: Der Wolf erscheint erst, wenn der Atlas da ist.
2. **Nur laden, was gebraucht wird.**
   - Der Kulissen-Atlas wird in **Pakete** gebaut (`kunst/kulisse-pakete.mjs`): `menue` (von Hand
     geführt), je Level eines (Teile, die nur `logik/level-<name>.ts` nennt), `gemein` (mehrere
     Level oder nur Code, auch dorf/markt/hafen, die für jedes Level mit passenden Daten laufen)
     und `vorrat` (keine Datei unter `src/` nennt sie; gebaut, nicht ausgeliefert). Im Spiel
     werden die Pakete wieder zu **einer** Textur `kulisse` mit mehreren Seiten zusammengeführt,
     der Spielcode merkt nichts davon.
   - Das Menü lädt `wolf-titel` (drei Bilder, 512 × 512, 44 KB) statt des ganzen Wolfs, das Level
     und der Fanshop den Wolf.
   - Die fünf ungespielten Animationen fliegen aus dem Atlas (384 → 180 Bilder).
   - Nach dem Menü und beim Levelstart holt das Spiel **das nächste Level** leise vor
     (`fetch` mit `priority: "low"`, nacheinander, nicht bei `saveData`).
3. **Kleiner:** ausgeliefert wird **WebP**. Wolf, Fanshop-Karten und Hintergründe sind
   **verlustfrei** (beim Wolf bitgleich bis unter Alpha 0, der Fanshop färbt daraus um), die
   Kulisse mit **Qualität 90**. Gebaut wird weiter PNG, das lesen die Werkzeuge.
   `werkzeug/bilder-vergleichen.mjs` prüft beides. Safari kann WebP seit Version 14 (2020).
   Alle Texturen bleiben ≤ 4096 px.
4. **Zwischenspeicher:** Ein Vite-Plugin (`werkzeug/auslieferung-vite.mjs`) gibt jede Datei aus
   `ausgabe/atlas` unter `assets/<name>-<sha256>.<ext>` aus. Das Spiel bekommt die Adressen aus
   `virtual:dateien`, und `dateien.ts` setzt sie für jeden Phaser-Ladeaufruf ein. Damit fällt alles
   unter die bestehende Regel `assets/* → immutable` im Caddyfile. Ein zweiter Besuch fragt gar
   nicht mehr nach. Nur `index.html`, Manifest und App-Symbole bleiben ohne Hash (no-cache, ETag).
   JSON komprimiert Caddy schon (`encode zstd gzip`, live nachgesehen).

## Ergebnis

| Fast 4G (9 Mbit/s, 60 ms), Median aus drei Läufen | vorher | nachher |
|---|---|---|
| erste Anzeige | 18,2 s (das Menü selbst) | **0,18 s** (Ladeanzeige) |
| Menü bedienbar | 18,2 s, 16,8 MB | **1,5 s, 0,74 MB** |
| Level 1 direkt | 17,8 s, 16,8 MB | **4,0 s, 3,05 MB** |
| zweiter Besuch | 0,8–1,1 s (48 × 304) | **0,3 s** (nichts übers Netz) |

Slow 4G: erste Anzeige 0,5 s, Menü 94 s → 5,0 s, Level 1 100 s → 17,3 s. Die Live-Seite
(Stand vor dieser Änderung) maß sich wie der alte Bau: Menü nach 18,2 s, 16,8 MB. Einzelheiten und die Messmethode stehen im
Wissensblatt.

## Verworfene Alternativen

- **Eine Boot-Szene in Phaser statt HTML:** Sie erscheint erst, wenn das Spiel-JavaScript
  (500 KB gzip) geladen und ausgeführt ist. Vorher kam der erste Canvas bei Fast 4G nach 0,9 s,
  das HTML steht nach 0,2 s da.
- **Kulisse stärker verlustbehaftet (q 85: 1,1 MB statt 1,3 MB für den ganzen Atlas):** spart
  0,2 MB. Bei 90 ist auch vergrößert kein Unterschied zu sehen, darunter wurde nicht weiter gesucht.
- **Kulisse verlustfrei (WebP 6,2 MB):** Die Hälfte von PNG, aber immer noch das Fünffache von q 90.
- **Wolf verlustbehaftet oder als AVIF:** Die Figur muss pixelgleich bleiben. AVIF kann Safari
  erst ab 16 und wurde nicht gemessen.
- **Pakete aus Laufzeitmessung statt Quelltext:** Ein Level zeigt beim Aufbau nicht alles (Fuchs,
  Keiler, Wagen kommen später). Die Quelltext-Regel nimmt im Zweifel „gemein“.
  `werkzeug/pakete-pruefen.mjs` und der Stolperdraht im Entwicklungsbau (`kulisseFehlt`, auch im
  Bestweg) melden, wenn doch etwas fehlt.
- **Service Worker:** löst das erste Laden nicht und bringt eine eigene Fehlerklasse
  (veraltete Stände). Offline zuerst ([0004](0004-offline-zuerst-backend-spaeter.md)) bleibt
  davon unberührt.

## Konsequenzen

- Ein Level ist beim ersten Besuch bei Fast 4G nach 4 s spielbar. Das größte Stück ist jetzt
  der Wolf (1,7 MB, verlustfrei), dann die Kulisse `gemein` (0,6 MB) und das JavaScript (0,5 MB).
- `npm run atlas` und `npm run kulisse` schreiben zusätzlich die WebP-Fassungen und die Pakete
  (`werkzeug/webp-bauen.mjs`). `kulisse.png` und `wolf.png` bleiben Werkzeugblätter und werden
  nicht ausgeliefert.
- Ein neuer direkter `load.image("x.png")` bekommt seine WebP-Adresse von selbst. Ein neues
  Kulissenteil landet automatisch im richtigen Paket. Fehlt es doch, sagt es der
  Entwicklungsbau laut.
- `werkzeug/auslieferung-pruefen.mjs` prüft jetzt Atlas mit Fingerabdruck, immutable, WebP und
  dass `kulisse.png`/`wolf.png` fehlen.

## Nachtrag vom 30.12.2026 — kein stummes Hängen nach „100 %“

**Anlass.** Auf einem älteren Android-Tablet (LineageOS, Browser Jelly auf der Android System
WebView, 2 GB) blieb die Ladeanzeige nach einem Update bei „100 %“ stehen, auch nach dem Löschen der
Websitedaten. In Firefox am PC und auf einem neuen Android-Handy lief derselbe Stand. Was dort
scheiterte, ließ sich nicht ablesen: „100 %“ heißt, dass die Dateien der ersten Szene geladen sind.
Wirft danach deren `create()`, kommt das Ereignis nie, bei dem die Anzeige verschwindet, und einen
Fehlerweg gab es nur für Dateien, die nicht ankamen. Dazu ist „100 %“ gerundet: Eine kleine Datei
kann noch fehlen, und eine hängende Anfrage hatte keine Zeitgrenze.

**Entscheidung.**

1. `src/spiel/start-wache.ts` ist der erste Import in `haupt.ts` und kommt ohne Phaser aus. Ein
   ungefangener Fehler aus dem eigenen Code (geworfen dort oder durch ihn hindurch, am Stapel
   erkannt), solange `data-spiel="laedt"` gilt, zeigt sofort den Fehlerzustand der Ladeanzeige.
   Phaser ruft `create()` aus dem Ladeereignis heraus auf, ein Fehler dort landet also hier.
   Abgelehnte Promises und Fehler fremder Skripte werden nur gemerkt: Im Hintergrund darf etwas
   scheitern, ohne dass das Spiel kaputt ist. Kommt die Szene trotz eines Fehlers, geht der
   Hinweis wieder.
2. Zeitgrenzen in `ladeanzeige.ts`, je Szene: 15 s ab 99 % (gerundet steht dort schon „100 %“)
   oder ab dem Ende des Ladens ohne aufgebaute Szene, 60 s ohne ein neues Byte. Kommt die Szene danach doch noch, geht der
   Hinweis wieder: Ein langsames Gerät soll keinen Fehler über einem laufenden Spiel stehen haben.
3. Text „Das Spiel ist hängen geblieben.“, Knopf „Noch mal versuchen“, darunter klein der
   Fehlercode: erste Zeile der Meldung (ohne Adressen und Pfade, gekürzt), Datei und Stelle im
   gebauten Code, Szene, Zeichenweg (WebGL1/2 mit `MAX_TEXTURE_SIZE`, oder Canvas, verlorener
   Kontext), `navigator.deviceMemory`, Browser mit Hauptversion (und `wv` für die WebView), Stand
   des Baus. Nichts davon ist persönlich. Derselbe Text steht als `data-startfehler` an `<html>`.
4. „Noch mal versuchen“ nach so einem Fehler löscht online die Zwischenspeicher `fw-*` des Service
   Workers und meldet ihn ab, dann lädt es neu. Profile und Spielstand im localStorage bleiben
   unangetastet. Offline oder nach einem Ladefehler (Netz) lädt der Knopf nur neu, wie bisher.
5. Geht der WebGL-Kontext verloren (wenig Grafikspeicher) und kommt binnen 3 s nicht zurück, zeigt
   die Ladeanzeige denselben Fehlerzustand mit „WebGL-Kontext verloren“, auch mitten im Spiel: Das
   Bild stünde sonst still, ohne dass etwas wirft. Kommt er zurück, geht der Hinweis wieder.

**Geprüft.** `werkzeug/app-pruefen.mjs`, Teil 5, im gebauten Stand: ein erzwungener Absturz in
`create()` nach 100 % zeigt den Fehlerzustand mit Code, „Noch mal versuchen“ startet bis ins Menü,
der Spielstand bleibt; eine hängende kleine Datei des Menüs löst nach 15 s die Zeitgrenze aus, und
als sie doch noch kommt, startet das Spiel und der Hinweis ist weg; ein verlorener WebGL-Kontext
(`WEBGL_lose_context`) zeigt nach 3 s den Fehlerzustand, ein zurückgegebener nimmt ihn wieder weg.
In der CI zeichnet Chrome ohne Grafikkarte mit Canvas, dort entfällt dieser Schritt.

**Verworfen.** Den Fehlercode an einen Server schicken: Das Spiel sendet ohne „Online“ nichts
([0004](0004-offline-zuerst-backend-spaeter.md)), und Eltern können die Zeile ablesen. Die ganze
Fehlermeldung samt Stapel zeigen: zu lang für den Schirm, und Pfade gehören nicht vor ein Kind.
*Geändert durch [0088](0088-fehlerberichte.md):* Der Fehler geht jetzt als Fehlerbericht ohne
Personenbezug an den eigenen Dienst, mit eigenem Schalter, auch wenn „Online“ aus ist.

## Nachtrag vom 30.12.2026 — das Vorausholen schreibt jede Lade-Methode mit

**Anlass.** Der Fehlercode aus dem vorigen Nachtrag nannte die Ursache des Hängens:
`e.load.addFile is not a function`. Das Vorausholen (`vorholen` in `laden.ts`) gibt der
preload-Arbeit der nächsten Szene einen Mitschreiber, der nur `atlas`, `image` und `json` kannte;
die Farbkarten eines eigenen Looks laden über `addFile` ([0085](0085-fanshop-vorschau-in-scheiben.md)).
Das Menü warf so im gebauten Spiel bei jedem Profil mit eigenem Look. Im Entwicklungsserver lief
das Vorausholen gar nicht, darum sah es keine Prüfung.

**Entscheidung.** Die Weiche in `karteLaden` (bei einem Lader ohne `addFile` geht es über
`load.image`) und `try`/`catch` um den Bedarf kamen als eigene Korrektur. Dazu:

1. Der Mitschreiber ist ein `Proxy`: Jede Lade-Methode schreibt ihre Zeichenketten mit, auch aus
   Listen und Konfigurationen. Was keine Datei des Spiels ist, fällt beim Abgleich mit dem
   Verzeichnis heraus. `addFile` fehlt mit Absicht, eine eigene Dateiart braucht einen echten Lader.
2. Der Bedarf läuft auch im Entwicklungsserver, und ein Fehler darin wirft dort laut. Nur das Holen
   selbst bleibt dem Bau, weil es dort Fingerabdrücke und `immutable` gibt. Im Bau wird bei einem
   Fehler nur das Vorausholen übersprungen.
3. `werkzeug/app-pruefen.mjs`, Teil 6, startet im gebauten Spiel ein Profil mit eigenem Fell, Augen
   und Muster: Das Menü muss kommen, ohne Startfehler, und die drei Farbkarten müssen angefragt sein.
   Ohne die Korrektur ist die Prüfung rot, mit dem Fehlercode vom Tablet.

Hintergrund und was dabei verworfen wurde (ein Mischstand im Service Worker):
[`wissen/2026-12-30-start-haengt-nur-im-bau.md`](../wissen/2026-12-30-start-haengt-nur-im-bau.md).
