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
