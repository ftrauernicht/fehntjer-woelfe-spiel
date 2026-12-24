#!/usr/bin/env node
/**
 * LEVELAUSWAHL UND SPIELFORTSCHRITT (ADR 0034) - Regel und Bedienung.
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5190/ node werkzeug/auswahl-pruefen.mjs [--port 9470] [--fotos <ordner>]
 *
 *   1. Die Regel (logik/erfolge.ts) ohne Browser: was offen ist, was das
 *      Beste ist, was mit kaputtem und mit neuerem Speicher geschieht.
 *   2. Das Spiel mit echten Tastendruecken: waehlen, gesperrt bleiben,
 *      hinein, durchs Tor, weiter, neu laden. Und dass ein Lauf des Bots
 *      NICHT als Erfolg zaehlt.
 *
 * Exit 0 gruen, 1 rot.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { messChrome } from "./mess-chrome.mjs";
import { eintragen, keine, lesen, offen, weiterBei, zeitText } from "../src/logik/erfolge.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9470)), FOTOS = arg("--fotos", null);
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("1. Die Regel");
{
  const R = ["a", "b", "c"], e = (rang, baelle, zeit) => ({ rang, baelle, zeit });
  const eins = eintragen(keine(), "a", e("silber", 9, 50));
  pruefe(gleich(R.map((n) => offen(keine(), R, n)), [true, false, false]), "am Anfang ist nur das erste Level offen");
  pruefe(gleich(R.map((n) => offen(eins, R, n)), [true, true, false]), "geschafft oeffnet genau das naechste");
  pruefe(offen(eintragen(keine(), "c", e("bronze", 5, 9)), R, "c"), "ein selbst geschafftes bleibt offen");
  pruefe(!offen(eins, R, "fremd"), "ein unbekanntes Level ist nie offen");
  pruefe(weiterBei(keine(), R) === "a" && weiterBei(eins, R) === "b", "weiter geht es beim ersten offenen, das fehlt");
  pruefe(gleich(eintragen(eins, "a", e("bronze", 12, 40)).level.a, e("silber", 12, 40)), "je Zahl das Beste: Rang bleibt, Baelle und Zeit verbessern sich");
  pruefe(eintragen(eins, "a", e("platin", 1, 99)).level.a.rang === "platin", "Platin steht ueber Gold und Silber");
  pruefe(gleich(lesen(JSON.stringify(eins)), eins), "gespeichert und gelesen ist dasselbe");
  pruefe([null, "", "{kaputt", "7", "null", '{"version":1,"level":{"a":{"rang":"holz"}}}'].every((t) => gleich(lesen(t), keine())),
    "leerer und kaputter Speicher heisst: von vorn, kein Absturz");
  pruefe(lesen('{"version":99,"level":{}}') === null, "Speicher einer neueren Fassung wird nicht angefasst");
  pruefe(zeitText(26.83) === "26,8 s" && zeitText(63.9) === "1:03 min", "Zeiten: 26,8 s und 1:03 min");
}

console.log("2. Das Spiel");
const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
let nr = 1e6;
const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
const TASTEN = { Enter: 13, Escape: 27, ArrowRight: 39, ArrowLeft: 37, KeyR: 82 };
const bis = async (was, ausdruck, frist = 8000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) { if (await werten(`(() => { try { const g = messhaken, s = g.scene.getScene("probe"), w = g.scene.getScene("auswahl"); return !!(${ausdruck}); } catch { return false; } })()`)) return true;
    await new Promise((r) => setTimeout(r, 50)); }
  return false;
};
/**
 * Neu laden und warten, bis WIRKLICH die neue Seite steht - die alte antwortet noch einen Augenblick.
 * Das Spiel beginnt im Hauptmenue (ADR 0045); von dort geht es mit echten Tasten in die
 * Levelauswahl: "Level" ist die Kachel rechts neben "Weiter". Beim ersten Mal kommt davor
 * die Namenswahl.
 */
const neuLaden = async (auchNoch = "true") => {
  await werten(`void (globalThis.alteSeite = true)`);
  cdp("Page.reload", {});
  if (!(await bis("menue", `!globalThis.alteSeite && g.scene.isActive("menue")`, 20000))) return false;
  await druck("ArrowRight"); await druck("Enter");
  // Auf einem frischen Geraet fragt das Menue zuerst nach dem Namen (ADR 0047): "Das bin ich!" ist gewaehlt.
  if (await werten(`messhaken.scene.getScene("menue").seite === "profilneu"`)) await druck("Enter");
  return bis("neu geladen", `g.scene.isActive("auswahl") && ${auchNoch}`);
};
const druck = async (code) => {
  const t = { code, key: code === "KeyR" ? "r" : code, windowsVirtualKeyCode: TASTEN[code] };
  cdp("Input.dispatchKeyEvent", { type: "keyDown", ...t });
  await new Promise((r) => setTimeout(r, 90));
  cdp("Input.dispatchKeyEvent", { type: "keyUp", ...t });
  await new Promise((r) => setTimeout(r, 60));
};
/** Der Fortschritt liegt im Namensraum des Profils, das spielt (ADR 0047). Ohne Profilliste: nirgends. */
const PROFIL_ERFOLGE = `(() => { const p = JSON.parse(localStorage.getItem("fehntjer-woelfe:profile") ?? "null");
  return p?.aktiv ? "fehntjer-woelfe:profil:" + p.aktiv + ":erfolge" : "-"; })()`;
const speicher = () => werten(`localStorage.getItem(${PROFIL_ERFOLGE})`).then((t) => t && JSON.parse(t));
const foto = async (name) => {
  if (!FOTOS) return;
  const b = await werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
  writeFileSync(join(FOTOS, `auswahl-${name}.png`), Buffer.from(b, "base64"));
};
/** Durchs Tor, ohne Bot: Pokal und Baelle setzen, den Wolf davorstellen - der Rest ist das Spiel. */
const insTor = (gefuellt, getreten) => werten(`(() => { const s = messhaken.scene.getScene("probe");
  s.gefuellt = ${gefuellt}; s.getreten = ${getreten}; s.wolf.setPosition(s.level.STADION.x * 48 + 170, 13 * 48 - 60); })()`);
const [erstes, zweites] = LEVEL_LISTE;
try {
  await werten(`localStorage.clear()`);
  const saison = LEVEL_LISTE.length, alle = saison + KOOP_LEVEL.length;
  pruefe(await neuLaden(`!g.scene.isActive("probe") && w.tafeln.length === ${alle}
      && w.tafeln.slice(${saison}).every((t) => t.reihe > w.tafeln[${saison - 1}].reihe && t.koop && !t.offen)`),
    `ohne ?level= kommt das Menue, von dort die Auswahl mit ${saison} Tafeln der Saison und darunter, `
    + `in eigener Reihe und allein zu, ${KOOP_LEVEL.length} zu zweit`);
  await foto("1-frisch");
  await druck("ArrowRight"); await druck("Enter");
  pruefe(await bis("zu", `w.wahl === 1 && g.scene.isActive("auswahl")`) && !(await werten(`messhaken.scene.isActive("probe")`)), "ein gesperrtes Level laesst sich waehlen, aber nicht starten");
  await druck("ArrowLeft"); await druck("Enter");
  pruefe(await bis("erstes", `g.scene.isActive("probe") && s.levelName === "${erstes.name}" && s.wolf?.body`), `Enter startet „${erstes.titel}“`);

  // Ein Lauf des Bots bis durchs Tor zaehlt nicht.
  const a = JSON.parse(readFileSync(new URL(`../probe/${zweites.name}-archiv-durchkommer.json`, import.meta.url), "utf8"));
  const { folgenAufloesen } = await import("./lern-level.mjs");
  const ziel = folgenAufloesen(a).ziel;
  await werten(`messhaken.scene.getScene("probe").scene.start("probe", { level: "${zweites.name}" })`);
  await bis("zweites", `s.levelName === "${zweites.name}" && g.scene.isActive("probe")`);
  const e = await werten(`messhaken.scene.getScene("probe").botFolge(${JSON.stringify(a.startKachel)}, ${JSON.stringify(ziel.folge)},
    { startwert: ${a.startwert}, persona: "durchkommer", verwundbar: true, abbrechenBeiTod: true }).then((r) => r.ende)`, 120000);
  pruefe(e === "geschafft" && (await speicher()) === null, `der Bot schafft „${zweites.titel}“ (${e}), und es wird nichts gespeichert`);

  // Ein Mensch im ersten Level.
  await druck("Escape");
  pruefe(await bis("esc", `g.scene.isActive("auswahl") && !g.scene.isActive("probe")`), "Esc fuehrt zurueck zur Auswahl");
  await werten(`(() => { const w = messhaken.scene.getScene("auswahl"); w.waehlen(0); })()`);
  await druck("Enter"); await bis("drin", `g.scene.isActive("probe") && s.levelName === "${erstes.name}" && s.uhr > 0.2`);
  await druck("Enter");
  pruefe(await werten(`messhaken.scene.getScene("probe").uhr`) > 0.3, "Enter mitten im Lauf startet nicht mehr neu");
  // Gerade Silber und gerade genug Baelle - was das heisst, sagt das Level.
  const { silber, torBaelle } = erstes.daten.GRENZEN;
  await insTor(silber, torBaelle);
  pruefe(await bis("tor", `s.geschafft`), "durchs Tor: geschafft");
  const st = await speicher();
  pruefe(st?.level[erstes.name]?.rang === "silber" && st.level[erstes.name].baelle === torBaelle, `gespeichert: ${JSON.stringify(st)}`);
  await new Promise((r) => setTimeout(r, 300)); await foto("2-geschafft");
  await druck("Enter");
  pruefe(await bis("weiter", `s.levelName === "${zweites.name}" && !s.geschafft && s.uhr < 3`), `Enter am Ziel geht weiter zu „${zweites.titel}“`);
  await druck("KeyR");
  pruefe(await bis("nochmal", `s.levelName === "${zweites.name}" && s.uhr < 1`), "R startet neu und bleibt im Level");
  await insTor(99, zweites.daten.BAELLE.length); await bis("tor2", `s.geschafft`);
  pruefe((await speicher())?.level[zweites.name]?.rang === "platin", "alle Baelle, keiner verloren: Platin gespeichert");
  await druck("Enter");
  pruefe(await bis("drittes", `s.levelName === "${LEVEL_LISTE[2]?.name ?? ""}" && !s.geschafft`) || LEVEL_LISTE.length === 2,
    "Enter am Ziel des zweiten geht ins dritte Level");
  // Das letzte Level direkt, wie ein Messwerkzeug es tut: Danach kommt kein weiteres.
  const letztes = LEVEL_LISTE.at(-1);
  await werten(`messhaken.scene.getScene("probe").scene.start("probe", { level: "${letztes.name}" })`);
  await bis("letztes", `s.levelName === "${letztes.name}" && g.scene.isActive("probe") && s.uhr > 0.2`);
  await insTor(99, letztes.daten.BAELLE.length); await bis("tor3", `s.geschafft`);
  await new Promise((r) => setTimeout(r, 300)); await foto("3-letztes");
  await druck("Enter");
  pruefe(await bis("auswahl", `g.scene.isActive("auswahl")`), "nach dem letzten Level fuehrt Enter zur Auswahl");

  // Geschafft: die ersten beiden und das letzte. Offen dazu das dritte (sein Vorgaenger ist geschafft).
  const offenSoll = new Set([erstes.name, zweites.name, LEVEL_LISTE[2]?.name, letztes.name]).size;
  pruefe(await neuLaden(`w.tafeln.filter((t) => t.offen).length === ${offenSoll}`), `nach dem Neuladen ist alles noch da: ${offenSoll} Level offen`);
  await foto("4-alles");

  const neuer = '{"version":99,"level":{"x":1}}';
  await werten(`localStorage.setItem(${PROFIL_ERFOLGE}, ${JSON.stringify(neuer)})`);
  await neuLaden();
  await druck("Enter"); await bis("drin", `g.scene.isActive("probe") && s.uhr > 0.2`); await insTor(silber, torBaelle); await bis("tor", `s.geschafft`);
  pruefe(await werten(`localStorage.getItem(${PROFIL_ERFOLGE})`) === neuer, "Speicher einer neueren Fassung bleibt auch nach einem Sieg unberuehrt");
} finally { await schliessen(); }
console.log(rot ? `ROT: ${rot}` : "GRUEN: Auswahl und Fortschritt stimmen.");
process.exit(rot ? 1 : 0);
