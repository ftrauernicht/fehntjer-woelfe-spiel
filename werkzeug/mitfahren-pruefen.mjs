#!/usr/bin/env node
/**
 * FAEHRT MIT, WAS AUF KLAPPE UND KAHN LIEGT? (ADR 0030)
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
 * (Alpha > 24) je Spielspalte. Wo ein GELAENDER vor dem Deck steht, ist
 * schon dessen weisser Grund deckend; dort gilt die Bohlenlage: die erste
 * Zeile unter der Gelaenderkante, in der die dunkle
 * Umrisslinie ueber 80 % der Bildbreite laeuft. (Anders gemessen als in
 * kulisse-bauen.mjs, das je Spalte sucht - mit Absicht.) Luft = kleinster
 * senkrechter Abstand (im Rahmen der Unterlage) zwischen Kreisrand und Deck
 * ueber die Spalten unter dem Ball: positiv schwebt er, negativ steckt er.
 *
 * Die Laeufe, alle angekuendigt und mit festem Bildtakt (1/60 s, der
 * Wolf steht fern bei Kachel 2 und ruehrt sich nicht, ausser in B, C, F):
 *
 *   A  ungestoert bis `--bis` Sekunden - zwei Klappenzyklen (8,4 s) und
 *      gut drei Kahnfahrten hin und zurueck (5,24 s). Alle `--alle` Bilder
 *      jede getragene Kugel messen. GRUEN, wenn |Luft| <= 2 px (R4), solange
 *      sie getragen wird, und wenn keine unterwegs verloren geht. Auf der
 *      Klappe dazu: Er bleibt auf 2 px an seinem Platz am Deck (die Leiste
 *      haelt ihn, Betreiber 18.12.), und er beruehrt die Leiste - Abstand
 *      seiner Mitte zur oberen Leistenkante gleich r, auf 1 px; auch das aus
 *      der Lage des Leistenbildes gerechnet, nicht aus der Logik.
 *   B  der Wolf steht rechts vom Ball auf dem Kahn, dreht sich um, tritt.
 *      GRUEN, wenn der Ball weggetreten zaehlt und davonfliegt.
 *   C  der Wolf laeuft von links in den Ball auf dem Kahn (Anstoss). GRUEN,
 *      wenn der Ball danach auf dem Kahn rollt, statt hindurchzufallen.
 *   D  Spielstand mitten in der Fahrt sichern (die Klappe schwenkt
 *      gerade), weiterspielen; denselben Stand in eine frisch gestartete
 *      Szene mit anderem Startwert laden, gleich weit spielen. GRUEN, wenn
 *      die Pruefsummen gleich sind.
 *   F  der Wolf laeuft ueber die geschlossene Klappe, von Kachel 56,2
 *      (gleich hinter dem Scharnier; das Ufer davor liegt 55 px tiefer,
 *      hinauf geht es nur im Sprung) bis 60. GRUEN, wenn er ankommt, ohne stehenzubleiben oder zu fallen - die
 *      Leiste ist nur ein Bild, sie darf ihn nicht aufhalten. Ball 58,5
 *      liegt ihm dabei im Weg; dass er ihn anstoesst, ist gewollt.
 *   G  Ball 7 auf der geschlossenen Klappe und Ball 8 auf dem Kahn werden
 *      geweckt und angeschoben, wie es der Zusammenstoss mit einem anderen
 *      Ball tut, und bleiben auf ihrem Deck liegen. GRUEN, wenn jeder vor
 *      4 s wieder aufliegt und von da an bis `--bis` getragen bleibt, mit
 *      |Luft| <= 2 px, der auf der Klappe auch, waehrend sie offen ist. Bis
 *      zum 29.12. blieb so ein Ball an seinem Weltplatz und hing bei offener
 *      Klappe ueber dem Wasser (Rueckmeldung aus Level 2).
 *   E  Bilder fuer das Auge (nicht gewertet): Klappe zu, im Schwenk, offen,
 *      wieder zu, Leiste und Ball aus der Naehe (zu und offen, vierfach),
 *      der Wolf auf der Bruecke; Kahn links, Mitte, rechts.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { BRUECKE } from "../src/logik/bruecke.ts";
import { messChrome } from "./mess-chrome.mjs";
import { GELAENDER } from "../kunst/vorlage/regeln-kulisse.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ORT = new URL("..", import.meta.url);
const pfad = (rel) => decodeURIComponent(new URL(rel, ORT).pathname).replace(/^\/([A-Za-z]:)/, "$1");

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
/** Der Wolf: dieselben Pixel, die die Szene zeichnet - fuer seine Sohle. */
const wolfAtlas = JSON.parse(await readFile(pfad("ausgabe/atlas/wolf.json"), "utf8")).frames;
const { data: wpx, info: wblatt } = await sharp(pfad("ausgabe/atlas/wolf.png"))
  .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const sohlenSpeicher = new Map();
/** Unterste deckende Reihe (Alpha > 24) eines Wolfsbildes, in Texturpixeln von oben. */
function sohle(name) {
  if (sohlenSpeicher.has(name)) return sohlenSpeicher.get(name);
  const f = wolfAtlas[name].frame;
  let u = 0;
  suche: for (let y = f.h - 1; y >= 0; y--)
    for (let x = 0; x < f.w; x++)
      if (wpx[((f.y + y) * wblatt.width + f.x + x) * 4 + 3] > DECKT) { u = y + 1; break suche; }
  sohlenSpeicher.set(name, u);
  return u;
}
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

const deckSpeicher = new Map();
const dunkel = (f, c, r) => {
  const i = ((f.y + r) * blatt.width + f.x + c) * 4;
  return px[i + 3] > 128 && px[i] + px[i + 1] + px[i + 2] < 200;
};
/** Die Bohlenlage hinter einem Gelaender: erste Zeile ab GELAENDER mit 80 % dunkler Linie. */
function bohlen(bild) {
  const f = atlas.frames[bild].frame;
  for (let r = GELAENDER[bild] * ZOOM; r < f.h; r++) {
    let n = 0;
    for (let c = 0; c < f.w; c++) if (dunkel(f, c, r)) n++;
    if (n >= 0.8 * f.w) return r / ZOOM;
  }
  return f.h / ZOOM;
}
/** Sichtbares Deck an Spielspalte `sp` eines Bildes, in Spielpixeln vom oberen Bildrand. */
function deckOben(bild, sp) {
  if (GELAENDER[bild] !== undefined) {
    if (!deckSpeicher.has(bild)) deckSpeicher.set(bild, bohlen(bild));
    return deckSpeicher.get(bild);
  }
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

/**
 * Wo im Leistenbild der dunkle Umriss aussen liegt - links, rechts, oben,
 * in Spielpixeln vom Bildrand. Gemessen an den Pixeln: Das Auge sieht die
 * Leiste dort, wo sie dunkel wird; der weisse Rand steht vor weissem Grund.
 */
function umriss(bild) {
  const f = atlas.frames[bild].frame;
  let l = f.w, r = -1, o = f.h;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++)
    if (dunkel(f, x, y)) { l = Math.min(l, x); r = Math.max(r, x); o = Math.min(o, y); }
  return { links: l / ZOOM, rechts: (r + 1) / ZOOM, oben: o / ZOOM, b: f.w / ZOOM, h: f.h / ZOOM };
}

/**
 * Beruehrt der Ball die Leiste? Abstand seiner Mitte zur oberen Ecke ihres
 * Umrisses auf der Seite, die ihm zugewandt ist (ohne Rundung), minus r.
 * Und wie weit steht ihre Unterkante vom Deck ab.
 */
function leisteAnBall(t, l, b) {
  const um = umriss(l.bild);
  const c = Math.cos(t.winkel), s = Math.sin(t.winkel);
  const imRahmen = (x, y) => ({ u: c * (x - t.x) + s * (y - t.y), v: -s * (x - t.x) + c * (y - t.y) });
  const ball = imRahmen(b.x, b.y), fuss = imRahmen(l.x, l.y);   // Ursprung der Leiste: Mitte unten
  const kanteU = fuss.u + (ball.u > fuss.u ? um.rechts : um.links) - um.b / 2;
  const kanteV = fuss.v - um.h + um.oben;
  const links = -t.ox * t.dw, oben = -t.oy * t.dh;
  return { beruehrt: Math.hypot(ball.u - kanteU, ball.v - kanteV) - b.r,
           unterkante: fuss.v - (oben + deckOben(t.bild, Math.floor(fuss.u - links))),
           hoehe: oben + deckOben(t.bild, Math.floor(fuss.u - links)) - kanteV };
}

/**
 * Steigt ein Ball, der die Unterlage verlaesst, mehr, als sein Schwung
 * erklaert? Groesster Anstieg in einem Bild gegen -vy/60 + 1 px; dazu, wo
 * sein Fuss vor dem Verlassen gegen den Koerper lag.
 */
function huepfer(was, spur, koerperOben) {
  let schlimmster = { mehr: -Infinity }, ab = null, hoechster = { stieg: 0, erklaert: 0 };
  for (let i = 1; i < spur.length; i++) {
    const a = spur[i - 1], b = spur[i];
    if (!a || !b) continue;
    if (a.getragen && !b.getragen && !ab) ab = { fuss: koerperOben - a.unten, i };
    const stieg = a.y - b.y, erklaert = Math.max(0, -b.vy / 60, -a.vy / 60);
    if (stieg - erklaert > schlimmster.mehr) schlimmster = { mehr: stieg - erklaert, stieg, erklaert };
    if (stieg > hoechster.stieg) hoechster = { stieg, erklaert };
  }
  urteil(ab !== null && schlimmster.mehr <= 1,
    `${was}: ${ab ? `verlaesst die Klappe in Bild ${ab.i}, Fuss vorher ${fmt(ab.fuss, 1)} px ueber dem Koerper`
      : "verlaesst die Klappe nicht"}; `
    + `groesster Anstieg in einem Bild ${fmt(hoechster.stieg, 1)} px bei ${fmt(hoechster.erklaert, 1)} px Schwung; `
    + `mehr als der Schwung hoechstens ${fmt(Math.max(0, schlimmster.mehr), 1)} px (erlaubt 1; frueher 11)`);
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
    const leisten = s.traeger.flatMap((t) => t.leisten.map((l) => ({ traeger: t.name, ...bild(l.bild) })));
    // Jede Unterlage unter ihrem eigenen Namen: Ein Level hat mehrere.
    const unterlagen = Object.fromEntries(s.traeger.map((t) => [t.name, bild(t.bild)]));
    return { uhr: s.uhr, unterlagen, klappe: bild(s.klappen[0].bild), kahn: bild(s.kaehne[0].bild), leisten,
             kahnOben: s.kaehne[0].koerper.body.y, baelle,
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
      const t = p.unterlagen[b0.traeger];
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
    if (b0.traeger.startsWith("klappe")) {
      const phase = (r) => {
        const w = Math.abs(r.t.winkel * 180 / Math.PI);
        return w < 0.01 ? "zu" : w > 71.99 ? "offen" : "schwenkt";
      };
      for (const ph of ["zu", "schwenkt", "offen"]) {
        const g = getragen.filter((r) => phase(r) === ph);
        if (g.length) console.log(`           ${ph.padEnd(8)} ${String(g.length).padStart(3)} Proben, `
          + `groesste |Luft| ${fmt(g.reduce((m, r) => Math.max(m, Math.abs(r.luft)), 0))} px`);
      }
      const us = getragen.map((r) => r.u);
      const weg = Math.max(...us.map((u) => Math.abs(u - us[0])));
      urteil(weg <= ERLAUBT && getragen.length === reihe.length,
        `Ball ${b0.nr} bleibt an seinem Platz: u ${fmt(us[0], 1)} px beim Start, `
        + `${fmt(Math.min(...us), 1)} bis ${fmt(Math.max(...us), 1)} px ueber ${fmt(BIS / 8.4, 1)} Klappenzyklen, `
        + `hoechstens ${fmt(weg)} px daneben (erlaubt ${ERLAUBT})`);
      // Welche Leiste gehoert zu ihm? Die naechste.
      const anLeiste = getragen.map((r) => {
        const p = proben.find((q) => q.uhr === r.uhr);
        const l = p.leisten.filter((x) => x.traeger === b0.traeger)
          .map((x) => ({ x, d: Math.hypot(x.x - r.b.x, x.y - r.b.y) })).sort((a, b) => a.d - b.d)[0]?.x;
        return l ? leisteAnBall(r.t, l, r.b) : null;
      });
      if (anLeiste.some((a) => !a)) urteil(false, `Ball ${b0.nr}: keine Leiste auf der Klappe`);
      else {
        const lo2 = Math.min(...anLeiste.map((a) => a.beruehrt)), hi2 = Math.max(...anLeiste.map((a) => a.beruehrt));
        const unt = Math.max(...anLeiste.map((a) => Math.abs(a.unterkante)));
        urteil(Math.max(-lo2, hi2) <= 1 && unt <= 1.5,
          `Ball ${b0.nr} lehnt an der Leiste (${fmt(anLeiste[0].hoehe, 1)} px ueber den Bohlen): `
          + `Mitte zur Leistenkante r ${lo2 >= 0 ? "+" : ""}${fmt(lo2)} bis +${fmt(hi2)} px (erlaubt 1), `
          + `Leiste steckt ${fmt(unt, 1)} px in der Bohlenlinie (gebaut: 1)`);
      }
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
    const start = { x: ball().x, y: ball().y, kahnOben: s.kaehne[0].koerper.body.y };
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
    // Links liegt die feste Auffahrt der Klappe im Wasser; an ihr ist Schluss.
    const anleger = 56 * 48 + BRUECKE.DECK - BRUECKE.AUFLAGE + BRUECKE.AUFFAHRT;
    const frei = tritt.start.x - 16.75 - anleger;
    urteil(tritt.getreten === tritt.getretenVorher + 1 && weg && weit >= Math.min(100, frei - 1),
      `Tritt vom Kahn: nach ${tritt.bilder} Bildern Anlauf aus ${fmt(tritt.abstand, 1)} px getreten, `
      + `getreten ${tritt.getretenVorher} -> ${tritt.getreten}, in 40 Bildern ${fmt(weit, 0)} px weit, `
      + `von x ${fmt(tritt.start.x, 0)} bis ${fmt(da.at(-1).x, 0)}, `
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
      spur.push(b && b.active ? { unten: b.body.bottom, kahnOben: s.kaehne[0].koerper.body.y,
        ueberKahn: b.x > s.kaehne[0].koerper.x && b.x < s.kaehne[0].koerper.x + s.kaehne[0].koerper.width } : null); }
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

  // --- F: der Wolf ueber die geschlossene Klappe -------------------------------
  const quer = await werten(`(async () => {
    const M = globalThis.__mit; const s = await M.neustart(${STARTWERT}, 56.2);
    for (let i = 0; i < 10; i++) M.schritt(s);            // ankommen, stehen
    const spur = []; let n = 0;
    while (s.wolf.x / 48 < 60 && n++ < 240) {
      M.schritt(s, { rechts: true });
      const w = s.wolf, b7 = s.beute.getChildren().find((b) => b.getData("nr") === 7);
      spur.push({ x: w.x / 48, unten: w.body.bottom, lebt: s.lebt,
                  steht: w.body.blocked.right || w.body.touching.right,
                  klappe: s.klappen[0].bild.angle, auf: w.body.blocked.down || w.body.touching.down,
                  wolf: { bild: w.frame.name, y: w.y, oy: w.originY, h: w.frame.height, sy: w.scaleY },
                  ball: b7 ? { y: b7.y, vy: b7.body.velocity.y, getragen: !!b7.getData("traeger"),
                               unten: b7.body.bottom } : null });
    }
    const b7 = s.beute.getChildren().find((b) => b.getData("nr") === 7);
    return { spur, bilder: n, ball7: b7 ? { angestossen: !!b7.getData("angestossen"),
      traeger: b7.getData("traeger") ?? null } : null,
      klappeOben: s.klappen[0].koerper.body.y, klappe: M.erfassen(s).klappe };
  })()`);
  {
    const sp = quer.spur;
    const an = sp.at(-1).x >= 60;
    // Nach dem Anlaufen (12 Bilder) darf er nie mehr langsamer als halb so schnell werden.
    const tempo = sp.slice(1).map((p, i) => (p.x - sp[i].x) * 48 * 60);
    const voll = Math.max(...tempo);
    const lahm = tempo.slice(12).filter((v) => v < voll / 2).length;
    const gestossen = sp.filter((p) => p.steht).map((p) => fmt(p.x));
    const hoehen = sp.map((p) => p.unten - quer.klappeOben);
    urteil(an && lahm === 0 && sp.every((p) => p.lebt) && sp.every((p) => Math.abs(p.klappe) < 0.01),
      `Wolf ueber die Klappe: Kachel ${fmt(sp[0].x)} -> ${fmt(sp.at(-1).x)} in ${quer.bilder} Bildern, `
      + `Tempo bis ${fmt(voll, 0)} px/s, ${lahm} Bilder unter halbem Tempo, `
      + `${gestossen.length} Bilder an etwas gestossen${gestossen.length ? ` (bei Kachel ${gestossen.join(", ")})` : ""}, `
      + `Koerper ${fmt(Math.min(...hoehen), 1)} bis ${fmt(Math.max(...hoehen), 1)} px zur Klappenoberkante; `
      + `Ball 7 ${quer.ball7?.angestossen ? "angestossen" : "nicht beruehrt"}`);

    // DIE SOHLE AUF DEN BOHLEN - aus dem Bild, nicht aus dem Koerper. Unterste
    // deckende Reihe des Wolfsbildes, das gerade gezeichnet ist, gegen die
    // Bohlenlinie der Klappe (deckOben, aus den Atlaspixeln). Ein Laufzyklus
    // hebt und senkt die Sohle von Bild zu Bild (Zeichnung, nicht Physik);
    // gewertet wird darum der Median ueber alle Bilder auf der Klappe, und
    // die Spanne steht daneben.
    const kl = quer.klappe;
    const bohlenY = kl.y - kl.oy * kl.dh + deckOben(kl.bild, 100);
    const luftW = sp.filter((p) => p.auf).map((p) =>
      bohlenY - (p.wolf.y + (sohle(p.wolf.bild) - p.wolf.oy * p.wolf.h) * p.wolf.sy));
    const mitte = median(luftW);
    urteil(Math.abs(mitte) <= ERLAUBT,
      `Wolfssohle auf den Bohlen (Bild gegen Bild): Median ${fmt(mitte, 1)} px Luft ueber ${luftW.length} `
      + `Bildern, Spanne ${fmt(Math.min(...luftW), 1)} bis ${fmt(Math.max(...luftW), 1)} px (Laufzyklus), `
      + `Bohlenlinie bei y ${fmt(bohlenY, 1)}, Koerperoberkante bei ${fmt(quer.klappeOben, 1)}`);

    // ANSTOSS AUF DER KLAPPE: Wird er angehoben? Der Stoss selbst gibt ihm
    // Schwung nach oben; mehr als das (plus 1 px) darf er in keinem Bild
    // steigen - frueher sprang er 11 px auf den Koerper.
    huepfer("Anstoss auf der Klappe", sp.map((p) => p.ball), quer.klappeOben);
  }

  // --- H: Tritt auf der Klappe ---------------------------------------------------
  const trittK = await werten(`(async () => {
    const M = globalThis.__mit; const s = await M.neustart(${STARTWERT}, 56.2);
    const ball = () => s.beute.getChildren().find((b) => b.getData("nr") === 7);
    for (let i = 0; i < 10; i++) M.schritt(s);
    let n = 0;
    while (ball().x - s.wolf.x > 64 && n++ < 240) M.schritt(s, { rechts: true });
    const vorher = s.getreten, spur = [];
    for (let i = 0; i < 30; i++) {
      M.schritt(s, i < 4 ? { schiessen: true } : {});
      const b = ball();
      spur.push(b ? { y: b.y, vy: b.body.velocity.y, getragen: !!b.getData("traeger"), unten: b.body.bottom } : null);
    }
    return { spur, vorher, getreten: s.getreten, klappeOben: s.klappen[0].koerper.body.y };
  })()`);
  urteil(trittK.getreten === trittK.vorher + 1, `Tritt auf der Klappe: getreten ${trittK.vorher} -> ${trittK.getreten}`);
  huepfer("Tritt auf der Klappe", trittK.spur, trittK.klappeOben);

  // --- G: gestossen, liegen geblieben - faehrt er wieder mit? ---------------------
  // Ein Ball, den ein anderer trifft, wird nur geweckt (collider beute/beute in der
  // Szene: ballWecken, kein "angestossen", er verblasst nie). Bleibt er auf der
  // Klappe liegen, muss er beim naechsten Schwenk mitgehen - bis zum 29.12. blieb
  // er an seinem Weltplatz und hing bei offener Klappe ueber dem Wasser, fuer
  // immer. Dasselbe auf dem Kahn. Gestossen wird hier wie vom Collider: wecken
  // und Schwung geben; danach rechnet allein das Spiel.
  for (const [nr, vx, art, auf] of [[7, 60, "Klappe", "auf der Klappe"], [8, 30, "Kahn", "auf dem Kahn"]]) {
    const g = await werten(`(async () => {
      const M = globalThis.__mit; const s = await M.neustart(${STARTWERT});
      while (s.uhr < 0.5) M.schritt(s);
      const ball = () => s.beute.getChildren().find((b) => b.getData("nr") === ${nr});
      const b = ball(); const u0 = b.getData("u");
      s.ballWecken(b); b.body.setVelocity(${vx}, -40);
      const aus = []; let n = 0;
      while (s.uhr < ${BIS}) { M.schritt(s); if (++n % ${ALLE} === 0) aus.push(M.erfassen(s)); }
      return { u0, aus };
    })()`);
    const reihe = g.aus.map((p) => {
      const b = p.baelle.find((x) => x.nr === nr);
      if (!b) return { uhr: p.uhr, weg: true };
      if (!b.traeger) return { uhr: p.uhr, getragen: false, b };
      return { uhr: p.uhr, getragen: true, ...luft(p.unterlagen[b.traeger], b), b,
               winkel: Math.abs(p.unterlagen[b.traeger].winkel * 180 / Math.PI) };
    });
    const ab = reihe.findIndex((r) => r.getragen);
    const danach = ab < 0 ? [] : reihe.slice(ab);
    const los = danach.filter((r) => !r.getragen);
    const max = danach.filter((r) => r.getragen).reduce((m, r) => Math.max(m, Math.abs(r.luft)), 0);
    const gekippt = danach.filter((r) => r.getragen && r.winkel > 1).length;
    urteil(ab >= 0 && reihe[ab].uhr < 4 && !los.length && max <= ERLAUBT && (art === "Kahn" || gekippt > 0),
      `Ball ${nr} ${auf} gestossen (${vx} px/s): `
      + (ab < 0 ? "faehrt danach NIE wieder mit"
        : `liegt ab ${fmt(reihe[ab].uhr)} s wieder auf und faehrt mit, `
          + `${danach.length - los.length}/${danach.length} Proben bis ${BIS} s getragen`
          + (art === "Klappe" ? ` (${gekippt} davon mit gehobener Klappe)` : "")
          + `, groesste |Luft| ${fmt(max)} px (erlaubt ${ERLAUBT})`
          + (los.length ? ` - LOS ab ${fmt(los[0].uhr)} s${los[0].weg ? " (verloren)" : ` bei y ${fmt(los[0].b.y, 1)}`}` : "")));
  }

  // --- E: Bilder -----------------------------------------------------------------
  if (MIT_BILDERN) {
    await mkdir(pfad(BILDER + "/"), { recursive: true });
    await cdp("Emulation.setDeviceMetricsOverride",
      { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await werten(`(async () => { globalThis.__mitS = await globalThis.__mit.neustart(${STARTWERT}); return 1; })()`);
    // Ausschnitte in Weltpixeln und Vergroesserung. Die Klappe zu: das Deck
    // mit Leiste und Ball, so eng, wie es geht. Offen und im Schwenk: der
    // ganze Bogen bis zum freien Ende. Nah: Leiste und Ball, vierfach.
    const ZU = { x: 2662, y: 505, w: 320, h: 130, s: 2 };
    const AUF = { x: 2600, y: 290, w: 300, h: 345, s: 2 };
    const BILD = [
      [0.5, "klappe-zu", ZU], [0.5, "nah-zu", { x: 2760, y: 522, w: 90, h: 60, s: 4 }],
      [1.31, "kahn-mitte"], [2.62, "kahn-rechts"],
      [4.5, "klappe-schwenkt", AUF], [4.75, "klappe-schwenkt-spaet", AUF], [5.24, "kahn-links"],
      [6.0, "klappe-offen", AUF], [6.0, "nah-offen", { x: 2678, y: 415, w: 90, h: 95, s: 4 }],
      [9.0, "klappe-wieder-zu", ZU],
    ];
    console.log("");
    for (const [t, name, aus] of BILD) {
      const lage = await werten(`(() => {
        const M = globalThis.__mit, s = globalThis.__mitS;
        while (s.uhr < ${t}) M.schritt(s);
        const c = s.cameras.main; c.stopFollow(); c.setScroll(2560, 0);
        // Ein Bild zeichnen, ohne die Welt weiterzurechnen (Zeitschritt 0).
        s.game.step(s.botTakt, 0);
        return { uhr: s.uhr };
      })()`);
      await werten(`new Promise((r) => setTimeout(r, 120))`);
      const welt = aus ?? { x: 3060, y: 540, w: 680, h: 140, s: 2 };   // Kahn fest: man soll die Fahrt sehen
      const r = await cdp("Page.captureScreenshot", { format: "png",
        clip: { x: welt.x - 2560, y: welt.y, width: welt.w, height: welt.h, scale: welt.s } });
      const datei = `${BILDER}/${name}-${fmt(lage.uhr)}s.png`;
      await writeFile(pfad(datei), Buffer.from(r.data, "base64"));
      console.log(`  Bild ${datei}`);
    }
    // Der Wolf auf der geschlossenen Bruecke: stehend (das Standbild zeigt die
    // Sohle ohne Laufzyklus), im Lauf an der Leiste vorbei, am Ball.
    for (const [bis, name, stehen] of [[56.6, "wolf-auf-der-bruecke", 40],
      [56.9, "wolf-an-der-leiste", 0], [58.0, "wolf-am-ball", 0]]) {
      await werten(`(async () => {
        const M = globalThis.__mit; const s = await M.neustart(${STARTWERT}, 56.2);
        for (let i = 0; i < 10; i++) M.schritt(s);
        let n = 0; while (s.wolf.x / 48 < ${bis} && n++ < 240) M.schritt(s, { rechts: true });
        for (let i = 0; i < ${stehen}; i++) M.schritt(s);
        const c = s.cameras.main; c.stopFollow(); c.setScroll(2560, 0);
        s.game.step(s.botTakt, 0); return 1;
      })()`);
      await werten(`new Promise((r) => setTimeout(r, 120))`);
      const r = await cdp("Page.captureScreenshot", { format: "png",
        clip: { x: ZU.x - 2560, y: ZU.y - 40, width: ZU.w, height: ZU.h + 40, scale: 2 } });
      const datei = `${BILDER}/${name}.png`;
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
