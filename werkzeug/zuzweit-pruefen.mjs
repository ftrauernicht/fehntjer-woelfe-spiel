#!/usr/bin/env node
/**
 * ZU ZWEIT IM BROWSER (ADR 0049) - zwei Woelfe, eine Kamera, die Blase, ein Tor.
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5213/ node werkzeug/zuzweit-pruefen.mjs [--port 9832] [--fotos <ordner>]
 *
 * Gespielt wird mit echten Tastendruecken ueber CDP, beide Spieler an einer
 * Tastatur (Spieler 1: WASD + F, Spieler 2: Pfeile + L):
 *
 *   1. Beide laufen, jeder mit seinen Tasten - und nur mit seinen.
 *   2. Laeuft nur einer, nimmt der Bildrand den anderen mit; die Kamera hat
 *      dabei immer beide ganz im Bild.
 *   3. Wer ausscheidet, kommt in der Blase zum anderen und steht wieder.
 *      Scheiden beide aus, geht es zusammen an die Fahne.
 *  3b. Keine Blase haengt fest: nicht an der Fahne, nicht bei zwei Blasen zugleich, und
 *      ein Stand traegt die Blase von Spieler 1 hin und zurueck (ADR 0075).
 *  3c. Wer im Fallen in die Blase kam, steht nach dem Platzen auf dem Boden neben dem
 *      anderen und bleibt draussen; Handy hochkant und Tablet quer rechnen dasselbe.
 *   4. Was Spieler 2 tritt, zaehlt fuer beide; durchs Tor reicht einer. Geschafft
 *      bringt Spieler 1 (dem aktiven Profil) Punkte, im Teil "zusammen" (ADR 0078),
 *      und "+N" fliegt wie allein; ein zweites Platin bringt nur das Tor.
 *  4b. Spieler 2 mit eigenem Profil (ADR 0083): Namen ueber den Woelfen, beide
 *      Profile bekommen ihre Punkte im Teil "zusammen", zwei "+N", das naechste
 *      Level ist fuer beide offen. Ohne Profil (Gast) bekommt nur Spieler 1 etwas.
 *      Jeder Wolf laeuft in seinem Look (ADR 0086): zwei Texturen, im Bild
 *      nachgezaehlt; ohne Profil laeuft Spieler 2 wie ausgeliefert.
 *   5. Ein Spielstand zu zweit kommt unveraendert zurueck.
 *   6. Jedes Level laeuft zu zweit an, ohne Fehler in der Seite.
 *   7. Am Timmeler Meer: Das Tretboot nimmt beide mit, die Boee schiebt beide.
 *   8. R fragt beide (ADR 0076): Das Spiel haelt an, ein Ja allein startet nicht
 *      neu, Esc spielt weiter wie vorher; W und Pfeil hoch starten neu.
 *   9. Mit dem Finger: Am Levelanfang verdeckt kein Knopf ein Namensschild oder
 *      einen Wolf (ADR 0076).
 *
 * Dass allein alles bitgenau bleibt, pruefen die Bestwege des Lerners und
 * werkzeug/stand-treue.mjs - nicht dieses Werkzeug. Die Regeln dahinter
 * (Zoom, Abstand, Blasenflug) prueft werkzeug/koop-pruefen.mjs ohne Browser.
 *
 * Mit --fotos legt es Bilder in voller Groesse ab. Exit 0 gruen, 1 rot.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { MAX_ABSTAND } from "../src/logik/koop.ts";
import { ABSCHLUSSPUNKTE, rangPunkte } from "../src/logik/fanshop.ts";
import { offen, vereint } from "../src/logik/erfolge.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9832)), FOTOS = arg("--fotos", null);
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

const url = new URL(SPIEL_URL);
url.searchParams.set("spieler", "2");
const { werten, ws } = await messChrome({ url: url.href, level: "probe", port: PORT });
let nr = 1e6;
const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
const S = `messhaken.scene.getScene("probe")`;
const frage = (js) => werten(`(() => { const s = ${S}; return (${js}); })()`);

const TASTEN = {
  KeyA: [65, "a"], KeyD: [68, "d"], KeyW: [87, "w"], KeyS: [83, "s"], KeyF: [70, "f"],
  ArrowLeft: [37, "ArrowLeft"], ArrowRight: [39, "ArrowRight"], ArrowUp: [38, "ArrowUp"], KeyL: [76, "l"],
  KeyR: [82, "r"], Escape: [27, "Escape"],
};
const taste = (code, art) => {
  const [vk, key] = TASTEN[code];
  cdp("Input.dispatchKeyEvent", { type: art, code, key, windowsVirtualKeyCode: vk });
};
/** Tasten halten, `ms` lang, dann loslassen. */
const halten = async (codes, ms) => {
  for (const c of codes) taste(c, "keyDown");
  await schlaf(ms);
  for (const c of codes) taste(c, "keyUp");
  await schlaf(60);
};
const bis = async (js, frist = 8000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) { if (await frage(js)) return true; await schlaf(50); }
  return false;
};
const woelfe = () => frage(`s.woelfe.map((z) => ({ x: z.wolf.x, y: z.wolf.y, lebt: z.lebt, blase: !!z.blase,
  karten: z.treffer_zahl, an: z.wolf.body.enable }))`);
/** Hat die Weltkamera beide ganz im Bild (Fuss bis Kopf)? */
const beideImBild = () => frage(`(() => { const v = s.koopKamera.sicht();
  return s.woelfe.every((z) => z.wolf.x > v.x && z.wolf.x < v.x + v.breite
    && z.wolf.y - 96 >= v.y - 1 && z.wolf.y <= v.y + v.hoehe + 1); })()`);
const neuStart = async (level) => {
  await frage(`void s.scene.start("probe", { level: ${jsWert(level)}, spieler: 2 })`);
  await schlaf(300);
  return bis(`s.woelfe?.length === 2 && s.woelfe[1].wolf?.active && s.uhr > 0.2`, 15000);
};
/** Ein Modul des Spiels, dieselbe Instanz, die das Spiel benutzt (wie in profile-pruefen.mjs). */
const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const foto = async (name) => {
  if (!FOTOS) return;
  await schlaf(120);
  const b = await werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
  writeFileSync(join(FOTOS, `zuzweit-${name}.png`), Buffer.from(b, "base64"));
};

await werten(`void (globalThis.seitenFehler = [], addEventListener("error", (e) => seitenFehler.push(String(e.message))))`);

console.log("1. Zwei Woelfe, jeder mit seinen Tasten");
{
  pruefe(await bis(`s.spielerZahl === 2 && s.woelfe.length === 2`), "?spieler=2 startet mit zwei Woelfen");
  await bis(`s.woelfe.every((z) => z.wolf.body.blocked.down)`, 4000);
  await foto("start");
  const a = await woelfe();
  await halten(["KeyD"], 700);
  const b = await woelfe();
  pruefe(b[0].x - a[0].x > 60 && Math.abs(b[1].x - a[1].x) < 2, `D bewegt nur Spieler 1 (${(b[0].x - a[0].x).toFixed(0)} px, Spieler 2 ${(b[1].x - a[1].x).toFixed(1)} px)`);
  await halten(["ArrowRight"], 700);
  const c = await woelfe();
  pruefe(c[1].x - b[1].x > 60 && Math.abs(c[0].x - b[0].x) < 25, `Pfeil rechts bewegt nur Spieler 2 (${(c[1].x - b[1].x).toFixed(0)} px)`);
  await halten(["KeyD", "ArrowRight", "KeyW", "ArrowUp"], 500);
  const d = await woelfe();
  pruefe(d[0].x > c[0].x + 30 && d[1].x > c[1].x + 30, "beide zugleich, mit Sprung");
  pruefe(await beideImBild(), "die Kamera hat beide im Bild");
}

console.log("2. Der Bildrand nimmt mit");
{
  // Laufen allein bringt ihn nicht weit genug: Vorn liegen Wasser und Heuballen. Darum wird
  // Spieler 1 an Stellen gesetzt, wo er steht - so, wie eine Eckfahne einsetzt.
  const setzen = async (kachel) => {
    // Die naechste Stelle ab `kachel`, an der fester Boden liegt und kein Kanal.
    const k = await frage(`(() => { for (let k = ${kachel}; k < ${kachel} + 10; k += 0.25) { const x = 48 * k;
      if (!s.kanaele.some((c) => k > c.von - 0.7 && k < c.bis + 0.7)
          && [...s.physics.world.staticBodies].some((b) => b.enable && x > b.x + 12 && x < b.right - 12 && b.y > 48 * 9)) return k; }
      return ${kachel}; })()`);
    await frage(`s.alsWolf(s.woelfe[0], () => s.einsetzen(${k}))`);
    return k;
  };
  // Gesetzt wird sprunghaft; die Kamera braucht einen Augenblick, bis sie nachkommt.
  // Die Fuechse sind dabei harmlos - es geht um die Kamera, nicht um Treffer.
  await frage(`void (s.verwundbar = false)`);
  const p2 = (await woelfe())[1].x / 48;
  let immer = true, kleinster = 1;
  let zuletzt = p2;
  for (const weit of [10, 18, 24, 26]) {
    if (zuletzt - p2 > 25) break;
    zuletzt = await setzen(p2 + weit);
    await schlaf(900);
    for (let i = 0; i < 5; i++) { await schlaf(100); immer &&= await beideImBild(); }
    kleinster = Math.min(kleinster, await frage(`s.koopKamera.sicht().zoom`));
  }
  const nah = await woelfe();
  pruefe(immer, "bis 26 Kacheln auseinander sind beide ganz im Bild");
  const gezogen = Math.abs(nah[1].x / 48 - p2) > 0.5, soll = (zuletzt - p2) * 48 > MAX_ABSTAND.x;
  pruefe(nah.every((z) => z.lebt) && gezogen === soll && nah[0].x - nah[1].x <= MAX_ABSTAND.x + 1,
    `gezogen wird erst ab ${(MAX_ABSTAND.x / 48).toFixed(1)} Kacheln (${soll ? "gezogen" : "nicht gezogen"}: ${(nah[1].x / 48).toFixed(1)} / ${(nah[0].x / 48).toFixed(1)}, ${nah.map((z) => z.lebt ? "steht" : z.blase ? "Blase" : "aus").join(", ")})`);
  pruefe(kleinster < 0.86 && kleinster >= 0.8 - 1e-9, `die Kamera zoomt dabei heraus, aber nie unter 0,8 (kleinster ${kleinster.toFixed(3)})`);
  await foto("weit");
  await setzen(p2 + 34);
  await schlaf(900);
  const w = await woelfe();
  pruefe((w[1].lebt && Math.abs(w[0].x - w[1].x - MAX_ABSTAND.x) < 6) || w[1].blase,
    `34 Kacheln: Spieler 2 wird mitgenommen (${((w[0].x - w[1].x) / 48).toFixed(1)} Kacheln, erlaubt ${(MAX_ABSTAND.x / 48).toFixed(1)}${w[1].blase ? ", in der Blase" : ""})`);
  pruefe(await beideImBild(), "und bleibt im Bild");
  await bis(`s.woelfe.every((z) => z.lebt)`, 8000);
  const k = await setzen(p2 + 34);
  await frage(`s.alsWolf(s.woelfe[1], () => s.einsetzen(${k - 1}))`);
  await frage(`void (s.verwundbar = true)`);
  await schlaf(300);
}

console.log("3. Die Blase");
{
  await frage(`s.alsWolf(s.woelfe[1], () => s.aus("wasser"))`);
  const a = await woelfe();
  pruefe(a[1].blase && !a[1].lebt && !a[1].an && a[0].lebt, "Spieler 2 scheidet aus und ist in der Blase, Spieler 1 spielt weiter");
  pruefe(await frage(`!s.ausText.visible`), "kein „Aus!“ - es geht ja weiter");
  await schlaf(500);
  await foto("blase");
  const zurueck = await bis(`s.woelfe[1].lebt && !s.woelfe[1].blase`, 8000);
  const b = await woelfe();
  pruefe(zurueck, "die Blase platzt beim anderen");
  pruefe(Math.abs(b[1].x - b[0].x) < 48 * 1.5, `danach steht Spieler 2 neben Spieler 1 (${((b[1].x - b[0].x) / 48).toFixed(2)} Kacheln)`);
  taste("ArrowRight", "keyDown");
  await schlaf(250);
  const vx = await frage(`s.woelfe[1].wolf.body.velocity.x`);
  taste("ArrowRight", "keyUp");
  const c = await woelfe();
  pruefe(vx > 20 && c[1].an && c[1].lebt, `und laeuft wieder (vx ${vx.toFixed(0)})`);

  // Beide raus: zusammen zurueck an die Fahne.
  await frage(`s.alsWolf(s.woelfe[1], () => s.aus("wasser"))`);
  await frage(`s.alsWolf(s.woelfe[0], () => s.aus("wasser"))`);
  const d = await woelfe();
  pruefe(!d[0].lebt && !d[1].lebt && !d[0].blase && !d[1].blase && await frage(`s.ausText.visible`),
    "scheidet auch der zweite aus, heisst es fuer beide „Aus!“");
  const beide = await bis(`s.woelfe.every((z) => z.lebt)`, 6000);
  const e = await woelfe();
  const fahne = await frage(`48 * s.level.RETTUNG[s.letzteRettung]`);
  pruefe(beide && Math.abs(e[0].x - fahne) < 1 && e[1].x < e[0].x && e[0].x - e[1].x < 48 * 1.5 && e[1].an,
    `beide stehen wieder an der Fahne, Spieler 2 knapp dahinter (${(e[0].x / 48).toFixed(1)} / ${(e[1].x / 48).toFixed(1)})`);
}

/*
 * Online (Betreiber, 29.12.2026): Spieler 2 kam nicht mehr aus der Blase, auch nicht,
 * nachdem beide an der Fahne neu standen. Eine Blase, die zu keinem passt, entsteht im
 * Spiel selbst nicht - wohl aber, wenn ein Geraet den Stand des anderen laedt und der
 * Stand die Blase von Spieler 1 nicht traegt. Hier wird der Stand von Hand so gebaut.
 */
console.log("3b. Keine Blase haengt fest");
{
  await neuStart("probe");
  await bis(`s.woelfe.every((z) => z.wolf.body.blocked.down)`, 4000);
  const fahne = await frage(`48 * s.level.RETTUNG[s.letzteRettung]`);
  // Eine Blase an einem, der steht (so lud sie der Gast fuer Spieler 1), und dann beide raus.
  await frage(`void (s.woelfe[1].blase = { seit: 0.3 })`);
  await frage(`s.alsWolf(s.woelfe[0], () => s.aus("wasser"))`);
  await frage(`s.alsWolf(s.woelfe[1], () => s.aus("wasser"))`);
  // Gefragt im Bild, in dem Spieler 1 neu steht: Spieler 2 steht dann auch, ohne Blase.
  const neu = await bis(`s.woelfe[0].lebt`, 6000);
  const a = await woelfe();
  pruefe(neu && a.every((z) => z.lebt && !z.blase && z.an) && Math.abs(a[0].x - fahne) < 48 * 2,
    `beide neu an der Fahne: keiner mehr in einer Blase (${a.map((z) => (z.blase ? "Blase" : "frei")).join(", ")})`);
  await schlaf(200);
  pruefe(await frage(`s.woelfe.every((z) => !z.blasenBild.visible)`), "und keine Blase zu sehen");
  await foto("fahne-ohne-blase");

  // Beide in einer Blase: Keiner steht, der sie abholt - dann geht es zusammen an die Fahne.
  await frage(`s.alsWolf(s.woelfe[1], () => s.aus("wasser"))`);
  await frage(`(() => { const z = s.woelfe[0]; z.lebt = false; z.blase = { seit: 0 }; z.wolf.body.enable = false; })()`);
  const frei = await bis(`s.woelfe.every((z) => z.lebt && !z.blase)`, 8000);
  const b = await woelfe();
  pruefe(frei && Math.abs(b[0].x - fahne) < 48 * 2,
    `zwei Blasen zugleich: beide stehen bald wieder an der Fahne (${b.map((z) => (z.lebt ? "steht" : z.blase ? "Blase" : "aus")).join(", ")})`);

  // Der Stand traegt die Blase von Spieler 1 - in beide Richtungen. Spieler 2 laeuft
  // vorher ein Stueck: So ist zu sehen, ob die Blase ihn holt oder die Fahne.
  await halten(["ArrowRight"], 900);
  await schlaf(300);
  await frage(`s.alsWolf(s.woelfe[0], () => s.aus("wasser"))`);
  const mitBlase = await frage(`(() => { const st = JSON.stringify(s.standSichern());
    return { st, teile: s.zustandsTeile().join("|"), seit: s.woelfe[0].blase?.seit ?? null }; })()`);
  pruefe(mitBlase.seit !== null && mitBlase.teile.includes("|blase:"), "Spieler 1 in der Blase steht in der Pruefsumme");
  await neuStart("probe");
  const geladen = await frage(`(() => { s.standLaden(JSON.parse(${jsWert(mitBlase.st)}));
    return { teile: s.zustandsTeile().join("|"), seit: s.woelfe[0].blase?.seit ?? null }; })()`);
  pruefe(geladen.seit === mitBlase.seit && geladen.teile === mitBlase.teile,
    `ein Stand mit Spieler 1 in der Blase, geladen, wo er stand: wieder in der Blase (${geladen.seit})`);
  await schlaf(300);
  await foto("stand-blase-spieler1");
  const abgeholt = await bis(`s.woelfe[0].lebt && !s.woelfe[0].blase`, 8000);
  const c = await woelfe();
  pruefe(abgeholt && Math.abs(c[0].x - c[1].x) < 48 * 1.5 && c[0].x - fahne > 48 * 3,
    `und die Blase bringt ihn zu Spieler 2 (${(c[0].x / 48).toFixed(1)} / ${(c[1].x / 48).toFixed(1)})`);
  const ohne = await frage(`JSON.stringify(s.standSichern())`);
  await frage(`s.alsWolf(s.woelfe[0], () => s.aus("wasser"))`);
  const d = await frage(`(() => { s.standLaden(JSON.parse(${jsWert(ohne)}));
    const z = s.woelfe[0]; return { lebt: z.lebt, blase: !!z.blase, an: z.wolf.body.enable }; })()`);
  pruefe(d.lebt && !d.blase && d.an, `ein Stand ohne Blase, geladen in der Blase: Spieler 1 steht ohne Blase (${d.blase ? "Blase haengt noch" : "frei"})`);
}

/*
 * Online (Betreiber, 29.12.2026): Spieler 2 flog in der Blase zu Spieler 1, war kurz frei
 * und sofort wieder in der Blase, immer wieder. Wer schnell faellt, wenn ihn die Blase holt
 * (in den Kanal gesprungen), stand nach dem Platzen um seinen letzten Fallschritt tiefer als
 * gewollt, im Boden unter Spieler 1, fiel hindurch und kam wieder in die Blase. Hier springt
 * Spieler 2 in den ersten Kanal, Spieler 1 steht drueben (die ersten 150 Bilder des Bestwegs).
 */
console.log("3c. Aus der Blase bleibt man draussen");
{
  const FOLGE = [{ t: "|R", n: 6 }, { t: "RJ|R", n: 21 }, { t: "R|R", n: 22 }, { t: "RS|R", n: 21 }, { t: "RS|RJ", n: 12 },
    { t: "RS|R", n: 2 }, { t: "RJ|R", n: 13 }, { t: "RS|R", n: 17 }, { t: "R|R", n: 1 }, { t: "RJ|R", n: 11 }, { t: "R|R", n: 12 },
    { t: "RS|R", n: 12 }, { t: "|R", n: 132 }, { t: "|", n: 198 }];
  /** Die Folge, Bild fuer Bild mitgeschrieben: Spieler 2 (Blase, steht, auf dem Boden, Hoehe) und Spieler 1. */
  const spielen = (folge) => werten(`(async () => { const s = ${S}, spur = [];
    const e = await s.botFolge(null, ${jsWert(folge)}, { startwert: 7, abbrechenBeiTod: false, abbrechenBeiZiel: false, zellenAlle: 0,
      halt: () => { const [a, b] = s.woelfe; spur.push([!!b.blase, b.lebt, b.wolf.body.blocked.down, b.wolf.y, a.wolf.x, a.wolf.y, b.wolf.x]); return false; } });
    return { ende: e.ende, summe: e.endPruefsumme, spur }; })()`);
  const r = await spielen(FOLGE);
  const blasen = r.spur.filter((f, i) => f[0] && !r.spur[i - 1]?.[0]).length;
  const frei = r.spur.findIndex((f, i) => !f[0] && r.spur[i - 1]?.[0]);
  const danach = frei < 0 ? [] : r.spur.slice(frei);
  const steht = danach.findIndex((f) => f[1] && f[2]);
  pruefe(blasen >= 1 && frei > 0, `Spieler 2 springt in den Kanal und kommt in die Blase (Bild ${r.spur.findIndex((f) => f[0])}), sie platzt bei Spieler 1 (Bild ${frei})`);
  pruefe(blasen === 1, `danach keine Blase mehr bis Bild ${r.spur.length} (${blasen === 1 ? "nur die eine" : `${blasen} Blasen`})`);
  const f = danach[steht] ?? danach[0] ?? [];
  pruefe(steht >= 0 && steht <= 30 && Math.abs(f[3] - f[5]) < 2 && Math.abs(f[6] - f[4]) < 48 * 1.5,
    `nach dem Platzen steht er binnen einer halben Sekunde neben Spieler 1, auf demselben Boden (nach ${steht} Bildern, Fuss ${f[3]?.toFixed(1)} / ${f[5]?.toFixed(1)})`);
  pruefe(danach.every((g) => !g[0] && g[1] && g[3] <= g[5] + 2), "und bleibt draussen: nicht im Boden, nicht wieder in der Blase");
  // Die Regeln kennen das Geraet nicht: Handy hochkant und Tablet quer rechnen dasselbe (online spielen beide zusammen).
  const summen = [];
  for (const [b, h, mobil] of [[390, 844, true], [1180, 820, false]]) {
    cdp("Emulation.setDeviceMetricsOverride", { width: b, height: h, deviceScaleFactor: mobil ? 3 : 2, mobile: mobil });
    await schlaf(500);
    summen.push((await spielen(FOLGE)).summe);
  }
  cdp("Emulation.clearDeviceMetricsOverride", {});
  await schlaf(500);
  pruefe(summen.every((x) => x === r.summe), `Handy hochkant (390 x 844) und Tablet quer (1180 x 820): dieselbe Endsumme (${[r.summe, ...summen].join(", ")})`);
  if (FOTOS) for (const n of [frei - 20, frei - 1, frei + 4, frei + 10, frei + 20, frei + 40]) {
    // Bis zu diesem Bild gespielt, dann das naechste gezeichnete Bild: das Platzen als Bildfolge.
    const stueck = []; let rest = n;
    for (const a of FOLGE) { if (rest <= 0) break; const k = Math.min(a.n, rest); stueck.push({ t: a.t, n: k }); rest -= k; }
    await werten(`${S}.botFolge(null, ${jsWert(stueck)}, { startwert: 7, abbrechenBeiTod: false, abbrechenBeiZiel: false, zellenAlle: 0 })`);
    await foto(`freilassen-${String(n - frei).replace("-", "m")}`);
  }
}

console.log("4. Gemeinsam zaehlt");
{
  await neuStart("probe");
  // Spieler 2 vor den ersten liegenden Ball stellen und treten lassen.
  const ball = await frage(`(() => { const b = s.beute.getChildren().find((x) => x.active && !x.getData("weg"));
    return b && { x: b.x, y: b.y }; })()`);
  await frage(`(() => { const z = s.woelfe[1]; z.wolf.setPosition(${ball.x} - 40, ${ball.y} + 20);
    z.wolf.body.setVelocity(0, 0); z.blick = 1; })()`);
  await schlaf(400);
  const vorher = await frage(`({ getreten: s.getreten, gefuellt: s.gefuellt })`);
  await halten(["KeyL"], 150);
  await schlaf(400);
  const nachher = await frage(`({ getreten: s.getreten, gefuellt: s.gefuellt })`);
  pruefe(nachher.getreten === vorher.getreten + 1 && nachher.gefuellt > vorher.gefuellt,
    `Spieler 2 tritt einen Ball - er zaehlt fuer beide (${vorher.getreten} -> ${nachher.getreten})`);
  // Das Tor: genug geholt, und Spieler 2 laeuft hindurch.
  const konto = () => werten(`Promise.all([${MODUL("fanshop-ablage")}, ${MODUL("erfolge-ablage")}, ${MODUL("profil-ablage")}])
    .then(([f, e, p]) => ({ punkte: f.punkte(), allein: e.erfolge().level, zusammen: e.zusammen().level, id: p.aktiv().id,
      schluessel: Object.keys(localStorage).filter((k) => k.startsWith("fehntjer-woelfe:profil:")).sort() }))`);
  const kontoVorher = await konto();
  await frage(`(() => { s.gefuellt = 999; s.getreten = 999;
    const z = s.woelfe[1]; z.wolf.setPosition(48 * s.level.STADION.x + 120, z.wolf.y - 200); z.wolf.body.setVelocity(0, 0); })()`);
  // Spieler 1 bleibt in Sichtweite (sonst holt ihn die Blase): Er steht kurz vor dem Tor, weg vom Keiler.
  await frage(`(() => { const z = s.woelfe[0]; z.wolf.setPosition(48 * s.level.STADION.x - 40, z.wolf.y - 200); z.wolf.body.setVelocity(0, 0); })()`);
  await schlaf(1500);   // die Kamera kommt nach
  await halten(["ArrowRight"], 900);
  pruefe(await bis(`s.geschafft`, 3000), "durchs Tor reicht einer - geschafft fuer beide");
  pruefe(await frage(`s.ausText.text.startsWith("Zu zweit geschafft")`), "die Tafel sagt „Zu zweit geschafft“");
  // Die Pokalanzeige oben links ist eine fuer beide: Bei 999 leuchten alle drei Medaillen.
  pruefe(await frage(`s.pokalSchau.medaillen.every((m) => m.an)`), "alle drei Medaillen am gemeinsamen Pokal leuchten");
  // Zu zweit geschafft bringt Spieler 1 Punkte (ADR 0078): sein aktives Profil, im Teil "zusammen".
  const kontoNachher = await konto(), dazu = kontoNachher.punkte - kontoVorher.punkte, rang = kontoNachher.zusammen.probe?.rang;
  pruefe(rang === "platin" && !kontoNachher.allein.probe && !kontoVorher.allein.probe,
    `das Ergebnis steht im Teil „zusammen“ (${rang}), nicht bei den Erfolgen allein`);
  pruefe(kontoNachher.id === kontoVorher.id && kontoNachher.schluessel.includes(`fehntjer-woelfe:profil:${kontoNachher.id}:zusammen`),
    "gutgeschrieben dem aktiven Profil (Spieler 1)");
  pruefe(dazu === rangPunkte("platin") + ABSCHLUSSPUNKTE, `Spieler 1 bekommt ${dazu} Punkte (Platin ${rangPunkte("platin")} + ${ABSCHLUSSPUNKTE} fuers Tor, kein Meilenstein)`);
  // "+N" fliegt wie allein vom Wolf in den Zaehler (ADR 0067).
  pruefe(await bis(`s.punkteFlug.seit !== null && s.punkteFlug.dazu === ${dazu}`, 2000), `am Ziel steigt „+${dazu}“ auf, wie allein`);
  await foto("tor-punkte");
  const start = await frage(`(() => { const v = s.koopKamera.sicht(), k = s.woelfe[0].wolf.getTopCenter();
    return { von: s.punkteFlug.von, wolf: { x: (k.x - v.x) * v.zoom, y: (k.y - v.y) * v.zoom } }; })()`);
  pruefe(Math.abs(start.von.x - start.wolf.x) < 40 && Math.abs(start.von.y - Math.max(200, start.wolf.y)) < 40,
    `„+${dazu}“ steigt bei Spieler 1 auf (${start.von.x.toFixed(0)}, ${start.von.y.toFixed(0)}; Wolf ${start.wolf.x.toFixed(0)}, ${start.wolf.y.toFixed(0)})`);
  pruefe(await bis(`s.punkteFlug.zaehler?.bild.zahl.text === "${kontoNachher.punkte}"`, 6000), `der Zaehler zaehlt bis ${kontoNachher.punkte}`);
  await foto("tor");
  // Nochmal zu zweit, wieder Platin: Die Medaille bringt nichts doppelt, nur das Tor zaehlt.
  await neuStart("probe");
  await frage(`(() => { s.gefuellt = 999; s.getreten = 999;
    const z = s.woelfe[1]; z.wolf.setPosition(48 * s.level.STADION.x + 120, z.wolf.y - 200); z.wolf.body.setVelocity(0, 0); })()`);
  await halten(["ArrowRight"], 900);
  await bis(`s.geschafft`, 3000);
  const nochmal = await konto();
  pruefe(nochmal.punkte - kontoNachher.punkte === ABSCHLUSSPUNKTE, `zweites Mal Platin zu zweit: nur +${nochmal.punkte - kontoNachher.punkte} fuers Tor`);
}

console.log("4b. Spieler 2 mit eigenem Profil (ADR 0083)");
{
  const P = (js) => werten(`Promise.all([${MODUL("fanshop-ablage")}, ${MODUL("erfolge-ablage")}, ${MODUL("profil-ablage")}])
    .then(([f, e, p]) => (${js}))`);
  const REIHE = LEVEL_LISTE.map((l) => l.name), [, zweites, drittes] = REIHE;
  const ids = await P(`(() => { const p2 = p.profilAnlegen(p.namensVorschlag(), true), p1 = p.aktiv();
    return { p1: p1.id, p2: p2.id, name1: p1.name + " " + p1.zahl, name2: p2.name + " " + p2.zahl, mit: p.mitspieler()?.id }; })()`);
  pruefe(ids.mit === ids.p2 && ids.p1 !== ids.p2, `Spieler 2 hat ein eigenes Profil („${ids.name2}“), Spieler 1 bleibt „${ids.name1}“`);
  const stand = (id) => P(`({ punkte: f.punkteVon(${jsWert(id)}), allein: e.erfolgeVon(${jsWert(id)}), zusammen: e.zusammenVon(${jsWert(id)}) })`);
  const insZiel = async () => {
    await frage(`(() => { s.verwundbar = false; s.gefuellt = 999; s.getreten = 999;
      const z = s.woelfe[1]; z.wolf.setPosition(48 * s.level.STADION.x + 120, z.wolf.y - 200); z.wolf.body.setVelocity(0, 0);
      const e = s.woelfe[0]; e.wolf.setPosition(48 * s.level.STADION.x - 40, e.wolf.y - 200); e.wolf.body.setVelocity(0, 0); })()`);
    await schlaf(1500);
    await halten(["ArrowRight"], 900);
    return bis(`s.geschafft`, 3000);
  };
  // Jeder Wolf in seinem Look (ADR 0086): Spieler 1 blaues Trikot mit Kappe, Spieler 2 braunes Fell mit gruenen Augen.
  await P(`import("/logik/fanshop.ts").then((F) => {
    // Bezahlt: 0 - sonst kostet der Kauf Punkte, und der Kontostand von Spieler 2 (noch 0) bliebe bei 0 stehen.
    const stand = (an) => ({ ...F.leer(), besitz: Object.fromEntries(Object.values(an).map((id) => [id, 0])),
      angelegt: Object.fromEntries(Object.entries(an).map(([platz, id]) => [platz, { id, zeit: 1 }])) });
    f.fanshopMerken(stand({ trikot: "trikot-blau", kopf: "kappe" }));
    p.profilTeilSchreiben(${jsWert(ids.p2)}, "fanshop", F.alsText(stand({ fellfarbe: "fell-braun", augen: "augen-gruen" }), Date.now()));
  })`);
  const vorher = [await stand(ids.p1), await stand(ids.p2)];
  await neuStart(zweites);
  pruefe(gleich(await frage(`s.woelfe.map((z) => z.schild.text)`), [ids.name1, ids.name2]), `ueber den Woelfen stehen die Spielnamen`);
  const texturen = await frage(`s.woelfe.map((z) => [z.aussehen.textur, z.wolf.texture.key, z.wolf.anims.currentAnim?.key ?? ""])`);
  pruefe(texturen.every(([t, k, a]) => t.startsWith("wolf~") && k === t && (!a || a.startsWith(t + ":"))) && texturen[0][0] !== texturen[1][0],
    `jeder Wolf in seinem Look: zwei eigene Texturen (${texturen.map(([t]) => t).join(", ")}), Animationen aus der eigenen`);
  // Gezeichnet: Spieler 2 hat braunes Fell, Spieler 1 nicht; Spieler 1 ein blaues Trikot.
  const farben = await frage(`(() => {
    const zaehle = (key) => { const src = s.textures.get(key).getSourceImage(), fr = s.textures.get(key).get("idle-00");
      const c = document.createElement("canvas"); c.width = fr.cutWidth; c.height = fr.cutHeight;
      const g = c.getContext("2d"); g.drawImage(src, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, 0, 0, fr.cutWidth, fr.cutHeight);
      const d = g.getImageData(0, 0, c.width, c.height).data; let braun = 0, blau = 0;
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const [r, gg, b] = [d[i], d[i + 1], d[i + 2]];
        if (r > gg + 25 && gg > b + 10 && r < 200 && r > 90) braun++; if (b > r + 60 && b > gg + 20) blau++; }
      return { braun, blau }; };
    return s.woelfe.map((z) => zaehle(z.aussehen.textur)); })()`);
  pruefe(farben[1].braun > 3 * (farben[0].braun + 50) && farben[0].blau > 3 * (farben[1].blau + 50),
    `im Bild: Spieler 2 braun (${farben[1].braun} gegen ${farben[0].braun} Bildpunkte), Spieler 1 blau (${farben[0].blau} gegen ${farben[1].blau})`);
  await foto("zwei-profile-start");
  await schlaf(400);
  await foto("zwei-looks-laufen");
  pruefe(await insZiel(), `${zweites}: zu zweit geschafft`);
  const nachher = [await stand(ids.p1), await stand(ids.p2)];
  const dazu = nachher.map((n, i) => n.punkte - vorher[i].punkte), soll = rangPunkte("platin") + ABSCHLUSSPUNKTE;
  pruefe(dazu[0] === soll && dazu[1] === soll, `beide Profile bekommen ihre Punkte: +${dazu[0]} und +${dazu[1]} (soll je +${soll})`);
  pruefe(nachher.every((n) => n.zusammen.level[zweites]?.rang === "platin" && !n.allein.level[zweites]),
    "bei beiden steht es im Teil „zusammen“, nicht bei den Erfolgen allein");
  pruefe(await bis(`s.punkteFlug.dazu === ${dazu[0]} && s.punkteFlug2.dazu === ${dazu[1]} && s.punkteFlug.seit !== null && s.punkteFlug2.seit !== null`, 2000),
    `zwei „+N“ steigen auf, je eines je Profil`);
  await schlaf(250);
  await foto("tor-zwei-plus");
  const flug = await frage(`(() => { const v = s.koopKamera.sicht(), bei = (w) => { const k = w.getTopCenter(); return { x: (k.x - v.x) * v.zoom }; };
    return { von: [s.punkteFlug.von.x, s.punkteFlug2.von.x], wolf: s.woelfe.map((z) => bei(z.wolf).x),
      ziel: [s.punkteFlug.ziel().x, s.punkteFlug2.ziel().x], schild: [s.punkteFlug.zaehler?.schild?.text, s.punkteFlug2.zaehler?.schild?.text] }; })()`);
  pruefe(flug.von.every((x, i) => Math.abs(x - Math.min(Math.max(flug.wolf[i], 90), 1190)) < 40) && flug.ziel[0] < flug.ziel[1],
    `jedes steigt bei seinem Wolf auf (${flug.von.map((x) => x.toFixed(0))} / Woelfe ${flug.wolf.map((x) => x.toFixed(0))}), Spieler 1 links, Spieler 2 rechts`);
  pruefe(gleich(flug.schild, [ids.name1, ids.name2]), "unter jedem Zaehler steht, wem er gehoert");
  await schlaf(1400);
  await foto("tor-zwei-profile");
  pruefe(await bis(`s.punkteFlug2.zaehler?.bild.zahl.text === "${nachher[1].punkte}"`, 6000), `der Zaehler von Spieler 2 zaehlt bis ${nachher[1].punkte}`);
  // Zu zweit geschafft oeffnet das naechste Level - fuer beide Profile (ADR 0083).
  pruefe(nachher.every((n) => offen(vereint(n.allein, n.zusammen), REIHE, drittes)) && !offen(vereint(vorher[1].allein, vorher[1].zusammen), REIHE, drittes),
    `danach ist „${drittes}“ fuer beide offen`);
  // Die Levelauswahl beider Profile (Bilder fuer die Abnahme).
  const auswahlFoto = async (id, name) => {
    await P(`p.profilWaehlen(${jsWert(id)})`);
    await werten(`void messhaken.scene.getScene("probe").scene.start("auswahl", {})`);
    await bis(`(() => { const w = messhaken.scene.getScene("auswahl"); return messhaken.scene.isActive("auswahl") && w.tafeln?.length > 0; })()`, 15000);
    const offenDa = await werten(`messhaken.scene.getScene("auswahl").tafeln.find((t) => t.name === ${jsWert(drittes)})?.offen`);
    await foto(name);
    return offenDa;
  };
  const offen1 = await auswahlFoto(ids.p1, "auswahl-spieler1"), offen2 = await auswahlFoto(ids.p2, "auswahl-spieler2");
  pruefe(offen1 && offen2, `in der Levelauswahl ist „${drittes}“ bei beiden Profilen offen`);
  await P(`p.profilWaehlen(${jsWert(ids.p1)})`);
  await werten(`void messhaken.scene.getScene("auswahl").scene.start("probe", { level: "probe", spieler: 2 })`);
  await schlaf(300);

  // Ohne Profil (Gast): nur Spieler 1 bekommt etwas, die Schilder heissen wieder "Spieler 1" und "Spieler 2".
  await P(`p.mitspielerSetzen(null)`);
  const gast = [await stand(ids.p1), await stand(ids.p2)];
  await neuStart("probe");
  pruefe(gleich(await frage(`s.woelfe.map((z) => z.schild.text)`), ["Spieler 1", "Spieler 2"]), "ohne Profil: „Spieler 1“ und „Spieler 2“");
  const gastTex = await frage(`s.woelfe.map((z) => z.aussehen.textur)`);
  pruefe(gastTex[0].startsWith("wolf~") && gastTex[1] === "wolf", `ohne Profil laeuft Spieler 2 wie ausgeliefert (${gastTex.join(", ")})`);
  await foto("gast-ausgeliefert");
  pruefe(await insZiel(), "probe: zu zweit geschafft, Spieler 2 ohne Profil");
  const gastNach = [await stand(ids.p1), await stand(ids.p2)];
  pruefe(gastNach[0].punkte - gast[0].punkte === ABSCHLUSSPUNKTE && gastNach[1].punkte === gast[1].punkte && !gastNach[1].zusammen.level.probe,
    `nur Spieler 1 bekommt etwas (+${gastNach[0].punkte - gast[0].punkte} fuers Tor, Platin war schon da); das Profil von Spieler 2 bleibt unberuehrt`);
  pruefe(await frage(`s.punkteFlug2.seit === null`), "und es steigt nur ein „+N“ auf");
}

console.log("5. Spielstand zu zweit");
{
  await neuStart("hafen");
  await halten(["KeyD", "ArrowRight"], 1200);
  await frage(`s.alsWolf(s.woelfe[1], () => s.aus("wasser"))`);
  await schlaf(200);
  const ok = await frage(`(() => {
    const vorher = s.zustandsTeile().join("|"), st = JSON.parse(JSON.stringify(s.standSichern()));
    s.standLaden(st);
    const nachher = s.zustandsTeile().join("|");
    return vorher === nachher && vorher.includes("wolf1:");
  })()`);
  pruefe(ok, "sichern und laden mitten im Flug der Blase: dieselbe Pruefsumme, mit Spieler 2");
  const zuZweit = await frage(`JSON.stringify(s.standSichern())`);
  await frage(`void s.scene.restart()`);
  await schlaf(300);
  pruefe(await bis(`s.woelfe?.length === 2 && s.uhr > 0.1`, 8000), "R (Neustart) bleibt zu zweit");
  await frage(`void s.scene.start("probe", { level: "hafen" })`);
  await schlaf(300);
  pruefe(await bis(`s.woelfe?.length === 1 && s.spielerZahl === 1 && s.uhr > 0.1`, 8000),
    "ein Level ohne Spielerzahl gestartet (wie Lerner und Bot es tun) spielt allein");
  const abgelehnt = await frage(`(() => { try { s.standLaden(JSON.parse(${jsWert(zuZweit)})); return ""; }
    catch (e) { return String(e.message); } })()`);
  pruefe(abgelehnt.includes("Woelfe"), `ein Stand zu zweit laesst sich allein nicht laden (${abgelehnt.slice(0, 60)})`);
}

console.log("6. Jedes Level zu zweit");
for (const l of LEVEL_LISTE) {
  const da = await neuStart(l.name);
  await halten(["KeyD", "ArrowRight"], 1500);
  await halten(["KeyD", "ArrowRight", "KeyW", "ArrowUp", "KeyF", "KeyL"], 600);
  const w = await woelfe(), fehler = await werten(`seitenFehler.splice(0)`);
  pruefe(da && w.every((z) => z.x > 48 * 3) && !fehler.length && await beideImBild(),
    `${l.name}: beide laufen los, beide im Bild${fehler.length ? ` - Fehler: ${fehler[0]}` : ""}`);
  if (l.name === "gallimarkt") await foto("gallimarkt");
}

console.log("7. Am Timmeler Meer zu zweit (ADR 0051)");
{
  await neuStart("meer");
  // Beide aufs Tretboot, wenn es am Steg liegt; es nimmt jeden mit, der darauf steht.
  const boot = (t) => `((e) => { const p = (t, f, r) => { const q = ((t % (2 * (f + r))) + 2 * (f + r)) % (2 * (f + r)); return q < r ? 0 : q < r + f ? (q - r) / f : q < 2 * r + f ? 1 : 1 - (q - 2 * r - f) / f; };
    const w = p(${t}, (e.bis - e.von) / 2.6, 1.2); return 48 * (e.von + (e.bis - e.von) * w * w * (3 - 2 * w)); })(s.level.TRETBOOTE[0])`;
  await frage(`(() => { s.uhr = 0.2; for (const [i, z] of s.woelfe.entries()) { z.wolf.body.reset(${boot(0.2)} + 40 + i * 60, 48 * 12.4 - 2); } })()`);
  await schlaf(400);
  const a = await woelfe();
  await schlaf(1800);
  const b = await woelfe();
  const dx = b.map((z, i) => z.x - a[i].x);
  pruefe(dx.every((d) => d > 40) && Math.abs(dx[0] - dx[1]) < 4 && b.every((z) => z.lebt),
    `das Tretboot nimmt beide mit (${dx.map((d) => d.toFixed(0)).join(" und ")} px)`);
  // Der Wind schiebt jeden, der in der Luft ist - beide gleich, ohne Taste.
  // Ohne den Schwung vom Tretboot: gemessen wird nur der Wind.
  await frage(`(() => { s.uhr = 5.2 * 4 + 3.9; s.meer.stand.schwung = []; for (const [i, z] of s.woelfe.entries()) { z.wolf.body.reset(48 * (14 + i * 4), 48 * 7); z.wolf.body.setVelocity(0, 0); } })()`);
  const c = await woelfe();
  await schlaf(250);
  const d = await woelfe();
  const wind = d.map((z, i) => z.x - c[i].x);
  pruefe(wind.every((w) => w > 15) && Math.abs(wind[0] - wind[1]) < 6, `die Boee schiebt beide in der Luft (${wind.map((w) => w.toFixed(0)).join(" und ")} px)`);
  await foto("meer");
  const ok = await frage(`(() => {
    const vorher = s.zustandsTeile().join("|"), st = JSON.parse(JSON.stringify(s.standSichern()));
    s.standLaden(st);
    return vorher === s.zustandsTeile().join("|") && vorher.includes("meer:");
  })()`);
  pruefe(ok, "sichern und laden am Meer zu zweit: dieselbe Pruefsumme, mit Jollen");
  pruefe(!(await werten(`seitenFehler.splice(0)`)).length, "keine Fehler in der Seite");
}

console.log("8. Nochmal fragt beide (ADR 0076)");
{
  await neuStart("probe");
  await halten(["KeyD", "ArrowRight"], 900);
  const P = `messhaken.scene.getScene("pause")`;
  const lauf = () => frage(`({ uhr: s.uhr, x: s.woelfe.map((z) => Math.round(z.wolf.x)), pause: messhaken.scene.isActive("pause"),
    frage: ${P}.frage ? { was: ${P}.frage.was, ja: ${P}.frage.ja } : null })`);
  await halten(["KeyR"], 80);
  pruefe(await bis(`messhaken.scene.isActive("pause") && ${P}.frage?.was === "nochmal"`), "R zu zweit: erst die Frage an beide, das Spiel haelt an");
  const a = await lauf();
  await foto("nochmal-frage");
  await halten(["KeyW"], 80);
  await schlaf(400);
  const b = await lauf();
  pruefe(b.pause && b.frage?.ja[0] === true && b.frage.ja[1] === false && b.uhr === a.uhr, "W: Spieler 1 sagt ja, das reicht allein nicht, die Uhr steht");
  await halten(["Escape"], 80);
  pruefe(await bis(`!messhaken.scene.isActive("pause") && s.uhr > ${a.uhr} + 0.2`), "Esc heisst nein: weiter wie vorher, nicht neu");
  const c = await lauf();
  pruefe(c.x[0] >= a.x[0] - 2 && c.uhr > a.uhr, `die Woelfe stehen noch, wo sie waren (Kachel ${(a.x[0] / 48).toFixed(1)} -> ${(c.x[0] / 48).toFixed(1)})`);
  await halten(["KeyR"], 80);
  await bis(`${P}.frage?.was === "nochmal"`);
  await halten(["ArrowUp"], 80);
  await halten(["KeyW"], 80);
  pruefe(await bis(`!messhaken.scene.isActive("pause") && s.uhr < 1 && s.woelfe?.[0]?.wolf?.active && s.woelfe[0].wolf.x < ${c.x[0]} - 48`, 6000),
    "Pfeil hoch und W: beide sagen ja, das Level beginnt neu");
  pruefe(!(await werten(`seitenFehler.splice(0)`)).length, "keine Fehler in der Seite");
}

console.log("9. Mit dem Finger: nichts verdeckt Schilder und Woelfe (ADR 0076)");
{
  cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await neuStart("probe");
  // Ein Finger irgendwo oben im Bild: Ab da gilt das Geraet als Touch-Geraet, die Knoepfe erscheinen.
  const p = await werten(`(() => { const r = messhaken.canvas.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.3 }; })()`);
  cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await schlaf(80);
  cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  pruefe(await bis(`s.touchKnoepfe?.steuerSichtbar`), "nach einem Fingertipp sind die Knoepfe da");
  await schlaf(900);   // die Kamera faehrt an ihren Platz
  const lage = await frage(`(() => { const v = s.koopKamera.sicht();
    const auf = (b) => ({ l: (b.x - v.x) * v.zoom, r: (b.right - v.x) * v.zoom, o: (b.y - v.y) * v.zoom, u: (b.bottom - v.y) * v.zoom });
    return { dinge: s.woelfe.flatMap((z) => [{ was: "Schild " + (z.nr + 1), ...auf(z.schild.getBounds()) }, { was: "Wolf " + (z.nr + 1), ...auf(z.wolf.getBounds()) }]),
      knoepfe: s.touchKnoepfe.knoepfe.filter((k) => k.bild.visible).map((k) => ({ was: k.was, x: k.x, y: k.y, r: k.r })) }; })()`);
  const ueber = [];
  for (const k of lage.knoepfe) for (const d of lage.dinge) {
    const nx = Math.max(d.l, Math.min(k.x, d.r)), ny = Math.max(d.o, Math.min(k.y, d.u));
    if ((nx - k.x) ** 2 + (ny - k.y) ** 2 < k.r ** 2) ueber.push(`${k.was} ueber ${d.was}`);
  }
  pruefe(lage.knoepfe.length >= 4 && !ueber.length, `kein Knopf ueber Schild oder Wolf${ueber.length ? `: ${ueber.join(", ")}` : ""}`);
  await foto("touch-start");
  cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
}

console.log(rot ? `\n${rot} ROT` : "\nAlles gruen.");
process.exit(rot ? 1 : 0);
