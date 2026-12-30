#!/usr/bin/env node
/**
 * DIE KOOP-STELLEN IM BROWSER (ADR 0053) - auf der Testbuehne `koop-probe`.
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5213/ node werkzeug/koop-buehne-pruefen.mjs [--port 9836] [--fotos <ordner>]
 *
 * Gespielt wird mit echten Tastendruecken ueber CDP (Spieler 1: WASD + F,
 * Spieler 2: Pfeile + L). Wohin ein Wolf zu Beginn eines Abschnitts kommt,
 * setzt das Werkzeug wie eine Eckfahne; was dann geschieht, machen die Tasten
 * - eine feste Tastenfolge fuer zwei, wie der Plan es fuer Koop-Stellen sagt.
 *
 *   1. Raeuberleiter: allein nicht ueber die Mauer, zu zweit ja; drueben geht
 *      die Pforte auf, und der andere kommt hindurch.
 *   2. Zwei Platten: eine reicht nicht, beide oeffnen das Tor, beide kommen durch.
 *   3. Doppelpass: allein ins Tor zaehlt nicht, zugespielt ja - und das Tor geht auf.
 *   4. Ein geschlossenes Tor haelt zusammen: Der vordere kommt nicht davon, die
 *      Blase fliegt nicht hinueber, die Eckfahne drueben zaehlt noch nicht.
 *   5. Spielstand, Levelauswahl (allein gesperrt, zu zweit offen), keine Fehler.
 *   6. Fluegelbremse (ADR 0089): allein kein Ast, ohne Platte steht die Muehle;
 *      auf der Platte dreht sie und laeuft danach in die Ruhestellung; zu zweit
 *      Raeuberleiter auf den Ast, der Fluegel holt ihn, oben auf die Galerie.
 *   7. Sackaufzug: allein sinkt der Korb und kommt zurueck, zu zweit kommt einer
 *      hinauf; die Tuer haelt, bis drueben der Riegel geschoben ist.
 *
 * Mit --fotos legt es Bilder in voller Groesse ab. Exit 0 gruen, 1 rot.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { messChrome } from "./mess-chrome.mjs";
import { MAX_ABSTAND } from "../src/logik/koop.ts";
import * as Probe from "../src/logik/level-koop-probe.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9836)), FOTOS = arg("--fotos", null);
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const K = 48;

const url = new URL(SPIEL_URL);
url.searchParams.set("level", "koop-probe");
url.searchParams.set("buehnen", "");
const { werten, ws, schliessen } = await messChrome({ url: url.href, level: "koop-probe", port: PORT });
let nr = 1e6;
const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
const S = `messhaken.scene.getScene("probe")`;
const frage = (js) => werten(`(() => { const s = ${S}; return (${js}); })()`);

const TASTEN = {
  KeyA: [65, "a"], KeyD: [68, "d"], KeyW: [87, "w"], KeyS: [83, "s"], KeyF: [70, "f"],
  ArrowLeft: [37, "ArrowLeft"], ArrowRight: [39, "ArrowRight"], ArrowUp: [38, "ArrowUp"], ArrowDown: [40, "ArrowDown"], KeyL: [76, "l"],
};
const taste = (code, art) => {
  const [vk, key] = TASTEN[code];
  cdp("Input.dispatchKeyEvent", { type: art, code, key, windowsVirtualKeyCode: vk });
};
const druecken = (codes) => { for (const c of codes) taste(c, "keyDown"); };
const loslassen = async (codes) => { for (const c of codes) taste(c, "keyUp"); await schlaf(60); };
const halten = async (codes, ms) => { druecken(codes); await schlaf(ms); await loslassen(codes); };
const bis = async (js, frist = 8000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) { if (await frage(js)) return true; await schlaf(40); }
  return false;
};
const woelfe = () => frage(`s.woelfe.map((z) => ({ x: z.wolf.x / 48, y: z.wolf.y / 48, unten: z.wolf.body.bottom / 48, lebt: z.lebt, blase: !!z.blase, boden: z.wolf.body.blocked.down }))`);
/** Laesst Wolf `i` mit seinen Tasten bis Kachel `ziel` gehen (auf `genau` Kacheln). */
const gehen = async (i, ziel, frist = 5000, genau = 0.25) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) {
    const x = (await woelfe())[i].x, d = ziel - x;
    if (Math.abs(d) < genau) break;
    const t = i === 0 ? (d > 0 ? "KeyD" : "KeyA") : (d > 0 ? "ArrowRight" : "ArrowLeft");
    await halten([t], Math.abs(d) > 1.5 ? 90 : 25);
  }
  await schlaf(150);
};
const sperre = (i) => frage(`s.koopStellen.stand.sperren[${i}].auf`);
const neuStart = async () => {
  await frage(`void s.scene.start("probe", { level: "koop-probe", spieler: 2 })`);
  await schlaf(300);
  const ok = await bis(`s.woelfe?.length === 2 && s.koopStellen && s.woelfe[1].wolf?.active && s.uhr > 0.3`, 15000);
  await frage(`void (s.verwundbar = false)`);
  return ok;
};
/** Setzt Wolf `i` an Kachel `k`, wie eine Eckfahne, und wartet, bis er steht. */
const setzen = async (i, k) => {
  await frage(`s.alsWolf(s.woelfe[${i}], () => s.einsetzen(${k}))`);
  await bis(`s.woelfe[${i}].wolf.body.blocked.down`, 3000);
};
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const foto = async (name) => {
  if (!FOTOS) return;
  await schlaf(150);
  const b = await werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
  writeFileSync(join(FOTOS, `koop-${name}.png`), Buffer.from(b, "base64"));
};

try {
  await werten(`void (globalThis.seitenFehler = [], addEventListener("error", (e) => seitenFehler.push(String(e.message))))`);
  const L = Probe.LEITERN[0], P = Probe.PLATTEN[0], D = Probe.PAESSE[0];
  const mauerRechts = L.x + L.breite;

  console.log("0. Die Buehne");
  pruefe(await bis(`s.spielerZahl === 2 && s.woelfe.length === 2 && !!s.koopStellen`, 15000),
    "?level=koop-probe ohne Spielerzahl startet zu zweit (ein Koop-Level geht nur so)");

  console.log("1. Raeuberleiter");
  {
    await neuStart();
    await setzen(0, L.x - 5); await setzen(1, 3);
    // Allein: Anlauf, Sprung an der Mauer, Taste gehalten.
    druecken(["KeyD"]); await schlaf(500); druecken(["KeyW"]); await schlaf(700); await loslassen(["KeyD", "KeyW"]);
    await schlaf(400);
    let w = await woelfe();
    pruefe(w[0].x < L.x, `allein kommt Spieler 1 nicht ueber die Mauer (x ${w[0].x.toFixed(1)}, Mauer ab ${L.x})`);
    // Zu zweit: Spieler 1 hockt an der Mauer, Spieler 2 springt ihm auf den Kopf und laeuft dabei weiter.
    await setzen(0, L.x - 0.6); await setzen(1, L.x - 4.5);
    druecken(["KeyS"]); await schlaf(250);
    druecken(["ArrowRight"]); await schlaf(230); druecken(["ArrowUp"]);
    let hoechst = 99, schwung = false;
    for (let t = 0; t < 40; t++) {
      await schlaf(40);
      const z = await frage(`({ y: s.woelfe[1].wolf.y / 48, sw: s.koopStellen.stand.schwung[1] })`);
      hoechst = Math.min(hoechst, z.y); schwung ||= z.sw > 0;
    }
    await loslassen(["ArrowUp"]); await schlaf(700); await loslassen(["ArrowRight", "KeyS"]);
    await foto("1-raeuberleiter");
    w = await woelfe();
    pruefe(schwung, "Spieler 2 springt vom Kopf des hockenden Spielers 1 ab");
    pruefe(hoechst < Probe.BODEN_ZEILE - L.hoch && w[1].x > mauerRechts, `und kommt ueber die Mauer (Sohle bis Zeile ${hoechst.toFixed(2)}, Oberkante ${Probe.BODEN_ZEILE - L.hoch}; jetzt bei ${w[1].x.toFixed(1)})`);
    pruefe(await bis(`s.koopStellen.stand.sperren[0].offen && s.koopStellen.stand.sperren[0].auf >= 0.99`, 3000), "drueben schiebt er den Riegel auf: die Pforte ist offen");
    await halten(["KeyD"], 900);
    w = await woelfe();
    pruefe(w[0].x > mauerRechts + 0.3, `Spieler 1 geht durch die Pforte (x ${w[0].x.toFixed(1)})`);
    await foto("1b-pforte");
  }

  console.log("2. Zwei Platten");
  {
    await neuStart();
    await frage(`void (s.koopStellen.stand.sperren[0].offen = true)`);
    await setzen(0, P.a + 1.5); await setzen(1, P.a - 3);
    await schlaf(900);
    pruefe((await sperre(1)) === 0 && (await frage(`s.koopStellen.sperren[1].lampen.map((l) => l.fillColor === 0x3fbf4a)`)).join() === "true,false",
      "einer auf einer Platte: eine Lampe an, das Tor bleibt zu");
    // Allein ans Tor: es haelt.
    await halten(["KeyD"], 1400);
    pruefe((await woelfe())[0].x < P.sperre, "allein kommt keiner durch das Tor");
    // Spieler 2 laeuft auf die zweite Platte und bleibt dort stehen.
    await setzen(0, P.a + 1.5); await setzen(1, P.b - 3);
    druecken(["ArrowRight"]);
    await bis(`s.woelfe[1].wolf.x > ${(P.b + 1.1) * K}`, 3000);
    await loslassen(["ArrowRight"]);
    await bis(`s.woelfe[1].wolf.body.blocked.down && Math.abs(s.woelfe[1].wolf.body.velocity.x) < 5`, 2000);
    const auf = await bis(`s.koopStellen.stand.sperren[1].auf >= 0.99`, 3000);
    await foto("2-platten");
    pruefe(auf, "beide auf den Platten: das Tor geht auf");
    await halten(["KeyD", "ArrowRight"], 1600);
    const w = await woelfe();
    pruefe(w.every((z) => z.x > P.sperre + 1), `im Nachlauf kommen beide hindurch (${w.map((z) => z.x.toFixed(1)).join(" / ")})`);
    pruefe(await bis(`s.koopStellen.stand.sperren[1].offen`, 1000), "sind beide durch, bleibt es offen");
  }

  console.log("3. Doppelpass");
  {
    await neuStart();
    await frage(`void (s.koopStellen.stand.sperren[0].offen = s.koopStellen.stand.sperren[1].offen = true)`);
    const ball = () => frage(`(() => { const b = s.koopStellen.baelle[0].bild; return { x: b.x / 48, vx: b.body.velocity.x, ruht: b.body.onFloor() && Math.abs(b.body.velocity.x) < 8 }; })()`);
    // Allein: Spieler 1 tritt, laeuft hinterher, tritt nochmal - ins Tor.
    await setzen(0, D.ball - 1.2); await setzen(1, D.ball - 8);
    let allein = false;
    for (let n = 0; n < 6 && !allein; n++) {
      await halten(["KeyF"], 120);
      await bis(`Math.abs(s.koopStellen.baelle[0].bild.body.velocity.x) < 30`, 3000);
      allein = await frage(`!!s.koopStellen.hinweis.visible && s.koopStellen.hinweis.text.includes("zuspielen")`);
      const b = await ball();
      await setzen(0, b.x - 1.2);
    }
    pruefe(allein && !(await frage(`s.koopStellen.stand.paesse[0].treffer`)), "allein ins Tor zaehlt nicht - es kommt „Erst zuspielen, dann ins Tor!“");
    await foto("3a-allein");
    // Zu zweit: Spieler 1 spielt zu, Spieler 2 geht zum Ball und schiesst.
    await neuStart();
    await frage(`void (s.koopStellen.stand.sperren[0].offen = s.koopStellen.stand.sperren[1].offen = true)`);
    await setzen(0, D.ball - 1.2); await setzen(1, D.ball + 2.5);
    await halten(["KeyF"], 120);
    await bis(`s.koopStellen.stand.paesse[0].letzter === 0`, 2000);
    // Der Ball rollt an Spieler 2 vorbei und laeuft aus; er laeuft hinterher, bis er ihn vor dem Fuss hat, und schiesst.
    await bis(`s.koopStellen.baelle[0].bild.x > s.woelfe[1].wolf.x + 30 && Math.abs(s.koopStellen.baelle[0].bild.body.velocity.x) < 40`, 3000);
    druecken(["ArrowRight"]);
    await bis(`(() => { const d = s.koopStellen.baelle[0].bild.x - s.woelfe[1].wolf.x; return d > 20 && d < 60; })()`, 3000);
    await loslassen(["ArrowRight"]);
    await halten(["KeyL"], 120);
    const treffer = await bis(`s.koopStellen.stand.paesse[0].treffer`, 4000);
    await foto("3b-doppelpass");
    pruefe(treffer, "zugespielt und dann ins Tor: Doppelpass! Tor!");
    pruefe(await bis(`s.koopStellen.stand.sperren[2].auf >= 0.99`, 2000), "und das Schleusentor dahinter geht auf");
  }

  console.log("4. Ein geschlossenes Tor haelt zusammen");
  {
    await neuStart();
    // Spieler 2 drueben, aber nicht am Riegel: Die Pforte bleibt zu.
    await setzen(0, L.x - 4); await setzen(1, mauerRechts + 2.6);
    // Spieler 2 laeuft davon - ueber die naechste Fahne hinaus.
    await setzen(1, Probe.RETTUNG[2] + 2);
    await schlaf(300);
    let w = await woelfe();
    pruefe(w[1].x - w[0].x <= MAX_ABSTAND.x / K + 0.01 && w[0].x < L.x, `der vordere bleibt am Bildrand haengen (${(w[1].x - w[0].x).toFixed(1)} Kacheln), der hintere wird nicht durch die Mauer gezogen`);
    pruefe(await frage(`s.letzteRettung === 0`), "die Fahnen hinter der geschlossenen Pforte zaehlen noch nicht");
    await setzen(1, mauerRechts + 3);
    pruefe(!(await frage(`s.koopStellen.stand.sperren[0].offen`)), "die Pforte ist noch zu");
    await frage(`s.alsWolf(s.woelfe[0], () => s.aus("wasser"))`);
    const frei = await bis(`s.woelfe[0].lebt && !s.woelfe[0].blase`, 6000);
    w = await woelfe();
    pruefe(frei && w[0].x < L.x, `wer vor der Mauer ausscheidet, wartet in der Blase auf seiner Seite (bei ${w[0].x.toFixed(1)})`);
    await foto("4-getrennt");
  }

  console.log("5. Spielstand, Auswahl, Fehler");
  {
    await neuStart();
    await setzen(0, D.ball - 1.2); await setzen(1, P.a + 1);
    await halten(["KeyF"], 120); await schlaf(200);
    const gleich = await frage(`(() => {
      const vorher = s.zustandsTeile().join("|"), st = JSON.parse(JSON.stringify(s.standSichern()));
      s.standLaden(st);
      return vorher === s.zustandsTeile().join("|") && vorher.includes("koop:") && vorher.includes("passball0:");
    })()`);
    pruefe(gleich, "sichern und laden mit rollendem Pass-Ball: dieselbe Pruefsumme");
    await frage(`void s.scene.start("auswahl", { spieler: 1 })`);
    await schlaf(500);
    const A = `messhaken.scene.getScene("auswahl")`;
    const allein = await werten(`(() => { const a = ${A}; const t = a.tafeln.find((t) => t.name === "koop-probe"); return t ? { offen: t.offen, koop: t.koop } : null; })()`);
    pruefe(allein && !allein.offen && allein.koop, "in der Levelauswahl allein ist die Koop-Probe zu");
    const text = await werten(`${A}.children.list.filter((o) => o.text).map((o) => o.text).join("|")`);
    await werten(`void ${A}.waehlen(${A}.tafeln.findIndex((t) => t.name === "koop-probe"))`);
    const hinweis = await werten(`${A}.hinweis.text`);
    pruefe(text.includes("Geht nur zu zweit") && hinweis.includes("„Zu zweit“"), `und sagt freundlich, wie es geht: „Geht nur zu zweit“, gewaehlt: „${hinweis}“`);
    await foto("5a-auswahl-allein");
    await werten(`void messhaken.scene.getScene("auswahl").scene.start("auswahl", { spieler: 2 })`);
    await schlaf(500);
    const zuZweit = await werten(`${A}.tafeln.find((t) => t.name === "koop-probe")?.offen`);
    pruefe(zuZweit === true, "zu zweit ist sie offen");
    await foto("5b-auswahl-zuzweit");
    const fehler = await werten(`seitenFehler.splice(0)`);
    pruefe(!fehler.length, `keine Fehler in der Seite${fehler.length ? `: ${fehler.join("; ")}` : ""}`);
  }

  const B = Probe.BREMSEN[0], M = Probe.MUEHLEN[0], A = Probe.AUFZUEGE[0];
  const ast = B.ast, galerie = M.galerie;
  const bremse = () => frage(`s.koopStellen.stand.bremsen[0].zeit`);
  const stillSeit = async (ms) => { const v = await bremse(); await schlaf(ms); return v === (await bremse()); };

  console.log("6. Fluegelbremse");
  {
    await neuStart();
    await frage(`void (s.koopStellen.stand.sperren[0].offen = s.koopStellen.stand.sperren[1].offen = s.koopStellen.stand.sperren[2].offen = true)`);
    await setzen(0, ast[1] + 2); await setzen(1, galerie[0] - 2);
    pruefe(await stillSeit(800), "ohne Platte steht die Muehle");
    // Allein: unter dem Ast hochspringen.
    await gehen(0, (ast[0] + ast[1]) / 2);
    let hoechst = 99;
    druecken(["KeyW"]);
    for (let t = 0; t < 20; t++) { await schlaf(40); hoechst = Math.min(hoechst, (await woelfe())[0].unten); }
    await loslassen(["KeyW"]); await schlaf(600);
    pruefe(hoechst > ast[2] + 0.5 && (await woelfe())[0].unten > 12.9, `allein kommt keiner auf den Ast (hoechstens Zeile ${hoechst.toFixed(2)}, Ast auf ${ast[2]})`);
    // Die Platte loest die Bremse; geht er herunter, laeuft die Muehle in die Ruhestellung.
    await setzen(1, B.platte + 1);
    pruefe(await bis(`s.koopStellen.stand.bremsen[0].zeit > 0.5`, 3000), "auf der Platte dreht sich die Muehle");
    await foto("6a-bremse-los");
    await setzen(1, galerie[0] - 2);
    await schlaf(2500);
    const z = await bremse();
    pruefe(Math.abs(z - Math.round(z / 4) * 4) < 1e-6 && await stillSeit(800), `ohne Platte laeuft sie aus und steht in der Ruhestellung (Zeit ${z.toFixed(3)})`);
    // Zu zweit: Raeuberleiter auf den Ast, dann zur Platte.
    await neuStart();
    await frage(`void (s.koopStellen.stand.sperren[0].offen = s.koopStellen.stand.sperren[1].offen = s.koopStellen.stand.sperren[2].offen = true)`);
    await setzen(0, ast[1] + 2); await setzen(1, galerie[0] - 2);
    // Wie in der festen Folge: Spieler 2 dicht neben ihm springt senkrecht, landet auf seinem Kopf und
    // wird hochgeworfen. Die Tasten kommen in Echtzeit an; trifft er den Kopf nicht, versucht er es nochmal.
    let oben = false, versuche = 0;
    while (!oben && versuche++ < 4) {
      await gehen(0, ast[1], 5000, 0.1);
      druecken(["KeyS"]); await schlaf(250);
      await gehen(1, (await woelfe())[0].x - 0.45, 8000, 0.06);
      druecken(["ArrowUp"]);
      const vor = await frage(`s.woelfe.map((z) => [z.wolf.body.center.x, z.geduckt])`);
      oben = await bis(`s.woelfe[1].wolf.body.bottom / 48 < ${ast[2] + 0.15} && s.woelfe[1].wolf.body.blocked.down`, 1500);
      if (!oben) console.log(`    Versuch ${versuche}: Abstand ${(vor[0][0] - vor[1][0]).toFixed(1)} px, hockt ${vor[0][1]}`);
      await loslassen(["ArrowUp", "KeyS"]);
      await schlaf(300);
    }
    pruefe(oben, `zu zweit: Raeuberleiter, und Spieler 2 steht auf dem Ast (${versuche}. Versuch)`);
    await gehen(1, ast[1] - 0.5);
    await setzen(0, B.platte + 1);
    pruefe(await bis(`s.woelfe[1].wolf.body.bottom / 48 < ${ast[2] - 0.3}`, 8000), "Spieler 1 auf der Platte: der Fluegel holt Spieler 2 vom Ast");
    await bis(`s.woelfe[1].wolf.body.bottom / 48 < ${galerie[2] - 0.5}`, 8000);
    druecken(["ArrowLeft"]);
    const drauf = await bis(`(() => { const w = s.woelfe[1].wolf; return Math.abs(w.body.bottom / 48 - ${galerie[2]}) < 0.05 && w.body.blocked.down && w.x / 48 < ${galerie[1] - 0.2}; })()`, 4000);
    await loslassen(["ArrowLeft"]);
    await foto("6b-galerie");
    pruefe(drauf, "oben zur Nabe gelaufen: Spieler 2 steht auf der Galerie");
    const T = Probe.TUEREN[0];
    await gehen(1, T.riegel + 0.5);
    pruefe(await bis(`s.koopStellen.stand.sperren[3].offen`, 2000), "der Hebel auf der Galerie oeffnet die Tuer hinter der Muehle");
  }

  console.log("7. Sackaufzug");
  {
    const mA = A.a + 1, mB = A.b + 1, T = Probe.TUEREN[1];
    const s_ = () => frage(`s.koopStellen.stand.aufzuege[0].s`);
    await neuStart();
    await frage(`void [0, 1, 2, 3].forEach((i) => (s.koopStellen.stand.sperren[i].offen = true))`);
    // Allein: Korb A sinkt mit ihm, steigt er aus, kommt der Korb zurueck.
    await setzen(1, Probe.RETTUNG[5]); await setzen(0, mA);
    pruefe(await bis(`s.koopStellen.stand.aufzuege[0].s >= 1`, 8000), "allein in Korb A: er sinkt bis unten");
    await foto("7a-allein");
    await gehen(0, A.a - 1.5);
    pruefe(await bis(`s.koopStellen.stand.aufzuege[0].s === 0`, 6000), "steigt er aus, faehrt der Aufzug zurueck in die Ruhe");
    await setzen(0, mB);
    const w0 = await woelfe();
    pruefe(Math.abs(w0[0].unten - A.unten) < 0.05 && (await s_()) === 0, "in Korb B allein bleibt er unten - oben ist er nicht");
    // Zu zweit: Spieler 2 wartet in Korb B, Spieler 1 steigt oben in Korb A.
    // Wer zuletzt einsteigt, dessen Korb sinkt: Spieler 2 steht schon eine Weile in B, dann kommt Spieler 1.
    await setzen(0, A.a - 2); await setzen(1, mB); await schlaf(500);
    await setzen(0, mA);
    pruefe(await bis(`s.koopStellen.stand.aufzuege[0].s >= 1`, 4000), "zu zweit: Korb A sinkt, Korb B steigt");
    let w = await woelfe();
    pruefe(Math.abs(w[1].unten - A.oben) < 0.1, `Spieler 2 ist oben (Zeile ${w[1].unten.toFixed(2)})`);
    await foto("7b-zuzweit");
    // Die Tuer haelt, bis drueben der Riegel geschoben ist.
    await gehen(1, T.riegel - 2);
    await setzen(0, A.a - 2);
    await halten(["KeyA"], 900);
    w = await woelfe();
    pruefe(w[0].x > T.x + 0.5 && !(await frage(`s.koopStellen.stand.sperren[4].offen`)), `die Tuer ist zu, Spieler 1 bleibt auf dem Absatz (x ${w[0].x.toFixed(1)})`);
    await gehen(1, T.riegel + 0.5);
    pruefe(await bis(`s.koopStellen.stand.sperren[4].offen`, 2000), "Spieler 2 schiebt den Riegel: die Tuer geht auf");
    await gehen(0, T.x - 3);
    w = await woelfe();
    pruefe(w[0].x < T.x && Math.abs(w[0].unten - A.oben) < 0.05, `Spieler 1 kommt durch die Tuer nach (x ${w[0].x.toFixed(1)})`);
    const fehler = await werten(`seitenFehler.splice(0)`);
    pruefe(!fehler.length, `keine Fehler in der Seite${fehler.length ? `: ${fehler.join("; ")}` : ""}`);
  }
} finally { await schliessen(); }
console.log(rot ? `ROT: ${rot}` : "GRUEN: Raeuberleiter, Platten, Doppelpass, Fluegelbremse und Sackaufzug gehen zu zweit und nur zu zweit.");
process.exit(rot ? 1 : 0);
