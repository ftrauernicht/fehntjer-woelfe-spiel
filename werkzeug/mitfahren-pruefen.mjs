#!/usr/bin/env node
/**
 * FAEHRT MIT, WAS AUF KLAPPE UND KAHN LIEGT? (Plan "nichts schwebt", R6)
 *
 * Aufruf:
 *   SPIEL_URL=http://localhost:5188/ node werkzeug/mitfahren-pruefen.mjs
 *        [--port 9484] [--startwert 7] [--bis 17] [--alle 3]
 *        [--bilder ausgabe/mitfahren] [--ohne-bilder]
 *
 * Vorher (probe/schweben-vorher.json): Bei offener Klappe hing Ball 58,5
 * allein in der Luft, fuhr der Kahn weg, schwebte Ball 66,4 ueber dem
 * Wasser - und schon beim Start 13,5 px ueber dem Bug.
 *
 * Geprueft wird hier, was man SIEHT, nicht was die Szene glaubt: Die Luft
 * zwischen Ball und Deck rechnet dieses Werkzeug selbst, aus den Pixeln
 * des Atlas und der Lage, die Phaser den Bildern gegeben hat - nicht aus
 * logik/mitfahren.ts. Das Deck ist dabei die oberste deckende Reihe
 * (Alpha > 24) je Spielspalte; wo OBERKANTE von Hand gesetzt ist (das
 * Gelaender der Klappe verdeckt sonst das Deck), diese Linie - wie
 * schweben-messen.mjs. Luft = kleinster senkrechter Abstand (im Rahmen der
 * Unterlage) zwischen Kreisrand und Deck ueber die Spalten unter dem Ball:
 * positiv schwebt er, negativ steckt er drin.
 *
 * Fuenf Laeufe, alle angekuendigt und mit festem Bildtakt (1/60 s, der
 * Wolf steht fern bei Kachel 2 und ruehrt sich nicht):
 *
 *   A  ungestoert bis `--bis` Sekunden - zwei Klappenzyklen (8,4 s) und
 *      gut drei Kahnfahrten hin und zurueck (5,24 s). Alle `--alle` Bilder
 *      jede getragene Kugel messen. GRUEN, wenn |Luft| <= 2 px (R4), solange
 *      sie getragen wird, und wenn keine unterwegs verloren geht.
 *   B  der Wolf steht rechts vom Ball auf dem Kahn, dreht sich um, tritt.
 *      GRUEN, wenn der Ball weggetreten zaehlt und davonfliegt.
 *   C  der Wolf laeuft von links in den Ball auf dem Kahn (Anstoss). GRUEN,
 *      wenn der Ball danach auf dem Kahn rollt, statt hindurchzufallen.
 *   D  Spielstand mitten in der Fahrt sichern (Ball rollt gerade die
 *      Klappe hinab), weiterspielen; denselben Stand in eine frisch
 *      gestartete Szene mit anderem Startwert laden, gleich weit spielen.
 *      GRUEN, wenn die Pruefsummen gleich sind.
 *   E  Bilder fuer das Auge (nicht gewertet): Klappe zu, im Schwenk, offen,
 *      wieder zu; Kahn links, Mitte, rechts.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { messChrome } from "./mess-chrome.mjs";
import { OBERKANTE } from "../kunst/vorlage/regeln-kulisse.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ORT = new URL("..", import.meta.url);
const pfad = (rel) => decodeURIComponent(new URL(rel, ORT).pathname).replace(/^\//, "");

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9484));
const STARTWERT = Number(schalter("--startwert", 7));
const BIS = Number(schalter("--bis", 17));
const ALLE = Number(schalter("--alle", 3));
const BILDER = schalter("--bilder", "ausgabe/mitfahren");
const MIT_BILDERN = !process.argv.includes("--ohne-bilder");
/** R4: so viel Luft darf sein - und so tief darf er hoechstens drinstecken. */
const ERLAUBT = 2;
const DECKT = 24;

// --- Atlas: dieselben Pixel, die die Szene zeichnet. -------------------------
const atlas = JSON.parse(await readFile(pfad("ausgabe/atlas/kulisse.json"), "utf8"));
const teile = JSON.parse(await readFile(pfad("ausgabe/atlas/kulisse-teile.json"), "utf8"));
const ZOOM = teile.zoom;
const { data: px, info: blatt } = await sharp(pfad("ausgabe/atlas/kulisse.png"))
  .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const deckSpeicher = new Map();
/** Sichtbares Deck an Spielspalte `sp` eines Bildes, in Spielpixeln vom oberen Bildrand. */
function deckOben(bild, sp) {
  if (OBERKANTE[bild] !== undefined) return OBERKANTE[bild];
  const schluessel = `${bild}:${sp}`;
  if (deckSpeicher.has(schluessel)) return deckSpeicher.get(schluessel);
  const f = atlas.frames[bild].frame;
  let oben = f.h;
  for (let c = sp * ZOOM; c < Math.min(f.w, (sp + 1) * ZOOM); c++)
    for (let r = 0; r < oben; r++)
      if (px[((f.y + r) * blatt.width + f.x + c) * 4 + 3] > DECKT) { oben = r; break; }
  deckSpeicher.set(schluessel, oben / ZOOM);
  return oben / ZOOM;
}

/** Luft zwischen Ball und Deck, im Rahmen der Unterlage. */
function luft(t, b) {
  const c = Math.cos(t.winkel), s = Math.sin(t.winkel);
  const dx = b.x - t.x, dy = b.y - t.y;
  const cu = c * dx + s * dy, cv = -s * dx + c * dy;
  const links = -t.ox * t.dw, oben = -t.oy * t.dh;
  let am = Infinity;
  for (let u = Math.ceil(cu - b.r); u <= Math.floor(cu + b.r); u++) {
    const du = u + 0.5 - cu;
    if (Math.abs(du) >= b.r) continue;
    const sp = Math.floor(u + 0.5 - links);
    if (sp < 0 || sp >= t.dw) continue;
    am = Math.min(am, oben + deckOben(t.bild, sp) - (cv + Math.sqrt(b.r * b.r - du * du)));
  }
  return { luft: am, u: cu - links };
}

// --- In der Seite. -------------------------------------------------------------
const SEITE = `
globalThis.__mit = (() => {
  const SCHRITT_MS = 1000 / 60;
  const hol = () => globalThis.messhaken.scene.getScene("probe");
  async function neustart(startwert, kachel = 2) {
    let s = hol();
    s.messungAnkuendigen(startwert);
    s.scene.restart();
    for (let i = 0; i < 300; i++) {
      await new Promise((r) => setTimeout(r, 15));
      s = hol();
      if (s && s.wolf && s.wolf.body && s.sys.isActive()) break;
    }
    if (!s.wolf || !s.wolf.body) throw new Error("Szene kam nicht hoch");
    s.botStarten();
    s.bot.tastenSetzen({});
    s.einsetzen(kachel);
    return s;
  }
  function schritt(s, tasten = {}) {
    s.bot.tastenSetzen(tasten);
    s.botTakt += SCHRITT_MS;
    s.sys.step(s.botTakt, SCHRITT_MS);
  }
  const bild = (o) => ({ bild: o.frame.name, x: o.x, y: o.y, winkel: o.rotation,
    ox: o.originX, oy: o.originY, dw: o.displayWidth, dh: o.displayHeight });
  function erfassen(s) {
    const baelle = s.beute.getChildren().map((b) => ({
      nr: b.getData("nr"), traeger: b.getData("traeger") ?? null,
      x: b.x, y: b.y, r: b.displayHeight / 2, aktiv: b.active,
      weg: !!b.getData("weg"), wach: !!b.body.allowGravity,
      unten: b.body.bottom }));
    return { uhr: s.uhr, klappe: bild(s.klappe), kahn: bild(s.kahn),
             kahnOben: s.kahnKoerper.body.y, baelle,
             getreten: s.getreten, platin: s.platinMoeglich };
  }
  return { neustart, schritt, erfassen, hol };
})();
"ok"`;

const { werten, schliessen, ws } = await messChrome({ port: PORT });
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

const fmt = (n, s = 2) => (Math.round(n * 10 ** s) / 10 ** s).toFixed(s).replace(".", ",");
const urteile = [];
const urteil = (gruen, text) => { urteile.push(gruen); console.log(`  ${gruen ? "GRUEN" : "ROT  "}  ${text}`); };

try {
  await werten(SEITE);
  console.log(`Mitfahren (R6) - angekuendigt, Startwert ${STARTWERT}, 1/60 s je Bild, `
    + `Probe alle ${ALLE} Bilder bis ${BIS} s\n`);

  // --- A: ungestoert ------------------------------------------------------------
  const proben = await werten(`(async () => {
    const M = globalThis.__mit; const s = await M.neustart(${STARTWERT});
    const aus = [M.erfassen(s)]; let n = 0;
    while (s.uhr < ${BIS}) { M.schritt(s); if (++n % ${ALLE} === 0) aus.push(M.erfassen(s)); }
    return aus;
  })()`);
  const anfang = proben[0].baelle.filter((b) => b.traeger);
  if (!anfang.length) urteil(false, "Kein Ball liegt beim Start auf Klappe oder Kahn - nichts zu pruefen.");
  for (const b0 of anfang) {
    const reihe = proben.map((p) => {
      const b = p.baelle.find((x) => x.nr === b0.nr);
      const t = b0.traeger === "klappe" ? p.klappe : p.kahn;
      if (!b || !b.traeger) return { uhr: p.uhr, getragen: false, b, t };
      return { uhr: p.uhr, getragen: true, ...luft(t, b), b, t };
    });
    const getragen = reihe.filter((r) => r.getragen);
    const verloren = reihe.find((r) => !r.getragen);
    const max = getragen.reduce((m, r) => Math.max(m, Math.abs(r.luft)), 0);
    const lo = Math.min(...getragen.map((r) => r.luft)), hi = Math.max(...getragen.map((r) => r.luft));
    urteil(max <= ERLAUBT && !verloren,
      `Ball ${b0.nr} auf ${b0.traeger}: ${getragen.length}/${reihe.length} Proben getragen, `
      + `Luft ${fmt(lo)} bis ${fmt(hi)} px, groesste ${fmt(max)} px (erlaubt ${ERLAUBT})`
      + (verloren ? ` - NICHT MEHR GETRAGEN ab ${fmt(verloren.uhr)} s` : ""));
    if (b0.traeger === "klappe") {
      const phase = (r) => {
        const w = Math.abs(r.t.winkel * 180 / Math.PI);
        return w < 0.01 ? "zu" : w > 71.99 ? "offen" : "schwenkt";
      };
      for (const ph of ["zu", "schwenkt", "offen"]) {
        const g = getragen.filter((r) => phase(r) === ph);
        if (g.length) console.log(`           ${ph.padEnd(8)} ${String(g.length).padStart(3)} Proben, `
          + `groesste |Luft| ${fmt(g.reduce((m, r) => Math.max(m, Math.abs(r.luft)), 0))} px`);
      }
      const anschlag = getragen.find((r) => r.u < getragen[0].u - 1 && Math.abs(r.u - b0.r) < 0.5);
      console.log(`           am Deck: u ${fmt(getragen[0].u, 1)} -> ${fmt(getragen.at(-1).u, 1)} px`
        + (anschlag ? `, am Anschlag (Scharnier) ab ${fmt(anschlag.uhr)} s` : ""));
    } else {
      const xs = getragen.map((r) => r.t.x / 48);
      const us = getragen.map((r) => r.u);
      console.log(`           Kahn von Kachel ${fmt(Math.min(...xs))} bis ${fmt(Math.max(...xs))}, `
        + `Ball am Deck bei u ${fmt(Math.min(...us), 1)}-${fmt(Math.max(...us), 1)} px`);
    }
  }
  urteil(proben.at(-1).platin, `Platin nach ${BIS} s ungestoert noch moeglich (kein Ball verloren)`);

  // --- B: Tritt vom Kahn ---------------------------------------------------------
  const tritt = await werten(`(async () => {
    const M = globalThis.__mit; const s = await M.neustart(${STARTWERT}, 68.4);
    const ball = () => s.beute.getChildren().find((b) => b.getData("nr") === 8);
    const b0 = ball(); if (!b0 || !b0.getData("traeger")) return { fehler: "Ball 8 liegt nicht auf dem Kahn" };
    const vorher = { getreten: s.getreten };
    // Umdrehen und herangehen, bis der Ball in Trittweite ist - aber nicht beruehren.
    let n = 0;
    while (s.wolf.x - ball().x > 64 && n++ < 240) M.schritt(s, { links: true });
    const abstand = s.wolf.x - ball().x;
    const start = { x: ball().x, y: ball().y, kahnOben: s.kahnKoerper.body.y };
    for (let i = 0; i < 4; i++) M.schritt(s, { schiessen: true });
    const spur = [];
    for (let i = 0; i < 40; i++) { M.schritt(s); const b = ball();
      spur.push(b ? { x: b.x, y: b.y, weg: !!b.getData("weg"), getragen: !!b.getData("traeger") } : null); }
    return { abstand, bilder: n, getretenVorher: vorher.getreten, getreten: s.getreten,
             start, spur, platin: s.platinMoeglich };
  })()`);
  if (tritt.fehler) urteil(false, `Tritt vom Kahn: ${tritt.fehler}`);
  else {
    // Ein Tritt schickt den Ball WEIT, nicht hoch: 620 px/s waagerecht,
    // 380 px/s Hub - das sind 36 px Scheitel bei 2000 px/s^2.
    const da = tritt.spur.filter(Boolean);
    const hoch = Math.min(...da.map((p) => p.y));
    const weit = Math.max(...da.map((p) => Math.abs(p.x - tritt.start.x)));
    const weg = da.some((p) => p.weg) && !da.some((p) => p.weg && p.getragen);
    urteil(tritt.getreten === tritt.getretenVorher + 1 && weg && weit >= 100,
      `Tritt vom Kahn: nach ${tritt.bilder} Bildern Anlauf aus ${fmt(tritt.abstand, 1)} px getreten, `
      + `getreten ${tritt.getretenVorher} -> ${tritt.getreten}, in 40 Bildern ${fmt(weit, 0)} px weit, `
      + `Scheitel ${fmt(tritt.start.kahnOben - (hoch + 16.75), 0)} px ueber dem Kahnkoerper`);
  }

  // --- C: Anstoss auf dem Kahn -------------------------------------------------
  const stoss = await werten(`(async () => {
    const M = globalThis.__mit; const s = await M.neustart(${STARTWERT}, 65.15);
    const ball = () => s.beute.getChildren().find((b) => b.getData("nr") === 8);
    let n = 0;
    while (!ball().getData("angestossen") && n++ < 240) M.schritt(s, { rechts: true });
    const angestossen = !!ball().getData("angestossen");
    const spur = [];
    for (let i = 0; i < 48; i++) { M.schritt(s); const b = ball();
      spur.push(b && b.active ? { unten: b.body.bottom, kahnOben: s.kahnKoerper.body.y,
        ueberKahn: b.x > s.kahnKoerper.x && b.x < s.kahnKoerper.x + s.kahnKoerper.width } : null); }
    return { angestossen, bilder: n, spur };
  })()`);
  {
    const ueber = stoss.spur.filter((p) => p && p.ueberKahn);
    const tiefste = ueber.reduce((m, p) => Math.max(m, p.unten - p.kahnOben), -Infinity);
    const da = stoss.spur.filter(Boolean).length;
    urteil(stoss.angestossen && da === stoss.spur.length && tiefste <= ERLAUBT,
      `Anstoss auf dem Kahn: nach ${stoss.bilder} Bildern angestossen, ${da}/${stoss.spur.length} Bilder `
      + `danach noch da, ueber dem Kahn hoechstens ${fmt(tiefste, 1)} px im Kahnkoerper `
      + `(faellt nicht hindurch)`);
  }

  // --- D: Spielstand mitten in der Fahrt ----------------------------------------
  for (const t of [4.55, 1.31]) {
    const a = await werten(`(async () => {
      const M = globalThis.__mit; const s = await M.neustart(${STARTWERT});
      while (s.uhr < ${t}) M.schritt(s);
      const st = JSON.stringify(s.standSichern());
      const b7 = s.beute.getChildren().find((b) => b.getData("nr") === 7);
      const lage = { u: b7.getData("u"), vu: b7.getData("vu") };
      for (let i = 0; i < 90; i++) M.schritt(s);
      return { st, lage, p: s.zustandsPruefsumme() };
    })()`);
    const b = await werten(`(async () => {
      const M = globalThis.__mit; const s = await M.neustart(${STARTWERT + 1000});
      s.standLaden(JSON.parse(${JSON.stringify(a.st)}));
      for (let i = 0; i < 90; i++) M.schritt(s);
      return { p: s.zustandsPruefsumme() };
    })()`);
    urteil(a.p === b.p,
      `Stand bei ${fmt(t)} s (Ball 7 bei u ${fmt(a.lage.u, 1)}, rollt ${fmt(a.lage.vu, 0)} px/s), `
      + `90 Bilder weiter: ${a.p} / geladen in frische Szene ${b.p}`);
  }

  // --- E: Bilder -----------------------------------------------------------------
  if (MIT_BILDERN) {
    await mkdir(pfad(BILDER + "/"), { recursive: true });
    await cdp("Emulation.setDeviceMetricsOverride",
      { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await werten(`(async () => { globalThis.__mitS = await globalThis.__mit.neustart(${STARTWERT}); return 1; })()`);
    const BILD = [
      [0.5, "klappe-zu"], [1.31, "kahn-mitte"], [2.62, "kahn-rechts"], [4.5, "klappe-schwenkt"],
      [4.75, "klappe-schwenkt-spaet"], [5.24, "kahn-links"], [6.0, "klappe-offen"], [9.0, "klappe-wieder-zu"],
    ];
    console.log("");
    for (const [t, name] of BILD) {
      const lage = await werten(`(() => {
        const M = globalThis.__mit, s = globalThis.__mitS;
        while (s.uhr < ${t}) M.schritt(s);
        const c = s.cameras.main; c.stopFollow(); c.setScroll(2560, 0);
        // Ein Bild zeichnen, ohne die Welt weiterzurechnen (Zeitschritt 0).
        s.game.step(s.botTakt, 0);
        return { uhr: s.uhr };
      })()`);
      await werten(`new Promise((r) => setTimeout(r, 120))`);
      const welt = name.startsWith("klappe")
        ? { x: 2610, y: 420, w: 380, h: 230 }
        : { x: 3060, y: 540, w: 680, h: 140 };   // fest: man soll die Fahrt sehen
      const r = await cdp("Page.captureScreenshot", { format: "png",
        clip: { x: welt.x - 2560, y: welt.y, width: welt.w, height: welt.h, scale: 2 } });
      const datei = `${BILDER}/${name}-${fmt(lage.uhr)}s.png`;
      await writeFile(pfad(datei), Buffer.from(r.data, "base64"));
      console.log(`  Bild ${datei}`);
    }
  }
} finally {
  await schliessen();
}

const alle = urteile.every(Boolean);
console.log(`\n${alle ? "GRUEN" : "ROT"}: ${urteile.filter(Boolean).length}/${urteile.length} Pruefungen bestanden.`);
process.exit(alle ? 0 : 1);
