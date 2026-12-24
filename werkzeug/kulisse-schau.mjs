/**
 * KULISSE IM MASSSTAB ANSEHEN.
 *
 * Die eine Frage, die ein Standbild eines Teils nicht beantwortet: Ist es im
 * Spiel richtig GROSS? Ein Tor, das dem Wolf bis zur Schulter reicht, ist
 * kein Tor. Ein Buschel Gras, das ihm ueber den Kopf waechst, auch nicht.
 *
 * Also alles nebeneinander auf einer Bodenlinie, im Kachelraster, mit dem
 * Wolf dazwischen - so wie es im Spiel stuende. Dieselbe Idee wie die
 * Animations-Schau (ADR 0011): Beurteilt wird im richtigen Medium.
 *
 *   node werkzeug/kulisse-schau.mjs
 *   dann ausgabe/kulisse-schau.html im Browser
 */
import { mkdir, readdir, writeFile, copyFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { HOEHE_IN_KACHELN, TEILE } from "../kunst/vorlage/regeln-kulisse.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ORT = new URL("..", import.meta.url);
const pfad = (u) => decodeURIComponent(u.pathname).replace(/^\/([A-Za-z]:)/, "$1");
const TEILEORT = new URL("kunst/kulisse-teile/", ORT);
const ZIEL = new URL("ausgabe/kulisse/", ORT);
const KACHEL = 48;

await mkdir(pfad(ZIEL), { recursive: true });

// Der Wolf als Massstab - aus dem Atlas, also genau so gross wie im Spiel.
const atlas = JSON.parse(await (await import("node:fs/promises"))
  .readFile(pfad(new URL("ausgabe/atlas/wolf-animationen.json", ORT)), "utf8"));
const rahmen = JSON.parse(await (await import("node:fs/promises"))
  .readFile(pfad(new URL("ausgabe/atlas/wolf.json", ORT)), "utf8"));
const f = rahmen.frames["idle-00"].frame;
await sharp(pfad(new URL("ausgabe/atlas/wolf.png", ORT)))
  .extract({ left: f.x, top: f.y, width: f.w, height: f.h })
  .png().toFile(pfad(new URL("wolf.png", ZIEL)));
const wolfB = Math.round(f.w / atlas.zoom), wolfH = Math.round(f.h / atlas.zoom);
/** Wie weit die Sohle ueber der Bildunterkante liegt - der Wolf muss auf der
 *  Bodenlinie stehen, nicht mit der Bildkante darauf. */
const wolfUnten = Math.round((1 - atlas.anker.y) * wolfH);

const reihenfolge = Object.values(TEILE).flat();
const vorhanden = new Set((await readdir(pfad(TEILEORT))).map(d => d.replace(/\.png$/, "")));
const stuecke = [];
for (const name of reihenfolge) {
  if (!vorhanden.has(name)) continue;
  await copyFile(pfad(new URL(`${name}.png`, TEILEORT)), pfad(new URL(`${name}.png`, ZIEL)));
  const m = await sharp(pfad(new URL(`${name}.png`, TEILEORT))).metadata();
  const kacheln = HOEHE_IN_KACHELN[name] ?? 1;
  const h = Math.round(kacheln * KACHEL);
  stuecke.push({ name, kacheln, h, b: Math.round(m.width * h / m.height), roh: `${m.width}x${m.height}` });
}

const karten = stuecke.map(s => `
  <figure>
    <div class="bank"><img src="${s.name}.png" style="width:${s.b}px;height:${s.h}px"></div>
    <figcaption><b>${s.name}</b><br>${s.kacheln} Kachel${s.kacheln === 1 ? "" : "n"}
      · ${s.b}&times;${s.h} px <span class=roh>(Vorlage ${s.roh})</span></figcaption>
  </figure>`).join("");

const reihe = stuecke.map(s =>
  `<img src="${s.name}.png" style="width:${s.b}px;height:${s.h}px" title="${s.name}">`).join("");

await writeFile(pfad(new URL("../kulisse-schau.html", ZIEL)), `<!doctype html>
<meta charset="utf-8"><title>Kulisse im Maßstab</title>
<style>
 :root{--k:${KACHEL}px}
 body{background:#14161a;color:#e8eaed;font:14px/1.5 system-ui,sans-serif;margin:0;padding:22px 26px}
 h1{font-size:19px;margin:0 0 4px} p.hin{color:#9aa1aa;margin:0 0 20px;max-width:70ch}
 h2{font-size:14px;color:#c3c9d1;margin:26px 0 8px;font-weight:600}
 .buehne{position:relative;background:#8fc5e8;border:1px solid #333;overflow-x:auto;
   background-image:linear-gradient(to right,#0002 1px,transparent 1px),
                    linear-gradient(to bottom,#0002 1px,transparent 1px);
   background-size:var(--k) var(--k);padding:0 20px}
 .linie{display:flex;align-items:flex-end;gap:26px;min-height:300px;
   padding-bottom:calc(var(--k) * 1.5)}
 .linie img{display:block}
 .boden{position:absolute;left:0;right:0;bottom:0;height:calc(var(--k) * 1.5);
   background:#6b4a2f;border-top:4px solid #4f9b3f}
 .wolf{filter:drop-shadow(0 0 0 transparent);margin-bottom:-${wolfUnten}px}
 .gitter{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;margin-top:10px}
 figure{margin:0;background:#1e2127;border:1px solid #2c313a;border-radius:7px;padding:10px}
 .bank{height:200px;display:flex;align-items:flex-end;justify-content:center;
   background:#8fc5e8;border-radius:4px;
   background-image:linear-gradient(to right,#0002 1px,transparent 1px),
                    linear-gradient(to bottom,#0002 1px,transparent 1px);
   background-size:var(--k) var(--k);background-position:bottom left}
 figcaption{margin-top:8px;font-size:12px;color:#aab2bd;line-height:1.45}
 figcaption b{color:#e8eaed} .roh{color:#6d757f}
</style>
<h1>Kulisse im Maßstab</h1>
<p class="hin">Alles in <b>echter Spielgröße</b>, auf einer Bodenlinie, im Kachelraster
(48&nbsp;px). Der Wolf steht dazwischen und ist zwei Kacheln hoch — er ist der Maßstab.
Die Frage ist nicht „sieht das Teil gut aus", sondern <b>„ist es richtig groß"</b>.
Die Höhen stehen in <code>kunst/vorlage/regeln-kulisse.mjs</code>.</p>

<h2>Auf einer Linie</h2>
<div class="buehne">
  <div class="linie">
    <img class="wolf" src="kulisse/wolf.png" style="width:${wolfB}px;height:${wolfH}px" title="Wolf, 2 Kacheln">
    ${reihe.replace(/src="/g, 'src="kulisse/')}
  </div>
  <div class="boden"></div>
</div>

<h2>Einzeln</h2>
<div class="gitter">${karten.replace(/src="/g, 'src="kulisse/')}</div>
`);
console.log(`\n  ${stuecke.length} Teile  ->  ausgabe/kulisse-schau.html\n`);
