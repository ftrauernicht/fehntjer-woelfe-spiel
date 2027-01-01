#!/usr/bin/env node
/**
 * PRUEFT DEN LEVELMAKER (ADR 0094, Stufe 2).
 *
 *   1. Die Rechnung ohne Browser: Bausteine, Rueckgaengig ueber den Bau,
 *      Pokalgrenzen, Rettungspunkte, Sprungmarken, Entwuerfe (auch kaputte),
 *      Freischaltung.
 *   2. Im Browser, wie ein Kind mit dem Finger: Kachel ohne Parameter da, Notausschalter
 *      `?levelmaker=aus` und zurueck (ADR 0104); Kachel gesperrt, frei, von den
 *      Eltern frei; ohne Online grau; anlegen, Bausteine antippen, Rueckgaengig,
 *      gruene und rote Sprunganzeige, „Von vorn“ und „Ab hier“ (Leiste ohne Ueberlappung,
 *      Graben nah am Start, Schild „Ab hier“, zu zweit) und zurueck an dieselbe Stelle,
 *      Entwurf ablegen, wieder laden, kaputter Entwurf daneben; Probieren bringt
 *      keine Punkte, keinen Fortschritt.
 *   3. Ein Beispiellevel (klein, 250 Kacheln), im Levelmaker angetippt, mit
 *      fester Tastenfolge bis ins Stadion gespielt und auf der Pruefseite
 *      zweimal bitgleich nachgespielt.
 *
 *   SPIEL_URL=http://localhost:5173/ node werkzeug/levelmaker-pruefen.mjs [--port 9871] [--fotos ordner] [--breite 1280 --hoehe 800]
 *
 * Mit --fotos legt die Pruefung Bilder der Seiten ab (fuer die Durchsicht in voller Groesse).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { chromiumStarten } from "../server/pruefer/chromium.mjs";
import { folgeLeser } from "../src/spiel/bot-folge.ts";
import { alsByte } from "../src/logik/eingabe.ts";
import * as LAUF from "../src/logik/lauf.ts";
import { bauplanLesen } from "../src/logik/bauplan.ts";
import { marktRegeln } from "../src/logik/bauregeln.ts";
import * as LM from "../src/logik/levelmaker.ts";
import { entwurfLesen, entwurfMachen, entwurfText, ENTWUERFE_HOECHSTENS } from "../src/logik/entwurf.ts";
import { freischaltung, nochText } from "../src/logik/levelmaker-frei.ts";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { readFileSync } from "node:fs";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9871)), FOTOS = arg("--fotos", null);
const BREITE = Number(arg("--breite", 1280)), HOEHE = Number(arg("--hoehe", 800));
const NUR_FOTOS = process.argv.includes("--nur-fotos");
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const TEILE = JSON.parse(readFileSync(new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;

console.log("1. Die Rechnung");
{
  let b = LM.neuerBau("allein", "spetzerfehn", 250, [0, 0]);
  const nachher = (a) => { if ("hinweis" in a) throw new Error(a.hinweis); return a.bau; };
  pruefe(b.wasser.length === 0 && b.ziel === null && LM.landSpannen(b).length === 1, "ein neues Level: Boden von vorn bis hinten, noch kein Ziel");
  const ohneZiel = LM.kinderBefunde(marktRegeln(LM.bauZuBauplan(b, TEILE), TEILE), b);
  pruefe(ohneZiel[0]?.text === "Stell das Ziel auf.", `ohne Ziel sagt die Anzeige zuerst „Stell das Ziel auf.“ (${ohneZiel.map((x) => x.text).join(" | ")})`);
  b = nachher(LM.wasserZiehen(b, 40, 44, TEILE));
  pruefe(gleich(b.wasser, [[40, 44]]), "Wasser 40 bis 44");
  pruefe("hinweis" in LM.wasserZiehen(b, 1, 4, TEILE), "am Start gibt es kein Wasser");
  const passt = LM.sprungmarken(LM.flaechenVon(b, TEILE));
  pruefe(passt.some((m) => m.ok && m.text === "Sprung passt" && m.von.x === 40 && m.nach.x === 44), "ueber 4 Kacheln Wasser: gruen „Sprung passt“");
  const breit = nachher(LM.wasserZiehen(b, 60, 70, TEILE));
  const zuWeit = LM.sprungmarken(LM.flaechenVon(breit, TEILE));
  pruefe(zuWeit.some((m) => !m.ok && m.text === "Zu weit" && m.von.x === 60), "ueber 10 Kacheln Wasser: rot „Zu weit“");
  const hoch = nachher(LM.huegelSetzen(b, 100, 104, 8, TEILE));
  pruefe(LM.sprungmarken(LM.flaechenVon(hoch, TEILE)).some((m) => !m.ok && m.text === "Zu hoch"), "eine Plattform 5 Kacheln hoch: rot „Zu hoch“");
  b = nachher(LM.ballSetzen(b, 20, 12, TEILE));
  b = nachher(LM.ballSetzen(b, 25, 12, TEILE));
  b = nachher(LM.gegnerSetzen(b, "fuchs", 80));
  b = nachher(LM.zielSetzen(b, 300, TEILE));
  pruefe(b.ziel === LM.zielHoechstens(250, TEILE), `das Ziel bleibt im Level (bei ${b.ziel})`);
  // Mindestens drei Baelle (Nachtrag zu ADR 0094): mit zweien sagt die Anzeige es, mit dreien nicht mehr.
  const zweiBaelle = LM.kinderBefunde(marktRegeln(LM.bauZuBauplan(b, TEILE), TEILE), b);
  pruefe(zweiBaelle.some((x) => x.text === "Leg noch mehr Bälle hin. Mindestens 3."), `mit zwei Baellen: „Leg noch mehr Bälle hin. Mindestens 3.“ (${zweiBaelle.map((x) => x.text).join(" | ")})`);
  b = nachher(LM.ballSetzen(b, 30, 12, TEILE));
  const dreiBaelle = LM.kinderBefunde(marktRegeln(LM.bauZuBauplan(b, TEILE), TEILE), b);
  pruefe(!dreiBaelle.some((x) => /Bälle hin/.test(x.text)), `mit drei Baellen kein Satz mehr ueber zu wenige Baelle (${dreiBaelle.map((x) => x.text).join(" | ") || "nichts"})`);
  const plan = LM.bauZuBauplan(b, TEILE);
  const gelesen = bauplanLesen(JSON.stringify(plan), { herkunft: "netz" });
  pruefe(gelesen.ok, `der Bauplan besteht den strengen Leser (${gelesen.ok ? "ok" : gelesen.fehler})`);
  const G = plan.level.GRENZEN;
  pruefe(G.bronze < G.silber && G.silber < G.gold && G.torBaelle >= 1, `Pokalgrenzen aus den Baellen: ${G.bronze}/${G.silber}/${G.gold}, Tor ${G.torBaelle}`);
  pruefe(plan.level.RETTUNG[0] === 2 && plan.level.RETTUNG.some((r) => r > 44 && r < 50), `Rettungspunkte: am Start und hinter dem Wasser (${plan.level.RETTUNG.join(", ")})`);
  pruefe(marktRegeln(plan, TEILE).every((r) => r.stufe !== "fehler" || r.ok), "keine roten Regeln im fertigen Level");
  // "Ab hier" (Nachtrag zu ADR 0094): erste Fahne in der linken Bildhaelfte, sonst die letzte links davon.
  const F = [2, 12.5, 46, 86];
  pruefe(LM.abHierFahne(F, -2, 14) === 0, "„Ab hier“ am Anfang: der Start, auch wenn die Fahne hinter dem Graben schon vor der Mitte steht");
  pruefe(LM.abHierFahne(F, 30, 48) === 2 && LM.abHierFahne(F, 40, 56) === 2 && LM.abHierFahne(F, 50, 66) === 2 && LM.abHierFahne(F, 88, 104) === 3,
    "gescrollt: die erste Fahne in der linken Haelfte, sonst die letzte davor");
  pruefe(LM.abHierFahne(F, 8, 24) === 1 && LM.abHierFahne(F, 13, 29) === 1 && LM.abHierFahne([2], 100, 116) === 0, "ohne Fahne im Bild: die davor; nur der Start: der Start");
  const r = LM.radieren(b, 80, 12, TEILE);
  pruefe(!("hinweis" in r) && r.bau.fuechse.length === 0, "der Radierer nimmt den Fuchs weg");
  pruefe("hinweis" in LM.radieren(b, 3, 12, TEILE), "den Start radiert er nicht");
  const steg = nachher(LM.stegSetzen(b, 150, 155, 10, TEILE));
  const stegPlan = LM.bauZuBauplan(steg, TEILE);
  pruefe(stegPlan.level.EINWEG.length === 1 && stegPlan.level.EINWEG[0][3] === "bohlensteg" && bauplanLesen(JSON.stringify(stegPlan), { herkunft: "netz" }).ok,
    "ein Steg wird ein Einweg-Brett (von unten durchspringbar) und besteht den Leser");

  // Entwuerfe: Version, kaputt, fremd.
  const e = entwurfMachen("abcd1234", "p1", 5, true, plan);
  const zurueck = entwurfLesen(entwurfText(e));
  pruefe(zurueck.ok && gleich(LM.bauZuBauplan(zurueck.bau, TEILE), plan), "ein Entwurf kommt gleich wieder heraus, wie er hineinging");
  pruefe(!entwurfLesen(entwurfText({ ...e, id: "x" })).ok && ["{kaputt", "null", "[]", JSON.stringify({ ...e, version: 9 }), JSON.stringify({ ...e, bauplan: { art: "x" } })].every((t) => !entwurfLesen(t).ok),
    "kaputt, leer, neuere Fassung, fremder Bauplan: als kaputt gemeldet, ohne Fehler zu werfen");
  pruefe(ENTWUERFE_HOECHSTENS === 11, "hoechstens 11 Entwuerfe je Profil");

  // Freischaltung.
  const L = LEVEL_LISTE.map((l) => l.name);
  pruefe(gleich(freischaltung([], L, false, false), { frei: false, fehlen: L.length }), `ohne Fortschritt gesperrt, es fehlen ${L.length}`);
  pruefe(freischaltung(L.slice(1), L, false, false).fehlen === 1 && nochText(1) === "Noch 1 Level", "ein Level fehlt: „Noch 1 Level“");
  pruefe(freischaltung(L, L, false, false).frei, "alle geschafft: frei");
  pruefe(freischaltung(L, [...L, "neu"], true, false).frei, "kommt ein neues Level dazu, bleibt es frei");
  pruefe(freischaltung([], L, false, true).frei, "von den Eltern freigeschaltet: frei");
}

console.log(`2. Im Browser (${BREITE} × ${HOEHE})`);
const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
let nr = 2e6;
const warten = new Map();
ws.addEventListener("message", (e) => { const n = JSON.parse(e.data); if (warten.has(n.id)) { warten.get(n.id)(n.result); warten.delete(n.id); } });
const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; warten.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const bis = async (ausdruck, frist = 8000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) {
    if (await werten(`(() => { try { const g = messhaken, m = g.scene.getScene("menue"), l = g.scene.getScene("levelmaker"), s = g.scene.getScene("probe");
      return !!(${ausdruck}); } catch { return false; } })()`)) return true;
    await schlaf(50);
  }
  return false;
};
const wert = (ausdruck) => werten(`(() => { const g = messhaken, m = g.scene.getScene("menue"), l = g.scene.getScene("levelmaker"), s = g.scene.getScene("probe");
  return ${ausdruck}; })()`);
/** Das Modul, wie das Spiel es geladen hat (dieselbe Adresse heisst derselbe Zustand). */
const modul = (pfad) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes(${jsWert(pfad)})) ?? ${jsWert(pfad)})`;
const zweiBilder = async () => { const von = await werten(`messhaken.loop.frame`), ab = Date.now();
  while (Date.now() - ab < 1500 && (await werten(`messhaken.loop.frame`)) < von + 2) await schlaf(16); };
/**
 * Spielbild auf die Seite. Das Spielbild ist 720 hoch und so breit, wie der Schirm es verlangt;
 * Menue und Pause sind fuer 1280 gelegt und ruecken mit der Kamera in die Mitte (spiel/buehne.ts).
 */
const aufSeite = (x, y, szene = "levelmaker") => werten(`(() => { const r = messhaken.canvas.getBoundingClientRect(), s = messhaken.scale;
  const k = messhaken.scene.getScene(${jsWert(szene)}).cameras.main;
  return { x: r.left + (${x} - k.scrollX) * r.width / s.width, y: r.top + (${y} - k.scrollY) * r.height / s.height }; })()`);
/** Ein Finger tippt. */
const tipp = async (x, y, szene) => {
  const p = await aufSeite(x, y, szene);
  await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] });
  await zweiBilder();
  await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await zweiBilder();
};
/** Ein Finger zieht von a nach b. */
const ziehen = async (a, b, schritte = 8) => {
  const p = await aufSeite(a.x, a.y), q = await aufSeite(b.x, b.y);
  await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] });
  await zweiBilder();
  for (let i = 1; i <= schritte; i++) {
    await cdp("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: p.x + (q.x - p.x) * i / schritte, y: p.y + (q.y - p.y) * i / schritte }] });
    await zweiBilder();
  }
  await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await zweiBilder();
};
const TASTEN = { Enter: 13, Escape: 27, ArrowLeft: 37, ArrowRight: 39 };
const druck = async (code) => {
  const ziffer = /^Digit(\d)$/.exec(code)?.[1];
  const t = { code, key: ziffer ?? code, windowsVirtualKeyCode: ziffer ? 48 + Number(ziffer) : TASTEN[code] };
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", ...t });
  await zweiBilder();
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", ...t });
  await zweiBilder();
};
const menueKnopf = async (name) => { const k = await wert(`m.knoepfe.filter((k) => k.name === ${jsWert(name)}).map((k) => ({ x: k.x, y: k.y }))[0]`); if (!k) throw new Error(`Kein Knopf ${name} im Menue`); await tipp(k.x, k.y, "menue"); };
const lmKnopf = async (name) => { const k = await wert(`(({ x, y }) => ({ x, y }))(l.knoepfe.find((k) => k.name === ${jsWert(name)}))`).catch(() => null);
  if (!k) throw new Error(`Kein Knopf ${name} im Levelmaker (${await wert("l.knoepfe.map((k) => k.name).join(\", \")")})`); await tipp(k.x, k.y); };
const lmNamen = () => wert(`l.knoepfe.map((k) => k.name)`);
/** Ein Tipp ins Level, an Kachel x, Zeile z. Liegt die Stelle ausserhalb der Sicht, schiebt die Pruefung die Sicht erst hin. */
const weltPunkt = async (x, z) => {
  let p = await wert(`l.weltPunkt(${x}, ${z})`);
  if (p.x < 120 || p.x > 1160) { await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${x * 48})`); await zweiBilder(); p = await wert(`l.weltPunkt(${x}, ${z})`); }
  return p;
};
const weltTipp = async (x, z) => tipp(...Object.values(await weltPunkt(x, z)));
const weltZiehen = async (x1, x2, z) => { const a = await weltPunkt(x1, z); const b = await wert(`l.weltPunkt(${x2}, ${z})`); await ziehen(a, b); };
/** Ein Werkzeug waehlen - steht es in einem anderen Reiter, erst den Reiter (wie ein Kind es tippt). */
const werkzeug = async (w) => {
  if (!(await lmNamen()).includes(`werkzeug-${w}`)) {
    const r = await wert(`l.reiterFuer(${jsWert(w)})`);
    await lmKnopf(`reiter-${r}`);
    await bis(`l.reiter === ${jsWert(r)} && l.knoepfe.some((k) => k.name === ${jsWert(`werkzeug-${w}`)})`);
  }
  await lmKnopf(`werkzeug-${w}`); return bis(`l.werkzeug === ${jsWert(w)}`);
};
const bau = () => wert(`l.bau`);
const regeln = async () => { await werten(`messhaken.scene.getScene("levelmaker").regelnJetzt()`); return wert(`({ befunde: l.befunde, marken: l.marken })`); };
const neuLaden = async (suche = "") => {
  await werten(`void (globalThis.alteSeite = true)`);
  await cdp("Page.navigate", { url: new URL(suche, process.env.SPIEL_URL ?? "http://localhost:5180/").href });
  return bis(`!globalThis.alteSeite && g.scene.isActive("menue") && m.knoepfe.length > 0`, 20000);
};
const steht = (wort) => wert(`m.ebene.list.some((o) => o.text === ${jsWert(wort)})`);
const PROFIL = (teil) => `(() => { const p = JSON.parse(localStorage.getItem("fehntjer-woelfe:profile") ?? "null");
  return p?.aktiv ? localStorage.getItem("fehntjer-woelfe:profil:" + p.aktiv + ":${teil}") : null; })()`;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const foto = async (name) => {
  if (!FOTOS) return;
  await schlaf(300); await zweiBilder();
  const b = await cdp("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(FOTOS, `levelmaker-${BREITE}x${HOEHE}-${name}.png`), Buffer.from(b.data, "base64"));
};
const schranke = async () => {
  await bis(`m.seite === "schranke"`);
  const zahl = await wert(`m.aufgabe.zahl`);
  for (const z of String(zahl)) await druck(`Digit${z}`);
  await druck("Enter");
};

/** Die feste Folge fuer das Beispiellevel: laufen, kurz treten, springen - immer wieder. */
const FOLGE = Array.from({ length: 120 }, () => [{ t: "R", n: 20 }, { t: "RS", n: 4 }, { t: "RJ", n: 16 }]).flat();
const BILDER = 4800;

/**
 * DAS BEISPIELLEVEL: klein, 250 Kacheln, ganz mit dem Finger gebaut. Dann im Levelmaker
 * probiert und mit der festen Folge gespielt; das Ergebnis muss die Pruefseite zweimal
 * genauso nachspielen.
 */
async function beispielBauen() {
  console.log("3. Das Beispiellevel");
  await lmKnopf("neu"); await bis(`l.seite === "anlegen"`);
  await lmKnopf("groesse-250"); await lmKnopf("kulisse-spetzerfehn"); await lmKnopf("typ-allein");
  await lmKnopf("weiter"); await bis(`l.seite === "name"`);
  await lmKnopf("bauen"); await bis(`l.seite === "bau"`);
  await werkzeug("wasser"); await weltZiehen(30, 34, 13);
  await werkzeug("ball"); for (const x of [12, 16, 20, 40, 44]) await weltTipp(x, 12);
  await werkzeug("plattform"); await weltTipp(61, 11);
  await werkzeug("steg"); await weltTipp(82, 10.5);
  await werkzeug("ball"); await weltTipp(82, 9);
  await werkzeug("fuchs"); await weltTipp(110, 12);
  await werkzeug("wasser"); await weltZiehen(140, 144, 13);
  await werkzeug("ding"); await weltTipp(170, 12);
  await werkzeug("ziel"); await weltTipp(230, 12);
  const b = await bau(), r = await regeln();
  console.log(`         ${JSON.stringify(b)}`);
  pruefe(b.groesse === 250 && b.wasser.length === 2 && b.baelle.length === 6 && b.huegel.length === 1 && b.stege.length === 1
    && b.fuechse.length === 1 && b.dinge.length === 1 && b.ziel !== null, "angetippt: zwei Graeben, sechs Baelle, Plattform, Steg, Fuchs, Torf, Ziel");
  pruefe(!r.befunde.some((x) => x.rot) && !r.marken.some((m) => !m.ok), `keine rote Regel, kein roter Sprung (${r.marken.length} gruene Spruenge)`);
  await foto("13-beispiel");
  // Der Bauplan, wie er im Speicher liegt - streng gelesen wie jeder Entwurf.
  const texte = await werten(`Object.entries(localStorage).filter(([k]) => k.startsWith("fehntjer-woelfe:entwurf:")).map(([, v]) => v)`);
  const e = texte.map((t) => entwurfLesen(t)).find((x) => x.ok && gleich(x.bau, b));
  pruefe(!!e, "der Entwurf im Speicher ist genau dieses Level");
  const plan = e.entwurf.bauplan;
  const lesen = folgeLeser(FOLGE), masken = Uint8Array.from({ length: BILDER }, (_, i) => alsByte(lesen(i)));
  const lauf = LAUF.laufBauen({ bau: "werkzeug", level: "bauplan", levelPruefsumme: bauplanLesen(plan).pruefsumme,
    spieler: 1, startwert: 7, physikRest: 0, masken, deltaMs: null });
  // Im Levelmaker: Probieren vom Start aus, dann die Folge.
  await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(0)`);
  const vorher = { erfolge: await werten(PROFIL("erfolge")), fanshop: await werten(PROFIL("fanshop")) };
  await lmKnopf("von-vorn");
  pruefe(await bis(`g.scene.isActive("probe") && s.wolf?.body && s.probieren?.ab === 0`, 20000), "Probieren vom Start aus");
  const imSpiel = await werten(`messhaken.scene.getScene("probe").laufAbspielen(${JSON.stringify(lauf)})`, 600_000);
  pruefe(imSpiel.ende === "geschafft", `im Levelmaker mit der festen Folge gespielt: ${imSpiel.ende}, ${imSpiel.bilder} Bilder, ${imSpiel.rang}, ${imSpiel.baelle} Baelle`);
  const nachher = { erfolge: await werten(PROFIL("erfolge")), fanshop: await werten(PROFIL("fanshop")) };
  pruefe(gleich(vorher, nachher), "auch dieser Lauf bringt keine Punkte und keinen Fortschritt");
  // Auf der Pruefseite, in einem eigenen Browser, zweimal.
  const seite = new URL("pruefen.html", process.env.SPIEL_URL ?? "http://localhost:5180/").href;
  const browser = await chromiumStarten({ url: seite, port: PORT + 1, bereit: "!!globalThis.__pruefseite?.bereit()" });
  try {
    const spielen = () => browser.werten(`__pruefseite.nachspielen(${JSON.stringify(lauf)}, ${JSON.stringify(plan)})`, 600_000);
    const a = await spielen(), c = await spielen();
    const felder = ["ende", "bilder", "rang", "baelle", "endPruefsumme"];
    pruefe(a.herkunft === "bauplan" && a.ende === "geschafft" && felder.every((f) => a[f] === c[f] && a[f] === imSpiel[f]),
      `Pruefseite: ${a.ende ?? a.fehler}, ${a.bilder} Bilder, ${a.rang}, Ende ${a.endPruefsumme}; zweimal und wie im Levelmaker bitgleich (${imSpiel.endPruefsumme})`);
    if (FOTOS) writeFileSync(join(FOTOS, "levelmaker-beispiel.json"), JSON.stringify({ bauplan: plan, folge: FOLGE, ergebnis: felder.reduce((o, f) => ({ ...o, [f]: a[f] }), {}) }, null, 1));
  } finally {
    await browser.schliessen();
  }
}

try {
  await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await cdp("Emulation.setDeviceMetricsOverride", { width: BREITE, height: HOEHE, deviceScaleFactor: 1, mobile: true });
  await werten(`localStorage.clear()`);
  pruefe(await neuLaden(), "das Hauptmenue steht");
  const lmKnoepfe = async () => { const n = await wert(`m.knoepfe.map((k) => k.name)`); return { da: n.includes("levelmaker"), markt: n.includes("markt"), n }; };
  pruefe((await lmKnoepfe()).da, "ein frisches Geraet ohne Parameter: die Kachel „Levelmaker“ ist da (ADR 0104)");

  // --- NOTAUSSCHALTER (ADR 0104): `?levelmaker=aus` blendet die Kachel auf diesem Geraet aus, `?levelmaker` holt sie zurueck.
  await werten(`localStorage.setItem("fehntjer-woelfe:levelmaker-sichtbar", "1")`);
  await neuLaden("?levelmaker=aus");
  let lk = await lmKnoepfe();
  pruefe(!lk.da && !lk.markt, `?levelmaker=aus: keine Kachel „Levelmaker“, kein „Markt“ (${lk.n.join(", ")})`);
  pruefe(await werten(`localStorage.getItem("fehntjer-woelfe:levelmaker-sichtbar") === null`), "der alte Merker „levelmaker-sichtbar“ ist weggeraeumt");
  await werten(`void messhaken.scene.getScene("menue").zeigen("erwachsene")`);
  pruefe(await bis(`m.seite === "erwachsene"`) && !(await wert(`m.knoepfe.some((k) => k.name === "levelmaker-eltern")`)),
    "… und unter „Für Erwachsene“ keine Zeile „Levelmaker“");
  await foto("0-notausschalter");
  await neuLaden();
  pruefe(!(await lmKnoepfe()).da, "neu geladen ohne Parameter: bleibt aus, das Geraet merkt es sich");
  await neuLaden("?levelmaker");
  pruefe((await lmKnoepfe()).da, "?levelmaker: die Kachel ist wieder da");
  await neuLaden();
  lk = await lmKnoepfe();
  pruefe(lk.da && await werten(`localStorage.getItem("fehntjer-woelfe:levelmaker-aus") === null`), "neu geladen ohne Parameter: sie bleibt da, nichts mehr gemerkt");

  // --- FREISCHALTUNG
  await werten(`${modul("/spiel/profil-ablage.ts")}.then((p) => p.profilAnlegen({ name: "Fiete", zahl: 7 }))`);
  await neuLaden();
  const namen = await wert(`m.knoepfe.map((k) => k.name)`);
  pruefe(namen.includes("levelmaker"), `ohne Parameter steht die Kachel „Levelmaker“ da, fuer alle (ADR 0104) (${namen.join(", ")})`);
  pruefe(await steht(`Noch ${LEVEL_LISTE.length} Level`) && await wert(`m.ebene.list.some((o) => o.name === "levelmaker-schloss")`),
    `ohne Fortschritt: Schloss und „Noch ${LEVEL_LISTE.length} Level“`);
  await foto("1-menue-gesperrt");
  await menueKnopf("levelmaker");
  pruefe(await bis(`m.seite === "levelmakerzu"`), "die gesperrte Kachel sagt, was fehlt");
  await foto("1b-gesperrt-seite");
  // Die Eltern schalten frei: Fuer Erwachsene, Schranke, An.
  await menueKnopf("erwachsene");
  await schranke();
  pruefe(await bis(`m.seite === "levelmakereltern"`), "„Für Erwachsene“ und die Elternschranke fuehren zum Schalter");
  await menueKnopf("levelmaker-an");
  pruefe(await bis(`localStorage.getItem("fehntjer-woelfe:levelmaker-eltern") !== null`), "„An“ ist gemerkt");
  await druck("Escape");
  pruefe(await bis(`m.seite === "start" && !m.ebene.list.some((o) => o.name === "levelmaker-schloss")`), "zurueck im Menue: die Kachel ist frei");
  await werten(`${modul("/spiel/levelmaker-ablage.ts")}.then((a) => a.elternFreigeben(false))`);
  await neuLaden();
  pruefe(await wert(`m.ebene.list.some((o) => o.name === "levelmaker-schloss")`), "wieder „Aus“: gesperrt");
  // Alle Level geschafft: frei, auch wenn spaeter ein neues dazukommt (gemerkt im Profil).
  await werten(`${modul("/spiel/erfolge-ablage.ts")}.then((e) => { for (const n of ${jsWert(LEVEL_LISTE.map((l) => l.name))})
    e.erfolgMerken(n, { rang: "bronze", baelle: 1, zeit: 60 }); })`);
  await neuLaden();
  pruefe(!(await wert(`m.ebene.list.some((o) => o.name === "levelmaker-schloss" || o.name === "levelmaker-noch")`)), "alle Level geschafft: frei, ohne Schloss");
  pruefe(await bis(`${PROFIL("levelmaker")}?.includes("frei")`), "die Freischaltung ist im Profil gemerkt");
  await foto("2-menue-frei");

  // --- OHNE ONLINE GRAU
  await werten(`levelmakerHaken.onlineGebaut(true)`);
  await neuLaden();
  await werten(`levelmakerHaken.onlineGebaut(true)`);
  await werten(`messhaken.scene.getScene("menue").zeigen("start")`);
  pruefe(await wert(`m.ebene.list.find((o) => o.name === "levelmaker-bild")?.alpha < 1`), "ein Bau mit Online, Online aus: die Kachel ist blass");
  await menueKnopf("levelmaker");
  pruefe(await bis(`m.seite === "levelmakeronline"`), "antippen sagt, dass es Internet braucht");
  await foto("3-ohne-online");
  await werten(`levelmakerHaken.onlineGebaut(null)`);
  await druck("Escape");
  await bis(`m.seite === "start"`);

  // --- ANLEGEN
  const vorher = { erfolge: await werten(PROFIL("erfolge")), fanshop: await werten(PROFIL("fanshop")) };
  await menueKnopf("levelmaker");
  pruefe(await bis(`g.scene.isActive("levelmaker") && l.seite === "liste"`, 20000), "die Kachel oeffnet den Levelmaker (nachgeladen)");
  await foto("4-liste-leer");
  await lmKnopf("neu");
  pruefe(await bis(`l.seite === "anlegen"`), "„Neues Level“ fuehrt zum Anlegen");
  await lmKnopf("groesse-250"); await lmKnopf("kulisse-spetzerfehn"); await lmKnopf("typ-allein");
  await foto("5-anlegen");
  await lmKnopf("weiter");
  pruefe(await bis(`l.seite === "name"`), "weiter zum Namen");
  const name0 = await wert(`l.neu.name`);
  await lmKnopf("rad0-runter");
  const name1 = await wert(`l.neu.name`);
  pruefe(name1[0] !== name0[0] && name1[1] === name0[1], "das erste Rad dreht nur die Eigenschaft");
  await foto("6-name");
  await lmKnopf("bauen");
  pruefe(await bis(`l.seite === "bau"`), "„Bauen“ legt das Level an");
  let b = await bau();
  pruefe(b.groesse === 250 && b.typ === "allein" && b.kulisse === "spetzerfehn", "klein, allein, Spetzerfehn");
  pruefe(await werten(`Object.keys(localStorage).filter((k) => k.startsWith("fehntjer-woelfe:entwurf:")).length`) === 1, "der Entwurf liegt sofort im Speicher");

  // --- BAUSTEINE ANTIPPEN
  await werkzeug("wasser");
  await weltZiehen(20, 24, 13);
  b = await bau();
  pruefe(b.wasser.length === 1 && b.wasser[0][0] >= 19 && b.wasser[0][1] <= 25, `Wasser gezogen (${JSON.stringify(b.wasser)})`);
  let r = await regeln();
  pruefe(r.marken.some((m) => m.ok && m.text === "Sprung passt") && !r.marken.some((m) => !m.ok), "schmales Wasser: gruen „Sprung passt“");
  pruefe(await wert(`l.children.list.some((o) => o.name === "marke-gruen")`), "die gruene Marke ist gezeichnet");
  await foto("7-bau-gruen");
  await weltZiehen(30, 41, 13);
  r = await regeln();
  const roteMarke = r.marken.find((m) => !m.ok);
  pruefe(roteMarke?.text === "Zu weit" && r.befunde[0]?.text === "Der Sprung ist zu weit. Mach die Lücke kleiner." && r.befunde[0].rot,
    `breites Wasser: rot „Zu weit“, oben steht, was hilft (${r.befunde.map((x) => x.text).join(" | ")})`);
  pruefe(await wert(`l.children.list.some((o) => o.name === "marke-rot")`) && await wert(`l.statusText.text.includes("zu weit")`), "rote Marke gezeichnet, die Anzeige oben ist rot");
  await foto("8-bau-rot");
  await lmKnopf("rueckgaengig");
  b = await bau(); r = await regeln();
  pruefe(b.wasser.length === 1 && !r.marken.some((m) => !m.ok), "Rückgängig nimmt das breite Wasser zurueck");
  await lmKnopf("wiederholen");
  pruefe((await bau()).wasser.length === 2, "Wiederholen bringt es wieder");
  await lmKnopf("rueckgaengig");
  await werkzeug("ball");
  for (const x of [10, 14, 30, 34, 38]) await weltTipp(x, 12);
  b = await bau();
  pruefe(b.baelle.length === 5, `fuenf Baelle angetippt (${b.baelle.map((x) => x[0]).join(", ")})`);
  await werkzeug("plattform");
  await weltTipp(50, 11);
  b = await bau();
  pruefe(b.huegel.length === 1, `eine Plattform (${JSON.stringify(b.huegel)})`);
  await werkzeug("steg");
  await weltTipp(70, 10.5);
  b = await bau();
  pruefe(b.stege.length === 1, `ein Steg (${JSON.stringify(b.stege)})`);
  await werkzeug("ding");
  await weltTipp(90, 12);
  b = await bau();
  pruefe(b.dinge.length === 1, `ein Ding (${JSON.stringify(b.dinge)})`);
  await werkzeug("radierer");
  await weltTipp(b.dinge[0][0] + 0.5, 12);
  pruefe((await bau()).dinge.length === 0, "der Radierer nimmt es wieder weg");
  await werkzeug("ziel");
  r = await regeln();
  pruefe(r.befunde[0]?.text === "Stell das Ziel auf.", "ohne Ziel: „Stell das Ziel auf.“");
  await lmKnopf("von-vorn");
  pruefe(await bis(`l.letzterHinweis === "Stell erst das Ziel auf."`) && !(await wert(`g.scene.isActive("probe")`)), "ohne Ziel kein Probieren");
  await weltTipp(230, 12);
  b = await bau();
  pruefe(b.ziel !== null, `das Ziel steht (bei ${b.ziel})`);
  r = await regeln();
  pruefe(!r.befunde.some((x) => x.rot), `keine rote Regel mehr (${r.befunde.map((x) => x.text).join(" | ") || "alles passt"})`);
  await foto("9-bau-ziel");

  // --- PROBIEREN UND ZURUECK: zwei feste Knoepfe (Nachtrag zu ADR 0094)
  const leiste = await wert(`l.knoepfe.filter((k) => k.y < 64).map((k) => ({ n: k.name, l: k.x - k.b / 2, r: k.x + k.b / 2 })).sort((a, b) => a.l - b.l)`);
  pruefe(gleich(leiste.map((k) => k.n).filter((n) => ["rueckgaengig", "wiederholen", "von-vorn", "ab-hier"].includes(n)), ["rueckgaengig", "wiederholen", "von-vorn", "ab-hier"])
    && !(await lmNamen()).includes("probieren"), `oben „↶“, „↷“, „▶ Von vorn“, „▶ Ab hier“ statt „▶ Probieren“ (${leiste.map((k) => k.n).join(", ")})`);
  pruefe(leiste.every((k, i) => i === 0 || k.l >= leiste[i - 1].r) && leiste.at(-1).r <= await wert(`l.scale.width`),
    `die Knoepfe oben ueberlappen nicht und passen ins Bild (${leiste.map((k) => `${k.n} ${k.l}–${k.r}`).join(", ")})`);
  await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${60 * 48})`);
  await zweiBilder();
  const sicht = await wert(`l.welt.midPoint.x / 48`), links = await wert(`l.welt.worldView.x / 48`), abSoll = await wert(`l.abHier()`);
  pruefe(abSoll > 0 && await wert(`l.children.list.some((o) => o.name === "ab-hier-schild" && o.visible)`),
    `gescrollt: das Schild „Ab hier“ steht an Fahne ${abSoll}`);
  await foto("9b-ab-hier-schild");
  await lmKnopf("ab-hier");
  pruefe(await bis(`g.scene.isActive("probe") && s.wolf?.body && s.probieren`, 20000), "„Ab hier“ startet das Level");
  const start = await wert(`({ x: s.wolf.x / 48, rettung: s.level.RETTUNG, ab: s.probieren.ab, laufbuch: !!s.laufbuch })`);
  const fahne = start.rettung[start.ab], erste = start.rettung.find((x) => x >= links && x <= sicht);
  pruefe(start.ab === abSoll && Math.abs(start.x - fahne) < 3 && (erste !== undefined ? fahne === erste : fahne < links && start.rettung[start.ab + 1] > sicht),
    `der Wolf steht an der Fahne mit dem Schild: erste in der linken Bildhaelfte oder die davor (Bild ${links.toFixed(1)}–${sicht.toFixed(1)}, Fahne ${fahne}, Wolf ${start.x.toFixed(1)})`);
  pruefe(!start.laufbuch, "„Ab hier“ schreibt keinen Lauf fuer den Markt mit");
  await schlaf(600);
  await foto("10-probieren");
  // Bis ins Ziel: Pokal voll, Baelle getreten, an das Tor gesetzt, rechts laufen.
  await werten(`(() => { const s = messhaken.scene.getScene("probe"); s.gefuellt = 999; s.getreten = 99;
    s.wolf.body.reset(s.level.STADION.x * 48 - 96, s.wolf.y); })()`);
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", code: "ArrowRight", key: "ArrowRight", windowsVirtualKeyCode: 39 });
  const ziel = await bis(`s.geschafft`, 10000);
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", code: "ArrowRight", key: "ArrowRight", windowsVirtualKeyCode: 39 });
  pruefe(ziel, "im Probieren durchs Tor");
  await schlaf(1500);
  pruefe(await wert(`s.ausText.text.includes("zurück zum Bauen")`), "am Ende: „zurück zum Bauen“");
  await foto("11-probieren-ziel");
  const nachher = { erfolge: await werten(PROFIL("erfolge")), fanshop: await werten(PROFIL("fanshop")) };
  pruefe(gleich(vorher, nachher), "Probieren bringt keine Punkte und keinen Fortschritt (Erfolge und Fanshop unveraendert)");
  pruefe(!(await werten(`Object.keys(localStorage).some((k) => k.includes(":laeufe") || k.includes("lauf:"))`)), "kein Lauf fuer die Bestenliste gemerkt");
  await druck("Enter");
  pruefe(await bis(`g.scene.isActive("levelmaker") && l.seite === "bau" && !g.scene.isActive("probe")`, 20000), "Enter: zurueck zum Bauen");
  const sichtDanach = await wert(`l.welt.midPoint.x / 48`);
  pruefe(Math.abs(sichtDanach - sicht) < 1, `an derselben Stelle (${sicht.toFixed(1)} → ${sichtDanach.toFixed(1)})`);
  // Mittendrin zurueck: Pause, „Zum Bauen“. „Von vorn“ beginnt am Start, auch wenn die Sicht weiter hinten steht.
  await lmKnopf("von-vorn");
  pruefe(await bis(`g.scene.isActive("probe") && s.wolf?.body && s.probieren?.ab === 0 && s.wolf.x / 48 < 6`, 20000),
    `„Von vorn“ bei Sicht ${sicht.toFixed(1)}: der Wolf steht am Start`);
  await druck("Escape");
  await bis(`g.scene.isActive("pause")`);
  const pk = await wert(`g.scene.getScene("pause").knoepfe.filter((k) => k.name === "levels").map((k) => ({ x: k.x, y: k.y }))[0]`);
  pruefe(!!pk, "in der Pause gibt es „Zum Bauen“");
  await tipp(pk.x, pk.y, "pause");
  pruefe(await bis(`g.scene.isActive("levelmaker") && l.seite === "bau" && !g.scene.isActive("probe") && !g.scene.isActive("pause")`, 20000),
    "„Zum Bauen“ in der Pause: zurueck zum Bauen");

  // --- ENTWUERFE
  const gespeichert = await bau();
  await lmKnopf("fertig");
  pruefe(await bis(`l.seite === "liste"`), "„Fertig“ fuehrt zur Liste");
  pruefe((await lmNamen()).includes("entwurf-0"), "der Entwurf steht in der Liste");
  // Ein kaputter Entwurf daneben: Er steht als kaputt da, der andere bleibt heil.
  await werten(`localStorage.setItem("fehntjer-woelfe:entwurf:kaputt01", "{kaputt")`);
  await werten(`messhaken.scene.getScene("levelmaker").zeigen("liste")`);
  const listeNamen = await lmNamen();
  pruefe(listeNamen.includes("entwurf-0") && listeNamen.some((n) => n.startsWith("kaputt-")), `kaputter Entwurf daneben: beide stehen da (${listeNamen.join(", ")})`);
  await foto("12-entwurfsliste");
  await neuLaden();
  await menueKnopf("levelmaker");
  await bis(`g.scene.isActive("levelmaker") && l.seite === "liste"`, 20000);
  await lmKnopf("entwurf-0");
  pruefe(await bis(`l.seite === "bau"`) && gleich(await bau(), gespeichert), "nach dem Neuladen: derselbe Entwurf, unveraendert");
  await lmKnopf("fertig");
  await bis(`l.seite === "liste"`);
  const k = (await lmNamen()).find((n) => n.startsWith("weg-") && n !== "weg-0") ?? null;
  if (k) {
    await lmKnopf(k);
    await bis(`l.seite === "loeschen"`);
    await lmKnopf("ja");
    pruefe(await bis(`l.seite === "liste"`) && await werten(`localStorage.getItem("fehntjer-woelfe:entwurf:kaputt01") === null`), "den kaputten loeschen, der andere bleibt");
  }
  // --- ZU ZWEIT PROBIEREN: erst waehlt Spieler 2, dann spielen beide; zurueck geht es zum Bauen.
  await lmKnopf("neu"); await bis(`l.seite === "anlegen"`);
  await lmKnopf("typ-zuzweit"); await lmKnopf("weiter"); await bis(`l.seite === "name"`);
  await lmKnopf("bauen"); await bis(`l.seite === "bau"`);
  pruefe((await bau()).typ === "zuzweit", "ein Level zu zweit angelegt");
  await werkzeug("ball"); await weltTipp(12, 12); await weltTipp(16, 12);
  await werkzeug("ziel"); await weltTipp(100, 12);
  await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(0)`);
  // Mit zwei Baellen geht Probieren noch nicht (Nachtrag zu ADR 0094: mindestens drei).
  await lmKnopf("von-vorn");
  await schlaf(400);
  pruefe(!(await wert(`g.scene.isActive("probe") || g.scene.isActive("menue")`)) && await wert(`l.letzterHinweis === "Leg noch mehr Bälle hin. Mindestens 3."`),
    `mit zwei Baellen: kein Probieren, Hinweis „Leg noch mehr Bälle hin. Mindestens 3.“ (${await wert("l.letzterHinweis")})`);
  await werkzeug("ball"); await weltTipp(20, 12);
  await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(0)`);
  await lmKnopf("von-vorn");
  pruefe(await bis(`g.scene.isActive("menue") && m.seite === "spieler2"`, 20000), "Probieren zu zweit fragt erst: Wer ist Spieler 2?");
  await druck("Escape");
  pruefe(await bis(`g.scene.isActive("levelmaker") && l.seite === "bau"`, 20000), "Esc dort: zurueck zum Bauen");
  await lmKnopf("von-vorn");
  await bis(`g.scene.isActive("menue") && m.seite === "spieler2"`, 20000);
  await menueKnopf("ohne");
  pruefe(await bis(`g.scene.isActive("probe") && s.woelfe?.length === 2 && s.probieren?.ab === 0`, 20000), "„Ohne Profil“: beide Woelfe im Probelauf, von vorn");
  await schlaf(500);
  await foto("14-probieren-zu-zweit");
  await druck("Escape");
  await bis(`g.scene.isActive("pause")`);
  const pk2 = await wert(`g.scene.getScene("pause").knoepfe.filter((k) => k.name === "levels").map((k) => ({ x: k.x, y: k.y }))[0]`);
  await tipp(pk2.x, pk2.y, "pause");
  // Zu zweit fragt die Pause erst beide (ADR 0069): „Zurück zum Bauen?“, beide sagen ja.
  pruefe(await bis(`g.scene.getScene("pause").frage?.was === "levels" && g.scene.getScene("pause").frageEbene?.list.some((o) => o.text?.includes("Zurück zum Bauen?"))`),
    "zu zweit fragt die Pause beide: „Zurück zum Bauen?“");
  await foto("15-zu-zweit-frage");
  await werten(`(() => { const p = messhaken.scene.getScene("pause"); p.ja(0); p.ja(1); })()`);
  pruefe(await bis(`g.scene.isActive("levelmaker") && l.seite === "bau" && !g.scene.isActive("probe")`, 20000), "aus dem Probelauf zu zweit zurueck zum Bauen");
  // „Ab hier“ zu zweit: Die Fahne geht durch „Wer ist Spieler 2?“ hindurch.
  await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${70 * 48})`);
  await zweiBilder();
  const abZwei = await wert(`l.abHier()`);
  await lmKnopf("ab-hier");
  await bis(`g.scene.isActive("menue") && m.seite === "spieler2"`, 20000);
  await menueKnopf("ohne");
  pruefe(abZwei > 0 && await bis(`g.scene.isActive("probe") && s.woelfe?.length === 2 && s.probieren?.ab === ${abZwei}
    && s.woelfe.every((z) => Math.abs(z.wolf.x / 48 - s.level.RETTUNG[${abZwei}]) < 4)`, 20000),
    `„Ab hier“ zu zweit: nach „Wer ist Spieler 2?“ stehen beide Woelfe an Fahne ${abZwei}`);
  await druck("Escape");
  await bis(`g.scene.isActive("pause")`);
  await tipp(pk2.x, pk2.y, "pause");
  await bis(`g.scene.getScene("pause").frage?.was === "levels"`);
  await werten(`(() => { const p = messhaken.scene.getScene("pause"); p.ja(0); p.ja(1); })()`);
  await bis(`g.scene.isActive("levelmaker") && l.seite === "bau" && !g.scene.isActive("probe")`, 20000);
  await lmKnopf("fertig"); await bis(`l.seite === "liste"`);

  // --- GRABEN NAH AM START (Befund des Betreibers, 01.01.2027): „Von vorn“ beginnt am Start, „Ab hier“ passt zur Sicht.
  {
    const zumBauen = async () => {
      await druck("Escape");
      await bis(`g.scene.isActive("pause")`);
      const k = await wert(`g.scene.getScene("pause").knoepfe.filter((k) => k.name === "levels").map((k) => ({ x: k.x, y: k.y }))[0]`);
      await tipp(k.x, k.y, "pause");
      return bis(`g.scene.isActive("levelmaker") && l.seite === "bau" && !g.scene.isActive("probe") && !g.scene.isActive("pause")`, 20000);
    };
    await lmKnopf("neu"); await bis(`l.seite === "anlegen"`);
    await lmKnopf("typ-allein"); await lmKnopf("weiter"); await bis(`l.seite === "name"`);
    await lmKnopf("bauen"); await bis(`l.seite === "bau"`);
    await werkzeug("wasser"); await weltZiehen(8, 11, 13);
    await werkzeug("wasser"); await weltZiehen(60, 63, 13);
    await werkzeug("ball"); for (const x of [20, 24, 28]) await weltTipp(x, 12);
    await werkzeug("ziel"); await weltTipp(140, 12);
    await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(0)`);
    await zweiBilder();
    const b = await bau(), r = await wert(`({ rettung: l.level.RETTUNG, links: l.welt.worldView.x / 48, mitte: l.welt.midPoint.x / 48, ab: l.abHier() })`);
    pruefe(b.wasser.some(([v]) => v <= 9) && r.rettung[1] < 16 && r.rettung[1] <= r.mitte,
      `ein Graben gleich hinter dem Start, seine Fahne (${r.rettung[1]}) steht schon vor der Bildmitte (${r.mitte.toFixed(1)})`);
    pruefe(r.ab === 0 && !(await wert(`l.children.list.some((o) => o.name === "ab-hier-schild" && o.visible)`)),
      "am Anfang ist „Ab hier“ der Start; ein Schild „Ab hier“ steht nicht neben „Start“");
    await foto("16-graben-am-start");
    await lmKnopf("von-vorn");
    pruefe(await bis(`g.scene.isActive("probe") && s.wolf?.body && s.probieren?.ab === 0 && s.wolf.x / 48 < 6`, 20000),
      "„Von vorn“ bei einem Graben nah am Start: der Wolf steht am Start, vor dem Graben (Fahne 0)");
    await schlaf(600);
    await foto("17-von-vorn-graben");
    pruefe(await zumBauen(), "zurueck zum Bauen");
    await lmKnopf("ab-hier");
    pruefe(await bis(`g.scene.isActive("probe") && s.wolf?.body && s.probieren?.ab === 0`, 20000), "„Ab hier“ am Anfang geht auch: vom Start");
    await zumBauen();
    await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${75 * 48})`);
    await zweiBilder();
    const g = await wert(`({ links: l.welt.worldView.x / 48, mitte: l.welt.midPoint.x / 48, ab: l.abHier() })`);
    const soll = r.rettung.findIndex((x) => x >= g.links && x <= g.mitte);
    pruefe(g.ab > 0 && g.ab === soll, `gescrollt (Bild ${g.links.toFixed(1)}–${g.mitte.toFixed(1)}): „Ab hier“ ist die Fahne hinter dem zweiten Graben (${r.rettung[g.ab]})`);
    await foto("18-ab-hier-gescrollt");
    await lmKnopf("ab-hier");
    pruefe(await bis(`g.scene.isActive("probe") && s.wolf?.body && s.probieren?.ab === ${g.ab} && Math.abs(s.wolf.x / 48 - s.level.RETTUNG[${g.ab}]) < 3`, 20000),
      `„Ab hier“ gescrollt: der Wolf steht an Fahne ${g.ab}`);
    pruefe(!(await wert(`!!s.laufbuch || !!s.durchgespielt`)), "ein Lauf „Ab hier“ schreibt nichts fuer den Markt mit");
    await schlaf(600);
    await foto("19-ab-hier-start");
    await zumBauen();
    await lmKnopf("fertig"); await bis(`l.seite === "liste"`);
  }

  // --- PROFIL LOESCHEN: seine Entwuerfe gehen mit (Nachtrag zu ADR 0094), die der anderen bleiben.
  {
    const ids = await werten(`${modul("/spiel/profil-ablage.ts")}.then((p) => {
      const fiete = p.aktiv().id, hanna = p.profilAnlegen({ name: "Hanna", zahl: 3 })?.id ?? null;
      const ablegen = (id, profil) => localStorage.setItem("fehntjer-woelfe:entwurf:" + id,
        JSON.stringify({ art: "fehntjer-woelfe-entwurf", version: 1, id, profil, geaendert: 1, ziel: null, bauplan: {} }));
      ablegen("hannaeins", hanna); ablegen("hannazwei", hanna); ablegen("fieteeins", fiete);
      localStorage.setItem("fehntjer-woelfe:entwurf:kaputt02", "{kaputt");
      p.profilLoeschen(hanna);
      if (p.aktiv().id !== fiete) p.profilWaehlen(fiete);
      return { fiete, hanna, profile: p.profile().liste.map((x) => x.id) };
    })`);
    const da = (id) => werten(`localStorage.getItem("fehntjer-woelfe:entwurf:${id}") !== null`);
    pruefe(ids.hanna && !ids.profile.includes(ids.hanna) && !(await da("hannaeins")) && !(await da("hannazwei")),
      "Profil geloescht: seine beiden Entwuerfe sind weg");
    pruefe(await da("fieteeins") && await da("kaputt02"), "der Entwurf des anderen Profils und ein unlesbarer bleiben");
    await werten(`["fieteeins", "kaputt02"].forEach((id) => localStorage.removeItem("fehntjer-woelfe:entwurf:" + id))`);
  }

  if (!NUR_FOTOS) {
    // --- DAS BEISPIELLEVEL (Teil 3): klein, 250 Kacheln, angetippt.
    await beispielBauen();
  }
} finally {
  await schliessen();
}

if (rot) { console.log(`\n${rot} ROT`); process.exit(1); }
console.log("\nalles GRUEN");
