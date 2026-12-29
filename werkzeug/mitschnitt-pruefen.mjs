#!/usr/bin/env node
/**
 * MITSCHNITT-PRUEFUNG - spielt ein nachgeahmter Mensch, und landet die
 * Wiedergabe genau dort, wo er gelandet ist?
 *
 * Aufruf:
 *   node werkzeug/mitschnitt-pruefen.mjs [--sekunden 20] [--port 9433]
 *        [--seed 3] [--sichtbar] [--ohne-last] [--behalten] [--zuzweit]
 *
 * Mit --zuzweit spielen zwei (ADR 0053): `?spieler=2`, Spieler 1 auf WASD
 * und F, Spieler 2 auf den Pfeilen und L, jeder nach seinem eigenen
 * Zeitplan. Der Mitschnitt muss dann beide Spieler festhalten ("R|LJ").
 *
 * Der Mitschnitt soll den Lauf eines MENSCHEN festhalten. Ein Mensch
 * spielt mit laufender Browserschleife und ungleich langen Bildern. Darum
 * wird hier genau so gespielt, nicht mit `botFolge`:
 *
 *   - Die Browserschleife laeuft frei (requestAnimationFrame).
 *   - Die Tasten kommen als echte Tastendruecke ueber CDP
 *     (`Input.dispatchKeyEvent`): M startet, Pfeile, Leertaste und X
 *     spielen, M beendet - wie am Rechner.
 *   - Eine kuenstliche Last im Fenster blockiert den Hauptfaden in
 *     zufaelligen Abstaenden. Dadurch werden die Bilder verschieden lang,
 *     und Arcade rechnet mal keinen, mal zwei Physikschritte je Bild. Ohne
 *     das waere die Pruefung zu gutmuetig (`--ohne-last` zum Vergleich).
 *
 * Dann wird der Mitschnitt zweimal mit `mitschnittAbspielen` nachgespielt
 * (Schleife schlaeft, die Szene wird mit den aufgezeichneten Bildlaengen
 * selbst getaktet) und Endpruefsumme, Endort und alle Zwischensummen mit
 * der Aufnahme verglichen. Bestanden heisst: identisch, nicht "nah dran".
 *
 * Zusaetzlich: Die heruntergeladene Datei muss dieselben Daten enthalten
 * wie der Abruf ueber `mitschnittHolen()`, und `mitschnittAlsFolge` sagt,
 * wie lange die Annaeherung mit festen Bildern beim Original bleibt.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { messChrome } from "./mess-chrome.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const SEKUNDEN = Number(schalter("--sekunden", 20));
const PORT = Number(schalter("--port", 9433));
const SEED = Number(schalter("--seed", 3));
const SICHTBAR = process.argv.includes("--sichtbar");
const LAST = !process.argv.includes("--ohne-last");
const BEHALTEN = process.argv.includes("--behalten");
const ZUZWEIT = process.argv.includes("--zuzweit");
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

// Derselbe Generator wie im Spiel (mulberry32) - damit "--seed 3" morgen
// dieselbe Tastenfolge drueckt. Die Bildlaengen bleiben trotzdem zufaellig;
// genau die soll der Mitschnitt ja festhalten.
function zufall(s) {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TASTE = {
  rechts: { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
  links: { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
  springen: { key: " ", code: "Space", keyCode: 32 },
  hocken: { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
  schiessen: { key: "x", code: "KeyX", keyCode: 88 },
  m: { key: "m", code: "KeyM", keyCode: 77 },
  // Zu zweit: Spieler 1 links auf der Tastatur, Spieler 2 rechts.
  "1:rechts": { key: "d", code: "KeyD", keyCode: 68 },
  "1:links": { key: "a", code: "KeyA", keyCode: 65 },
  "1:springen": { key: "w", code: "KeyW", keyCode: 87 },
  "1:hocken": { key: "s", code: "KeyS", keyCode: 83 },
  "1:schiessen": { key: "f", code: "KeyF", keyCode: 70 },
  "2:rechts": { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
  "2:links": { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
  "2:springen": { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
  "2:hocken": { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
  "2:schiessen": { key: "l", code: "KeyL", keyCode: 76 },
};
const SCHALTER = ["rechts", "links", "springen", "hocken", "schiessen"];

/**
 * Was der "Mensch" tut, als Zeitplan in Millisekunden. Zuerst jede Taste
 * einmal, damit keine ungeprueft bleibt; danach gemischt.
 */
function zeitplan(ms, z) {
  const ev = [];
  let t = 400;
  const halten = (taste, von, dauer) => {
    ev.push({ t: von, taste, runter: true }, { t: von + dauer, taste, runter: false });
  };
  const zw = (a, b) => a + z() * (b - a);
  const aktionen = {
    rechtsSpringen() {
      const d = zw(700, 1600); halten("rechts", t, d);
      halten("springen", t + zw(100, d - 300), zw(60, 350)); t += d;
    },
    rechts() { const d = zw(300, 1200); halten("rechts", t, d); t += d; },
    stehen() { t += zw(150, 600); },
    ducken() {
      const d = zw(250, 800); halten("hocken", t, d);
      if (z() < 0.3) halten("rechts", t + 50, d - 100);
      t += d;
    },
    schiessen() { halten("schiessen", t, zw(40, 140)); t += zw(150, 450); },
    links() { const d = zw(200, 700); halten("links", t, d); t += d; },
    springen() { halten("springen", t, zw(80, 300)); t += zw(400, 800); },
  };
  for (const a of ["rechtsSpringen", "ducken", "schiessen", "links", "stehen", "springen"])
    aktionen[a]();
  const gewicht = [["rechtsSpringen", 5], ["rechts", 3], ["stehen", 1], ["ducken", 1],
                   ["schiessen", 2], ["links", 1], ["springen", 1]];
  const summe = gewicht.reduce((s, [, g]) => s + g, 0);
  while (t < ms) {
    let r = z() * summe;
    for (const [name, g] of gewicht) { r -= g; if (r < 0) { aktionen[name](); break; } }
  }
  return ev.filter((e) => e.t < ms).sort((a, b) => a.t - b.t || (a.runter ? 1 : -1));
}

// Mit --behalten bleibt der Ordner zum Nachsehen; die naechste Altlastenrunde nimmt ihn nach zwei Stunden.
const herunterOrdner = wegwerfProfil("mitschnitt", { behalten: BEHALTEN }), herunter = herunterOrdner.pfad;
const zweiUrl = new URL(process.env.SPIEL_URL ?? "http://localhost:5180/");
zweiUrl.searchParams.set("level", "probe");
zweiUrl.searchParams.set("spieler", "2");
const { werten, schliessen, ws } = await messChrome({ port: PORT, sichtbar: SICHTBAR,
  ...(ZUZWEIT ? { url: zweiUrl.href } : {}) });

// Eigene Nummern fuer CDP-Befehle, getrennt von denen in mess-chrome.mjs.
let nr = 1_000_000;
const offen = new Map();
ws.addEventListener("message", (e) => {
  const n = JSON.parse(e.data);
  if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); }
});
const cdp = (method, params = {}, sock = ws, tabelle = offen) => new Promise((r, f) => {
  const i = ++nr;
  tabelle.set(i, (x) => (x.error ? f(new Error(`${method}: ${x.error.message}`)) : r(x.result)));
  sock.send(JSON.stringify({ id: i, method, params }));
});
const taste = (name, runter) => {
  const k = TASTE[name];
  return cdp("Input.dispatchKeyEvent", {
    type: runter ? "keyDown" : "keyUp", key: k.key, code: k.code,
    windowsVirtualKeyCode: k.keyCode, nativeVirtualKeyCode: k.keyCode,
  });
};

let fehler = 0;
const pruefe = (ok, text) => {
  console.log(`  ${ok ? "ok    " : "FEHLER"} ${text}`);
  if (!ok) fehler++;
};

let bws = null;
try {
  /**
   * Downloads in ein eigenes Verzeichnis - ueber die Browser-Verbindung,
   * die Seite allein darf das nicht mehr. Die Verbindung bleibt bis zum
   * Schluss offen: Mit ihr endet auch die Einstellung, und der Download
   * verschwaende ins Leere (so geschehen beim ersten Versuch).
   */
  const version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
  bws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((r, f) => { bws.onopen = r; bws.onerror = f; });
  const boffen = new Map();
  bws.onmessage = (e) => { const n = JSON.parse(e.data);
    if (n.id && boffen.has(n.id)) { boffen.get(n.id)(n); boffen.delete(n.id); } };
  await cdp("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: herunter },
            bws, boffen);
  await cdp("Page.bringToFront");

  if (LAST) await werten(`(() => {
    // Blockiert den Hauptfaden in unregelmaessigen Abstaenden: meist kurz,
    // manchmal so lang, dass ein Bild ueber 50 ms dauert.
    let s = 12345;
    const z = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
    globalThis.__last = setInterval(() => {
      const ms = z() < 0.85 ? z() * 12 : 20 + z() * 50;
      const bis = performance.now() + ms;
      while (performance.now() < bis) {}
    }, 23);
    return true;
  })()`);

  // --- Aufnahme mit der Taste M, Spiel mit echten Tastendruecken
  const plan = ZUZWEIT
    ? [...zeitplan(SEKUNDEN * 1000, zufall(SEED)).map((e) => ({ ...e, taste: `1:${e.taste}` })),
       ...zeitplan(SEKUNDEN * 1000, zufall(SEED + 100)).map((e) => ({ ...e, taste: `2:${e.taste}` }))]
      .sort((a, b) => a.t - b.t || (a.runter ? 1 : -1))
    : zeitplan(SEKUNDEN * 1000, zufall(SEED));
  console.log(`Aufnahme: ${SEKUNDEN} s, ${plan.length / 2 | 0} Tastendruecke (Seed ${SEED}), `
    + `Last ${LAST ? "an" : "aus"}, Browserschleife laeuft`);
  await taste("m", true); await taste("m", false);
  await schlaf(300);
  const t0 = Date.now();
  for (const e of plan) {
    const warte = t0 + e.t - Date.now();
    if (warte > 0) await schlaf(warte);
    await taste(e.taste, e.runter);
  }
  for (const k of ZUZWEIT ? SCHALTER.flatMap((k) => [`1:${k}`, `2:${k}`]) : SCHALTER) await taste(k, false);
  await schlaf(Math.max(0, t0 + SEKUNDEN * 1000 - Date.now()));
  await taste("m", true); await taste("m", false);
  await schlaf(200);
  if (LAST) await werten("(clearInterval(globalThis.__last), true)");

  const d = await werten(`globalThis.messhaken.scene.getScene("probe").mitschnittHolen()`);
  if (!d) throw new Error("Kein Mitschnitt - hat die Taste M gewirkt?");
  const zeichen = {};
  {
    // Zu zweit steht Spieler 2 hinter dem Strich: seine Zeichen zaehlen als "2R", "2L" ...
    for (const a of d.tasten) {
      const [eins, zwei = ""] = a.t.split("|");
      for (const c of eins) zeichen[c] = (zeichen[c] ?? 0) + a.n;
      for (const c of zwei) zeichen[`2${c}`] = (zeichen[`2${c}`] ?? 0) + a.n;
    }
  }
  const ms = d.deltaMs;
  const P = 1000 / 60;
  const schritte = [0, 0, 0, 0];
  let rest = d.start.physikRest;
  for (const x of ms) {
    rest += x; let n = 0;
    while (rest >= P) { rest -= P; n++; }
    schritte[Math.min(3, n)]++;
  }
  console.log(`  ${d.bilder} Bilder, ${(d.dauerMs / 1000).toFixed(2)} s, Startwert ${d.startwert}, `
    + `Physikrest ${d.start.physikRest}, Ende ${d.ende.grund}`);
  console.log(`  Bildlaengen: min ${Math.min(...ms).toFixed(2)} ms, max ${Math.max(...ms).toFixed(2)} ms, `
    + `Mittel ${(d.dauerMs / d.bilder).toFixed(2)} ms, ${new Set(ms).size} verschiedene, `
    + `${ms.filter((x) => x > 50).length} ueber 50 ms`);
  console.log(`  Physikschritte je Bild (nachgerechnet): 0:${schritte[0]} 1:${schritte[1]} `
    + `2:${schritte[2]} 3+:${schritte[3]}`);
  console.log(`  Tastenbilder: ${Object.entries(zeichen).map(([k, v]) => `${k} ${v}`).join(", ")}; `
    + `${d.tasten.length} Abschnitte`);
  console.log(`  Ende der Aufnahme: x ${d.ende.x}, y ${d.ende.y}, ${d.ende.stuerze} Stuerze, `
    + `${d.ende.karten} Karten, Pruefsumme ${d.ende.pruefsumme}`);
  console.log(`  Ereignisbuch: ${d.ereignisse.length} Eintraege - `
    + (d.ereignisse.map((e) => `${e.bild}:${e.art}/${e.grund}@${e.x}`).join(" ") || "leer"));
  if (d.warnungen.length) console.log(`  Warnungen: ${d.warnungen.join(" / ")}`);
  pruefe(["R", "L", "J", "D", "S"].every((c) => zeichen[c] > 0), "alle fuenf Tasten kamen an");
  if (ZUZWEIT) {
    pruefe(d.start.spieler === 2, "der Mitschnitt weiss, dass zu zweit gespielt wurde");
    pruefe(["R", "L", "J", "D", "S"].every((c) => zeichen[`2${c}`] > 0), "auch alle fuenf Tasten von Spieler 2 kamen an");
  }
  pruefe(new Set(ms).size > 20 && schritte[0] + schritte[2] + schritte[3] > 0,
         "Bildlaengen schwanken wirklich (Bilder mit 0 oder 2+ Physikschritten)");

  // --- Download
  let datei = null;
  for (let i = 0; i < 50 && !datei; i++) {
    datei = readdirSync(herunter).find((f) => f.endsWith(".json"));
    if (!datei) await schlaf(100);
  }
  if (datei) {
    const aus = JSON.parse(readFileSync(join(herunter, datei), "utf8"));
    pruefe(JSON.stringify(aus) === JSON.stringify(d),
           `Download ${datei} enthaelt dieselben Daten wie mitschnittHolen()`);
  } else pruefe(false, "kein Download angekommen");

  // --- Wiedergabe
  console.log("Wiedergabe: Schleife schlaeft, getaktet mit den aufgezeichneten Bildlaengen");
  const aus = [];
  for (let n = 1; n <= 2; n++) {
    const e = await werten(`(async () => globalThis.messhaken.scene.getScene("probe")
      .mitschnittAbspielen(${JSON.stringify(d)}))()`, 600_000);
    console.log(`  Wiedergabe ${n}: ${e.bilder} Bilder, x ${e.x}, y ${e.y}, ${e.tode} Tode, `
      + `${e.treffer} Treffer, Pruefsumme ${e.endPruefsumme}, erste Abweichung `
      + `${e.vergleich.ersteAbweichungBild ?? "keine"}, Buch gleich ${e.vergleich.ereignisseGleich}`
      + (e.warnungen ? `\n    Warnung: ${e.warnungen.join(" / ")}` : ""));
    aus.push(e);
  }
  for (const [n, e] of aus.entries()) {
    pruefe(e.vergleich.gleich === true && e.x === d.ende.x && e.y === d.ende.y
           && e.bilder === d.bilder && e.vergleich.ersteAbweichungBild === null
           && e.vergleich.ereignisseGleich,
           `Wiedergabe ${n + 1} = Aufnahme (Pruefsumme ${e.endPruefsumme} / ${d.ende.pruefsumme}, `
           + `Ort ${e.x},${e.y} / ${d.ende.x},${d.ende.y}, ${d.pruefsummen.length} Zwischensummen, `
           + `${d.ereignisse.length} Ereignisse)`);
  }

  // --- Als Folge mit festen Bildern
  const f = await werten(`(async () => globalThis.messhaken.scene.getScene("probe")
    .mitschnittAlsFolge(${JSON.stringify(d)}))()`, 600_000);
  console.log(`Als Folge: ${f.bilder} feste Bilder, ${f.folge.length} Abschnitte, `
    + `${f.ruckler} Ruckler ueber 50 ms`);
  console.log(`  ${f.hinweis}`);
  console.log(`  Original: x ${f.original.x}, ${f.original.tode} Tode | Folge: x ${f.alsFolge.x}, `
    + `${f.alsFolge.tode} Tode`);
} finally {
  try { bws?.close(); } catch { /* egal */ }
  await schliessen();
  if (!BEHALTEN) await herunterOrdner.wegraeumen();
  else console.log(`Download liegt in ${herunter}`);
}
console.log(fehler ? `FEHLER: ${fehler} Pruefung(en) nicht bestanden.` : "ALLES GRUEN.");
process.exitCode = fehler ? 1 : 0;
