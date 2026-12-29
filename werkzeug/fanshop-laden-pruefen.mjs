#!/usr/bin/env node
/**
 * DER FANSHOP IM SPIEL (ADR 0048) - mit echten Tastendruecken, Mausklicks und Fingern.
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5212/ node werkzeug/fanshop-laden-pruefen.mjs [--port 9821] [--fotos <ordner>]
 *
 * Ein Profil mit Silber im ersten Level (22 Punkte) geht in den Laden:
 * Kachel mit "Neu"-Punkt, Reiter, Vorschau zur Probe, zu teuer, kaufen,
 * anziehen, gemerkt im Profil, Look im Level fuer Spieler 1, Spieler 2 zu
 * zweit im ausgelieferten Look. Dazu die Augenfarbe (ADR 0071): kaufen,
 * anziehen, in der Vorschau und im Level gruen - gemessen an den Bildpunkten,
 * die die Augenkarte als Iris ausweist. Kennt der Bau etwas, das online geht, ist der
 * Laden zuerst zu (ADR 0066): Schloss auf der Kachel, Antippen erklaert es,
 * „Online" hinter der Elternschranke schliesst auf; ausgeschaltet behaelt der
 * Wolf, was er traegt. Ohne Online im Bau ist der Laden offen. Offen zeigt die
 * Kachel den Punktestand, auch mit dem, was zu zweit geschafft ist (Teil
 * "zusammen", ADR 0078). Wann ein Lauf zaehlt, haengt an derselben Bedingung
 * wie der Fortschritt (szene-probe.ts, am Tor).
 * Die Rechnung ohne Browser prueft werkzeug/fanshop-pruefen.mjs.
 *
 * Mit --fotos legt es von jedem Schritt ein Bild in voller Groesse ab.
 * Exit 0 gruen, 1 rot.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9821)), FOTOS = arg("--fotos", null);
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

const ID = "fanshoptest1";
const PROFILE = JSON.stringify({ version: 1, aktiv: ID, liste: [{ id: ID, name: "Flinker Wolf", zahl: 7, farbe: 0, code: null }] });
const [erstes] = LEVEL_LISTE;
const SILBER = JSON.stringify(eintragen(keine(), erstes.name, { rang: "silber", baelle: 12, zeit: 70 }));
// Spaeter ein zweites Level auf Silber: 20 Punkte mehr, genug fuer gruene Augen.
const ZWEI_SILBER = JSON.stringify(eintragen(JSON.parse(SILBER), LEVEL_LISTE[1].name, { rang: "silber", baelle: 12, zeit: 70 }));
const SHOP_KEY = `fehntjer-woelfe:profil:${ID}:fanshop`;

const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
let nr = 1e6;
const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (ausdruck, frist = 10000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) {
    if (await werten(`(() => { try { const g = messhaken, m = g.scene.getScene("menue"), f = g.scene.getScene("fanshop"), s = g.scene.getScene("probe");
      return !!(${ausdruck}); } catch { return false; } })()`)) return true;
    await schlaf(50);
  }
  return false;
};
const TASTEN = { Enter: 13, Escape: 27, Space: 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
const druck = async (code) => {
  const t = { code, key: code === "Space" ? " " : code, windowsVirtualKeyCode: TASTEN[code] };
  cdp("Input.dispatchKeyEvent", { type: "keyDown", ...t });
  await schlaf(80);
  cdp("Input.dispatchKeyEvent", { type: "keyUp", ...t });
  await schlaf(80);
};
/** Spielbild (1280 x 720, bei breitem Bild mittig) auf die Seite umrechnen. */
const seitenPunkt = (x, y) => werten(`(() => { const g = messhaken, r = g.canvas.getBoundingClientRect(), b = g.scale.width;
  const rx = ${x} + (b - 1280) / 2; return { x: r.left + rx * r.width / b, y: r.top + ${y} * r.height / 720 }; })()`);
const klick = async (x, y) => {
  const p = await seitenPunkt(x, y);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
    await schlaf(70);
  }
};
/**
 * Bis Fenstergroesse und Vollbild sich nicht mehr aendern. Der erste Fingertipp
 * schaltet ins Vollbild (spiel/vollbild.ts); danach liegt alles woanders.
 */
const ruhig = async () => {
  let vorher = "";
  for (let i = 0; i < 20; i++) {
    const jetzt = await werten(`innerWidth + "x" + innerHeight + ":" + !!document.fullscreenElement + ":" + messhaken.scale.width`);
    if (jetzt === vorher) return;
    vorher = jetzt;
    await schlaf(120);
  }
};
/**
 * Ein Finger. Die Seite gilt als Touch-Geraet (siehe unten), also liest Phaser
 * die Beruehrung selbst - wie auf dem Tablet - und nicht die Maus-Ereignisse,
 * die der Browser bei einem Geraet ohne Touch hinterher nachmacht.
 */
const tippen = async (x, y) => {
  const p = await seitenPunkt(x, y);
  cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await schlaf(120);
  cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await schlaf(60);
  await ruhig();
};
/**
 * Zwei Finger: A tippt auf (x, y), B liegt woanders (bx, by).
 *   "dazwischen": A geht herunter, B tippt kurz, A hebt ab.
 *   "ballen":     B liegt schon (Handballen), A tippt, dann hebt B ab.
 */
const tippenMitZweitemFinger = async (x, y, bx, by, wie = "dazwischen") => {
  const a = await seitenPunkt(x, y), b = await seitenPunkt(bx, by);
  const A = { x: a.x, y: a.y, id: 1 }, B = { x: b.x, y: b.y, id: 2 };
  // Bei touchEnd nennt CDP den Finger, der abhebt (nachgemessen: [A] liess A los, nicht B).
  const folge = wie === "dazwischen"
    ? [["touchStart", [A]], ["touchStart", [A, B]], ["touchEnd", [B]], ["touchEnd", [A]]]
    : [["touchStart", [B]], ["touchStart", [B, A]], ["touchEnd", [A]], ["touchEnd", [B]]];
  for (const [type, punkte] of folge) {
    cdp("Input.dispatchTouchEvent", { type, touchPoints: punkte });
    await schlaf(100);
  }
  await ruhig();
};
const knopf = (szene, name) => werten(`(() => { const k = messhaken.scene.getScene(${jsWert(szene)}).knoepfe.find((k) => k.name === ${jsWert(name)}); return k ? { x: k.x, y: k.y } : null; })()`);
const knopfKlick = async (szene, name, wie = klick) => { const p = await knopf(szene, name); if (p) await wie(p.x, p.y); return !!p; };
const shop = () => werten(`(() => { const f = messhaken.scene.getScene("fanshop"); return { reiter: f.reiter, gewaehlt: f.gewaehlt?.id,
  wahl: f.knoepfe[f.wahl]?.name, textur: f.vorschauTextur, kontostand: f.ebene.list.find((o) => o.name === "kontostand")?.text,
  angebot: f.ebene.list.filter((o) => o.text !== undefined).map((o) => o.text) }; })()`);
const gespeichert = () => werten(`localStorage.getItem(${jsWert(SHOP_KEY)})`).then((t) => t && JSON.parse(t));
const neuLaden = async (vorher) => {
  await werten(`(() => { ${vorher ?? ""}; globalThis.alteSeite = true; })()`);
  cdp("Page.reload", {});
  return bis(`!globalThis.alteSeite && g.scene.isActive("menue") && m.knoepfe.length > 0`, 20000);
};
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const foto = async (name) => {
  if (!FOTOS) return;
  await schlaf(300);
  const b = await werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
  writeFileSync(join(FOTOS, `fanshop-${name}.png`), Buffer.from(b, "base64"));
};
const steht = (wort) => werten(`messhaken.scene.getScene("fanshop").ebene.list.some((o) => o.text === ${jsWert(wort)})`);
/**
 * Welche Farbe die Iris im Bild "idle-00" einer Textur hat. Wo Iris ist, sagt
 * die Augenkarte (wolf-augen, Bildpunkt fuer Bildpunkt auf dem Atlas "wolf");
 * gezaehlt werden die Punkte, die ueberwiegend Iris sind.
 */
const irisFarbe = (textur) => werten(`(() => {
  const t = messhaken.textures;
  if (!t.exists("wolf-augen") || !t.exists(${jsWert(textur)})) return null;
  const k = t.getFrame("wolf", "idle-00"), f = t.getFrame(${jsWert(textur)}, "idle-00");
  const punkte = (bild, x, y) => {
    const c = document.createElement("canvas"); c.width = k.cutWidth; c.height = k.cutHeight;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(bild, x, y, k.cutWidth, k.cutHeight, 0, 0, k.cutWidth, k.cutHeight);
    return ctx.getImageData(0, 0, c.width, c.height).data;
  };
  const a = punkte(t.get(${jsWert(textur)}).getSourceImage(), f.cutX, f.cutY);
  const m = punkte(t.get("wolf-augen").getSourceImage(), k.cutX, k.cutY);
  let n = 0, gruen = 0, blau = 0;
  for (let i = 0; i < a.length; i += 4) if (m[i] >= 128) {
    n++;
    if (a[i + 1] > a[i + 2] + 30) gruen++; else if (a[i + 2] > a[i + 1] + 30) blau++;
  }
  return { n, gruen, blau };
})()`);
const irisText = (z) => (z ? `${z.gruen} gruen, ${z.blau} blau von ${z.n}` : "keine Augenkarte");

// Die Seite als Touch-Geraet: `ontouchstart` und maxTouchPoints, wie auf dem
// Tablet. Ohne das hoert Phaser keine Beruehrung, nur die nachgemachten
// Maus-Ereignisse - und die kamen manchmal erst, nachdem der erste Tipp das
// Vollbild ausgeloest hatte, also an der falschen Stelle (das Wackeln bis 12/2026).
cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await schlaf(100);

try {
  console.log("1. Ins Laden");
  await neuLaden(`localStorage.clear(); localStorage.setItem("fehntjer-woelfe:profile", ${jsWert(PROFILE)});
    localStorage.setItem(${jsWert(`fehntjer-woelfe:profil:${ID}:erfolge`)}, ${jsWert(SILBER)})`);
  pruefe(await werten(`messhaken.device.input.touch`), "die Seite gilt als Touch-Geraet: Phaser liest Beruehrungen selbst");
  const kacheln = await werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`);
  pruefe(kacheln.includes("fanshop"), "die Kachel „Fanshop“ steht im Menue");
  const menueHat = (name) => werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.name === ${jsWert(name)})`);
  const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;
  const onlineGebaut = await werten(`${MODUL("online")}.then((o) => o.onlineGebaut())`);
  if (onlineGebaut) {
    console.log("   (der Bau kennt Online: der Laden ist zuerst zu)");
    pruefe(await menueHat("fanshop-schloss") && !(await menueHat("fanshop-neu")) && !(await menueHat("fanshop-punkte")),
      "Online aus: ein Schloss auf der Kachel, kein roter Punkt, kein Punktestand");
    await foto("0a-zu");
    await knopfKlick("menue", "fanshop");
    await schlaf(300);
    const menue = () => werten(`(() => { const m = messhaken.scene.getScene("menue"); return { seite: m.seite, wahl: m.knoepfe[m.wahl]?.name }; })()`);
    pruefe(!(await werten(`messhaken.scene.isActive("fanshop")`)) && (await menue()).seite === "fanshopzu", "Antippen fuehrt nicht in den Laden, sondern zur Erklaerung");
    pruefe(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.text === "Der Fanshop braucht eine Internetverbindung.\\nDas kann ein Erwachsener einschalten.")`)
      && (await menue()).wahl === "zurueck", "dort ein Satz fuers Kind; vorgewaehlt ist „Zurück“");
    await foto("0b-zu-erklaert");
    await druck("Escape");
    pruefe((await menue()).seite === "start" && (await menue()).wahl === "fanshop", "Esc: zurueck, die Wahl steht auf „Fanshop“");
    await knopfKlick("menue", "fanshop"); await schlaf(200);
    await knopfKlick("menue", "erwachsene");
    pruefe((await menue()).seite === "schranke", "„Für Erwachsene“ fuehrt zur Elternschranke");
    const { zahl } = await werten(`messhaken.scene.getScene("menue").aufgabe`);
    for (const z of String(zahl)) await knopfKlick("menue", `ziffer-${z}`);
    await knopfKlick("menue", "pruefen");
    pruefe((await menue()).seite === "onlineschalter" && (await menue()).wahl === "online-aus", "richtig getippt: der Schalter „Online“, die Wahl auf „Aus“");
    await knopfKlick("menue", "online-an");
    pruefe(await bis(`g.scene.isActive("fanshop") && f.knoepfe.length > 0`), "„An“: gleich in den Laden");
    await druck("Escape");
    await bis(`g.scene.isActive("menue") && m.knoepfe.length > 0`);
  }
  pruefe(await menueHat("fanshop-neu") && !(await menueHat("fanshop-schloss")), "offen, mit 20 Punkten ist etwas neu: roter Punkt auf der Kachel, kein Schloss");
  pruefe(await werten(`messhaken.scene.getScene("menue").ebene.list.find((o) => o.name === "fanshop-punkte")?.getByName("zahl")?.text`) === "20",
    "die Kachel zeigt den Punktestand: 20");
  await foto("0-menue");
  await knopfKlick("menue", "fanshop");
  pruefe(await bis(`g.scene.isActive("fanshop") && f.knoepfe.length > 0`), "Mausklick auf die Kachel oeffnet den Laden");
  await bis(`f.vorschauTextur !== "wolf"`, 3000);
  let z = await shop();
  pruefe(z.reiter === "trikot" && z.kontostand === "20 Punkte", `Reiter „Trikot“ offen, Kontostand „20 Punkte“ (steht: ${z.kontostand})`);
  pruefe(await werten(`(() => { const l = messhaken.scene.getScene("fanshop").ebene.list;
      return !l.some((o) => o.frame?.name === "ball") && l.filter((o) => o.name === "punkte-medaille").length >= 2; })()`),
    "Punkte zeigt die goldene Medaille, am Kontostand und am Preis - kein Ball mehr (ADR 0067)");
  pruefe(z.gewaehlt === "trikot-heim" && await steht("Trägst du schon"), "gewaehlt ist das Heimtrikot, das er traegt");
  const kleinste = await werten(`Math.min(...messhaken.scene.getScene("fanshop").knoepfe.map((k) => Math.min(k.rahmen.displayWidth, k.rahmen.displayHeight)))`);
  pruefe(kleinste >= 72, `jede Trefferflaeche mindestens 72 px (kleinste: ${kleinste})`);
  // Die Bilder auf Reitern und Karten kommen aus dem Rig (fanshop-bilder); nur das Trikot ist gezeichnet.
  const ohneBild = await werten(`(() => {
    const t = messhaken.textures.exists("fanshop-bilder") ? messhaken.textures.get("fanshop-bilder") : null;
    const noetig = [${jsWert(KATALOG.filter((a) => a.platz !== "trikot").map((a) => a.id))},
                    ["reiter-schuhe", "reiter-kopf", "reiter-fell"]].flat();
    return noetig.filter((n) => !t || !t.has(n));
  })()`);
  pruefe(ohneBild.length === 0, `jeder Reiter und jede Karte (ausser Trikot) hat ihr Bild aus dem Rig${ohneBild.length ? ` - fehlt: ${ohneBild.join(", ")}` : ""}`);
  await foto("1-trikot");

  console.log("2. Zur Probe, zu teuer");
  await druck("ArrowDown"); await druck("ArrowRight");
  z = await shop();
  pruefe(z.gewaehlt === "trikot-blau" && z.wahl === "artikel-trikot-blau", "Pfeile: runter, rechts waehlt das Auswaertstrikot");
  await bis(`f.vorschauTextur.startsWith("wolf~")`, 3000);
  pruefe((await shop()).textur.startsWith("wolf~"), "die Vorschau zeigt es zur Probe (eigene Textur)");
  // Erst jedes zweite Bild der Ruhe (schnell), gleich danach alle: Mit der Haelfte ruckelte der Wolf.
  pruefe(await bis(`(() => { const a = f.wolf.anims.currentAnim, n = f.cache.json.get("wolf-info").animationen.idle.bilder.length;
    return a?.key.endsWith(":idle") && a.frames.length === n && f.wolf.anims.isPlaying; })()`, 3000),
    "kurz darauf laeuft die Ruhe der Probe mit allen Bildern");
  pruefe(await steht("noch 20 Punkte"), "40 kostet es: „noch 20 Punkte“ statt Kaufen");
  await foto("2-zu-teuer");
  await druck("Enter");
  pruefe(!(await gespeichert())?.dinge?.some((d) => d.startsWith("hat:")), "Enter bei zu wenig Punkten kauft nichts");

  console.log("3. Kaufen und anziehen");
  await knopfKlick("fanshop", "reiter-kopf");
  z = await shop();
  pruefe(z.reiter === "kopf", "Mausklick auf den Reiter „Kopf“");
  pruefe(await steht("NEU"), "die Muetze (15) ist neu und so markiert");
  await foto("3-kopf");
  await knopfKlick("fanshop", "artikel-muetze", tippen);
  z = await shop();
  pruefe(z.gewaehlt === "muetze" && await steht("Kaufen für 15"), "Finger tippt die Muetze an: gewaehlt, „Kaufen für 15“");
  pruefe(!(await gespeichert())?.dinge?.some((d) => d.startsWith("hat:")), "Antippen allein kauft nicht");
  await schlaf(200);   // die Seite ist nach dem Antippen neu gebaut
  await knopfKlick("fanshop", "angebot", tippen);
  await bis(`(localStorage.getItem(${jsWert(SHOP_KEY)}) ?? "").includes("hat:muetze")`, 3000);
  const nach = await gespeichert();
  z = await shop();
  pruefe(nach?.dinge?.includes("hat:muetze:15") && nach.dinge.some((d) => /^trage:kopf:\d+:muetze$/.test(d)),
    "der grosse Knopf kauft sie und zieht sie gleich an (Menge im Profil)");
  pruefe(z.kontostand === "5 Punkte" && typeof nach.geaendert === "number" && !JSON.stringify(nach).includes("kontostand"),
    "Kontostand 5, gerechnet - nicht gespeichert");
  pruefe(await steht("Ausziehen") && await steht("Trägst du"), "jetzt bietet der Knopf „Ausziehen“ an");
  const kappe = await knopf("fanshop", "artikel-kappe");
  await tippenMitZweitemFinger(kappe.x, kappe.y, 250, 420);
  pruefe((await shop()).gewaehlt === "kappe", "ein zweiter Finger, der zwischendurch woanders tippt, schluckt den Tipp nicht");
  const ohne = await knopf("fanshop", "artikel-kopf-frei");
  await tippenMitZweitemFinger(ohne.x, ohne.y, 250, 420, "ballen");
  pruefe((await shop()).gewaehlt === "kopf-frei", "liegt der Handballen schon auf, zaehlt der Tipp des Fingers trotzdem");
  await foto("4-gekauft");
  if (FOTOS) {
    // Rundgang fuer die Fotos: die beiden anderen Reiter, ein Fell und ein Muster zur Probe.
    await knopfKlick("fanshop", "reiter-schuhe"); await foto("4b-schuhe");
    await knopfKlick("fanshop", "reiter-fell"); await knopfKlick("fanshop", "artikel-fell-braun");
    await bis(`f.vorschauTextur.startsWith("wolf~")`, 3000); await foto("4c-fell-braun");
    await knopfKlick("fanshop", "artikel-muster-streifen"); await schlaf(300); await foto("4d-streifen");
    await knopfKlick("fanshop", "reiter-kopf");
  }
  await druck("Escape");
  pruefe(await bis(`g.scene.isActive("menue") && m.knoepfe[m.wahl]?.name === "fanshop"`), "Esc: zurueck ins Menue, die Wahl steht auf „Fanshop“");
  pruefe(!(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.name === "fanshop-neu")`)), "nichts Neues mehr: kein roter Punkt");

  console.log("3b. Augenfarbe");
  await neuLaden(`localStorage.setItem(${jsWert(`fehntjer-woelfe:profil:${ID}:erfolge`)}, ${jsWert(ZWEI_SILBER)})`);
  await knopfKlick("menue", "fanshop");
  pruefe(await bis(`g.scene.isActive("fanshop") && f.knoepfe.length > 0`), "noch ein Level auf Silber, wieder im Laden");
  await knopfKlick("fanshop", "reiter-kopf");
  const muetzeKarte = await knopf("fanshop", "artikel-muetze"), augenKarten = await werten(`messhaken.scene.getScene("fanshop").knoepfe
    .filter((k) => k.name.startsWith("artikel-augen-")).map((k) => ({ name: k.name, y: k.y }))`);
  pruefe(augenKarten.length === 4 && augenKarten.every((k) => k.y > muetzeKarte.y),
    `im Reiter „Kopf“ unten eine Reihe Augen (${augenKarten.map((k) => k.name.slice(14)).join(", ")})`);
  z = await shop();
  pruefe(z.kontostand === "25 Punkte", `Kontostand „25 Punkte“ (steht: ${z.kontostand})`);
  const vorlage = await irisFarbe("wolf");
  pruefe(vorlage && vorlage.n > 20 && vorlage.blau / vorlage.n > 0.95, `der ausgelieferte Wolf hat blaue Augen (${irisText(vorlage)})`);
  await knopfKlick("fanshop", "artikel-augen-gruen", tippen);
  z = await shop();
  pruefe(z.gewaehlt === "augen-gruen" && await steht("Kaufen für 20"), "gruene Augen gewaehlt: „Kaufen für 20“");
  await bis(`f.vorschauTextur.startsWith("wolf~") && f.textures.exists(f.vorschauTextur)`, 3000);
  const probe = await irisFarbe((await shop()).textur);
  pruefe(probe && probe.gruen / probe.n > 0.95 && probe.blau === 0, `die Vorschau zeigt sie zur Probe, ohne Blau (${irisText(probe)})`);
  await foto("4e-augen-probe");
  await schlaf(200);
  await knopfKlick("fanshop", "angebot", tippen);
  await bis(`(localStorage.getItem(${jsWert(SHOP_KEY)}) ?? "").includes("hat:augen-gruen")`, 3000);
  const mitAugen = await gespeichert();
  pruefe(mitAugen?.dinge?.includes("hat:augen-gruen:20") && mitAugen.dinge.some((d) => /^trage:augen:\d+:augen-gruen$/.test(d))
    && mitAugen.dinge.some((d) => /^trage:kopf:\d+:muetze$/.test(d)), "gekauft und angezogen (Menge im Profil), die Muetze bleibt auf");
  pruefe(await steht("Trägst du schon") && !(await steht("Ausziehen")), "Augen zieht man nicht aus: „Trägst du schon“");
  await foto("4f-augen-gekauft");
  await druck("Escape");
  pruefe(await bis(`g.scene.isActive("menue")`), "zurueck ins Menue");

  console.log("3c. Zusammen geschafft (ADR 0078)");
  {
    // Zu zweit: das Koop-Level auf Gold und das erste Level (allein Silber) auf Gold. Gold ist dort
    // 15 Punkte mehr als Silber, die Schleuse bringt die vollen 35: zusammen 50 mehr auf dem Konto.
    const kachel = () => werten(`messhaken.scene.getScene("menue").ebene.list.find((o) => o.name === "fanshop-punkte")?.getByName("zahl")?.text`);
    const vorher = Number(await kachel());
    const zu = eintragen(eintragen(keine(), KOOP_LEVEL[0].name, { rang: "gold", baelle: 3, zeit: 140 }), erstes.name, { rang: "gold", baelle: 20, zeit: 90 });
    await neuLaden(`localStorage.setItem(${jsWert(`fehntjer-woelfe:profil:${ID}:zusammen`)}, ${jsWert(JSON.stringify(zu))})`);
    pruefe(await kachel() === String(vorher + 50),
      `die Kachel im Menue zeigt ${vorher + 50} Punkte (vorher ${vorher})`);
    await knopfKlick("menue", "fanshop");
    await bis(`g.scene.isActive("fanshop") && f.knoepfe.length > 0`);
    z = await shop();
    pruefe(z.kontostand === `${vorher + 50} Punkte`, `im Laden: Kontostand „${vorher + 50} Punkte“ (steht: ${z.kontostand})`);
    await foto("4g-zusammen-kontostand");
    await druck("Escape");
    pruefe(await bis(`g.scene.isActive("menue") && m.knoepfe[m.wahl]?.name === "fanshop"`), "zurueck ins Menue");
  }

  console.log("4. Im Spiel");
  await druck("ArrowLeft"); await druck("ArrowLeft"); await druck("ArrowUp");
  // Online wieder aus: Der Laden ist dann zu, aber was der Wolf traegt, behaelt er (ADR 0066).
  const onlineAus = (await werten(`${`import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/online.ts")) ?? "/spiel/online.ts")`}.then((o) => o.onlineGebaut())`))
    ? `{ const e = JSON.parse(localStorage.getItem("fehntjer-woelfe:einstellungen")); e.online = false; e.abgleich = false; e.bestenliste = false;
         localStorage.setItem("fehntjer-woelfe:einstellungen", JSON.stringify(e)); }` : "";
  await neuLaden(onlineAus);   // Stand frisch aus dem Speicher - wie beim naechsten Mal
  if (onlineAus) pruefe(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.name === "fanshop-schloss")`),
    "Online wieder aus: Schloss auf der Kachel");
  await werten(`messhaken.scene.getScene("menue").scene.start("probe", { level: ${jsWert(erstes.name)} })`);
  pruefe(await bis(`g.scene.isActive("probe") && s.wolf?.body`, 20000), "das Level startet");
  const tex = await werten(`messhaken.scene.getScene("probe").wolf.texture.key`);
  pruefe(tex.startsWith("wolf~"), `Spieler 1 traegt den Look des Profils (Textur ${tex})${onlineAus ? ", auch mit Online aus" : ""}`);
  const gleichGross = await werten(`(() => { const w = messhaken.scene.getScene("probe").wolf, a = messhaken.textures.getFrame("wolf", "idle-00");
    return w.frame.cutWidth === a.cutWidth && w.frame.cutHeight === a.cutHeight; })()`);
  pruefe(gleichGross, "dieselbe Bildgroesse wie der Atlas: Hitbox und Anker unveraendert");
  await schlaf(500);
  pruefe((await werten(`messhaken.scene.getScene("probe").wolf.anims.currentAnim?.key ?? ""`)).startsWith(tex + ":"), "seine Animationen laufen aus der Look-Textur");
  const imLevel = await irisFarbe(tex);
  pruefe(imLevel && imLevel.gruen / imLevel.n > 0.95 && imLevel.blau === 0, `im Level hat er gruene Augen (${irisText(imLevel)})`);
  if (FOTOS) {
    await werten(`(() => { const s = messhaken.scene.getScene("probe"); s.cameras.main.setZoom(2.5); })()`);
    await foto("5-im-level");
  }
  await werten(`messhaken.scene.getScene("probe").scene.start("probe", { level: ${jsWert(erstes.name)}, spieler: 2 })`);
  pruefe(await bis(`g.scene.isActive("probe") && s.woelfe?.length === 2 && s.woelfe[1].wolf?.body`, 20000), "zu zweit gestartet");
  const zwei = await werten(`messhaken.scene.getScene("probe").woelfe.map((z) => z.wolf.texture.key)`);
  pruefe(zwei[0].startsWith("wolf~") && zwei[1] === "wolf", `zu zweit: Spieler 1 im Look, Spieler 2 im ausgelieferten Wolf (${zwei.join(", ")})`);

} catch (f) {
  rot++;
  console.log(`  ROT    ${f.stack ?? f}`);
} finally {
  await schliessen();
}
console.log(`\n${rot ? `ROT: ${rot} Pruefung(en) schlagen fehl.` : "GRUEN: Der Fanshop stimmt."}`);
process.exit(rot ? 1 : 0);
