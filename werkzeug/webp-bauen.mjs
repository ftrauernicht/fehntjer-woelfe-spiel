#!/usr/bin/env node
/**
 * DIE UEBRIGEN BILDER ALS WEBP (ADR 0056) - verlustfrei, Bildpunkt fuer Bildpunkt.
 *
 * Hintergrund, Zier, Faerbekarten und Kopf-Artikel entstehen in eigenen
 * Werkzeugen (kunst/*-kulisse.mjs, kunst/hintergrund.mjs, fanshop-atlas.mjs)
 * als PNG. Statt jedes davon anzufassen, macht dieser Schritt am Ende von
 * `npm run kulisse` und `npm run atlas` aus jedem PNG in ausgabe/atlas/ ein
 * WebP daneben. Das Spiel fragt weiter nach "x.png"; ausgeliefert wird x.webp
 * (src/spiel/dateien.ts). Nicht umgewandelt:
 *
 *   wolf.png, kulisse.png   die ganzen Blaetter fuer die Werkzeuge; ausgeliefert
 *                           werden wolf.webp und die Kulissenpakete
 *   symbol-*.png            Startsymbole: Browser und Manifest wollen PNG
 *
 * Neu gerechnet wird nur, was neuer ist als sein WebP.
 */
import { readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { NICHT_UMWANDELN, verlustfrei } from "./auslieferung-bilder.mjs";

const ZIEL = fileURLToPath(new URL("../ausgabe/atlas/", import.meta.url));

const alt = (d) => { try { return statSync(ZIEL + d).mtimeMs; } catch { return -1; } };
let neu = 0, vorher = 0, nachher = 0, alle = 0;
for (const d of readdirSync(ZIEL).filter((d) => d.endsWith(".png") && !NICHT_UMWANDELN(d))) {
  const w = d.replace(/\.png$/, ".webp");
  alle++;
  if (alt(w) < alt(d)) { await verlustfrei(ZIEL + d, ZIEL + w); neu++; }
  vorher += statSync(ZIEL + d).size; nachher += statSync(ZIEL + w).size;
}
console.log(`webp: ${alle} Bilder (${neu} neu), PNG ${(vorher / 1024).toFixed(0)} KB -> WebP ${(nachher / 1024).toFixed(0)} KB, verlustfrei`);
