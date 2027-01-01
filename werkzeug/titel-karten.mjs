#!/usr/bin/env node
/**
 * DIE FAERBEKARTEN FUER DEN KLEINEN WOLF DES MENUES (ADR 0100).
 *
 * Bereichs-, Augen- und Musterkarten (werkzeug/fanshop-atlas.mjs) liegen
 * Bildpunkt fuer Bildpunkt auf dem grossen Atlas "wolf" (gut 4000 Punkte
 * breit). Menue, Levelauswahl und Bestenliste zeigen aber nur die drei
 * Standbilder aus "wolf-titel" (512 x 512, werkzeug/atlas.mjs) - und sollen
 * jeden Profil-Wolf in seinem Look zeigen, ohne den grossen Atlas und die
 * grossen Karten zu laden.
 *
 * Darum schneidet dieser Schritt aus jeder Karte genau die Bilder heraus, die
 * in wolf-titel stehen, und legt sie an dieselbe Stelle wie dort:
 *
 *   wolf-titel-bereiche.png, wolf-titel-augen.png, wolf-titel-muster-<name>.png
 *
 * Dieselben Bildpunkte wie die grosse Karte, nur weniger davon. Die Luecken
 * zwischen den Bildern sind schwarz: "kein Bereich". Ohne Farbtafel gespeichert,
 * damit kein Wert verrutscht; bei 512 x 512 kostet das kaum etwas.
 *
 * Laeuft in `npm run atlas` nach fanshop-atlas.mjs. Neu geschnitten wird nur,
 * wenn eine Quelle neuer ist als das Ergebnis.
 */
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const sharp = createRequire(import.meta.url)("sharp");
const ZIEL = fileURLToPath(new URL("../ausgabe/atlas/", import.meta.url));
const json = (d) => JSON.parse(readFileSync(ZIEL + d, "utf8"));
const zeit = (d) => { try { return statSync(ZIEL + d).mtimeMs; } catch { return -1; } };

const gross = json("wolf.json").frames, titel = json("wolf-titel.json");
const aus = json("wolf-ausstattung.json");
const karten = [["wolf-bereiche.png", "wolf-titel-bereiche.png"], ["wolf-augen.png", "wolf-titel-augen.png"],
  ...Object.keys(aus.muster).map((m) => [`wolf-muster-${m}.png`, `wolf-titel-muster-${m}.png`])];
const { w: breite, h: hoehe } = titel.meta.size;

let neu = 0;
for (const [quelle, ziel] of karten) {
  const vorher = Math.max(zeit(quelle), zeit("wolf-titel.json"), zeit("wolf.json"), statSync(fileURLToPath(import.meta.url)).mtimeMs);
  if (zeit(ziel) > vorher) continue;
  const stuecke = [];
  for (const [name, f] of Object.entries(titel.frames)) {
    const g = gross[name]?.frame;
    if (!g || g.w !== f.frame.w || g.h !== f.frame.h) throw new Error(`${name}: im grossen Atlas fehlt das Bild oder hat eine andere Groesse`);
    stuecke.push({ input: await sharp(ZIEL + quelle).extract({ left: g.x, top: g.y, width: g.w, height: g.h }).removeAlpha().toBuffer(),
                   left: f.frame.x, top: f.frame.y });
  }
  await sharp({ create: { width: breite, height: hoehe, channels: 3, background: { r: 0, g: 0, b: 0 } } })
    .composite(stuecke).png({ compressionLevel: 9 }).toFile(ZIEL + ziel);
  neu++;
}
console.log(`titel-karten: ${karten.length} Karten fuer wolf-titel (${neu} neu)`);
