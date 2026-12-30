#!/usr/bin/env node
/**
 * LEVELAUSWAHL UND SPIELFORTSCHRITT (ADR 0034) - Regel und Bedienung.
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5190/ node werkzeug/auswahl-pruefen.mjs [--port 9470] [--fotos <ordner>]
 *
 *   1. Die Regel (logik/erfolge.ts) ohne Browser: was offen ist, was das
 *      Beste ist, was mit kaputtem und mit neuerem Speicher geschieht.
 *      Dazu das Raster (logik/auswahl.ts, ADR 0059): fuer 1 bis 30 Kacheln
 *      ganz in der Flaeche, gross genug fuer Finger, geblaettert erst ueber 12.
 *   2. Das Spiel mit echten Tastendruecken: waehlen, gesperrt bleiben,
 *      hinein, durchs Tor, weiter, neu laden. Und dass ein Lauf des Bots
 *      NICHT als Erfolg zaehlt. Reiter „Saison“ und „Nur zu zweit“ mit
 *      Tasten und Maus, das Band, das keine Kachel ueberdeckt, und Blaettern
 *      mit Taste, Mausklick und Finger (14 Level, Attrappen nur in der Seite).
 *      Was zusammen geschafft ist (Teil "zusammen", ADR 0078): Medaillen mit
 *      Schild auf den Saison-Kacheln, Medaillen auf der Koop-Kachel; zu zweit
 *      Geschafftes oeffnet das naechste Level wie allein (ADR 0083).
 *      Kein haengender Knopf: Finger auf Springen, Seite verborgen und wieder da,
 *      „Weiter“ - der Wolf springt nicht weiter; pointercancel laesst los.
 *
 * Exit 0 gruen, 1 rot.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { eintragen, keine, lesen, offen, vereint, weiterBei, zeitText } from "../src/logik/erfolge.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { abschnitte, KACHEL_FLAECHE, KACHEL_REGEL, rasterRechnen, rasterSchritt } from "../src/logik/auswahl.ts";
import { ABSCHLUSSPUNKTE, rangPunkte } from "../src/logik/fanshop.ts";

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
  // Zu zweit geschafft oeffnet das naechste wie allein (ADR 0083): offen rechnet mit beiden Teilen vereint.
  const zuZweitA = eintragen(keine(), "a", e("gold", 3, 70));
  pruefe(gleich(R.map((n) => offen(vereint(keine(), zuZweitA), R, n)), [true, true, false]), "zu zweit geschafft oeffnet das naechste (vereint)");
  pruefe(weiterBei(vereint(keine(), zuZweitA), R) === "b", "und „Weiter“ geht dorthin");
  pruefe(gleich(vereint(eins, zuZweitA).level.a, e("gold", 9, 50)), "vereint nimmt je Zahl das Beste aus allein und zu zweit");
  pruefe(gleich(vereint(eins, keine()).level, eins.level) && vereint(eins, zuZweitA).geaendert === undefined,
    "ohne Zusammen bleibt es bei allein; vereint wird nie gespeichert (kein Zeitstempel)");
  pruefe(gleich(eintragen(eins, "a", e("bronze", 12, 40)).level.a, e("silber", 12, 40)), "je Zahl das Beste: Rang bleibt, Baelle und Zeit verbessern sich");
  pruefe(eintragen(eins, "a", e("platin", 1, 99)).level.a.rang === "platin", "Platin steht ueber Gold und Silber");
  pruefe(gleich(lesen(JSON.stringify(eins)), eins), "gespeichert und gelesen ist dasselbe");
  pruefe([null, "", "{kaputt", "7", "null", '{"version":1,"level":{"a":{"rang":"holz"}}}'].every((t) => gleich(lesen(t), keine())),
    "leerer und kaputter Speicher heisst: von vorn, kein Absturz");
  pruefe(lesen('{"version":99,"level":{}}') === null, "Speicher einer neueren Fassung wird nicht angefasst");
  pruefe(zeitText(26.83) === "26,8 s" && zeitText(63.9) === "1:03 min", "Zeiten: 26,8 s und 1:03 min");
}

console.log("1b. Das Raster");
{
  const F = KACHEL_FLAECHE, R = KACHEL_REGEL;
  let alleDrin = true, alleGross = true, keinUeber = true, gleichmaessig = true;
  for (let n = 1; n <= 30; n++) {
    const r = rasterRechnen(n, F);
    alleGross &&= r.breite >= R.minBreite && r.hoehe >= R.minHoehe && r.jeSeite <= R.maxSpalten * R.maxZeilen;
    alleDrin &&= r.plaetze.length === n && r.plaetze.every((p) => p.x - r.breite / 2 >= F.x - 0.01 && p.x + r.breite / 2 <= F.x + F.breite + 0.01
      && p.y - r.hoehe / 2 >= F.y - 0.01 && p.y + r.hoehe / 2 <= F.y + F.hoehe + 0.01);
    for (const [i, a] of r.plaetze.entries()) for (const b of r.plaetze.slice(i + 1))
      if (a.seite === b.seite && Math.abs(a.x - b.x) < r.breite && Math.abs(a.y - b.y) < r.hoehe) keinUeber = false;
    const jeSeite = Array.from({ length: r.seiten }, (_, s) => r.plaetze.filter((p) => p.seite === s).length);
    gleichmaessig &&= r.seiten === Math.ceil(n / 12) && Math.max(...jeSeite) - Math.min(...jeSeite) <= 1;
  }
  pruefe(alleDrin && keinUeber, "1 bis 30 Kacheln: jede ganz in der Flaeche, keine ueber einer anderen");
  pruefe(alleGross, `jede Kachel mindestens ${R.minBreite} × ${R.minHoehe} (iPad: gut 190 × 90 Punkte), hoechstens 12 je Seite`);
  pruefe(gleichmaessig, "geblaettert wird erst ueber 12, und dann gleichmaessig (13 = 7 + 6, 14 = 7 + 7)");
  const form = (n) => { const r = rasterRechnen(n, F); return `${r.spalten}x${r.zeilen}/${r.seiten}`; };
  pruefe(form(6) === "3x2/1" && form(7) === "4x2/1" && form(12) === "4x3/1" && form(14) === "4x2/2",
    `6: 3 × 2, 7: 4 + 3, 12: 4 × 3, 14: zwei Seiten zu 4 + 3 (${[6, 7, 12, 14].map(form).join(", ")})`);
  const r7 = rasterRechnen(7, F);
  pruefe(r7.plaetze[4].x - r7.plaetze[0].x > r7.breite / 2 - 1 && Math.abs((r7.plaetze[4].x + r7.plaetze[6].x) / 2 - 640) < 1,
    "eine angefangene Reihe steht mittig");
  const r14 = rasterRechnen(14, F);
  pruefe(rasterSchritt(r14, 6, "rechts") === 7 && r14.plaetze[7].seite === 1 && rasterSchritt(r14, 7, "links") === 6
    && rasterSchritt(r14, 13, "rechts") === null && rasterSchritt(r14, 0, "links") === null,
    "links und rechts gehen ueber den Seitenrand, am Ende bleibt es stehen");
  pruefe(rasterSchritt(r14, 1, "hoch") === null && rasterSchritt(r14, 1, "runter") === 5 && rasterSchritt(r14, 0, "runter") === 4 && rasterSchritt(r14, 5, "hoch") === 1
    && rasterSchritt(r14, 4, "runter") === null && rasterSchritt(r14, 7, "hoch") === null,
    "hoch und runter bleiben auf der Seite; aus der oberen Reihe hoch heisst: zu den Reitern");
  pruefe(JSON.stringify(abschnitte([1, 2], [3], []).map((a) => [a.name, a.titel, a.eintraege.length]))
    === JSON.stringify([["saison", "Level", 2], ["zuzweit", "Zusammen", 1]]), "Reiter: „Level“ und „Zusammen“; ein leerer Abschnitt hat keinen");
}

console.log("2. Das Spiel");
const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
let nr = 1e6;
const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
const TASTEN = { Enter: 13, Escape: 27, ArrowRight: 39, ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40, PageUp: 33, PageDown: 34, KeyR: 82 };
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
/** Ein Ort im Spielbild (1280 × 720), umgerechnet auf die Seite. */
const seitenOrt = (x, y) => werten(`(() => { const r = messhaken.canvas.getBoundingClientRect();
  return { x: r.left + ${x} * r.width / 1280, y: r.top + ${y} * r.height / 720 }; })()`);
const klick = async (x, y) => {
  const p = await seitenOrt(x, y);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
    await new Promise((r) => setTimeout(r, 70));
  }
};
const tippen = async (x, y) => {
  const p = await seitenOrt(x, y);
  cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await new Promise((r) => setTimeout(r, 90));
  cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await new Promise((r) => setTimeout(r, 90));
};
/** Wo ein Ding der Auswahl steht, zum Anklicken. */
const ort = (ausdruck) => werten(`(() => { const w = messhaken.scene.getScene("auswahl"), o = ${ausdruck}; return { x: o.x, y: o.y }; })()`);
/** Das Band unten und die sichtbaren Kacheln beruehren sich nicht; jede Kachel liegt ganz im Bild. */
const BAND_FREI = `(() => { const b = w.band.getBounds(); return w.tafeln.filter((t) => t.rahmen.visible).every((t) => {
  const r = t.rahmen.getBounds(); return r.bottom < b.top || r.top > b.bottom || r.right < b.left || r.left > b.right; }); })()`;
const IM_BILD = `w.tafeln.every((t) => { const r = t.rahmen.getBounds(); return r.left >= 0 && r.right <= 1280 && r.top >= 0 && r.bottom <= 720; })`;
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
  pruefe(await neuLaden(`!g.scene.isActive("probe") && w.tafeln.length === ${alle} && w.reiter.length === 2
      && w.tafeln.slice(0, ${saison}).every((t) => t.abschnitt === 0 && t.rahmen.visible)
      && w.tafeln.slice(${saison}).every((t) => t.abschnitt === 1 && t.koop && !t.offen && !t.rahmen.visible)`),
    `ohne ?level= kommt das Menue, von dort die Auswahl: ${saison} Kacheln unter „Level“, `
    + `${KOOP_LEVEL.length} unter „Zusammen“, allein zu und erst auf dem Reiter zu sehen`);
  pruefe(await bis("im bild", `${IM_BILD} && ${BAND_FREI}`), "jede Kachel liegt ganz im Bild, das Band unten beruehrt keine");
  await foto("1-frisch");

  // Abschnitte mit Tasten: hoch auf die Reiter, rechts zu „Nur zu zweit“, runter auf die Kachel.
  await druck("ArrowUp");
  pruefe(await bis("reiter", `w.obenAufReitern && w.reiter[0].ring.visible && !w.tafeln[w.wahl].ring.visible`), "Pfeil hoch aus der oberen Reihe fuehrt auf die Reiter");
  await druck("ArrowRight");
  pruefe(await bis("koop-reiter", `w.abschnitt === 1 && w.tafeln.some((t) => t.rahmen.visible) && w.tafeln.filter((t) => t.rahmen.visible).every((t) => t.koop)`),
    "Pfeil rechts auf den Reitern zeigt „Zusammen“, dort stehen nur Koop-Level");
  await druck("ArrowDown");
  pruefe(await bis("koop-kachel", `!w.obenAufReitern && w.tafeln[w.wahl].koop && w.hinweis.text.includes("„Zu zweit“") && ${BAND_FREI}`),
    "Pfeil runter waehlt die Koop-Kachel; das Band sagt, wie es zu zweit geht, und ueberdeckt keine Kachel");
  await foto("1b-koop-allein");
  await druck("Enter");
  pruefe(await bis("koop-zu", `g.scene.isActive("auswahl") && w.tafeln[w.wahl].koop`) && !(await werten(`messhaken.scene.isActive("probe")`)),
    "allein startet Enter das Koop-Level nicht");
  const saisonReiter = await ort(`w.reiter[0].rahmen`);
  await klick(saisonReiter.x, saisonReiter.y);
  pruefe(await bis("saison", `w.abschnitt === 0 && w.wahl === 0 && !w.obenAufReitern && w.tafeln[0].rahmen.visible`),
    "Mausklick auf den Reiter „Level“ fuehrt zurueck, die Wahl steht, wo sie war");

  await druck("ArrowRight"); await druck("Enter");
  pruefe(await bis("zu", `w.wahl === 1 && g.scene.isActive("auswahl") && w.hinweis.text === "Dieses Level ist noch zu." && ${BAND_FREI}`)
    && !(await werten(`messhaken.scene.isActive("probe")`)), "ein gesperrtes Level laesst sich waehlen, aber nicht starten; das Band sagt es, ohne eine Kachel zu ueberdecken");
  await druck("ArrowLeft"); await druck("Enter");
  pruefe(await bis("erstes", `g.scene.isActive("probe") && s.levelName === ${jsWert(erstes.name)} && s.wolf?.body`), `Enter startet „${erstes.titel}“`);

  // Ein Lauf des Bots bis durchs Tor zaehlt nicht.
  const a = JSON.parse(readFileSync(new URL(`../probe/${zweites.name}-archiv-durchkommer.json`, import.meta.url), "utf8"));
  const { folgenAufloesen } = await import("./lern-level.mjs");
  const ziel = folgenAufloesen(a).ziel;
  await werten(`messhaken.scene.getScene("probe").scene.start("probe", { level: ${jsWert(zweites.name)} })`);
  await bis("zweites", `s.levelName === ${jsWert(zweites.name)} && g.scene.isActive("probe")`);
  const e = await werten(`messhaken.scene.getScene("probe").botFolge(${jsWert(a.startKachel)}, ${jsWert(ziel.folge)},
    { startwert: ${a.startwert}, persona: "durchkommer", verwundbar: true, abbrechenBeiTod: true }).then((r) => r.ende)`, 120000);
  pruefe(e === "geschafft" && (await speicher()) === null, `der Bot schafft „${zweites.titel}“ (${e}), und es wird nichts gespeichert`);
  pruefe(await werten(`messhaken.scene.getScene("probe").punkteFlug.seit === null`), "und es fliegen keine Punkte in den Zaehler (ADR 0067)");

  // Ein Mensch im ersten Level.
  await druck("Escape");
  pruefe(await bis("esc", `g.scene.isActive("auswahl") && !g.scene.isActive("probe")`), "Esc fuehrt zurueck zur Auswahl");
  await werten(`(() => { const w = messhaken.scene.getScene("auswahl"); w.waehlen(0); })()`);
  await druck("Enter"); await bis("drin", `g.scene.isActive("probe") && s.levelName === ${jsWert(erstes.name)} && s.uhr > 0.2`);
  await druck("Enter");
  pruefe(await werten(`messhaken.scene.getScene("probe").uhr`) > 0.3, "Enter mitten im Lauf startet nicht mehr neu");
  // Gerade Silber und gerade genug Baelle - was das heisst, sagt das Level.
  const { silber, torBaelle } = erstes.daten.GRENZEN;
  await insTor(silber, torBaelle);
  pruefe(await bis("tor", `s.geschafft`), "durchs Tor: geschafft");
  const st = await speicher();
  pruefe(st?.level[erstes.name]?.rang === "silber" && st.level[erstes.name].baelle === torBaelle, `gespeichert: ${JSON.stringify(st)}`);
  // Die Pokalanzeige und die Punkte am Ende (ADR 0067): Bronze und Silber leuchten, Gold nicht; "+22" fliegt in den Zaehler.
  const verdient = rangPunkte("silber") + ABSCHLUSSPUNKTE;
  pruefe(await werten(`messhaken.scene.getScene("probe").pokalSchau.medaillen.map((m) => m.an).join()`) === "true,true,false",
    "oben links leuchten die Medaillen Bronze und Silber, Gold bleibt hohl");
  pruefe(await bis("punkte", `s.punkteFlug.vorher === 0 && s.punkteFlug.dazu === ${verdient} && s.punkteFlug.zaehler?.bild.zahl.text === "${verdient}"`, 6000),
    `am Ziel fliegen +${verdient} Punkte in den Zaehler, und er zaehlt bis ${verdient}`);
  await new Promise((r) => setTimeout(r, 300)); await foto("2-geschafft");
  await druck("Enter");
  pruefe(await bis("weiter", `s.levelName === ${jsWert(zweites.name)} && !s.geschafft && s.uhr < 3`), `Enter am Ziel geht weiter zu „${zweites.titel}“`);
  await druck("KeyR");
  pruefe(await bis("nochmal", `s.levelName === ${jsWert(zweites.name)} && s.uhr < 1`), "R startet neu und bleibt im Level");
  await insTor(99, zweites.daten.BAELLE.length); await bis("tor2", `s.geschafft`);
  pruefe((await speicher())?.level[zweites.name]?.rang === "platin", "alle Baelle, keiner verloren: Platin gespeichert");
  await druck("Enter");
  pruefe(await bis("drittes", `s.levelName === ${jsWert(LEVEL_LISTE[2]?.name ?? "")} && !s.geschafft`) || LEVEL_LISTE.length === 2,
    "Enter am Ziel des zweiten geht ins dritte Level");
  // Das letzte Level direkt, wie ein Messwerkzeug es tut: Danach kommt kein weiteres.
  const letztes = LEVEL_LISTE.at(-1);
  await werten(`messhaken.scene.getScene("probe").scene.start("probe", { level: ${jsWert(letztes.name)} })`);
  await bis("letztes", `s.levelName === ${jsWert(letztes.name)} && g.scene.isActive("probe") && s.uhr > 0.2`);
  await insTor(99, letztes.daten.BAELLE.length); await bis("tor3", `s.geschafft`);
  await new Promise((r) => setTimeout(r, 300)); await foto("3-letztes");
  await druck("Enter");
  pruefe(await bis("auswahl", `g.scene.isActive("auswahl")`), "nach dem letzten Level fuehrt Enter zur Auswahl");

  // Geschafft: die ersten beiden und das letzte. Offen dazu das dritte (sein Vorgaenger ist geschafft).
  const offenSoll = new Set([erstes.name, zweites.name, LEVEL_LISTE[2]?.name, letztes.name]).size;
  pruefe(await neuLaden(`w.tafeln.filter((t) => t.offen).length === ${offenSoll}`), `nach dem Neuladen ist alles noch da: ${offenSoll} Level offen`);
  const plaetze = (i) => `w.tafeln[${i}].teile.filter((o) => o.name?.startsWith("medaille-")).map((o) => o.name.slice(9)).join()`;
  pruefe(await bis("medaillen", `${plaetze(0)} === "bronze,silber,leer,leer" && ${plaetze(1)} === "bronze,silber,gold,platin"
      && ${plaetze(saison)} === "leer,leer,leer,leer"`),
    "die Kacheln zeigen die Medaillenplaetze: Silber heisst zwei farbig und zwei hohl, Platin alle vier; die Koop-Kachel vier hohle");
  await foto("4-alles");

  // ZUSAMMEN GESCHAFFT (ADR 0078): ein eigener Teil im Profil. Im ersten Level allein Silber, zu zweit Platin;
  // im Koop-Level zu zweit Gold. So stuende es nach zwei Laeufen zu zweit im Speicher.
  const koop = KOOP_LEVEL[0];
  const PROFIL_ZUSAMMEN = PROFIL_ERFOLGE.replace(`":erfolge"`, `":zusammen"`);
  const zusammen = { version: 1, level: { [erstes.name]: { rang: "platin", baelle: erstes.daten.BAELLE.length, zeit: 95.5 },
    ...(koop ? { [koop.name]: { rang: "gold", baelle: 3, zeit: 140.2 } } : {}) }, geaendert: 1 };
  await werten(`localStorage.setItem(${PROFIL_ZUSAMMEN}, ${jsWert(JSON.stringify(zusammen))})`);
  await neuLaden();
  const unten = (i) => `w.tafeln[${i}].teile.filter((o) => o.type === "Text").at(-1).text`;
  pruefe(await bis("zusammen-saison", `${plaetze(0)} === "bronze,silber,gold-zusammen,platin-zusammen"`),
    "allein Silber, zu zweit Platin: Gold und Platin sind farbig (ihre Punkte sind geholt) und tragen das Schild „2“");
  pruefe(await werten(`(() => { const w = messhaken.scene.getScene("auswahl"); return ${unten(0)}; })()`).then((t) => t.startsWith("Silber")),
    "unten auf der Kachel steht weiter das Ergebnis allein (Silber)");
  if (koop) {
    pruefe(await bis("zusammen-koop", `${plaetze(saison)} === "bronze,silber,gold,leer"`),
      `die Koop-Kachel „${koop.titel}“ zeigt ihre Medaillen: Gold heisst drei farbig, ohne Schild`);
    // Zu zweit ist sie offen und sagt, was geschafft ist.
    await werten(`void messhaken.scene.getScene("auswahl").scene.restart({ spieler: 2 })`);
    await bis("zu-zweit", `w.spieler === 2 && w.tafeln[${saison}]?.offen`);
    await werten(`messhaken.scene.getScene("auswahl").waehlen(${saison})`);
    pruefe(await bis("koop-ergebnis", `w.abschnitt === 1 && ${unten(saison)}.startsWith("Gold · 3 / ")`),
      `zu zweit: die Koop-Kachel ist offen und zeigt „Gold · 3 / …“`);
    await new Promise((r) => setTimeout(r, 200)); await foto("6-zusammen-koop");
    await werten(`messhaken.scene.getScene("auswahl").waehlen(0)`);
    await new Promise((r) => setTimeout(r, 200)); await foto("6-zusammen-saison");
    // DIE KOOP-REIHE (ADR 0091): Das zweite Koop-Level ist offen, weil das erste zusammen geschafft ist ...
    const koop2 = KOOP_LEVEL[1];
    if (koop2) {
      pruefe(await bis("koop2-offen", `w.tafeln[${saison + 1}]?.offen && ${unten(saison + 1)} === "noch nicht geschafft"`),
        `zu zweit: „${koop.titel}“ zusammen geschafft, also ist „${koop2.titel}“ offen`);
      // ... und zu, solange das erste nicht geschafft ist. Die Saison bleibt davon unberuehrt.
      // Die Ablage liest den Speicher beim Laden: darum neu laden, dann zu zweit.
      await werten(`localStorage.setItem(${PROFIL_ZUSAMMEN}, ${jsWert(JSON.stringify({ ...zusammen, level: { [erstes.name]: zusammen.level[erstes.name] } }))})`);
      await neuLaden();
      await werten(`void messhaken.scene.getScene("auswahl").scene.restart({ spieler: 2 })`);
      await bis("zu-zweit-neu", `w.spieler === 2 && w.tafeln.length > ${saison + 1}`);
      await werten(`messhaken.scene.getScene("auswahl").waehlen(${saison + 1})`);
      pruefe(await bis("koop2-zu", `w.tafeln[${saison}].offen && !w.tafeln[${saison + 1}].offen
          && ${unten(saison + 1)} === "Erst „${koop.titel}“ zusammen schaffen" && w.hinweis.text === "Dieses Level ist noch zu."`),
        `ohne „${koop.titel}“ ist „${koop2.titel}“ zu und sagt „Erst „${koop.titel}“ zusammen schaffen“`);
      await new Promise((r) => setTimeout(r, 200)); await foto("6b-koop-reihe-zu");
      // Zurueck aufs erste Level: Die Auswahl merkt sich die letzte Wahl, und die Pruefungen danach
      // erwarten die Saison vorn.
      await werten(`messhaken.scene.getScene("auswahl").waehlen(0)`);
      await werten(`localStorage.setItem(${PROFIL_ZUSAMMEN}, ${jsWert(JSON.stringify(zusammen))})`);
    }
  }
  // Zu zweit Geschafftes oeffnet das naechste Level wie allein (ADR 0083); die Medaillen allein bleiben, wie sie sind.
  await werten(`localStorage.setItem(${PROFIL_ZUSAMMEN}, ${jsWert(JSON.stringify({ ...zusammen, level: { ...zusammen.level, [LEVEL_LISTE[2]?.name ?? "x"]: { rang: "gold", baelle: 1, zeit: 9 } } }))})`);
  const offenZuZweit = new Set([...[erstes.name, zweites.name, LEVEL_LISTE[2]?.name, letztes.name], LEVEL_LISTE[3]?.name]).size;
  pruefe(await neuLaden(`w.tafeln.filter((t) => t.offen).length === ${offenZuZweit} && w.tafeln[3].offen && ${plaetze(2)} === "bronze-zusammen,silber-zusammen,gold-zusammen,leer"`),
    `zu zweit Geschafftes oeffnet das naechste Level (${offenZuZweit} offen statt ${offenSoll}) und zeigt seine Medaillen mit Schild`);
  pruefe(await werten(`(() => { const w = messhaken.scene.getScene("auswahl"); return ${unten(3)}; })()`).then((t) => t === "noch nicht geschafft"),
    `„${LEVEL_LISTE[3]?.titel}“ ist offen und noch nicht geschafft`);
  await foto("7-zusammen-offen");
  await werten(`localStorage.removeItem(${PROFIL_ZUSAMMEN})`);

  // Blaettern mit 14 Leveln: Attrappen nur im Speicher dieser Seite, ein Neuladen raeumt sie ab.
  // Die Seite gilt dafuer als Touch-Geraet (wie in fanshop-laden-pruefen.mjs): Sonst hoert Phaser keine Finger.
  // Die Liste muss DIESELBE Instanz sein, die das Spiel benutzt. Hat der Spielserver eine Leveldatei
  // nach dem Start neu geladen, holt das Spiel "/logik/level-liste.ts?t=..." - ein blosses
  // import("/logik/level-liste.ts") bekaeme eine zweite, leere Liste daneben, die Attrappen kaemen nie an,
  // und das Blaettern war rot (lokal nach Aenderungen am Level, in der CI mit frischem Server gruen).
  cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await neuLaden();
  await werten(`(async () => { const m = await import(performance.getEntriesByType("resource").map((e) => e.name)
      .find((n) => n.includes("/logik/level-liste.ts")) ?? "/logik/level-liste.ts");
    for (let i = m.LEVEL_LISTE.length; i < 14; i++) m.LEVEL_LISTE.push({ ...m.LEVEL_LISTE[0], name: "attrappe-" + (i + 1), titel: "Attrappe " + (i + 1) }); })()`);
  await werten(`void messhaken.scene.getScene("auswahl").scene.restart({})`);
  const SEITE = (s, von, bis) => `w.seite === ${s} && w.tafeln.filter((t) => t.rahmen.visible).map((t) => w.tafeln.indexOf(t)).join() === "${Array.from({ length: bis - von + 1 }, (_, i) => von + i).join()}"`;
  pruefe(await bis("14", `w.tafeln.length === ${14 + KOOP_LEVEL.length} && w.raster[0].raster.seiten === 2 && w.punkte.length === 2 && g.device.input.touch && ${SEITE(0, 0, 6)} && ${IM_BILD}`),
    "mit 14 Leveln (die Seite gilt als Touch-Geraet): zwei Seiten zu 7, darunter zwei Punkte, alles im Bild");
  await werten(`messhaken.scene.getScene("auswahl").waehlen(6)`);
  await druck("ArrowRight");
  pruefe(await bis("umgeblaettert", `w.wahl === 7 && ${SEITE(1, 7, 13)} && w.pfeile.zurueck[0].visible && !w.pfeile.vor[0].visible && ${BAND_FREI}`),
    "Pfeil rechts auf der letzten Kachel der Seite blaettert um");
  await druck("ArrowLeft");
  pruefe(await bis("zurueckgeblaettert", `w.wahl === 6 && ${SEITE(0, 0, 6)}`), "Pfeil links blaettert zurueck");
  const vor = await ort(`w.pfeile.vor[0]`);
  await klick(vor.x, vor.y);
  pruefe(await bis("klick-vor", SEITE(1, 7, 13)), "Mausklick auf den Pfeil rechts blaettert um");
  await druck("PageUp");
  pruefe(await bis("bild-auf", SEITE(0, 0, 6)), "Bild auf blaettert zurueck");
  await tippen(vor.x, vor.y);
  pruefe(await bis("finger-vor", SEITE(1, 7, 13)), "ein Fingertipp auf den Pfeil blaettert um");
  const zurueckPfeil = await ort(`w.pfeile.zurueck[0]`);
  await tippen(zurueckPfeil.x, zurueckPfeil.y);
  pruefe(await bis("finger-zurueck", SEITE(0, 0, 6)), "und einer auf den Pfeil links zurueck");
  const kachel = await ort(`w.tafeln[0].rahmen`);
  await tippen(kachel.x, kachel.y);
  pruefe(await bis("finger-kachel", `g.scene.isActive("probe") && s.levelName === ${jsWert(erstes.name)}`), `ein Fingertipp auf eine Kachel startet „${erstes.titel}“`);

  // Die Pause mit dem Finger (ADR 0069): ☰ oben rechts haelt an, statt den Lauf wegzuwerfen.
  const PAUSE = `g.scene.isActive("pause") && g.scene.isPaused("probe")`;
  const pausenKnopf = async (name) => { const p = await werten(`(() => { const k = messhaken.scene.getScene("pause").knoepfe.find((k) => k.name === ${jsWert(name)});
    return { x: k.x + (messhaken.scale.width - 1280) / 2, y: k.y }; })()`); await tippen(p.x, p.y); };
  const menueKnopf = async () => { const b = await werten(`messhaken.scale.width`); await tippen(b - 46, 46); };
  await bis("laeuft", `s.uhr > 0.5`);
  await menueKnopf();
  pruefe(await bis("finger-pause", PAUSE), "ein Fingertipp auf ☰ haelt das Level an und zeigt die Pause");
  await foto("5-pause-finger");
  await pausenKnopf("weiter");
  pruefe(await bis("finger-weiter", `g.scene.isActive("probe") && !g.scene.isActive("pause")`), "ein Fingertipp auf „Weiter“ spielt weiter");

  /*
   * KEIN HAENGENDER SPRUNG. Ein Kind hielt den Sprungknopf, das Tablet ging kurz aus und wieder
   * an - danach sprang der Wolf ohne Ende: Das Loslassen kam nie an, Phasers Zeiger blieb unten.
   * Nachgestellt: Finger auf den Sprungknopf (bleibt fuer Chrome liegen, wie ein verlorenes
   * touchend), die Seite gilt als verborgen, dann wieder sichtbar, „Weiter“ mit Enter.
   */
  const sprungKnopf = await werten(`(() => { const s = messhaken.scene.getScene("probe"), r = messhaken.canvas.getBoundingClientRect();
    const k = s.touchKnoepfe.knoepfe.find((k) => k.was === "springen");
    return { x: r.left + k.x * r.width / messhaken.scale.width, y: r.top + k.y * r.height / messhaken.scale.height }; })()`);
  const verbergen = (weg) => werten(`(() => {
    if (${weg}) { Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); }
    else { delete document.hidden; delete document.visibilityState; }
    document.dispatchEvent(new Event("visibilitychange")); })()`);
  const SPRUNG_GEDRUECKT = `s.touch.lesen().springen`;
  /** Ueber gut eine Sekunde: steigt der Wolf irgendwann (springt er)? */
  const steigt = async () => {
    let hoch = false;
    for (let i = 0; i < 24; i++) { hoch ||= await werten(`messhaken.scene.getScene("probe").wolf.body.velocity.y < -50`); await new Promise((r) => setTimeout(r, 50)); }
    return hoch;
  };
  await werten(`void (globalThis.zeigerUnten = new Set(), addEventListener("pointerdown", (e) => zeigerUnten.add(e.pointerId), true),
    addEventListener("pointerup", (e) => zeigerUnten.delete(e.pointerId), true))`);
  // Erst das Gegenteil: Ein echter Finger bleibt gedrueckt, auch wenn ein zweiter kommt und geht.
  const rechtsKnopf = await werten(`(() => { const s = messhaken.scene.getScene("probe"), r = messhaken.canvas.getBoundingClientRect();
    const k = s.touchKnoepfe.knoepfe.find((k) => k.was === "rechts");
    return { x: r.left + k.x * r.width / messhaken.scale.width, y: r.top + k.y * r.height / messhaken.scale.height }; })()`);
  const rechtsFinger = { x: rechtsKnopf.x, y: rechtsKnopf.y, id: 5 };
  cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [rechtsFinger] });
  await new Promise((r) => setTimeout(r, 700));
  const sprungFinger = { x: sprungKnopf.x, y: sprungKnopf.y, id: 6 };
  cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [rechtsFinger, sprungFinger] });
  const beide = await bis("zwei-finger", `s.touch.lesen().rechts && ${SPRUNG_GEDRUECKT}`);
  // touchEnd mit Punkten hebt genau diese hoch, die anderen bleiben liegen.
  cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [sprungFinger] });
  await new Promise((r) => setTimeout(r, 300));
  pruefe(beide && await werten(`(() => { const t = messhaken.scene.getScene("probe").touch.lesen(); return t.rechts && !t.springen; })()`),
    "zwei Finger: ▶ gehalten, ⬆ dazu und wieder weg - ▶ bleibt gedrueckt");
  cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await new Promise((r) => setTimeout(r, 150));

  // Ein Sprung je Druck (ADR 0082): Der Finger bleibt 1,6 s liegen, laenger als ein Sprung samt Landung.
  // Erst am Boden anfangen - vom Sprung eben ist er vielleicht noch in der Luft.
  await bis("am-boden", `s.wolf.body.blocked.down`, 3000);
  await new Promise((r) => setTimeout(r, 300));
  await werten(`(() => { const s = messhaken.scene.getScene("probe"); globalThis.__abspruenge = 0; let war = true;
    globalThis.__zaehler = setInterval(() => { const b = s.wolf.body, unten = b.blocked.down || b.touching.down;
      if (war && !unten && b.velocity.y < 0) __abspruenge++; war = unten; }, 4); })()`);
  cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: sprungKnopf.x, y: sprungKnopf.y, id: 2 }] });
  await new Promise((r) => setTimeout(r, 1600));
  pruefe(await bis("sprung-gehalten", SPRUNG_GEDRUECKT), "ein gehaltener Finger auf ⬆ drueckt Springen, auch nach einer Weile");
  const abspruenge = await werten(`(clearInterval(__zaehler), __abspruenge)`);
  pruefe(abspruenge === 1, `und springt dabei genau einmal, nach der Landung nicht von selbst weiter (${abspruenge})`);
  await verbergen(true);
  pruefe(await bis("verborgen-pause", PAUSE), "verborgen (Bildschirm aus): die Pause geht auf");
  await verbergen(false);
  // Mit der Maus, nicht mit Enter: Eine Taste blendet die Knoepfe aus und liesse sie dabei los.
  // Ein zweiter Finger ginge auch nicht - Chrome nimmt dafuer den liegenden zuerst hoch.
  const weiterOrt = await werten(`(() => { const k = messhaken.scene.getScene("pause").knoepfe.find((k) => k.name === "weiter");
    return { x: k.x + (messhaken.scale.width - 1280) / 2, y: k.y }; })()`);
  await klick(weiterOrt.x, weiterOrt.y);
  pruefe(await bis("verborgen-weiter", `g.scene.isActive("probe") && !g.scene.isActive("pause")`), "wieder sichtbar, „Weiter“: es geht weiter");
  pruefe(!(await bis("haengt", SPRUNG_GEDRUECKT, 600)) && !(await steigt()),
    "danach haengt der Sprung nicht: ⬆ ist los, und der Wolf springt nicht von selbst");
  await foto("5b-nach-verborgen");
  cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await new Promise((r) => setTimeout(r, 150));

  // Nimmt der Browser den Finger fuer eine Geste weg, meldet er pointercancel; mancher nur das.
  // Ebenso lostpointercapture, solange der Finger noch als unten gilt. Beides heisst: los.
  for (const art of ["pointercancel", "lostpointercapture"]) {
    cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: sprungKnopf.x, y: sprungKnopf.y, id: 3 }] });
    const unten = await bis(`${art}-gehalten`, SPRUNG_GEDRUECKT);
    await werten(`(() => { const id = [...zeigerUnten].at(-1) ?? 1;
      messhaken.canvas.dispatchEvent(new PointerEvent(${jsWert(art)}, { pointerId: id, pointerType: "touch", bubbles: true })); })()`);
    pruefe(unten && await bis(`${art}-los`, `!${SPRUNG_GEDRUECKT}`, 600), `${art} laesst ⬆ los`);
    cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await new Promise((r) => setTimeout(r, 150));
  }
  // Die Tastatur ebenso: Leertaste unten, das Fenster verliert den Fokus - das keyup kaeme nie.
  const leer = { code: "Space", key: " ", windowsVirtualKeyCode: 32 };
  cdp("Input.dispatchKeyEvent", { type: "keyDown", ...leer });
  const leerUnten = await bis("leertaste", `s.spieler[0].lesen().springen`);
  await werten(`void dispatchEvent(new Event("blur"))`);
  pruefe(leerUnten && await bis("leertaste-los", `!s.spieler[0].lesen().springen`, 600), "Fenster ohne Fokus: die gehaltene Leertaste ist los");
  cdp("Input.dispatchKeyEvent", { type: "keyUp", ...leer });
  await new Promise((r) => setTimeout(r, 100));
  await menueKnopf();
  await bis("finger-pause-2", PAUSE);
  await pausenKnopf("levels");
  pruefe(await bis("finger-levels", `g.scene.isActive("auswahl") && !g.scene.isActive("probe") && !g.scene.isActive("pause")`),
    "☰, dann „Zu den Leveln“: zur Levelauswahl");

  const neuer = '{"version":99,"level":{"x":1}}';
  await werten(`localStorage.setItem(${PROFIL_ERFOLGE}, ${jsWert(neuer)})`);
  await neuLaden();
  await druck("Enter"); await bis("drin", `g.scene.isActive("probe") && s.uhr > 0.2`); await insTor(silber, torBaelle); await bis("tor", `s.geschafft`);
  pruefe(await werten(`localStorage.getItem(${PROFIL_ERFOLGE})`) === neuer, "Speicher einer neueren Fassung bleibt auch nach einem Sieg unberuehrt");
} finally { await schliessen(); }
console.log(rot ? `ROT: ${rot}` : "GRUEN: Auswahl und Fortschritt stimmen.");
process.exit(rot ? 1 : 0);
