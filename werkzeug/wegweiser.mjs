#!/usr/bin/env node
/**
 * DER WEGWEISER - hilft dem Sammler ueber Umwege, die er allein kaum findet.
 *
 * Aufruf: SPIEL_URL=... node werkzeug/wegweiser.mjs <level> <etappen.json>
 *            [--ab 330] [--arbeiter 6] [--port 9560] [--minuten 25] [--saat 1]
 *
 * Der Lerner sucht nach rechts. Wo der naechste Ball erst nach einem Stueck
 * ZURUECK und hoch zu holen ist (Im Dorf: Treppe, Regal, Luke, Marktdach),
 * wuerfelt er sehr lange. Hier nennt ein Mensch die Etappen, gesucht wird
 * weiter mit Zufall: Jede Etappe beginnt an den besten Staenden der vorigen.
 * Es zaehlt nur, was keinen Ball verliert.
 *
 * etappen.json: Liste aus
 *   { "ort": [x, zeile], "weite": 2 }   dort am Boden stehen
 *   { "ball": nr }                      BAELLE[nr] wegtreten, wo immer er hingerollt ist
 *   { "brot": true, "ort": [x, zeile] } dort ein Broetchen holen (Im Hafen)
 *   { "satt": nr, "ort": [x, zeile] }   HUNGRIGE[nr] dort fuettern; wer das
 *                                       Broetchen verliert, ist weit weg
 *   { ..., "mitBrot": true }            dabei das Broetchen behalten (sonst
 *                                       klaut die Moewe es unterwegs, und
 *                                       zurueck zur Bude findet niemand)
 *   { "tor": true }                     durchs Stadiontor
 *
 * Das Ergebnis landet als Zellen (und Zielweg) im Archiv des Sammlers und ist
 * dort nichts Besonderes: Der Lerner prueft es wie jeden anderen Weg vom
 * Levelanfang aus nach (lerner.mjs <level> sammler --bestweg 1).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { messChrome, OHNE_BILD } from "./mess-chrome.mjs";
import { folgenAufloesen, ORT } from "./lern-level.mjs";

const ARG = process.argv.slice(2);
const schalter = (n, vor) => { const i = ARG.indexOf(n); return i < 0 ? vor : Number(ARG[i + 1]); };
const LEVEL = ARG[0], ETAPPEN = JSON.parse(readFileSync(ARG[1], "utf8"));
const AB = schalter("--ab", 0), ARBEITER = schalter("--arbeiter", 6), PORT = schalter("--port", 9560), MINUTEN = schalter("--minuten", 25);
const URL_SPIEL = process.env.SPIEL_URL ?? "http://localhost:5173/";
const { LEVEL_LISTE } = await import(pathToFileURL(join(ORT, "src/logik/level-liste.ts")));
const L = LEVEL_LISTE.find((l) => l.name === LEVEL).daten;
const ARCHIV = join(ORT, "probe", `${LEVEL}-archiv-sammler.json`);
if (existsSync(ARCHIV + ".lauf")) { console.error("Auf diesem Archiv laeuft ein Lerner."); process.exit(2); }
const A = JSON.parse(readFileSync(ARCHIV, "utf8"));
folgenAufloesen(A);

let saat = schalter("--saat", 1);
const z = () => (saat = saat * 16807 % 2147483647) / 2147483647;
const lang = (f) => f.reduce((s, a) => s + a.n, 0);
const anfang = (f, n) => { const aus = []; for (const a of f) { if (n <= 0) break; aus.push({ t: a.t, n: Math.min(a.n, n) }); n -= a.n; } return aus; };
const kleben = (a, b) => { const aus = a.map((x) => ({ ...x })); for (const x of b) { const l = aus.at(-1); if (l?.t === x.t) l.n += x.n; else aus.push({ ...x }); } return aus; };

/** Ein Versuch: ein paar Bausteine, meistens auf das Ziel zu. */
function wuerfeln(hin) {
  const f = [], n = 2 + Math.floor(z() * 6);
  for (let i = 0; i < n; i++) {
    const r = z() < 0.78 ? hin : hin === "R" ? "L" : "R", w = z();
    if (w < 0.34) f.push({ t: r, n: 3 + Math.floor(z() * 32) });
    else if (w < 0.72) f.push({ t: r + "J", n: 5 + Math.floor(z() * 20) }, { t: z() < 0.8 ? r : "", n: 4 + Math.floor(z() * 26) });
    else if (w < 0.78) f.push({ t: "J", n: 8 + Math.floor(z() * 16) }, { t: r, n: 6 + Math.floor(z() * 20) });
    else if (w < 0.92) f.push({ t: r + "S", n: 4 }, { t: r, n: 3 + Math.floor(z() * 8) });
    else f.push({ t: z() < 0.3 ? "D" : "", n: 5 + Math.floor(z() * (z() < 0.2 ? 200 : 30)) });
  }
  return f;
}

const SEITE = `globalThis.__weg = (() => {
  const hol = () => messhaken.scene.getScene("probe");
  const liegt = (s, nr) => s.beute.getChildren().some((b) => b.active && b.getData("nr") === nr && !b.getData("weg"));
  let zielX = 0;
  const abstand = (s, l, e) => {
    if (e.tor) return l.geschafft ? 0 : Math.max(0.1, ${L.STADION.x + 5} - l.x);
    // Angestossen rollt ein Ball weg: Gesucht wird, wo er JETZT liegt.
    let [x, y] = e.ziel;
    if (e.ball !== undefined) { const b = s.beute.getChildren().find((q) => q.active && q.getData("nr") === e.ball);
      if (b && Math.abs(b.x / 48 - x) > 1.5) { x = b.x / 48; y = (b.y + b.displayHeight / 2) / 48; } }
    zielX = x;
    const dx = Math.abs(l.x - x), dy = Math.abs(l.y - y);
    // Ohne Broetchen kann keiner satt werden: Dann zaehlt der Weg zur Bude mit.
    const hungrig = (e.mitBrot || e.satt !== undefined && !s.hafen?.stand.satt[e.satt]) && !s.hafen?.stand.brot ? 60 : 0;
    return dx + 1.6 * dy + (l.amBoden ? 0 : 1.5) + hungrig;
  };
  const fertig = (s, l, e) => (!e.mitBrot || !!s.hafen?.stand.brot) && fertigOhne(s, l, e);
  const fertigOhne = (s, l, e) => e.tor ? l.geschafft : e.ball !== undefined ? !liegt(s, e.ball)
    : e.brot ? !!s.hafen?.stand.brot : e.satt !== undefined ? !!s.hafen?.stand.satt[e.satt]
    : l.amBoden && Math.abs(l.x - e.ort[0]) < e.weite && Math.abs(l.y - e.ort[1]) < 0.3;
  async function versuche(stand, folgen, e) {
    const s = hol(), aus = [];
    for (const folge of folgen) {
      s.standLaden(stand);
      let best = null, ende = null;
      const r = await s.botFolge(null, folge, { persona: "sammler", verwundbar: true, abbrechenBeiTod: true, buchWeiter: true, vorlauf: 0,
        beiZelle: (bild, zelle, l) => {
          if (!l.lebt || ende || !s.platinMoeglich || l.y > ${L.BODEN_ZEILE} + 0.3) return;
          const d = abstand(s, l, e) + 2 * l.treffer, da = fertig(s, l, e);
          if (!da && (!l.amBoden || (best && d >= best.d - 0.05))) return;
          const k = { bild, zelle, d, da, zielX: e.tor ? null : zielX, x: l.x, y: l.y, gefuellt: l.gefuellt, karten: l.treffer, getreten: l.getreten, pokale: l.pokale, stand: JSON.stringify(s.standSichern()) };
          if (da) ende = k; else best = k;
        } });
      // Wer kurz danach stirbt, war schon verloren.
      const k = ende ?? best;
      if (k && (k.da && e.tor || r.ende !== "gestorben" || k.bild <= r.bilder - 45)) aus.push({ nr: folgen.indexOf(folge), ...k });
    }
    return aus;
  }
  // Gesichert wird IM letzten Bild, nicht nach der Folge: botFolge laesst danach
  // die Tasten los, und der Stand waere einer, den es am Stueck nie gibt.
  async function hinspielen(a) { const s = hol(); let stand = null;
    const e = await s.botFolge(a.startKachel, a.folge, { startwert: a.startwert, persona: "sammler", verwundbar: true, abbrechenBeiTod: true,
      beiZelle: (bild) => { if (bild === a.bilder) stand = JSON.stringify(s.standSichern()); } });
    return { x: e.x, ende: e.ende, zelle: e.zelle, getreten: s.getreten, platin: s.platinMoeglich, stand }; }
  return { versuche, hinspielen };
})(); "ok";`;

const arbeiter = await Promise.all(Array.from({ length: ARBEITER }, async (_, i) => {
  const c = await messChrome({ url: URL_SPIEL, level: LEVEL, port: PORT + i }); await c.werten(OHNE_BILD); await c.werten(SEITE); return c; }));
const t0 = Date.now(), sek = () => Math.round((Date.now() - t0) / 1000);
try {
  // Start: lueckenlose Zellen ab --ab, wenig Karten, kurzer Weg.
  const offen = (zl) => L.BAELLE.filter((b, i) => b[0] < zl.x - 1 && !(BigInt(zl.baelle) >> BigInt(i) & 1n)).length;
  const start = Object.entries(A.zellen).filter(([, q]) => q.x >= AB && q.baelle != null && q.platin && !offen(q))
    .sort(([, p], [, q]) => (p.karten - q.karten) * 400 + p.bilder - q.bilder).slice(0, ARBEITER);
  if (!start.length) throw new Error("Keine lueckenlose Zelle ab dieser Kachel.");
  let pool = (await Promise.all(start.map(async ([k, q], i) => {
    const r = await arbeiter[i].werten(`__weg.hinspielen(${JSON.stringify({ startKachel: A.startKachel, startwert: A.startwert, folge: q.folge, bilder: q.bilder })})`, 300000);
    return r.zelle === k && r.platin ? { folge: q.folge, stand: r.stand, zelle: k, x: q.x, d: 99, karten: q.karten } : null; }))).filter(Boolean);
  console.log(`${pool.length} Anfaenge: ${pool.map((p) => `${p.zelle} (${lang(p.folge)} Bilder, ${p.karten} Karten)`).join(", ")}`);
  const amStueck = (q) => arbeiter[0].werten(`__weg.hinspielen(${JSON.stringify({ startKachel: A.startKachel, startwert: A.startwert, folge: q.folge, bilder: lang(q.folge) })})`, 300000);
  const neu = [];
  for (const [nr, e0] of ETAPPEN.entries()) {
    const ball = e0.ball !== undefined ? A.sammeln.jeBall[e0.ball] : null;
    const e = { weite: 2, ...e0, ziel: e0.tor ? [L.STADION.x + 5, L.BODEN_ZEILE] : e0.ort ?? [ball.x + 0.3, e0.zeile ?? L.BODEN_ZEILE] };
    const da = []; let n = 0; const ab = Date.now();
    pool = pool.map((p) => ({ ...p, d: 99, zielX: null }));
    await Promise.all(arbeiter.map(async (c) => {
      while ((Date.now() - t0) / 60000 < MINUTEN && !(da.length >= 8 || (da.length && Date.now() - ab > 45000))) {
        const p = pool[Math.floor(z() ** 1.6 * pool.length)];
        const folgen = Array.from({ length: 10 }, () => wuerfeln((p.zielX ?? e.ziel[0]) >= p.x ? "R" : "L")); n += folgen.length;
        for (const r of await c.werten(`__weg.versuche(${p.stand}, ${JSON.stringify(folgen)}, ${JSON.stringify(e)})`, 120000)) {
          const q = { ...r, folge: kleben(p.folge, anfang(folgen[r.nr], r.bild)) };
          if (r.da) { da.push(q); continue; }
          // Je Ort (halbe Kachel) nur der Beste, hoechstens 24.
          const ort = (o) => `${Math.round(o.x * 2)}|${Math.round((o.y ?? 0) * 2)}|${o.karten}`;
          const alt = pool.findIndex((o) => o.d < 99 && ort(o) === ort(q));
          if (alt >= 0) { if (lang(q.folge) < lang(pool[alt].folge)) pool[alt] = q; } else pool.push(q);
          pool.sort((a, b) => a.d + lang(a.folge) / 600 - b.d - lang(b.folge) / 600); pool.length = Math.min(pool.length, 24);
        }
      }
    }));
    const name = e0.tor ? "Tor" : ball ? `Ball ${ball.ball}` : e0.brot ? `Broetchen bei ${e0.ort}` : e0.satt !== undefined ? `satt ${e0.satt} bei ${e0.ort}` : `Ort ${e0.ort}`;
    if (!da.length) { console.log(`${sek()} s  ${name}: nach ${n} Versuchen nicht erreicht. Am naechsten: ${JSON.stringify(pool.slice(0, 3).map((p) => [p.x, p.y, +p.d.toFixed(1)]))}`); break; }
    da.sort((a, b) => a.karten * 240 + lang(a.folge) - b.karten * 240 - lang(b.folge));
    console.log(`${sek()} s  ${name}: ${da.length}x nach ${n} Versuchen, ${lang(da[0].folge)} Bilder, ${da[0].getreten} Baelle, ${da[0].pokale} Funde, ${da[0].karten} Karten`);
    // Was geladen gefunden wurde, muss am Stueck dasselbe ergeben. Sofort pruefen, nicht erst am Ziel.
    const probe = await amStueck(da[0]);
    if (probe.zelle !== da[0].zelle || !probe.platin || (e0.tor && probe.ende !== "geschafft"))
      throw new Error(`${name}: am Stueck landet der Weg in ${probe.zelle} (${probe.getreten} Baelle) statt ${da[0].zelle}.`);
    neu.push(da[0]); pool = da.slice(0, 8);
    if (e0.tor) { const q = da[0]; A.ziel = { folge: q.folge, bilder: lang(q.folge), x: q.x, y: q.y, zelle: q.zelle, gefuellt: q.gefuellt, getreten: q.getreten,
      baelle: q.getreten === L.BAELLE.length ? Number((1n << BigInt(L.BAELLE.length)) - 1n) : null, gefunden: new Date().toISOString().slice(0, 19), versuch: A.versuche, geprueft: null }; }
  }
  // Ins Archiv: ausgeschriebene Folgen, der Lerner macht beim Lesen Wege daraus.
  const roh = JSON.parse(readFileSync(ARCHIV, "utf8"));
  for (const q of neu) if (!q.zelle.startsWith("undefined") && !(roh.zellen[q.zelle]?.bilder <= lang(q.folge)))
    roh.zellen[q.zelle] = { folge: q.folge, bilder: lang(q.folge), gewaehlt: 0, neuDaraus: 0, gefunden: new Date().toISOString().slice(0, 19), geprueft: null, versuch: roh.versuche,
      x: +q.x.toFixed(2), y: +q.y.toFixed(2), gefuellt: q.gefuellt, karten: q.karten, baelle: null, platin: true, zufall: null, grund: null, zuletztNeu: roh.versuche };
  if (A.ziel && neu.length === ETAPPEN.length) {
    roh.ziel = A.ziel;
    roh.bestwert = { x: A.ziel.x, zelle: A.ziel.zelle, ende: "ziel", grund: "ziel", gefuellt: A.ziel.gefuellt };
  }
  writeFileSync(ARCHIV, JSON.stringify(roh));
  console.log(`${neu.length} von ${ETAPPEN.length} Etappen im Archiv${neu.length === ETAPPEN.length ? ", mit Zielweg" : ""}.`);
} finally { await Promise.all(arbeiter.map((c) => c.schliessen())); }
