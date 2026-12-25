#!/usr/bin/env node
/**
 * SCHWEBT ETWAS? - Bestandsaufnahme im laufenden Spiel.
 *
 * Bestandsaufnahme zu ADR 0030 (decisions/0030-was-steht-steht-auf-etwas.md).
 * Gemessen wird nicht an
 * den Leveldaten, sondern an dem, was die Szene tatsaechlich gezeichnet hat:
 * jedes Bild der Textur "kulisse", mit Ursprung, Skalierung und Lage, wie
 * Phaser es haelt. Die Leveldaten dienen nur dazu, einem Bild seinen Eintrag
 * (Tabelle, x) zuzuordnen - sonst waere es eine Pruefung der Daten gegen sich
 * selbst, und die findet genau die Fehler nicht, um die es geht (U1-U4).
 *
 * FUSS: unterste deckende Pixelreihe des Atlasbildes (Alpha > 24, dieselbe
 * Schwelle wie kulisse-bauen.mjs), umgerechnet in Spielpixel. Fussspalten
 * sind die deckenden Spalten der Reihen, die hoechstens 2 Spielpixel ueber
 * dieser untersten liegen - begruendet in kulisse-bauen.mjs (fussMessen).
 *
 * OBERFLAECHE darunter, je Fussspalte zweimal:
 *
 *   sichtbar  die oertliche NARBE der Bilder, die tragen koennen (Boden,
 *             Plattformen, Kahn, Klappe, Steg): jede Zeile, ab der ein
 *             8 Spielpixel breites Fenster 3 Spielpixel lang zu 90 % deckt.
 *             Grashalme decken so ein Fenster nie, eine Schnittflaeche immer.
 *             Der weisse Stickerrand des Bodens zaehlt mit: Zwischen Fuss und
 *             Rand sieht man Himmel, zwischen Fuss und Narbe nicht.
 *             Im Kanal der Wasserspiegel (Oberkante des Wassersaums).
 *
 *             Warum nicht einfach die Koerperoberkante? Am Bild nachgemessen
 *             (pruef-boden-*.png, Statistik `bodenlinie` im Ergebnis): Die
 *             Narbe wandert um die gerade Koerperlinie, und wo der Rand eine
 *             Kerbe hat, steht ein Teil auf der Koerperlinie sichtbar ueber
 *             Himmel. Die Koerperwerte stehen trotzdem daneben (*Koerper).
 *   koerper   die Oberkante der Arcade-Koerper (Gruppe `tragend`), im Kanal
 *             derselbe Wasserspiegel.
 *
 * Gewaehlt wird je Spalte die Oberflaeche, die dem Fuss am naechsten liegt -
 * nicht die hoechste: Ein Halm vor einer Hochkante steht auf dem Boden davor,
 * nicht 144 px tief in der Kante.
 *
 *   Luft        = min ueber die Fussspalten (Oberflaeche - Fuss); positiv
 *                 schwebt, negativ eingesunken. Um so viel muesste das Teil
 *                 fallen, bis es irgendwo aufsitzt.
 *   Auflage     = Anteil der Fussspalten, unter denen die Oberflaeche
 *                 hoechstens 2 px unter dem Fuss liegt (R4).
 *
 * WELCHER EINTRAG ein Bild gesetzt hat, sagt seit dem 18.12.2026 die
 * Platzierung (levelPlatzieren in src/logik/auflage.ts): Die Leveldaten
 * tragen keine Hoehe mehr, nur noch x. Zugeordnet wird ueber Name und linke
 * Bildkante - die Hoehe kommt aus dem Bild, nicht aus der Rechnung.
 *
 * Die Messung wird ANGEKUENDIGT (messungAnkuendigen) und von Hand getaktet:
 * Neustart, dann sys.step in festen 1/60 s bis zur Spielzeit, dann Pause.
 * Bis zum 18.12. lief die Szene in Echtzeit bis zur Zeit und hielt dann an -
 * wo genau, hing an der Wanduhr.
 *
 *   SPIEL_URL=http://localhost:5185/ node werkzeug/schweben-messen.mjs
 *        [--aus probe/schweben-vorher.json] [--bilder ausgabe/schweben]
 *        [--port 9450] [--ohne-bilder]
 *
 * NUR AUSSCHNITTE, fuer Vorher/Nachher-Paare an denselben Weltstellen:
 *
 *   node werkzeug/schweben-messen.mjs --ausschnitte stellen.json
 *        --bilder ausgabe/schweben-nachher --zusatz -nachher [--port 9450]
 *
 * stellen.json: [{ "name": "moortreppe", "von": 23.5, "bis": 37,
 * "oben": 380, "unten": 690 }, ...] - von/bis in Kacheln, oben/unten in
 * Spielpixeln. Dieser Weg braucht die Platzierung nicht und laeuft deshalb
 * auch gegen einen alten Stand (git stash der Quellen), fuer das Vorher.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { messChrome } from "./mess-chrome.mjs";
import { OBERKANTE, GELAENDER } from "../kunst/vorlage/regeln-kulisse.mjs";

/** Welches Level: --level <name>, sonst das erste. */
const LEVEL_NAME = process.argv.includes("--level") ? process.argv[process.argv.indexOf("--level") + 1] : "probe";
const L = await import(new URL(`../src/logik/level-${LEVEL_NAME}.ts`, import.meta.url));
// levelPlatzieren erst, wenn gemessen wird (siehe NUR AUSSCHNITTE oben).

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ORT = new URL("..", import.meta.url);
const pfad = (rel) => decodeURIComponent(new URL(rel, ORT).pathname).replace(/^\/([A-Za-z]:)/, "$1");

const arg = (name, vorgabe) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? vorgabe : process.argv[i + 1];
};
const AUS = arg("--aus", "probe/schweben-vorher.json");
const BILDER = arg("--bilder", "ausgabe/schweben");
const PORT = Number(arg("--port", 9450));
const MIT_BILDERN = !process.argv.includes("--ohne-bilder");
const STELLEN = arg("--ausschnitte", null);
const ZUSATZ = arg("--zusatz", "");

const KACHEL = 48;
const k = (n) => n * KACHEL;
/** Dieselbe Alphaschwelle wie kulisse-bauen.mjs - sonst misst man zweierlei Fuss. */
const DECKT = 24;
/** R4: hoechstens so viel Luft, und so viel davon zaehlt als "liegt auf". */
const LUFT_ERLAUBT = 2;
const AUFLAGE_MIN = 0.8;
/** Wie hoch das Band der untersten Reihen ist, das als Fuss gilt (Spielpixel). */
const FUSS_BAND = 2;

// --- Auflage-Art je Teil. --------------------------------------------------
//
// Steht sie in kulisse-teile.json (Tabelle AUFLAGE in regeln-kulisse.mjs),
// gilt sie. Fehlt sie - ein Atlas von vor dem 18.12.2026, wie beim Lauf
// VORHER -, gilt der Stand des Plans, R1: "soweit bekannt". Klappe und
// Schranke hiessen dort "beweglich" (U5); was sonst fehlt, steht.
const PLAN_AUFLAGE = {
  seerose: "schwimmt", "kahn-leer": "schwimmt", "kahn-beladen": "schwimmt",
  pfahl: "steckt", dalben: "steckt", "buelte-klein": "steckt",
  "buelte-gross": "steckt", torfsode: "steckt",
  "pokal-bronze": "frei", "pokal-silber": "frei", "pokal-gold": "frei",
  "bruecken-klappe": "beweglich", schranke: "beweglich",
};

// --- Atlas lesen: dieselben Pixel, die die Szene zeichnet. ----------------
const atlas = JSON.parse(await readFile(pfad("ausgabe/atlas/kulisse.json"), "utf8"));
const teileInfo = JSON.parse(await readFile(pfad("ausgabe/atlas/kulisse-teile.json"), "utf8"));
const { data: px, info: blatt } = await sharp(pfad("ausgabe/atlas/kulisse.png"))
  .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const rahmen = (name) => atlas.frames[name]?.frame;
const deckt = (f, c, r) =>
  c >= 0 && r >= 0 && c < f.w && r < f.h
  && px[((f.y + r) * blatt.width + f.x + c) * 4 + 3] > DECKT;

const auflageArt = (name) => teileInfo.teile[name]?.auflage
  ?? PLAN_AUFLAGE[name] ?? "steht";

// --- Das Spiel. -------------------------------------------------------------
const { werten, schliessen, ws } = await messChrome({ port: PORT, level: LEVEL_NAME });

/** Eigene CDP-Befehle neben denen von messChrome - eigener Nummernraum. */
let cdpNr = 10_000_000;
const cdpOffen = new Map();
ws.addEventListener("message", (e) => {
  const n = JSON.parse(e.data);
  if (n.id && cdpOffen.has(n.id)) { cdpOffen.get(n.id)(n); cdpOffen.delete(n.id); }
});
const cdp = (method, params = {}) => new Promise((r, f) => {
  const id = ++cdpNr;
  cdpOffen.set(id, (n) => n.error ? f(new Error(n.error.message)) : r(n.result));
  ws.send(JSON.stringify({ id, method, params }));
});

/**
 * Ein Bild der Szene festhalten: jedes Kulissenbild mit Lage und Massstab,
 * die tragenden Koerper und der Wassersaum.
 */
const ERFASSEN = `(() => {
  const s = globalThis.messhaken.scene.getScene("probe");
  const r = s.game.canvas.getBoundingClientRect();
  const objekte = [];
  s.children.list.forEach((o, i) => {
    const key = o.texture && o.texture.key;
    if (!key || !o.visible || o.scrollFactorX === 0) return;
    const grund = { i, typ: o.type, key, x: o.x, y: o.y, ox: o.originX, oy: o.originY,
      dw: o.displayWidth, dh: o.displayHeight, sx: o.scaleX, sy: o.scaleY,
      flipX: !!o.flipX, winkel: o.angle, tiefe: o.depth };
    if (o.type === "TileSprite") {
      if (!key.startsWith("kachel:")) return;
      objekte.push({ ...grund, frame: key.split(":")[2], w: o.width, h: o.height,
        tsx: o.tileScaleX, tsy: o.tileScaleY, tpx: o.tilePositionX, tpy: o.tilePositionY });
      return;
    }
    if (key !== "kulisse") return;
    const b = o.body;
    objekte.push({ ...grund, frame: o.frame.name,
      nr: o.getData ? o.getData("nr") : undefined,
      art: o.getData ? o.getData("art") : undefined,
      von: o.getData ? o.getData("von") : undefined,
      amBoden: b && b.blocked ? !!(b.blocked.down || b.touching.down) : null });
  });
  // Nur was gerade traegt: Die offene Klappe schaltet ihren Koerper ab.
  const koerper = s.tragend.getChildren().filter(r => r.body.enable).map((r, i) => {
    const b = r.body; return { i, x: b.x, y: b.y, w: b.width, h: b.height };
  });
  // Der vordere Wassersaum - das ist die Linie, die man sieht.
  const wasser = s.children.list
    .filter(o => o.type === "Rectangle" && o.fillColor === 0x4e6f5c && o.depth === 5)
    .map(o => ({ x: o.x, y: o.y, w: o.width }));
  return { objekte, koerper, wasser, uhr: s.uhr, klappeWinkel: s.klappen.map((t) => t.bild.angle),
           kahnX: s.kaehne.map((t) => t.bild.x), leinwand: [r.x, r.y, r.width, r.height] };
})()`;

/**
 * Angekuendigt neu starten und von Hand bis zur Spielzeit t (Sekunden seit
 * create) takten, dann anhalten. Getaktet wird im create-Ereignis selbst,
 * in einem Zug - dazwischen kommt kein Bild der Browserschleife. Danach
 * wird die Schleife geweckt, damit sie die angehaltene Szene zeichnet.
 */
const bisZeit = (t) => werten(`new Promise((fertig) => {
  const s = globalThis.messhaken.scene.getScene("probe");
  s.sys.events.once("create", () => {
    let zeit = 0; const dt = 1000 / 60;
    while (s.uhr < ${t}) { zeit += dt; s.sys.step(zeit, dt); }
    s.scene.pause(); s.schleifeWecken();
    setTimeout(() => fertig(s.uhr), 300);
  });
  s.messungAnkuendigen(1);
  s.scene.restart();
})`);

try {
  // Spielgroesse 1:1, damit ein Bildschirmpunkt ein Spielpixel ist.
  await cdp("Emulation.setDeviceMetricsOverride",
    { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await werten(`new Promise(r => setTimeout(r, 400))`);

  /**
   * ZWEI AUGENBLICKE, weil zwei Unterlagen sich bewegen (U5).
   *
   * START (0,5 s nach create): Die Gegner sind die 2 % ihrer Hoehe, um die
   * ihr Koerper ueber dem Bild beginnt, schon gefallen; die Klappe ist zu
   * (BRUECKE_ZU = 4 s), der Kahn ist kaum 10 px gefahren. So sieht man das
   * Level beim Betreten.
   *
   * BEWEGT (6,9 s): Die Klappe steht ganz offen (5,2-7,2 s), der Kahn ist
   * rund 100 px von seinem Start weg. Gemessen wird dann nur, was zum Start
   * auf Klappe oder Kahn lag.
   */
  await bisZeit(0.5);
  const szene = await werten(ERFASSEN);
  const [lx, ly, lb, lh] = szene.leinwand;
  if (lx !== 0 || ly !== 0 || lb !== 1280 || lh !== 720)
    throw new Error(`Leinwand nicht 1:1 (${szene.leinwand}) - Ausschnitte waeren verzerrt.`);

  // --- Ausschnitte. ----------------------------------------------------------
  const ausschnitt = async (mitteX, clipWelt, datei, linien = null) => {
    const scrollX = Math.max(0, Math.min(k(L.LEVEL_BREITE) - 1280, Math.round(mitteX - 640)));
    await werten(`(() => {
      const s = globalThis.messhaken.scene.getScene("probe");
      const c = s.cameras.main; c.stopFollow(); c.setScroll(${scrollX}, 0);
      if (s.__schwebenLinien) { s.__schwebenLinien.destroy(); s.__schwebenLinien = null; }
      const L = ${JSON.stringify(linien)};
      if (L) {
        const g = s.add.graphics().setDepth(1000);
        for (const l of L) {
          g.lineStyle(1, l.farbe, 1); g.beginPath();
          l.punkte.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
          g.strokePath();
        }
        s.__schwebenLinien = g;
      }
      return new Promise(r => setTimeout(r, 150));
    })()`);
    const x0 = Math.max(0, Math.floor(clipWelt.x - scrollX));
    const x1 = Math.min(1280, Math.ceil(clipWelt.x + clipWelt.w - scrollX));
    const y0 = Math.max(0, Math.floor(clipWelt.y)), y1 = Math.min(720, Math.ceil(clipWelt.y + clipWelt.h));
    const r = await cdp("Page.captureScreenshot", { format: "png",
      clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0, scale: 2 } });
    await writeFile(pfad(datei), Buffer.from(r.data, "base64"));
  };
  if (STELLEN) {
    await mkdir(pfad(BILDER + "/"), { recursive: true });
    for (const st of JSON.parse(await readFile(STELLEN, "utf8"))) {
      const datei = `${BILDER}/${st.name}${ZUSATZ}.png`;
      await ausschnitt(k((st.von + st.bis) / 2),
        { x: k(st.von), y: st.oben, w: k(st.bis - st.von), h: st.unten - st.oben }, datei);
      console.log(`  ${datei}`);
    }
    process.exitCode = 0;
  } else {

  // --- Was ein Bild an einer Spielspalte deckt. ------------------------------

  /** Spielspalte -> Bildspalte (oder null, wenn ausserhalb). */
  function spalteIm(o, gx) {
    const f = rahmen(o.frame);
    if (o.typ === "TileSprite") {
      const links = o.x - o.ox * o.w;
      if (gx < links || gx >= links + o.w) return null;
      // Die Kachel ist Bild + gespiegeltes Bild (spiegelKachel).
      const u = Math.floor((gx - links) / o.tsx + o.tpx);
      const t = ((u % (2 * f.w)) + 2 * f.w) % (2 * f.w);
      return t < f.w ? t : 2 * f.w - 1 - t;
    }
    const links = o.x - o.ox * o.dw;
    if (gx < links || gx >= links + o.dw) return null;
    let c = Math.floor((gx - links) / Math.abs(o.sx));
    if (o.flipX) c = f.w - 1 - c;
    return Math.min(f.w - 1, Math.max(0, c));
  }
  const obenVon = (o) => o.typ === "TileSprite" ? o.y - o.oy * o.h : o.y - o.oy * o.dh;
  const syVon = (o) => o.typ === "TileSprite" ? o.tsy : Math.abs(o.sy);
  const sxVon = (o) => o.typ === "TileSprite" ? o.tsx : Math.abs(o.sx);
  const istBoden = (o) => o.typ === "TileSprite" || o.frame.startsWith("moor-");

  /**
   * Die oertlichen Narben eines tragenden Bildes an Spielspalte gx: jede
   * Zeile, ab der ein Fenster von +-4 Spielpixeln 3 Spielpixel lang zu 90 %
   * deckt und die Zeile darueber nicht. Meist eine - die Klappe hat zwei,
   * Handlauf und Deck, und was auf ihr liegt, liegt auf dem Deck.
   */
  function narbenIn(o, gx, speicher) {
    const schluessel = `${o.i}:${Math.floor(gx)}`;
    if (speicher.has(schluessel)) return speicher.get(schluessel);
    const f = rahmen(o.frame);
    const erg = [];
    /*
     * Wo die Narbe von Hand gesetzt ist, gilt sie auch hier - aus demselben
     * Grund wie im Atlasbau: Das Gelaender der Klappe ist von oben bis zum
     * Deck dicht, die Messung findet nur den Handlauf (ein Ball auf dem Deck
     * kam so 40 px "eingesunken" heraus). OBERKANTE steht in Spielgroesse,
     * das Bild hier im Atlasmass. Hinter einem GELAENDER gilt die im
     * Atlasbau gemessene Bohlenlage (`oberkante` in kulisse-teile.json).
     */
    const vonHand = OBERKANTE[o.frame] ?? (GELAENDER[o.frame] !== undefined
      ? teileInfo.teile[o.frame]?.oberkante : undefined);
    if (vonHand !== undefined) {
      if (spalteIm(o, gx) !== null) erg.push(obenVon(o) + vonHand * teileInfo.zoom * syVon(o));
    } else if (spalteIm(o, gx) !== null) {
      const sy = syVon(o), sx = sxVon(o);
      const spalten = [];
      for (let d = -4; d < 4; d += sx) {
        const c = spalteIm(o, gx + d);
        if (c !== null) spalten.push(c);
      }
      const dicht = [];
      for (let r = 0; r < f.h; r++) {
        let n = 0;
        for (const c of spalten) if (deckt(f, c, r)) n++;
        dicht.push(n >= spalten.length * 0.9);
      }
      const lang = Math.ceil(3 / sy);
      for (let r = 0; r + lang <= f.h; r++) {
        if (r > 0 && dicht[r - 1]) continue;
        let ok = true;
        for (let j = 0; j < lang && ok; j++) ok = dicht[r + j];
        if (ok) erg.push(obenVon(o) + r * sy);
      }
    }
    speicher.set(schluessel, erg);
    return erg;
  }

  // --- Namen fuer Unterlagen und Teile aus den Leveldaten. --------------------
  const gleich = (a, b) => Math.abs(a - b) < 0.01;
  const fmt = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  const rolle = (name) => teileInfo.teile[name]?.rolle;

  /**
   * Welcher Tabelleneintrag hat dieses Bild gesetzt? Ueber die Platzierung:
   * gleicher Name, gleiche linke Bildkante. `zeile` ist die Unterkante, die
   * die Regel gerechnet hat (in Kacheln) - nur zum Lesen, gemessen wird am
   * Bild.
   */
  const { levelPlatzieren } = await import("../src/logik/auflage.ts");
  const platz = levelPlatzieren(L, teileInfo.teile).teile;
  const ausPlatz = (p) => ({ tabelle: p.tabelle, nr: p.nr, x: p.x,
    zeile: p.y === null ? null : +(p.y / KACHEL).toFixed(3) });
  function eintrag(o) {
    const links = o.x - o.ox * o.dw;
    const n = o.frame;
    if (n === "ball" && o.nr !== undefined && o.nr !== null) {
      const p = platz.find((q) => q.tabelle === "BAELLE" && q.nr === o.nr);
      if (p) return ausPlatz(p);
    }
    // Eine Eckfahne wechselt beim Erreichen ihr Bild - der Name zaehlt dort nicht.
    const p = platz.find((q) => (q.name === n || (q.tabelle === "RETTUNG" && n.startsWith("eckfahne-")))
      && Math.abs(k(q.xLinks) - links) < 0.6);
    if (p) return ausPlatz(p);
    if (n === "schranke")
      return { tabelle: "STADION", nr: 0, x: L.STADION.x, zeile: null };
    if (n.startsWith("bruecken-")) {
      const nr = Math.max(0, L.KLAPPEN.findIndex((q) => o.x >= k(q.x) - 12 && o.x < k(q.x) + 280));
      return { tabelle: "KLAPPEN", nr, x: L.KLAPPEN[nr].x, zeile: L.KLAPPEN[nr].zeile };
    }
    if (n.startsWith("kahn-"))
    {
      const nr = Math.max(0, L.KAEHNE.findIndex((q) => o.x >= k(q.von) - 1 && o.x <= k(q.bis) + 1));
      return { tabelle: "KAEHNE", nr, x: +(o.x / KACHEL).toFixed(2), zeile: L.KAEHNE[nr].zeile };
    }
    if (n === "bohlen-mittel" || n === "pfahl") {
      const s2 = L.NIEDRIG.findIndex(([v, b]) => links >= k(v) - 30 && links < k(b));
      if (s2 >= 0) return { tabelle: "NIEDRIG", nr: s2, x: +(links / KACHEL).toFixed(2),
                            zeile: L.NIEDRIG[s2][2], teil: n === "pfahl" ? "steg-pfosten" : "steg-brett" };
    }
    if (o.art === "fuchs" || o.art === "keiler") {
      const t = o.art === "fuchs" ? L.FUECHSE : L.KEILER;
      const g = t.findIndex(([, , v]) => gleich(k(v), o.von));
      if (g >= 0) return { tabelle: o.art === "fuchs" ? "FUECHSE" : "KEILER", nr: g,
                           x: +(o.x / KACHEL).toFixed(2), zeile: t[g][1] };
    }
    return { tabelle: "?", nr: -1, x: +(links / KACHEL).toFixed(2), zeile: null };
  }

  /**
   * Alle Teile einer festgehaltenen Szene messen. `nur` beschraenkt auf
   * bestimmte Bilder (Index in der Anzeigeliste).
   */
  const gegenprobe = [];
  let gegenprobeOk = 0;
  function messen(szene, nur = null) {
    const speicher = new Map();
    // Was tragen kann. Eine gedrehte Klappe traegt nichts, ihr Koerper ist aus.
    const traeger = szene.objekte.filter((o) => Math.abs(o.winkel) < 1 && (istBoden(o)
      || rolle(o.frame) === "plattform" || rolle(o.frame) === "boden"));
    const wasserBei = (gx) => {
      const w = szene.wasser.find((w) => gx >= w.x && gx < w.x + w.w);
      return w ? w.y : null;
    };
    const gelaendeLauf = (gx, y) =>
      L.GELAENDE.find(([v, b, z]) => gx >= k(v) && gx < k(b) && Math.abs(k(z) - y) < 20);
    const koerperName = (kp) => {
      const g = L.GELAENDE.find(([v, , z]) => gleich(k(v), kp.x) && gleich(k(z), kp.y));
      if (g) return `boden ${g[0]}-${g[1]} Z${fmt(g[2])}`;
      const d = L.DINGE.find(([x]) => gleich(k(x), kp.x));
      if (d) return `${d[1]}@${fmt(d[0])}`;
      if (L.KLAPPEN.some((q) => gleich(kp.x, k(q.x)))) return "bruecken-klappe";
      if (szene.kahnX.some((x) => Math.abs(kp.x - x) < 0.5)) return "kahn-beladen";
      const n = L.NIEDRIG.find(([v]) => gleich(k(v), kp.x));
      if (n) return `steg ${n[0]}-${n[1]}`;
      return `koerper@${fmt(kp.x / KACHEL)}`;
    };
    const traegerName = (o, gx) => {
      if (istBoden(o)) {
        const g = gelaendeLauf(gx, obenVon(o) + teileInfo.teile["moor-links"].oberkante);
        return g ? `boden ${g[0]}-${g[1]} Z${fmt(g[2])}` : `boden@${fmt(gx / KACHEL)}`;
      }
      return `${o.frame}@${fmt((o.x - o.ox * o.dw) / KACHEL)}`;
    };

    const ergebnisse = [];
    for (const o of szene.objekte) {
      if (istBoden(o)) continue;
      if (nur && !nur.has(o.i)) continue;
      const f = rahmen(o.frame);
      const e = eintrag(o);
      const sy = Math.abs(o.sy), sx = Math.abs(o.sx);
      const oben = obenVon(o), links = o.x - o.ox * o.dw;

      let rUnten = -1;
      for (let r = f.h - 1; r >= 0 && rUnten < 0; r--)
        for (let c = 0; c < f.w; c++) if (deckt(f, c, r)) { rUnten = r; break; }
      const fussY = oben + (rUnten + 1) * sy;
      const bildUnten = oben + f.h * sy;
      const bandRows = [];
      for (let r = rUnten; r >= 0 && (rUnten - r) * sy < FUSS_BAND; r--) bandRows.push(r);
      // Spielspalten (ganze Pixel) unter dem Fuss.
      const fussSpalten = new Set();
      for (let c = 0; c < f.w; c++) {
        if (!bandRows.some((r) => deckt(f, c, r))) continue;
        const cc = o.flipX ? f.w - 1 - c : c;
        fussSpalten.add(Math.floor(links + (cc + 0.5) * sx));
      }
      const spalten = [...fussSpalten].sort((a, b) => a - b);
      /*
       * GEGENPROBE: Hat der Atlasbau den Fuss gemessen (kulisse-teile.json,
       * R2), muss er hier herauskommen - fuer Bilder in Atlasgroesse auf
       * einen Spielpixel genau (hier ganze Spalten, dort halbe Pixel).
       */
      const ti = teileInfo.teile[o.frame];
      if (ti?.fussVon !== undefined && !o.flipX && Math.abs(sx - 1 / teileInfo.zoom) < 1e-6
          && Math.abs(sy - 1 / teileInfo.zoom) < 1e-6) {
        const d = [Math.abs(spalten[0] - links - ti.fussVon),
                   Math.abs(spalten.at(-1) + 1 - links - ti.fussBis),
                   Math.abs(bildUnten - fussY - ti.fussUnten)];
        if (d.some((x) => x > 1))
          gegenprobe.push(`${o.frame} bei ${fmt(links / KACHEL)}: Atlas ${ti.fussUnten}/${ti.fussVon}-${ti.fussBis}, `
            + `hier ${(bildUnten - fussY).toFixed(1)}/${(spalten[0] - links).toFixed(1)}-${(spalten.at(-1) + 1 - links).toFixed(1)}`);
        else gegenprobeOk++;
      }

      const eigenerKoerper = (kp) => Math.abs(kp.x - links) < 0.6
        && Math.abs(kp.w - o.dw) < 1.5 && kp.y + kp.h <= bildUnten + 1;

      const unterlage = (gx, art) => {
        const kand = [];
        const w = wasserBei(gx + 0.5);
        if (w !== null) kand.push({ y: w, was: `wasser ${Math.floor(gx / KACHEL)}` });
        if (art === "koerper") {
          for (const kp of szene.koerper)
            if (gx + 0.5 >= kp.x && gx + 0.5 < kp.x + kp.w && !eigenerKoerper(kp))
              kand.push({ y: kp.y, was: koerperName(kp) });
        } else {
          const boden = [];
          for (const t of traeger) {
            if (t.i === o.i) continue;
            for (const y of narbenIn(t, gx + 0.5, speicher))
              (istBoden(t) ? boden : kand).push({ y, was: traegerName(t, gx + 0.5) });
          }
          /*
           * BODENBILDER EINES LAUFS liegen uebereinander - Abschluss unter
           * der Kachelflaeche -, und sichtbar ist die HOEHERE Narbe: Beide
           * decken unterhalb ihrer Narbe. Bis zum 18.12.2026 (B3) galt auch
           * hier "die dem Fuss naechste", und am Laufende zaehlte so die
           * Kachelflaeche 2,5 px unter dem Fuss, obwohl der Abschluss 4 px
           * darueber zu sehen war (heide 211,5: 73 % statt 94 %). Narben,
           * die weniger als 12 px auseinanderliegen, sind eine Flaeche; die
           * Hochkante liegt 144 px ueber dem Lauf darunter und bleibt eine
           * eigene Ebene.
           */
          boden.sort((a, b) => a.y - b.y);
          for (let i = 0; i < boden.length; i++)
            if (i === 0 || boden[i].y - boden[i - 1].y >= 12) kand.push(boden[i]);
            else boden[i].y = boden[i - 1].y;
        }
        if (!kand.length) return null;
        kand.sort((a, b) => Math.abs(a.y - fussY) - Math.abs(b.y - fussY));
        return kand[0];
      };

      const auswerten = (art) => {
        const d = [];
        let liegt = 0;
        const zaehl = new Map();
        for (const gx of spalten) {
          const u = unterlage(gx, art);
          if (!u) continue;
          d.push(u.y - fussY);
          if (u.y - fussY <= LUFT_ERLAUBT) liegt++;
          zaehl.set(u.was, (zaehl.get(u.was) ?? 0) + 1);
        }
        d.sort((a, b) => a - b);
        const haupt = [...zaehl].sort((a, b) => b[1] - a[1]).map(([w, n]) => `${w} (${n})`);
        const r1 = (n) => Math.round(n * 10) / 10;
        return { luft: d.length ? r1(d[0]) : null,
                 median: d.length ? r1(d[Math.floor((d.length - 1) / 2)]) : null,
                 auflage: spalten.length ? Math.round(liegt / spalten.length * 100) / 100 : 0,
                 unterlage: haupt.join(", ") || "nichts" };
      };
      const sicht = auswerten("sichtbar");
      const koerp = auswerten("koerper");

      const auflage = e.teil === "steg-brett" ? "steg"
        : e.teil === "steg-pfosten" ? "steht"
        : auflageArt(o.frame);
      let urteil = "ok";
      const fliegt = o.amBoden === false && (o.art === "fuchs" || o.art === "keiler");
      if (["frei", "haengt", "beweglich", "steg"].includes(auflage)) urteil = "ohne Regel";
      else if (fliegt) urteil = "in Bewegung";
      else if (sicht.luft === null) urteil = "VERSTOSS";
      else if (sicht.luft > LUFT_ERLAUBT || sicht.auflage < AUFLAGE_MIN) urteil = "VERSTOSS";
      else if (sicht.luft > LUFT_ERLAUBT / 2 || sicht.auflage < 0.9) urteil = "knapp";
      // Kein Regelverstoss (R4 kennt keine Untergrenze), aber sichtbar: Der
      // TYPISCHE Fuss steckt mehr als zwei Stickerraender tief im Boden.
      else if (auflage === "steht" && sicht.median < -5) urteil = "eingesunken";

      ergebnisse.push({
        name: o.frame, tabelle: e.tabelle, nr: e.nr, x: e.x, zeile: e.zeile,
        ...(e.teil ? { teil: e.teil } : {}),
        auflageArt: auflage,
        luft: sicht.luft, luftMedian: sicht.median, auflageAnteil: sicht.auflage, unterlage: sicht.unterlage,
        luftKoerper: koerp.luft, auflageAnteilKoerper: koerp.auflage, unterlageKoerper: koerp.unterlage,
        urteil,
        spiel: { links: +links.toFixed(1), rechts: +(links + o.dw).toFixed(1),
                 oben: +oben.toFixed(1), bildUnten: +bildUnten.toFixed(1), fussY: +fussY.toFixed(1),
                 fussUnten: +(bildUnten - fussY).toFixed(1),
                 fussVon: spalten[0] ?? null, fussBis: spalten.at(-1) ?? null,
                 fussSpalten: spalten.length, skalierung: [+sx.toFixed(3), +sy.toFixed(3)] },
        ...(o.amBoden !== null && o.amBoden !== undefined ? { amBoden: o.amBoden } : {}),
        i: o.i,
      });
    }
    return { ergebnisse, traeger, speicher };
  }

  const { ergebnisse, traeger, speicher } = messen(szene);

  // --- Sichtbare Bodenlinie gegen Koerperoberkante, ueber das ganze Gelaende. -
  //
  // Je Spielspalte jedes Gelaendelaufs: die OBERSTE oertliche Narbe jedes
  // Bodenbildes, davon die, die dem Koerper am naechsten liegt, minus die
  // Koerperoberkante.
  const bodenTraeger = traeger.filter(istBoden);
  const narbeBoden = (gx, y) => {
    let best = null;
    for (const t of bodenTraeger) {
      const n = narbenIn(t, gx, speicher)[0];
      if (n !== undefined && (best === null || Math.abs(n - y) < Math.abs(best - y))) best = n;
    }
    return best;
  };
  const bodenlinie = [];
  for (const [von, bis, z] of L.GELAENDE) {
    const ds = [];
    // Die runden Abschluesse (je 1,6 Kacheln, KAPPE) fallen zum Rand hin ab -
    // das ist gewollt und gehoert nicht in die Statistik der Flaeche.
    for (let gx = k(von) + k(1.6); gx < k(bis) - k(1.6); gx++) {
      const n = narbeBoden(gx + 0.5, k(z));
      if (n !== null) ds.push(n - k(z));
    }
    ds.sort((a, b) => a - b);
    const q = (p) => ds.length ? Math.round(ds[Math.floor(p * (ds.length - 1))] * 10) / 10 : null;
    bodenlinie.push({ lauf: `${von}-${bis} Z${fmt(z)}`, spalten: ds.length,
      min: q(0), p10: q(0.1), median: q(0.5), p90: q(0.9), max: q(1),
      innerhalb2px: ds.length ? Math.round(ds.filter((d) => Math.abs(d) <= 2).length / ds.length * 100) / 100 : null });
  }

  /** Ein Teil mit Umgebung: 60 px zu den Seiten, 56 px unter den Fuss. */
  const teilAusschnitt = async (e, zusatz = "") => {
    const s = e.spiel;
    const clip = { x: s.links - 60, y: s.oben - 16, w: s.rechts - s.links + 120,
                   h: Math.max(s.fussY, s.bildUnten) - s.oben + 16 + 56 };
    const datei = `${BILDER}/${e.name}-${String(e.x).replace(".", ",")}${zusatz}.png`;
    await ausschnitt((s.links + s.rechts) / 2, clip, datei);
    e.ausschnitt = datei;
  };
  const AUSSCHNEIDEN = ["VERSTOSS", "knapp", "eingesunken"];
  /**
   * Auch ohne Befund ansehen: Schmuck, der nicht auf Zeile 13 steht, und
   * Schmuck, dessen Fuss ueber einen Kanal reicht - dort lagen im Vorher
   * (B0) die Fehler, und dort koennte die Regel sich irren.
   */
  const ansehen = (e) => AUSSCHNEIDEN.includes(e.urteil)
    || (rolle(e.name) === "schmuck" && ["SCHMUCK", "DINGE"].includes(e.tabelle)
        && ((e.zeile !== null && Math.abs(e.zeile - L.BODEN_ZEILE) > 0.01)
            || L.KANAL.some(([v, b]) => e.spiel.fussBis >= k(v) && e.spiel.fussVon < k(b))));

  if (MIT_BILDERN) {
    await mkdir(pfad(BILDER + "/"), { recursive: true });
    for (const e of ergebnisse) if (ansehen(e)) await teilAusschnitt(e);

    /**
     * Nachmessung Koerper gegen sichtbare Bodenlinie, als Bild: rot die
     * Koerperoberkante, tuerkis die oertliche Narbe. Fuenf Stellen auf drei
     * verschiedenen Hoehen.
     */
    const stellen = [[10, 13], [48.5, 13], [125, 13], [88.5, 10], [243.5, 8.8]];
    for (const [xk, z] of stellen) {
      const gx0 = k(xk) - 120, gx1 = k(xk) + 120;
      const narbenPunkte = [];
      for (let gx = gx0; gx < gx1; gx++) {
        const n = narbeBoden(gx + 0.5, k(z));
        if (n !== null) narbenPunkte.push([gx, n]);
      }
      const datei = `${BILDER}/pruef-boden-${String(xk).replace(".", ",")}.png`;
      await ausschnitt(k(xk), { x: gx0, y: k(z) - 60, w: gx1 - gx0, h: 110 }, datei, [
        { farbe: 0xff0000, punkte: [[gx0, k(z) - 0.5], [gx1, k(z) - 0.5]] },
        { farbe: 0x00e5ff, punkte: narbenPunkte.map(([x, y]) => [x, y - 0.5]) },
      ]);
    }
    await werten(`(() => { const s = globalThis.messhaken.scene.getScene("probe");
      if (s.__schwebenLinien) { s.__schwebenLinien.destroy(); s.__schwebenLinien = null; } })()`);
  }

  // --- Was auf Klappe oder Kahn lag, im zweiten Augenblick noch einmal. -----
  const aufBewegtem = new Set(ergebnisse
    .filter((e) => /bruecken-klappe|kahn-/.test(e.unterlage + e.unterlageKoerper)
                && !/^(bruecken-klappe|kahn-)/.test(e.name))
    .map((e) => e.i));
  await bisZeit(6.9);
  const szene2 = await werten(ERFASSEN);
  const bewegt = messen(szene2, aufBewegtem).ergebnisse;
  /*
   * Eine GEDREHTE Klappe zaehlt hier nicht als Unterlage (siehe messen:
   * "Eine gedrehte Klappe traegt nichts") - gemessen wird senkrecht nach
   * unten, und das Deck liegt schraeg. Was darauf mitfaehrt, misst
   * werkzeug/mitfahren-pruefen.mjs im Rahmen der Klappe (Strang s8b). Hier
   * stand bis zum 18.12. "VERSTOSS, 63 px Luft" - das war der Boden unter
   * der Klappe, nicht die Klappe.
   */
  const aufKlappe = new Set(ergebnisse.filter((e) => /bruecken-klappe/.test(e.unterlage)).map((e) => e.i));
  if (szene2.klappeWinkel.some((w) => Math.abs(w) >= 1))
    for (const e of bewegt)
      if (aufKlappe.has(e.i) && e.urteil === "VERSTOSS")
        e.urteil = "gedreht, siehe mitfahren-pruefen.mjs";
  if (MIT_BILDERN)
    for (const e of bewegt) if (AUSSCHNEIDEN.includes(e.urteil)) await teilAusschnitt(e, "-bewegt");

  const ohneIndex = (e) => { const { i, ...rest } = e; return rest; };
  await writeFile(pfad(AUS), JSON.stringify({
    hinweis: "Erzeugt von werkzeug/schweben-messen.mjs (Bestandsaufnahme zu ADR 0030). "
      + "Luft in Spielpixeln: positiv schwebt, negativ eingesunken (Minimum ueber die Fussspalten; "
      + "luftMedian der typische Wert). auflageAnteil: Anteil der Fussspalten mit Oberflaeche hoechstens "
      + "2 px unter dem Fuss. luft/auflageAnteil/unterlage gegen die SICHTBARE Oberflaeche (oertliche Narbe "
      + "inkl. Stickerrand, ohne Grashalme; im Kanal der Wassersaum), *Koerper gegen die Arcade-Koerper. "
      + "teile: Startaugenblick; bewegt: was zum Start auf Klappe oder Kahn lag, bei offener Klappe.",
    gemessen: new Date().toISOString(),
    // Welcher Stand gemessen wurde - ein Befund ohne Stand ist nach der
    // naechsten Levelaenderung nicht mehr einzuordnen.
    stand: execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: pfad("."), encoding: "utf8" }).trim()
      + (execFileSync("git", ["status", "--porcelain", "src", "kunst"], { cwd: pfad("."), encoding: "utf8" }).trim() ? "+geaendert" : ""),
    regel: { luftErlaubt: LUFT_ERLAUBT, auflageMin: AUFLAGE_MIN, fussBand: FUSS_BAND, alphaSchwelle: DECKT },
    zustand: { uhr: +szene.uhr.toFixed(2), klappeWinkel: szene.klappeWinkel, kahnX: szene.kahnX.map((x) => +x.toFixed(1)) },
    zustandBewegt: { uhr: +szene2.uhr.toFixed(2), klappeWinkel: szene2.klappeWinkel, kahnX: szene2.kahnX.map((x) => +x.toFixed(1)) },
    bodenlinie,
    teile: ergebnisse.map(ohneIndex),
    bewegt: bewegt.map(ohneIndex),
  }, null, 1) + "\n");

  // --- Bericht. -------------------------------------------------------------
  const zeile = (e) => console.log(`    ${e.name.padEnd(18)} ${e.tabelle.padEnd(10)} ${String(e.x).padStart(7)}  `
      + `${e.auflageArt.padEnd(9)} ${String(e.luft).padStart(6)} ${String(e.luftMedian).padStart(6)}  `
      + `${String(Math.round(e.auflageAnteil * 100)).padStart(4)} %  ${e.urteil.padEnd(12)} ${e.unterlage}`);
  const zeigen = ergebnisse.filter((e) => e.urteil !== "ok");
  console.log(`\n  ${ergebnisse.length} Teile gemessen, ${zeigen.length} nicht "ok".\n`);
  console.log("    Teil               Tabelle     x        Auflage    Luft Median  Anteil  Urteil       Unterlage");
  for (const e of zeigen) zeile(e);
  console.log(`\n  Bei offener Klappe (Spielzeit ${szene2.uhr.toFixed(2)} s):`);
  for (const e of bewegt) zeile(e);
  console.log("\n  Sichtbare Bodenlinie minus Koerperoberkante (px), Flaeche ohne Abschluesse:");
  for (const b of bodenlinie)
    console.log(`    ${b.lauf.padEnd(16)} min ${b.min}  p10 ${b.p10}  median ${b.median}  p90 ${b.p90}  max ${b.max}  `
      + `innerhalb 2 px: ${Math.round((b.innerhalb2px ?? 0) * 100)} %`);
  if (gegenprobeOk || gegenprobe.length)
    console.log(`\n  Fuss gegen kulisse-teile.json: ${gegenprobeOk} gleich, ${gegenprobe.length} abweichend`
      + gegenprobe.map((g) => `\n    ${g}`).join(""));
  console.log(`\n  ${AUS}${MIT_BILDERN ? ` + Ausschnitte in ${BILDER}/` : ""}\n`);
  }
} finally {
  schliessen();
}
process.exit(0);
