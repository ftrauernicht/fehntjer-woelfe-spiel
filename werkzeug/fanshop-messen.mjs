#!/usr/bin/env node
/**
 * WAS KOSTET DAS UMFAERBEN IM BROWSER? - Messung fuer ADR 0048.
 *
 * Aufruf (Entwicklungsserver laeuft, `npm run atlas` und
 * `node werkzeug/fanshop-atlas.mjs` sind gelaufen):
 *   SPIEL_URL=http://localhost:5212/ node werkzeug/fanshop-messen.mjs [--port 9822] [--bremse 4]
 *
 * Gemessen wird in der laufenden Spielseite, mit dem Code, den das Spiel
 * benutzen wird (logik/umfaerben.ts):
 *   1. Atlas und Bereichskarte laden und entpacken
 *   2. die Bildpunkte holen, umfaerben, zurueckschreiben
 *   3. einen Kopf-Artikel in alle Bilder zeichnen (Kopfmatrix)
 * und zum Vergleich der verworfene Weg: den Wolf im Browser aus dem Rig neu
 * zeichnen (je Bild ein SVG), hochgerechnet auf den ganzen Atlas.
 *
 * `--bremse 4` verlangsamt die CPU vierfach (Chrome-Devtools-Drosselung) -
 * eine grobe Naeherung fuer ein Tablet, kein Ersatz fuer ein echtes iPad.
 */
import { readFileSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const port = Number(arg("--port", 9822));
const bremse = Number(arg("--bremse", 1));
const url = process.env.SPIEL_URL ?? "http://localhost:5180/";
const WURZEL = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

const { werten, schliessen, ws } = await messChrome({ url, level: null, port });
try {
  if (bremse > 1) ws.send(JSON.stringify({ id: 99999, method: "Emulation.setCPUThrottlingRate", params: { rate: bremse } }));
  const ergebnis = await werten(`(async () => {
    const jetzt = () => performance.now();
    const laden = (src) => new Promise((r, f) => { const i = new Image(); i.onload = () => r(i); i.onerror = f; i.src = src; });
    const u = await import("/logik/umfaerben.ts");
    const info = await (await fetch("/wolf-ausstattung.json")).json();
    const rahmen = (await (await fetch("/wolf.json")).json()).frames;
    const m = {};

    let t = jetzt();
    const [atlas, karte] = await Promise.all([laden("/wolf.png?" + Math.random()), laden("/wolf-bereiche.png?" + Math.random())]);
    await Promise.all([atlas.decode(), karte.decode()]);
    m.ladenMs = jetzt() - t;
    const B = atlas.naturalWidth, H = atlas.naturalHeight;

    t = jetzt();
    const leinwand = document.createElement("canvas"); leinwand.width = B; leinwand.height = H;
    const ctx = leinwand.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(atlas, 0, 0);
    const hilf = document.createElement("canvas"); hilf.width = B; hilf.height = H;
    const hctx = hilf.getContext("2d", { willReadFrequently: true });
    hctx.drawImage(karte, 0, 0);
    const bild = ctx.getImageData(0, 0, B, H), kd = hctx.getImageData(0, 0, B, H);
    m.holenMs = jetzt() - t;

    t = jetzt();
    u.faerben(bild.data, kd.data, null, {
      fell: u.tafel(u.VORLAGE.fell, { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" }),
      trikot: u.tafel(u.VORLAGE.trikot, { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" }),
    });
    m.faerbenMs = jetzt() - t;

    t = jetzt();
    ctx.putImageData(bild, 0, 0);
    m.zurueckMs = jetzt() - t;

    t = jetzt();
    const name = Object.keys(info.artikel)[0];
    const a = info.artikel[name];
    const abild = await laden("/" + a.bild);
    for (const [schluessel, km] of Object.entries(info.kopf)) {
      const f = rahmen[schluessel].frame;
      const am = u.artikelLage(km, a.ecke, a.massstab);
      ctx.save();
      ctx.beginPath(); ctx.rect(f.x, f.y, f.w, f.h); ctx.clip();
      ctx.setTransform(am[0], am[1], am[2], am[3], am[4] + f.x, am[5] + f.y);
      ctx.drawImage(abild, 0, 0);
      ctx.restore();
    }
    ctx.getImageData(0, 0, 1, 1);   // auf das Zeichnen warten
    m.artikelMs = jetzt() - t;
    // Dasselbe in Streifen von einer Bildzeile Hoehe: Dann liegt nur die
    // fertige Leinwand ganz im Speicher, nicht Atlas und Karte noch einmal
    // doppelt. Fuer Tablets (Safari begrenzt den Canvas-Speicher) der Weg.
    t = jetzt();
    const zh = rahmen["idle-00"].frame.h;
    const ziel = document.createElement("canvas"); ziel.width = B; ziel.height = H;
    const zctx = ziel.getContext("2d");
    const sa = document.createElement("canvas"); sa.width = B; sa.height = zh;
    const sk = document.createElement("canvas"); sk.width = B; sk.height = zh;
    const sactx = sa.getContext("2d", { willReadFrequently: true }), skctx = sk.getContext("2d", { willReadFrequently: true });
    const fell = u.tafel(u.VORLAGE.fell, { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" });
    for (let y = 0; y < H; y += zh) {
      sactx.clearRect(0, 0, B, zh); skctx.clearRect(0, 0, B, zh);
      sactx.drawImage(atlas, 0, y, B, zh, 0, 0, B, zh);
      skctx.drawImage(karte, 0, y, B, zh, 0, 0, B, zh);
      const st = sactx.getImageData(0, 0, B, zh);
      u.faerben(st.data, skctx.getImageData(0, 0, B, zh).data, null, { fell });
      zctx.putImageData(st, 0, y);
    }
    zctx.getImageData(0, 0, 1, 1);
    m.streifenMs = jetzt() - t;
    m.streifenMB = +(B * zh * 4 * 4 / 1048576).toFixed(1);
    m.bildpunkte = B * H;
    m.speicherMB = +(B * H * 4 / 1048576).toFixed(1);
    return m;
  })()`);

  // Der verworfene Weg: das Rig im Browser zeichnen
  const rig = await werten(`(async () => {
    const bau = await import("/@fs/${WURZEL}kunst/figur-bau.mjs");
    const BAU = await import("/@fs/${WURZEL}kunst/vorlage/regeln-rig.mjs");
    const { ANIMATIONEN } = await import("/@fs/${WURZEL}kunst/animationen.mjs");
    const { poseBei } = await import("/@fs/${WURZEL}kunst/animation.mjs");
    const teile = {};
    for (const n of BAU.REIHENFOLGE) {
      const roh = await (await fetch("/@fs/${WURZEL}kunst/teile-rig-figur/" + n + ".svg")).text();
      teile[n] = roh.replace(/^[\\s\\S]*?<svg[^>]*>/, "").replace(/<\\/svg>\\s*$/, "")
        .replace(/<sodipodi:namedview\\b[\\s\\S]*?(?:\\/>|<\\/sodipodi:namedview>)/g, "")
        .replace(/<metadata\\b[\\s\\S]*?<\\/metadata>/g, "").replace(/\\s(?:inkscape|sodipodi):[\\w-]+="[^"]*"/g, "");
    }
    const c = document.createElement("canvas"); c.width = 175; c.height = 236;
    const x = c.getContext("2d");
    const N = 24;
    const t = performance.now();
    for (let i = 0; i < N; i++) {
      const svg = bau.figurSvg(teile, poseBei(ANIMATIONEN.rennen, i / N), BAU,
        { breite: 666, hoehe: 899, hintergrund: "none", rahmen: { x: -40, y: -71, breite: 666, hoehe: 899 } });
      const img = new Image();
      img.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      await img.decode();
      x.clearRect(0, 0, 175, 236); x.drawImage(img, 0, 0, 175, 236);
      URL.revokeObjectURL(img.src);
    }
    x.getImageData(0, 0, 1, 1);
    return { jeBildMs: (performance.now() - t) / N };
  })()`);

  // Wie im Spiel: spiel/wolf-look.ts in der laufenden Seite, mit dem schwersten Look
  // (Fell, Muster, Trikot, Kappe) - einmal der ganze Atlas (so baut ihn das Level),
  // einmal die Vorschau im Laden auf dem alten Weg (54 Bilder in einem Stueck) und
  // auf dem neuen (spiel/look-probe.ts: Vorrat einmal lesen, dann 90 Bilder).
  // Gemessen in der Szene "fanshop": Nur sie hat den ganzen Atlas "wolf" und alle
  // Karten geladen. (Bis 12/2026 lief das im Menue, das nur "wolf-titel" kennt -
  // daher "getImageData: source height is 0".)
  const spiel = await werten(`(async () => {
    const g = messhaken;
    g.scene.getScene("menue").scene.start("fanshop");
    await new Promise((r) => { const i = setInterval(() => { const f = g.scene.getScene("fanshop");
      if (g.scene.isActive("fanshop") && f.knoepfe?.length) { clearInterval(i); r(); } }, 50); });
    const sz = g.scene.getScene("fanshop");
    const wl = await import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/wolf-look.ts")) ?? "/spiel/wolf-look.ts");
    const { LookProbe } = await import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/look-probe.ts")) ?? "/spiel/look-probe.ts");
    const info = sz.cache.json.get("wolf-info");
    const look = { fell: { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" },
                   muster: { name: "streifen", verlauf: { dunkel: "#3A281C", mittel: "#4A3324", hell: "#5B402E" } },
                   trikot: { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" }, aufsaetze: ["kappe"] };
    let t = performance.now();
    const key = wl.lookTextur(sz, look);
    g.renderer.snapshot(() => {});
    const ganz = performance.now() - t;
    g.textures.remove(key);
    const bilder = [...info.animationen.idle.bilder.filter((_, i) => i % 2 === 0), ...info.animationen.jubel.bilder];
    t = performance.now();
    const k2 = wl.lookTextur(sz, look, bilder);
    const vorschau = performance.now() - t;
    g.textures.remove(k2);
    const p = new LookProbe(sz, { idle: info.animationen.idle, jubel: info.animationen.jubel }, () => "");
    t = performance.now();
    while (!p.vorratVoll) p.arbeiten(performance.now() + 1000);
    const vorrat = performance.now() - t;
    let fertig = null;
    p.bestellen(look, "idle-00", { erstesBild: () => {}, ruhe: () => {}, fertig: (x) => { fertig = x; } });
    p.auftrag.bereit = true;
    t = performance.now();
    while (!fertig) p.arbeiten(performance.now() + 1000);
    const probe = performance.now() - t;
    g.textures.remove(fertig);
    return { ganz, vorschau, bilder: bilder.length, vorrat, probe };
  })()`);

  // So viele Bilder hat der Atlas gerade (ADR 0056: 180 statt frueher 384).
  const n = Object.keys(JSON.parse(readFileSync(new URL("../ausgabe/atlas/wolf.json", import.meta.url), "utf8")).frames).length;
  console.log(`  Wie im Spiel (spiel/wolf-look.ts, Fell + Muster + Trikot + Kappe):`);
  console.log(`    ganzer Atlas                       ${spiel.ganz.toFixed(0).padStart(6)} ms`);
  console.log(`    Vorschau bis 12/2026 (${spiel.bilder} Bilder)   ${spiel.vorschau.toFixed(0).padStart(6)} ms  in einem Stueck`);
  console.log(`    Vorschau jetzt: Vorrat lesen       ${spiel.vorrat.toFixed(0).padStart(6)} ms  einmal je Ladenbesuch, in Scheiben`);
  console.log(`                    90 Bilder bauen    ${spiel.probe.toFixed(0).padStart(6)} ms  je Look, in Scheiben`);
  console.log(`\n  Umfaerben im Browser${bremse > 1 ? ` (CPU ${bremse}x gebremst)` : ""}, Atlas ${ergebnis.bildpunkte} Bildpunkte, ${ergebnis.speicherMB} MB je Textur`);
  console.log(`    Atlas + Karte laden und entpacken  ${ergebnis.ladenMs.toFixed(0).padStart(6)} ms`);
  console.log(`    Bildpunkte holen                   ${ergebnis.holenMs.toFixed(0).padStart(6)} ms`);
  console.log(`    umfaerben (Fell + Trikot)          ${ergebnis.faerbenMs.toFixed(0).padStart(6)} ms`);
  console.log(`    zurueckschreiben                   ${ergebnis.zurueckMs.toFixed(0).padStart(6)} ms`);
  console.log(`    Kopf-Artikel in ${n} Bilder         ${ergebnis.artikelMs.toFixed(0).padStart(6)} ms`);
  console.log(`    in Streifen (${ergebnis.streifenMB} MB Zwischensp.)${ergebnis.streifenMs.toFixed(0).padStart(6)} ms  (holen + faerben + schreiben)`);
  console.log(`  Verworfen: Rig im Browser zeichnen   ${rig.jeBildMs.toFixed(1).padStart(6)} ms je Bild, x ${n} = ${(rig.jeBildMs * n / 1000).toFixed(1)} s\n`);
} finally {
  schliessen();
}
