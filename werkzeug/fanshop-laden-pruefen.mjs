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
 * Der Baukasten (ADR 0081): Unterreiter je Platz, Antippen legt nur auf seinem
 * Platz an, und die Vorschau zeigt alles zugleich - blaues Fell zur Probe und
 * Streifen zur Probe ergibt dunkelblaue Streifen auf blauem Fell, Muetze und
 * lila Augen zur Probe beides. Zuletzt wird JEDE Kombination aus je einem
 * Artikel pro Platz mit dem echten Weg gerechnet und Bildpunkt fuer Bildpunkt
 * geprueft (werkzeug/fanshop-kombinationen.mjs). Der Hintergrund, der im Laden
 * stillsteht, ist einmal gezeichnet (spiel/hintergrund-backen.ts): Das Bild muss
 * dasselbe sein wie mit allen Teilen einzeln, und beim Verlassen geht er mit.
 *
 * Mit --fotos legt es von jedem Schritt ein Bild in voller Groesse ab.
 * Exit 0 gruen, 1 rot.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { KOMBI_MESSEN } from "./fanshop-kombinationen.mjs";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { BEREICHE, KATALOG } from "../src/logik/fanshop-katalog.ts";
import { leer, look } from "../src/logik/fanshop.ts";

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
const shop = () => werten(`(() => { const f = messhaken.scene.getScene("fanshop"); return { reiter: f.reiter, unter: f.unter, gewaehlt: f.gewaehlt?.id,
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
/**
 * Was im Laden zu sehen ist, flach: die feste Ebene und die Seite des offenen
 * Reiters (jede Reiterseite ist ein eigener Behaelter, die verborgenen zaehlen nicht).
 */
const SICHTBAR = `((l) => { const flach = (xs) => xs.flatMap((o) => o.list ? (o.visible ? flach(o.list) : []) : [o]); return flach(l); })(messhaken.scene.getScene("fanshop").ebene.list)`;
const steht = (wort) => werten(`${SICHTBAR}.some((o) => o.text === ${jsWert(wort)})`);
/**
 * Welche Farbe die Iris im Bild "idle-00" einer Textur hat. Wo Iris ist, sagt
 * die Augenkarte (wolf-augen, Bildpunkt fuer Bildpunkt auf dem Atlas "wolf");
 * gezaehlt werden die Punkte, die ueberwiegend Iris sind. Die Karten liegen
 * nicht als Textur vor, sondern im Cache "wolf-karten" (spiel/wolf-look.ts);
 * jedes Bild einer Probe hat seine eigene Quelle (spiel/look-probe.ts).
 */
const irisFarbe = (textur) => werten(`(() => {
  const t = messhaken.textures, karten = messhaken.cache.custom["wolf-karten"];
  if (!karten?.exists("wolf-augen") || !t.exists(${jsWert(textur)})) return null;
  const k = t.getFrame("wolf", "idle-00"), f = t.getFrame(${jsWert(textur)}, "idle-00");
  const punkte = (bild, x, y) => {
    const c = document.createElement("canvas"); c.width = k.cutWidth; c.height = k.cutHeight;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(bild, x, y, k.cutWidth, k.cutHeight, 0, 0, k.cutWidth, k.cutHeight);
    return ctx.getImageData(0, 0, c.width, c.height).data;
  };
  const a = punkte(f.source.image, f.cutX, f.cutY);
  const m = punkte(karten.get("wolf-augen"), k.cutX, k.cutY);
  let n = 0, gruen = 0, blau = 0;
  for (let i = 0; i < a.length; i += 4) if (m[i] >= 128) {
    n++;
    if (a[i + 1] > a[i + 2] + 30) gruen++; else if (a[i + 2] > a[i + 1] + 30) blau++;
  }
  return { n, gruen, blau };
})()`);
/** Der Look, wenn der Wolf diese Artikel traegt (ohne Kauf - nur fuer den Vergleich unten). */
const lookAus = (...ids) => look(ids.reduce((s, id) => {
  const a = KATALOG.find((x) => x.id === id);
  return { ...s, besitz: { ...s.besitz, [id]: 0 }, angelegt: { ...s.angelegt, [a.platz]: { id, zeit: 0 } } };
}, leer()), KATALOG);
/**
 * DIE PROBE IM LADEN IST DERSELBE WOLF WIE IM LEVEL: spiel/look-probe.ts baut
 * einen Look Bild fuer Bild, spiel/wolf-look.ts (lookTextur, wie fuer das
 * Level) rechnet dieselben Bilder auf dem alten Weg. Verglichen wird Bildpunkt
 * fuer Bildpunkt; der Kopf-Artikel wird gedreht und skaliert gezeichnet, und
 * eine grosse und eine kleine Leinwand duerfen dabei um Rundung auseinanderliegen.
 */
const probeWieImLevel = (l) => werten(`(async () => {
  const f = messhaken.scene.getScene("fanshop");
  const url = performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/wolf-look.ts")) ?? "/spiel/wolf-look.ts";
  const wl = await import(url);
  let textur = null;
  f.probe.bestellen(${jsWert(l)}, "idle-00", { erstesBild: () => {}, ruhe: () => {}, fertig: (t) => { textur = t; } });
  const ab = performance.now();
  while (!textur && performance.now() - ab < 20000) await new Promise((r) => requestAnimationFrame(r));
  if (!textur) return null;
  const a = f.cache.json.get("wolf-info").animationen;
  const namen = [a.idle.bilder[0], a.idle.bilder[37], a.jubel.bilder[5]];
  const alt = wl.lookTextur(f, ${jsWert(l)}, namen);
  const punkte = (fr) => {
    const c = document.createElement("canvas"); c.width = fr.cutWidth; c.height = fr.cutHeight;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(fr.source.image, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, 0, 0, fr.cutWidth, fr.cutHeight);
    return x.getImageData(0, 0, c.width, c.height).data;
  };
  let n = 0, anders = 0, max = 0, groesse = true;
  for (const name of namen) {
    const p = f.textures.getFrame(textur, name), q = f.textures.getFrame(alt, name);
    groesse &&= p.cutWidth === q.cutWidth && p.cutHeight === q.cutHeight;
    const u = punkte(p), v = punkte(q);
    for (let i = 0; i < u.length; i++) { const d = Math.abs(u[i] - v[i]); n++; if (d) anders++; if (d > max) max = d; }
  }
  f.textures.remove(alt);
  return { n, anders, max, groesse };
})()`);
const irisText = (z) => (z ? `${z.gruen} gruen, ${z.blau} blau von ${z.n}` : "keine Augenkarte");
/** Kraeftig rote Bildpunkte im Bild "idle-00" einer Textur: Trikot, Schuhe - und eine rote Muetze oder Kappe. */
const rotePunkte = (textur) => werten(`(() => {
  const t = messhaken.textures, f = t.getFrame(${jsWert(textur)}, "idle-00");
  const c = document.createElement("canvas"); c.width = f.cutWidth; c.height = f.cutHeight;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] > 150 && d[i + 1] < 70 && d[i + 2] < 70) n++;
  return n;
})()`);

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
    pruefe(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.text === "Hier holst du dir Sachen für deinen Wolf.\\nDafür muss ein Erwachsener „Online“ einschalten.")`)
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
    pruefe((await menue()).seite === "onlinepin", "richtig getippt: die Empfehlung der Eltern-PIN (ADR 0109)");
    await knopfKlick("menue", "ohne-pin");
    pruefe((await menue()).seite === "onlineschalter" && (await menue()).wahl === "zurueck", "„Ohne PIN weiter“: der Schalter „Online“, die Wahl auf „Zurück“");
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
  await bis(`f.wolf.anims.isPlaying`, 3000);
  let z = await shop();
  pruefe(z.reiter === "trikot" && z.kontostand === "20 Punkte", `Reiter „Trikot“ offen, Kontostand „20 Punkte“ (steht: ${z.kontostand})`);
  pruefe(await werten(`(() => { const l = ${SICHTBAR};
      return !l.some((o) => o.frame?.name === "ball") && l.filter((o) => o.name === "punkte-medaille").length >= 2; })()`),
    "Punkte zeigt die goldene Medaille, am Kontostand und am Preis - kein Ball mehr (ADR 0067)");
  pruefe(z.gewaehlt === "trikot-heim" && await steht("Trägst du schon"), "gewaehlt ist das Heimtrikot, das er traegt");
  const kleinste = await werten(`Math.min(...messhaken.scene.getScene("fanshop").knoepfe.map((k) => Math.min(k.rahmen.displayWidth, k.rahmen.displayHeight)))`);
  pruefe(kleinste >= 72, `jede Trefferflaeche mindestens 72 px (kleinste: ${kleinste})`);
  // Die Bilder auf Reitern und Karten kommen aus dem Rig (fanshop-bilder); nur das Trikot ist gezeichnet.
  // Reiter und Unterreiter zeigen das Bild eines ihrer Artikel (BEREICHE im Katalog).
  const ohneBild = await werten(`(() => {
    const t = messhaken.textures.exists("fanshop-bilder") ? messhaken.textures.get("fanshop-bilder") : null;
    const noetig = ${jsWert(KATALOG.filter((a) => a.platz !== "trikot").map((a) => a.id))};
    return noetig.filter((n) => !t || !t.has(n));
  })()`);
  pruefe(ohneBild.length === 0, `jede Karte (ausser Trikot) hat ihr Bild aus dem Rig${ohneBild.length ? ` - fehlt: ${ohneBild.join(", ")}` : ""}`);
  const reiterNamen = await werten(`messhaken.scene.getScene("fanshop").knoepfe.filter((k) => k.name.startsWith("reiter-")).map((k) => k.name.slice(7))`);
  pruefe(reiterNamen.join() === BEREICHE.map((b) => b.id).join(), `die grossen Reiter kommen aus dem Katalog (${reiterNamen.join(", ")})`);
  pruefe(!(await werten(`messhaken.scene.getScene("fanshop").knoepfe.some((k) => k.name.startsWith("unter-"))`)),
    "Trikot hat nur einen Platz: keine Unterreiter");
  await foto("1-trikot");
  // DER HINTERGRUND ALS BILD (hintergrund-backen.ts, ADR 0085, Nachtrag): Was stillsteht, ist
  // einmal gezeichnet; Wolken und Fluegel bleiben einzeln. Das Bild muss dasselbe sein wie mit allen
  // Teilen einzeln - verglichen im selben Augenblick (Uhr und Wolf angehalten), Punkt fuer Punkt.
  const backe = await werten(`(async () => {
    const f = messhaken.scene.getScene("fanshop"), k = f.kulisseBild, { wolken, fluegel } = f.landschaft.bewegt;
    const stellen = f.landschaft.stellen;
    f.landschaft.stellen = (uhr) => stellen.call(f.landschaft, 37.3);
    f.wolf.anims.pause();
    const bild = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
      const i = await new Promise((r) => messhaken.renderer.snapshot(r));
      const c = document.createElement("canvas"); c.width = i.width; c.height = i.height;
      const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0);
      return x.getImageData(0, 0, c.width, c.height).data; };
    try {
      const a = await bild(); k.gebackenZeigen(false); const b = await bild(); k.gebackenZeigen(true);
      let anders = 0, max = 0;
      for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d) anders++; if (d > max) max = d; }
      return { ...k.stand, werte: a.length, anders, max, lebendig: [...wolken, ...fluegel].every((o) => o.visible) };
    } finally { f.landschaft.stellen = stellen; f.wolf.anims.resume(); }
  })()`);
  pruefe(backe.teile >= 10 && backe.bilder >= 1 && backe.lebendig,
    `der Hintergrund, der stillsteht, ist gebacken: ${backe.teile} Teile in ${backe.bilder} Bild(ern), Wolken und Fluegel einzeln`);
  pruefe(backe.anders / backe.werte < 0.001 && backe.max <= 2,
    `gebacken sieht er aus wie einzeln gezeichnet (${backe.anders} von ${backe.werte} Werten anders, hoechstens um ${backe.max})`);

  console.log("2. Zur Probe, zu teuer");
  // Das blaue Trikot ist die vierte Karte der ersten Reihe (nach Heim, Auswaerts, Ausweich; ADR 0095).
  await druck("ArrowDown"); await druck("ArrowRight"); await druck("ArrowRight"); await druck("ArrowRight");
  z = await shop();
  pruefe(z.gewaehlt === "trikot-heim" && z.wahl === "artikel-trikot-blau" && z.textur === (await shop()).textur,
    "Pfeile: runter, dreimal rechts - der Rahmen steht auf dem blauen Trikot, angetippt ist es noch nicht");
  await druck("Enter");
  z = await shop();
  pruefe(z.gewaehlt === "trikot-blau", "Enter tippt es an: gewaehlt");
  await bis(`f.vorschauTextur.startsWith("wolf~")`, 3000);
  pruefe((await shop()).textur.startsWith("wolf~"), "die Vorschau zeigt es zur Probe (eigene Textur)");
  // Erst jedes zweite Bild der Ruhe (schnell), gleich danach alle: Mit der Haelfte ruckelte der Wolf.
  pruefe(await bis(`(() => { const a = f.wolf.anims.currentAnim, n = f.cache.json.get("wolf-info").animationen.idle.bilder.length;
    return a?.key.endsWith(":idle") && a.frames.length === n && f.wolf.anims.isPlaying; })()`, 3000),
    "kurz darauf laeuft die Ruhe der Probe mit allen Bildern");
  pruefe(await steht("noch 20 Punkte"), "40 kostet es: „noch 20 Punkte“ statt Kaufen");
  for (const [name, l, grenze] of [["Fell, Muster, Augen, Trikot, Schuhe", lookAus("fell-braun", "muster-streifen", "augen-gruen", "trikot-blau", "schuhe-gelb"), 0],
                                    ["Muetze", lookAus("muetze"), 2]]) {
    const v = await probeWieImLevel(l);
    pruefe(v && v.groesse && v.max <= grenze, `Probe = Wolf im Level (${name}): ${v ? `${v.anders} von ${v.n} Werten anders, hoechstens um ${v.max}` : "nicht fertig geworden"}`);
  }
  await foto("2-zu-teuer");
  await druck("Enter");
  await knopfKlick("fanshop", "angebot");
  pruefe(!(await gespeichert())?.dinge?.some((d) => d.startsWith("hat:")), "Enter auf der Karte und der grosse Knopf kaufen bei zu wenig Punkten nichts");

  console.log("2b. Antwortzeit bei vierfach gebremster CPU (wie ein schwaecheres Tablet)");
  // Ab dem Abheben des Fingers bis zum ersten gezeichneten Bild, in dem die
  // Karte markiert ist. Bis 12/2026 baute jedes Antippen die ganze Seite neu und
  // rechnete die Vorschau in einem Stueck: gemessen 130 bis 320 ms bis zur
  // Markierung, bis zu 1,5 s lange Aufgaben. Gezaehlt wird der Median aus fuenf
  // Tipps, damit ein einzelner Ausreisser der Maschine nicht rot macht.
  await knopfKlick("fanshop", "reiter-fell");
  // Gemessen wird der Laden, der steht: Vorrat gelesen, nichts im Bau, die
  // grossen Pufferflaechen aus dem Vergleich oben weggeraeumt. Sonst faellt eine
  // Muellabfuhr von gut 100 MB in die Messung, und die gilt dem Pruefen, nicht
  // dem Laden. Wie schnell er gleich nach dem Oeffnen antwortet, misst
  // werkzeug/fanshop-tempo.mjs.
  await bis(`f.probe.vorratVoll && !f.probe.beschaeftigt`, 15000);
  await cdp("HeapProfiler.collectGarbage");
  await schlaf(300);
  await werten(`(() => { const g = messhaken, T = globalThis.__tempo = { log: [], finger: [] };
    window.addEventListener("touchend", (e) => T.finger.push(e.timeStamp), { capture: true, passive: true });
    T.haken = () => { const f = g.scene.getScene("fanshop"); T.log.push({ t: performance.now(), gew: f.gewaehlt?.id, tex: f.wolf.texture.key,
      anim: f.wolf.anims.currentAnim?.key ?? "", n: f.wolf.anims.currentAnim?.frames.length ?? 0, spielt: f.wolf.anims.isPlaying }); };
    g.events.on("postrender", T.haken); })()`);
  const median = (xs) => { const v = xs.filter((x) => x !== null).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
  // Eine Reihe aus fuenf Tipps; reisst der Median die Grenze, gilt eine zweite
  // Reihe. Auf einem ausgelasteten Rechner (andere Prozesse, Muellabfuhr) kam
  // eine einzelne Reihe auf 400 ms, die naechste auf 77. Wird der Laden wirklich
  // langsam (etwa wieder die ganze Seite je Tipp), reissen beide.
  const ARTIKEL = ["fell-braun", "fell-schwarz", "muster-streifen", "fell-blau", "muster-flecken"];
  const reihe = async (ids) => {
    const tempo = [];
    for (const id of ids) {
      // Farben und Muster liegen auf zwei Unterreitern (ADR 0081): erst hin, dann messen.
      const platz = KATALOG.find((a) => a.id === id).platz;
      if ((await shop()).unter !== platz) { await knopfKlick("fanshop", `unter-${platz}`, tippen); await schlaf(200); }
      await werten(`(() => { globalThis.__tempo.log.length = 0; globalThis.__tempo.finger.length = 0; })()`);
      await knopfKlick("fanshop", `artikel-${id}`, tippen);
      await bis(`(() => { const a = f.wolf.anims.currentAnim; return a?.key.endsWith(":idle") && f.wolf.anims.isPlaying && f.gewaehlt?.id === ${jsWert(id)}; })()`, 8000);
      await schlaf(100);
      tempo.push(await werten(`(() => { const T = globalThis.__tempo, ab = T.finger.at(-1), vorher = T.log.find((e) => e.t < ab)?.tex;
        const nach = T.log.filter((e) => e.t >= ab), ms = (e) => (e ? Math.round(e.t - ab) : null);
        const vor = T.log.filter((e) => e.t < ab).map((e) => e.t), abst = vor.slice(1).map((t, i) => t - vor[i]).sort((a, b) => a - b);
        return { id: ${jsWert(id)}, abstand: abst.length ? Math.round(abst[abst.length >> 1]) : null, markiert: ms(nach.find((e) => e.gew === ${jsWert(id)})),
                 erstes: ms(nach.find((e) => e.tex.startsWith("wolf~") && e.tex !== vorher)),
                 voll: ms(nach.find((e) => e.anim.endsWith(":idle") && e.tex !== vorher && e.spielt
                   && e.n === messhaken.cache.json.get("wolf-info").animationen.idle.bilder.length)) }; })()`));
    }
    return tempo;
  };
  // Zur Auskunft: Ist im Hintergrund noch etwas zu bauen (Seiten, Vorrat)? Das kostet jedes Bild Zeit.
  const vorStand = await werten(`(() => { const f = messhaken.scene.getScene("fanshop");
    return [...f.seiten.values()].reduce((n, s) => n + s.offen.length, 0) + " Bauschritte offen, Vorrat " + (f.probe.vorratVoll ? "voll" : "nicht voll"); })()`);
  cdp("Emulation.setCPUThrottlingRate", { rate: 4 });
  await schlaf(500);
  let tempo = await reihe(ARTIKEL), mark = median(tempo.map((m) => m.markiert)), versuche = 1;
  if (mark === null || mark >= 100) {
    await bis(`f.probe.vorratVoll && !f.probe.beschaeftigt`, 15000);
    tempo = await reihe(["fell-schwarz", "fell-braun", "muster-streifen", "fell-blau", "muster-flecken"]); mark = median(tempo.map((m) => m.markiert)); versuche = 2;
  }
  cdp("Emulation.setCPUThrottlingRate", { rate: 1 });
  await werten(`messhaken.events.off("postrender", globalThis.__tempo.haken)`);
  const zeile = (k) => tempo.map((m) => m[k] ?? "-").join(", ");
  pruefe(mark !== null && mark < 100, `die Markierung kommt im Median nach ${mark} ms (unter 100 ms; je Tipp: ${zeile("markiert")}${versuche > 1 ? "; zweite Reihe" : ""})`);
  console.log(`         zur Auskunft: erstes Vorschaubild ${zeile("erstes")} ms, volle Ruhe ${zeile("voll")} ms`);
  console.log(`         zur Auskunft: Bildabstand vor dem Tipp ${zeile("abstand")} ms; vor der Messung ${vorStand}`);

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
  // Blaettern (ADR 0095): 15 Kopfbedeckungen, Ohne und die Muetzen vorn, die Kappen auf Seite 2.
  const karten = () => werten(`messhaken.scene.getScene("fanshop").knoepfe.filter((k) => k.name.startsWith("artikel-")).map((k) => k.name.slice(8))`);
  const seite1 = await karten();
  pruefe(seite1.length === 8 && seite1[0] === "kopf-frei" && seite1.slice(1).every((id) => id.startsWith("muetze")) && await steht("1/2"),
    `Seite 1 von 2: Ohne und sieben Muetzen (${seite1.join(", ")})`);
  const pfeile = await werten(`(() => { const f = messhaken.scene.getScene("fanshop"), k = f.knoepfe;
    const r = (n) => k.find((x) => x.name === n)?.rahmen.getBounds(), w = r("seite-weiter"), z = r("seite-zurueck");
    const karten = k.filter((x) => x.name.startsWith("artikel-")).map((x) => x.rahmen.getBounds());
    const ueber = (a, b) => a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
    return { da: !!(w && z), frei: !!(w && z) && karten.every((b) => !ueber(b, w) && !ueber(b, z)), links: z?.x, rechts: w?.right }; })()`);
  pruefe(pfeile.da && pfeile.frei && pfeile.links > 470 && pfeile.rechts < 1240,
    `zwei Pfeile zum Blaettern, neben den Karten und im Brett (${Math.round(pfeile.links)} bis ${Math.round(pfeile.rechts)})`);
  await knopfKlick("fanshop", "seite-weiter", tippen);
  const seite2 = await karten();
  pruefe(seite2.length === 7 && seite2.every((id) => id.startsWith("kappe")) && await steht("2/2"),
    `Pfeil nach rechts: Seite 2, sieben Kappen (${seite2.join(", ")}) - keine einzelne Karte auf der letzten Seite`);
  pruefe((await shop()).gewaehlt === "muetze" && (await gespeichert()).dinge.some((d) => /^trage:kopf:\d+:muetze$/.test(d)),
    "Blaettern waehlt nichts und zieht nichts an");
  await foto("3b-kopf-seite2");
  const kappe = await knopf("fanshop", "artikel-kappe");
  await tippenMitZweitemFinger(kappe.x, kappe.y, 250, 420);
  pruefe((await shop()).gewaehlt === "kappe", "ein zweiter Finger, der zwischendurch woanders tippt, schluckt den Tipp nicht");
  pruefe(!(await gespeichert()).dinge.some((d) => /^trage:kopf:\d+:kappe$/.test(d)), "die Kappe ist nur zur Probe auf - gespeichert bleibt die Muetze");
  await knopfKlick("fanshop", "seite-weiter", tippen);
  pruefe((await karten())[0] === "kopf-frei", "noch einmal nach rechts: rundherum wieder Seite 1");
  await knopfKlick("fanshop", "seite-zurueck", tippen);
  pruefe((await karten())[0] === "kappe", "nach links: wieder die Kappen");
  await knopfKlick("fanshop", "seite-zurueck", tippen);
  const ohne = await knopf("fanshop", "artikel-kopf-frei");
  await tippenMitZweitemFinger(ohne.x, ohne.y, 250, 420, "ballen");
  pruefe((await shop()).gewaehlt === "kopf-frei", "liegt der Handballen schon auf, zaehlt der Tipp des Fingers trotzdem");
  pruefe((await gespeichert()).dinge.some((d) => /^trage:kopf:\d+:$/.test(d)), "„Ohne“ gehoert jedem: Antippen nimmt die Muetze gleich ab");
  await knopfKlick("fanshop", "artikel-muetze", tippen);
  pruefe((await gespeichert()).dinge.some((d) => /^trage:kopf:\d+:muetze$/.test(d)) && await steht("Ausziehen"),
    "die eigene Muetze antippen setzt sie gleich wieder auf (Antippen legt an, was einem gehoert)");
  await foto("4-gekauft");
  if (FOTOS) {
    // Rundgang fuer die Fotos: die beiden anderen Reiter, ein Fell und ein Muster zur Probe.
    await knopfKlick("fanshop", "reiter-schuhe"); await foto("4b-schuhe");
    await knopfKlick("fanshop", "reiter-fell"); await knopfKlick("fanshop", "artikel-fell-braun");
    await bis(`f.vorschauTextur.startsWith("wolf~")`, 3000); await foto("4c-fell-braun");
    await knopfKlick("fanshop", "unter-fellmuster");
    await knopfKlick("fanshop", "artikel-muster-streifen"); await schlaf(300); await foto("4d-streifen");
    await knopfKlick("fanshop", "reiter-kopf");
  }
  await druck("Escape");
  pruefe(await bis(`g.scene.isActive("menue") && m.knoepfe[m.wahl]?.name === "fanshop"`), "Esc: zurueck ins Menue, die Wahl steht auf „Fanshop“");
  const gebackenUebrig = await werten(`messhaken.textures.getTextureKeys().filter((k) => k.startsWith("hintergrund-gebacken-")).length`);
  pruefe(gebackenUebrig === 0, `der gebackene Hintergrund geht mit dem Laden (${gebackenUebrig} Texturen uebrig)`);
  pruefe(!(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.name === "fanshop-neu")`)), "nichts Neues mehr: kein roter Punkt");

  console.log("3b. Augenfarbe");
  await neuLaden(`localStorage.setItem(${jsWert(`fehntjer-woelfe:profil:${ID}:erfolge`)}, ${jsWert(ZWEI_SILBER)})`);
  await knopfKlick("menue", "fanshop");
  pruefe(await bis(`g.scene.isActive("fanshop") && f.knoepfe.length > 0`), "noch ein Level auf Silber, wieder im Laden");
  await knopfKlick("fanshop", "reiter-kopf");
  const unterKopf = await werten(`messhaken.scene.getScene("fanshop").knoepfe.filter((k) => k.name.startsWith("unter-")).map((k) => k.name.slice(6))`);
  pruefe(unterKopf.join() === "kopf,augen", `im Reiter „Kopf“ zwei Unterreiter (${unterKopf.join(", ")})`);
  await knopfKlick("fanshop", "unter-augen", tippen);
  const augenKarten = await werten(`messhaken.scene.getScene("fanshop").knoepfe.filter((k) => k.name.startsWith("artikel-")).map((k) => k.name.slice(8))`);
  const augenIm = KATALOG.filter((a) => a.platz === "augen").map((a) => a.id);
  pruefe((await shop()).unter === "augen" && augenKarten.join() === augenIm.join(),
    `Unterreiter „Augen“: alle Augenfarben (${augenKarten.join(", ")})`);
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
  const rotMehr = (await rotePunkte((await shop()).textur)) - (await rotePunkte("wolf"));
  pruefe(rotMehr > 300, `... und die Muetze bleibt dabei auf (${rotMehr} rote Punkte mehr als der Wolf ohne)`);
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

  console.log("3d. Baukasten (ADR 0081)");
  {
    await knopfKlick("menue", "fanshop");
    await bis(`g.scene.isActive("fanshop") && f.knoepfe.length > 0`);
    const vorher = (await gespeichert()).dinge.filter((d) => d.startsWith("trage:")).join();
    await knopfKlick("fanshop", "reiter-fell", tippen);
    pruefe((await werten(`messhaken.scene.getScene("fanshop").knoepfe.filter((k) => k.name.startsWith("unter-")).map((k) => k.name).join()`))
      === "unter-fellfarbe,unter-fellmuster", "Reiter „Fell“: Unterreiter Farbe und Muster");
    // Die Musterkarten zeigen das Muster in der Fellfarbe, die der Wolf gerade hat (ADR 0081).
    const kartenBild = (id) => werten(`messhaken.scene.getScene("fanshop").seiten.get("fellmuster#0")?.karten.get(${jsWert(id)})?.bild?.frame.name ?? null`);
    await knopfKlick("fanshop", "unter-fellmuster", tippen);
    const grauKarte = await kartenBild("muster-streifen");
    await knopfKlick("fanshop", "unter-fellfarbe", tippen);
    await knopfKlick("fanshop", "artikel-fell-blau", tippen);
    await knopfKlick("fanshop", "unter-fellmuster", tippen);
    const blauKarte = await kartenBild("muster-streifen");
    pruefe(grauKarte === "muster-streifen" && blauKarte === "muster-streifen@fell-blau",
      `Musterkarte in der Fellfarbe: auf Wolfsgrau „${grauKarte}“, mit blauem Fell zur Probe „${blauKarte}“`);
    await knopfKlick("fanshop", "artikel-muster-streifen", tippen);
    // Die Probe entsteht in Scheiben (ADR 0085): warten, bis ihre Ruhe laeuft.
    await bis(`f.gewaehlt?.id === "muster-streifen" && f.vorschauTextur.startsWith("wolf~") && f.wolf.anims.isPlaying && f.wolf.anims.currentAnim?.key === f.vorschauTextur + ":idle"`, 8000);
    // Im Bild "idle-00" der Vorschau: Fell (Bereichskarte rot, kein Muster) und Streifen (Musterkarte voll).
    const fell = await werten(`(() => {
      const t = messhaken.textures, key = messhaken.scene.getScene("fanshop").vorschauTextur;
      const k = t.getFrame("wolf", "idle-00"), v = t.getFrame(key, "idle-00");
      const lies = (q, x, y) => { const c = document.createElement("canvas"); c.width = k.cutWidth; c.height = k.cutHeight;
        const x2 = c.getContext("2d", { willReadFrequently: true }); x2.drawImage(q, x, y, k.cutWidth, k.cutHeight, 0, 0, k.cutWidth, k.cutHeight);
        return x2.getImageData(0, 0, c.width, c.height).data; };
      const R = lies(v.source.image, v.cutX, v.cutY), KB = lies(messhaken.cache.custom["wolf-karten"].get("wolf-bereiche"), k.cutX, k.cutY);
      const KM = lies(messhaken.cache.custom["wolf-karten"].get("wolf-muster-streifen"), k.cutX, k.cutY);
      const z = { fell: 0, fellBlau: 0, streifen: 0, streifenDunkelblau: 0 };
      for (let i = 0; i < R.length; i += 4) {
        if (R[i + 3] < 255 || KB[i] - Math.min(KB[i + 1], KB[i + 2]) < 24) continue;
        const blau = R[i + 2] > R[i] + 30, l = (77 * R[i] + 150 * R[i + 1] + 29 * R[i + 2]) >> 8;
        if (KM[i] >= 250) { z.streifen++; if (blau && l < 110) z.streifenDunkelblau++; }
        else if (KM[i] === 0) { z.fell++; if (blau) z.fellBlau++; }
      }
      return z;
    })()`);
    // Die Muetze (gekauft in 3.) deckt einen Teil des Kopffells: darum drei Viertel, nicht alles.
    // Vor dem Baukasten war hier nichts blau - die Probe des Musters nahm die Probe der Farbe weg.
    pruefe(fell.fell > 500 && fell.fellBlau / fell.fell > 0.75 && fell.streifen > 100 && fell.streifenDunkelblau / fell.streifen > 0.65,
      `blaues Fell und Streifen zur Probe, nichts gekauft: blaues Fell (${fell.fellBlau}/${fell.fell}), dunkelblaue Streifen (${fell.streifenDunkelblau}/${fell.streifen})`);
    await foto("6a-blau-gestreift-probe");
    await knopfKlick("fanshop", "reiter-kopf", tippen);
    await knopfKlick("fanshop", "unter-augen", tippen);
    await knopfKlick("fanshop", "artikel-augen-lila", tippen);
    await bis(`f.gewaehlt?.id === "augen-lila" && f.vorschauTextur.startsWith("wolf~") && f.wolf.anims.isPlaying && f.wolf.anims.currentAnim?.key === f.vorschauTextur + ":idle"`, 8000);
    const tx = (await shop()).textur, lila = await werten(`(() => {
      const t = messhaken.textures, k = t.getFrame("wolf", "idle-00"), v = t.getFrame(${jsWert(tx)}, "idle-00");
      const lies = (q, x, y) => { const c = document.createElement("canvas"); c.width = k.cutWidth; c.height = k.cutHeight;
        const x2 = c.getContext("2d", { willReadFrequently: true }); x2.drawImage(q, x, y, k.cutWidth, k.cutHeight, 0, 0, k.cutWidth, k.cutHeight);
        return x2.getImageData(0, 0, c.width, c.height).data; };
      const R = lies(v.source.image, v.cutX, v.cutY), KA = lies(messhaken.cache.custom["wolf-karten"].get("wolf-augen"), k.cutX, k.cutY);
      let n = 0, ok = 0;
      for (let i = 0; i < R.length; i += 4) if (KA[i] >= 250) { n++; if (Math.abs(R[i] - 0x8e) < 30 && Math.abs(R[i + 1] - 0x5b) < 30 && Math.abs(R[i + 2] - 0xd0) < 30) ok++; }
      return { n, ok };
    })()`);
    const rot = (await rotePunkte(tx)) - (await rotePunkte("wolf"));
    pruefe(lila.n > 20 && lila.ok / lila.n > 0.95 && rot > 300,
      `lila Augen zur Probe, die eigene Muetze bleibt auf: Iris lila (${lila.ok}/${lila.n}), ${rot} rote Punkte mehr`);
    pruefe(fell.fell > 0 && (await werten(`(() => { const p = messhaken.scene.getScene("fanshop").anprobe; return !!p.fellfarbe && !!p.fellmuster && !!p.augen; })()`)),
      "die Proben auf Fell und Augen bleiben, waehrend man auf anderen Plaetzen sucht");
    await foto("6b-muetze-lila-probe");
    pruefe((await gespeichert()).dinge.filter((d) => d.startsWith("trage:")).join() === vorher, "zur Probe ist nichts gekauft und nichts gespeichert");

    console.log("   jede Kombination rechnen (dauert)");
    const e = await werten(KOMBI_MESSEN, 600000);
    const r = e.ergebnisse, ohne = r.filter((x) => !x.aufsatz), mit = r.filter((x) => x.aufsatz);
    const min = (liste, k) => Math.min(...liste.map((x) => x[k]).filter((x) => x !== null));
    const zeig = (x) => x.wahl.join("+");
    pruefe(e.anzahl === e.erwartet && e.paare.da === e.paare.alle,
      `${e.anzahl} Kombinationen gerechnet (je ein Artikel pro Platz), darin jedes Paar aus zwei Plaetzen (${e.paare.da} von ${e.paare.alle}), ${(e.ms / 1000).toFixed(1)} s`);
    const irisFalsch = r.filter((x) => x.iris < 0.98);
    pruefe(!irisFalsch.length, `in jeder Kombination ist die Iris zu sehen und hat ihre Farbe (schlechteste ${min(r, "iris")})${irisFalsch.length ? " - z. B. " + zeig(irisFalsch[0]) : ""}`);
    const farbe = (liste, k, grenze) => { const f = liste.filter((x) => x[k] !== null && x[k] < grenze); return [f, min(liste, k)]; };
    for (const [k, gOhne, gMit] of [["fell", 0.98, 0.7], ["muster", 0.98, 0.5], ["trikot", 0.98, 0.98], ["schuhe", 0.98, 0.98]]) {
      const [f1, m1] = farbe(ohne, k, gOhne), [f2, m2] = farbe(mit, k, gMit);
      pruefe(!f1.length && !f2.length, `${k}: ueberall die Farbe des Looks (ohne Aufsatz schlechteste ${m1}, mit Aufsatz ${m2} - der Aufsatz deckt Kopf ab)${f1.length || f2.length ? " - z. B. " + zeig(f1[0] ?? f2[0]) : ""}`);
    }
    pruefe(ohne.every((x) => x.fremd <= 5) && mit.every((x) => x.fremd >= 300),
      `ohne Aufsatz nichts, was nicht dorthin gehoert; mit Aufsatz ist er zu sehen (${Math.min(...mit.map((x) => x.fremd))} bis ${Math.max(...mit.map((x) => x.fremd))} Punkte)`);
    for (const a of e.aufsaetze)
      pruefe(a.bilder > 100 && a.schlechteste.anteil >= 0.9,
        `${a.id}: in allen ${a.bilder} Bildern mit Augen bleibt die Iris frei (schlechtestes Bild ${a.schlechteste.bild ?? "-"}: ${a.schlechteste.anteil})`);
    await druck("Escape");
    pruefe(await bis(`g.scene.isActive("menue") && m.knoepfe[m.wahl]?.name === "fanshop"`), "Esc: zurueck ins Menue");
    pruefe((await gespeichert()).dinge.filter((d) => d.startsWith("trage:")).join() === vorher, "beim Verlassen fallen die Proben ab");

    // Gamepad (Standardbelegung), nachgestellt: navigator.getGamepads liefert ein Pad, dessen Knoepfe der Test drueckt.
    await werten(`(() => { const pad = { connected: true, mapping: "standard", axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
      globalThis.testPad = pad; navigator.getGamepads = () => [pad]; })()`);
    const padDruck = async (i) => { await werten(`testPad.buttons[${i}].pressed = true`); await schlaf(150); await werten(`testPad.buttons[${i}].pressed = false`); await schlaf(150); };
    await knopfKlick("menue", "fanshop");
    await bis(`g.scene.isActive("fanshop") && f.knoepfe.length > 0`);
    await schlaf(300);
    await werten(`(() => { const f = messhaken.scene.getScene("fanshop"); f.fokus(f.knoepfe.findIndex((k) => k.name === "reiter-kopf"), false); })()`);
    await padDruck(15);
    z = await shop();
    pruefe(z.reiter === "fell" && z.wahl === "reiter-fell", "Gamepad: Steuerkreuz rechts geht auf den Reiter „Fell“ und oeffnet ihn");
    const wege = [];
    for (let n = 0; n < 4 && !(await shop()).wahl.startsWith("artikel-"); n++) { await padDruck(13); wege.push((await shop()).wahl); }
    z = await shop();
    const vorA = z.gewaehlt, karte = z.wahl;
    pruefe(z.gewaehlt === vorA && wege[0] === "unter-fellfarbe",
      `Gamepad: runter bewegt nur den Rahmen, vom Reiter zuerst auf den Unterreiter (${wege.join(" > ")}), angetippt ist noch nichts`);
    await padDruck(0);
    z = await shop();
    pruefe(karte.startsWith("artikel-") && z.gewaehlt === karte.slice(8),
      `Gamepad: A tippt die Karte an (${karte})`);
    await padDruck(1);
    pruefe(await bis(`g.scene.isActive("menue") && m.knoepfe[m.wahl]?.name === "fanshop"`), "Gamepad: B geht zurueck ins Menue");
    await werten(`delete navigator.getGamepads; delete globalThis.testPad`);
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
