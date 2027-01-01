#!/usr/bin/env node
/**
 * JEDER PROFIL-WOLF IN SEINEM LOOK, AUCH AUSSERHALB DER LEVEL (ADR 0100).
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5216/ node werkzeug/eigener-wolf-pruefen.mjs [--port 9924] [--fotos <ordner>]
 *
 * Zwei erfundene Profile: A mit gruenem Trikot und Kappe, B mit braunem Fell, gelbem
 * Trikot, Muetze und gruenen Augen (werkzeug/look-profile.mjs). Geprueft wird ueber den
 * Messhaken, welche Textur jedes Wolfsbild hat, und in den Bildpunkten dieser Textur,
 * ob der Look wirklich drin ist:
 *
 *   1. „Wer spielt?“: jede Profilkarte im Look IHRES Profils; erst nach dem ersten Bild
 *      geladen, nie ein halb gerechneter Look (die Kappe ist in der Textur).
 *   2. Startbildschirm: stehender Wolf, Profilschild und „Los!“ im Look von A, die
 *      Fanshop-Kachel bleibt der ausgelieferte Wolf mit Kappe.
 *   3. Zu zweit: Spieler 2 waehlt B; Levelauswahl, Kachel „Zu zweit“, „Hier am Gerät“ und
 *      die Frage in der Pause zeigen A und B; „Ohne Profil“ zeigt den ausgelieferten Wolf.
 *   4. Profilwechsel: sofort im neuen Look, die alte Textur ist frei.
 *   5. Nach dem Fanshop mit neuem Look: das Menue zeigt ihn gleich, ohne Nachladen.
 *   6. Ohne Profil und ohne Artikel: der Atlas selbst, keine eigene Textur.
 *   7. Bestenliste: vor jedem Namen der Wolf im Look seines Laufs, unbekannte Kennungen
 *      fallen weg, der Gast im ausgelieferten, gleiche Looks teilen sich eine Textur.
 *
 * Mit --fotos: Menue, Wer spielt?, Zu zweit, Pause, Quiz-Ende und Bestenliste je in
 * 1280 x 800 und 844 x 390. Exit 0 gruen, 1 rot.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { LOOK_BRAUN, LOOK_GRUEN, profileMitLook, speicherSetzen, standMit } from "./look-profile.mjs";
import { alsText } from "../src/logik/fanshop.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9924)), FOTOS = arg("--fotos", null);
let rot = 0, gruen = 0;
const pruefe = (ok, text) => { if (ok) gruen++; else rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
if (FOTOS) mkdirSync(FOTOS, { recursive: true });

const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
let nr = 7e6; const warte = new Map();
ws.addEventListener("message", (e) => { const n = JSON.parse(e.data); if (warte.has(n.id)) { warte.get(n.id)(n); warte.delete(n.id); } });
const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; warte.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const bis = async (ausdruck, frist = 6000) => {
  const ende = Date.now() + frist;
  while (Date.now() < ende) { if (await werten(`(() => { const g = globalThis.messhaken; return !!(${ausdruck}); })()`).catch(() => false)) return true; await schlaf(60); }
  return false;
};
const MOD = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/${datei}.ts")) ?? "/${datei}.ts")`;
const M = `g.scene.getScene("menue")`;
const m = (js) => werten(`(() => { const g = globalThis.messhaken, s = ${M}; return ${js}; })()`);
const groesse = async (b, h) => cdp("Emulation.setDeviceMetricsOverride", b === 1280 ? { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }
  : { width: 844, height: 390, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } });
/** Ein Bild in beiden Groessen; danach wieder 1280 x 800. */
const fotos = async (name) => {
  if (!FOTOS) return;
  for (const [b, h] of [[1280, 800], [844, 390]]) {
    await groesse(b, h); await schlaf(700);
    const r = await cdp("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(FOTOS, `${name}-${b}x${h}.png`), Buffer.from(r.result.data, "base64"));
  }
  await groesse(1280, 800); await schlaf(300);
};
/** In der Seite: Bildpunkte eines Bildes einer Textur zaehlen - gruenes Trikot, gelbes Trikot, braunes Fell, Kappe (rot, oben). */
const FARBEN = `(szene, key, frame = "idle-00") => {
  const t = szene.textures.get(key), fr = t.get(frame), src = t.getSourceImage();
  const c = document.createElement("canvas"); c.width = fr.cutWidth; c.height = fr.cutHeight;
  const x = c.getContext("2d"); x.drawImage(src, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, 0, 0, fr.cutWidth, fr.cutHeight);
  const d = x.getImageData(0, 0, c.width, c.height).data; const n = { gruen: 0, gelb: 0, braun: 0, rotOben: 0 };
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const [r, gg, b] = [d[i], d[i + 1], d[i + 2]], y = Math.floor(i / 4 / c.width);
    if (gg > r + 40 && gg > b + 20) n.gruen++;
    if (r > 180 && gg > 140 && b < 90) n.gelb++;
    if (r > gg + 25 && gg > b + 10 && r < 200 && r > 90) n.braun++;
    if (y < c.height * 0.3 && r > 150 && gg < 60 && b < 60) n.rotOben++; }
  return n; }`;
const farben = (szeneKey, key, frame) => werten(`(() => { const g = globalThis.messhaken; return (${FARBEN})(g.scene.getScene(${jsWert(szeneKey)}), ${jsWert(key)}, ${jsWert(frame ?? "idle-00")}); })()`);
const texturVon = (szeneKey, name) => werten(`(() => { const g = globalThis.messhaken, s = g.scene.getScene(${jsWert(szeneKey)});
  const f = (l) => { for (const o of l) { if (o.name === ${jsWert(name)}) return o; if (o.list) { const x = f(o.list); if (x) return x; } } return null; };
  return f(s.children.list)?.texture.key ?? null; })()`);
const lookName = (look, bilder = ["idle-00", "jubel-06", "rennen-03"]) => werten(`Promise.all([${MOD("spiel/wolf-look")}, ${MOD("logik/look-teilen")}, ${MOD("logik/fanshop-katalog")}])
  .then(([w, t, k]) => w.lookTexturName(t.lookAusKennungen(${jsWert(Object.values(look))}, k.KATALOG), ${jsWert(bilder)}, "wolf-titel"))`);

try {
  // --- 1. Wer spielt? -----------------------------------------------------------------------
  console.log("1. „Wer spielt?“: jede Karte im Look ihres Profils");
  const { speicher, profile: [A, B] } = profileMitLook([LOOK_GRUEN, LOOK_BRAUN]);
  await werten(speicherSetzen(speicher));
  await werten("location.reload()").catch(() => {});
  await schlaf(800);
  pruefe(await bis(`g.scene.isActive("menue") && ${M}.seite === "profile"`, 20000), "zwei Profile: das Menue beginnt mit „Wer spielt?“");
  const nameA = await lookName(LOOK_GRUEN), nameB = await lookName(LOOK_BRAUN);
  pruefe(await bis(`${M}.woelfe.fertig()`, 8000), "nach dem Nachladen tragen alle Woelfe ihren Look");
  const marken = await werten(`["menue-erstes-bild", "menue-look"].map((n) => performance.getEntriesByName(n)[0]?.startTime ?? null)`);
  pruefe(marken[0] !== null && marken[1] !== null && marken[1] >= marken[0],
    `erst das erste Bild (${marken[0]?.toFixed(0)} ms), dann die Looks (${marken[1]?.toFixed(0)} ms)`);
  const karteA = await texturVon("menue", `profil-wolf-${A.id}`), karteB = await texturVon("menue", `profil-wolf-${B.id}`);
  pruefe(karteA === nameA && karteB === nameB && nameA !== nameB, `Karte A traegt ${karteA}, Karte B ${karteB} - je ihr eigener Look`);
  const fa = await farben("menue", nameA), fb = await farben("menue", nameB);
  pruefe(fa.gruen > 300 && fb.gruen < 100, `A hat ein gruenes Trikot (${fa.gruen} gruene Bildpunkte, B ${fb.gruen})`);
  pruefe(fb.braun > 3 * (fa.braun + 50) && fb.gelb > 300 && fa.gelb < 50, `B hat braunes Fell (${fb.braun} gegen ${fa.braun}) und ein gelbes Trikot (${fb.gelb})`);
  pruefe(fa.rotOben > 150, `die Kappe von A ist mitgerechnet (${fa.rotOben} rote Bildpunkte oben) - kein halber Look`);
  await fotos("wer-spielt");

  // --- 2. Startbildschirm --------------------------------------------------------------------
  console.log("2. Startbildschirm: der eigene Wolf");
  await m(`s.knoepfe.find((k) => k.name === "profil-${A.id}").tun()`);
  pruefe(await bis(`${M}.seite === "start"`), "A gewaehlt: Startbildschirm");
  pruefe(await m(`s.standWolf.texture.key`) === nameA, "der stehende Wolf unten links traegt den Look von A");
  pruefe(await texturVon("menue", `profil-wolf-${A.id}`) === nameA, "das Profilschild oben links auch");
  pruefe(await texturVon("menue", "kachel-wolf") === nameA && (await farben("menue", nameA, "rennen-03")).gruen > 200,
    "„Los!“ zeigt den rennenden Wolf von A (gruenes Trikot auch in diesem Bild)");
  const kappe = await werten(`(() => { const s = globalThis.messhaken.scene.getScene("menue");
    const f = (l) => l.flatMap((o) => (o.list ? f(o.list) : [o])); return f(s.children.list).filter((o) => o.texture?.key?.includes("~") && o.frame?.name === "idle-00").map((o) => o.texture.key); })()`);
  const kappenWolf = kappe.find((k) => k !== nameA);
  pruefe(!!kappenWolf && (await farben("menue", kappenWolf)).gruen < 50, `die Fanshop-Kachel bleibt Werbung: der ausgelieferte Wolf mit Kappe (${kappenWolf})`);
  await fotos("menue");

  // --- 3. Zu zweit ---------------------------------------------------------------------------
  console.log("3. Zu zweit: Spieler 1 und Spieler 2 je im eigenen Look");
  pruefe(await texturVon("menue", "kachel-wolf-1") === nameA && await texturVon("menue", "kachel-wolf-2") === "wolf-titel",
    "Kachel „Zu zweit“ ohne gewaehlten Spieler 2: A und daneben der ausgelieferte Wolf");
  await m(`s.zeigen("spieler2")`);
  pruefe(await texturVon("menue", `profil-wolf-${B.id}`) === nameB, "„Wer ist Spieler 2?“: die Karte von B in seinem Look");
  await m(`s.knoepfe.find((k) => k.name === "profil-${B.id}").tun()`);
  pruefe(await bis(`g.scene.isActive("auswahl")`), "B ist Spieler 2: Levelauswahl zu zweit");
  await bis(`g.scene.getScene("auswahl").woelfe.fertig()`, 3000);
  pruefe(await texturVon("auswahl", "buehne-wolf-1") === nameA && await texturVon("auswahl", "buehne-wolf-2") === nameB,
    "auf der Buehne der Auswahl: A links, B rechts");
  // Ein Level zu zweit, darin die Frage der Pause.
  await werten(`globalThis.messhaken.scene.getScene("auswahl").scene.start("probe", { level: "probe", spieler: 2 })`);
  pruefe(await bis(`g.scene.getScene("probe")?.woelfe?.length === 2 && g.scene.isActive("probe") && g.scene.getScene("probe").uhr > 0.2`, 20000), "Level zu zweit laeuft");
  await werten(`globalThis.messhaken.scene.getScene("probe").pauseOeffnen("nochmal")`);
  pruefe(await bis(`g.scene.isActive("pause") && g.scene.getScene("pause").frage`), "Pause mit der Frage zu zweit");
  const imLevel = await werten(`globalThis.messhaken.scene.getScene("probe").woelfe.map((z) => z.aussehen.textur)`);
  const inFrage = [await texturVon("pause", "frage-wolf-0"), await texturVon("pause", "frage-wolf-1")];
  pruefe(inFrage[0] === imLevel[0] && inFrage[1] === imLevel[1] && imLevel[0] !== imLevel[1] && imLevel.every((t) => t.startsWith("wolf~")),
    `die Frage zeigt beide Woelfe in ihrem Look aus dem Level (${inFrage.join(", ")})`);
  await fotos("pause-zu-zweit");
  await werten(`(() => { const g = globalThis.messhaken; g.scene.stop("pause"); g.scene.stop("probe"); g.scene.start("menue"); })()`);
  pruefe(await bis(`g.scene.isActive("menue") && ${M}.seite === "start"`, 10000), "zurueck im Menue");
  pruefe(await bis(`${M}.woelfe.fertig()`, 3000) && await texturVon("menue", "kachel-wolf-1") === nameA && await texturVon("menue", "kachel-wolf-2") === nameB,
    "Kachel „Zu zweit“: A und B (zuletzt gewaehlter Spieler 2)");
  await m(`s.zeigen("zuzweit")`);
  await bis(`${M}.woelfe.fertig()`, 3000);
  pruefe(await texturVon("menue", "geraet-wolf-1") === nameA && await texturVon("menue", "geraet-wolf-2") === nameB, "„Hier am Gerät“: A und B");
  await fotos("zu-zweit");
  await werten(`${MOD("spiel/profil-ablage")}.then((p) => p.mitspielerSetzen(null))`);
  await m(`s.zeigen("start")`);
  pruefe(await texturVon("menue", "kachel-wolf-2") === "wolf-titel", "Spieler 2 „Ohne Profil“: der zweite Wolf ist der ausgelieferte");

  // --- 4. Profilwechsel ----------------------------------------------------------------------
  console.log("4. Profilwechsel: sofort der neue Look");
  await m(`s.zeigen("profile")`);
  const gleich = await m(`(() => { s.knoepfe.find((k) => k.name === "profil-${B.id}").tun(); return [s.seite, s.standWolf.texture.key]; })()`);
  pruefe(gleich[0] === "start" && gleich[1] === nameB, `im selben Bild wie der Wechsel steht B unten links (${gleich[1]})`);
  pruefe(await texturVon("menue", `profil-wolf-${B.id}`) === nameB && await texturVon("menue", "kachel-wolf") === nameB, "Schild und „Los!“ zeigen B");
  await schlaf(400);   // der Geist des alten Looks blendet noch aus
  const frei = !(await werten(`globalThis.messhaken.textures.exists(${jsWert(nameA)})`));
  pruefe(frei, "die Textur von A ist wieder frei (aufgeraeumt)");
  if (!frei) console.log("    noch in Gebrauch:", await werten(`(() => { const g = globalThis.messhaken; const f = (l) => l.flatMap((o) => (o.list ? f(o.list) : [o]));
    return g.scene.getScenes(true).flatMap((sz) => f(sz.children.list).filter((o) => o.texture?.key === ${jsWert(nameA)}).map((o) => sz.sys.settings.key + ":" + (o.name || o.type))); })()`),
    await m(`s.woelfe.eintraege.map((e) => (e.bild.name || "?") + "=" + e.name + "/" + e.bild.active)`));

  // --- 5. Nach dem Fanshop -------------------------------------------------------------------
  console.log("5. Nach dem Fanshop: der neue Look gleich");
  const NEU = { ...LOOK_BRAUN, fellmuster: "muster-flecken", kopf: "kappe" };
  await werten(`Promise.all([${MOD("spiel/fanshop-ablage")}, ${MOD("logik/fanshop")}]).then(([f, l]) => f.fanshopMerken(l.lesen(${jsWert(alsText(standMit(NEU), Date.now()))})))`);
  await m(`s.scene.start("fanshop")`);
  pruefe(await bis(`g.scene.isActive("fanshop") && g.scene.getScene("fanshop").sys.isActive()`, 20000), "Fanshop offen");
  await schlaf(500);
  await werten(`globalThis.messhaken.scene.getScene("fanshop").scene.start("menue", { auf: "fanshop" })`);
  pruefe(await bis(`g.scene.isActive("menue") && ${M}.seite === "start"`, 10000), "zurueck im Menue");
  const nameNeu = await lookName(NEU);
  pruefe(await m(`s.standWolf.texture.key`) === nameNeu && nameNeu !== nameB, `gleich im ersten Bild: der neue Look (${nameNeu}), ohne Nachladen`);
  pruefe((await farben("menue", nameNeu)).rotOben > 150, "mit der neuen Kappe");

  // --- 6. Ohne Profil, ohne Artikel ----------------------------------------------------------
  console.log("6. Ohne Artikel: der Atlas selbst");
  const ohne = profileMitLook([null]);
  await werten(speicherSetzen(ohne.speicher));
  await werten("location.reload()").catch(() => {});
  await schlaf(800);
  pruefe(await bis(`g.scene.isActive("menue") && ${M}.seite === "start"`, 20000), "Profil ohne Fanshop-Artikel: Startbildschirm");
  await schlaf(800);
  const eigene = await werten(`globalThis.messhaken.textures.getTextureKeys().filter((k) => k.startsWith("wolf~"))`);
  pruefe(await m(`s.standWolf.texture.key`) === "wolf-titel" && await texturVon("menue", "kachel-wolf") === "wolf-titel",
    "stehender Wolf und „Los!“ aus wolf-titel");
  const werbung = await werten(`${MOD("spiel/wolf-look")}.then((w) => w.lookTexturName({ aufsaetze: ["kappe"] }, ["idle-00"], "wolf-titel"))`);
  pruefe(eigene.every((k) => k === werbung), `keine Textur fuer einen Profil-Wolf - nur die Werbung mit Kappe (${eigene.join(", ") || "keine"})`);

  // --- 7. Bestenliste ------------------------------------------------------------------------
  console.log("7. Bestenliste: die Woelfe der anderen im Look ihres Laufs");
  // Die Liste gibt es nur in einem Bau mit Dienst (VITE_BESTENLISTE); sonst haengt die Pruefung die Szene
  // selbst an. Gezeigt wird eine feste Liste, so wie sie vom Dienst kaeme - den Weg dorthin prueft dienst-pruefen.
  await werten(`(async () => { const g = globalThis.messhaken; if (!g.scene.getScene("bestenliste")) {
    const { SzeneBestenliste } = await ${MOD("spiel/szene-bestenliste")}; g.scene.add("bestenliste", new SzeneBestenliste()); }
    g.scene.getScene("menue").scene.start("bestenliste", {}); return true; })()`);
  pruefe(await bis(`g.scene.isActive("bestenliste") && g.scene.getScene("bestenliste").zustand !== "laden"`, 10000), "Bestenliste offen");
  const zeile = (platz, name, look, extra = {}) => ({ platz, name, rang: "gold", baelle: 30 - platz, zeitMs: 60000 + platz * 1000, look, ...extra });
  const allein = [zeile(1, "Flinker Wolf 7 · ab12", ["trikot-gruen", "kappe"]), zeile(2, "Mutiger Otter 3 · cd34", ["fell-braun", "trikot-gelb", "muetze", "augen-gruen"]),
    zeile(3, "Kluge Möwe 9 · ef56", ["quatsch", "trikot-gruen", "trikot-blau", "kappe"]), zeile(4, "Schlauer Igel 2 · gh78", [], { eigen: true }),
    zeile(5, "Treuer Wolf 1 · ij90", "kein Feld", { vorlaeufig: true })];
  await werten(`(() => { const s = globalThis.messhaken.scene.getScene("bestenliste"); s.kategorie = "allein";
    s.liste = { eintraege: ${jsWert(allein)}, eigen: null, gesamt: 5 }; s.zustand = "da"; s.zeigen(); })()`);
  pruefe(await bis(`g.scene.getScene("bestenliste").woelfe.fertig()`, 8000), "alle Woelfe der Liste in ihrem Look");
  const kurzA = await lookName(LOOK_GRUEN, ["idle-00"]), kurzB = await lookName(LOOK_BRAUN, ["idle-00"]);
  const tl = []; for (let i = 0; i < 5; i++) tl.push(await texturVon("bestenliste", `zeile-${i}-wolf-0`));
  pruefe(tl[0] === kurzA && tl[1] === kurzB, `Platz 1 und 2 in ihrem Look (${tl[0]}, ${tl[1]})`);
  pruefe(tl[2] === kurzA, "Platz 3: unbekannte Kennung und zweites Trikot fallen weg - derselbe Look wie Platz 1, dieselbe Textur");
  pruefe(tl[3] === "wolf-titel" && tl[4] === "wolf-titel", "ohne Look und mit kaputtem Feld: der ausgelieferte Wolf");
  pruefe((await farben("bestenliste", kurzB)).braun > 300, "die Textur von Platz 2 hat wirklich braunes Fell");
  await fotos("bestenliste-allein");
  const paare = [{ ...zeile(1, "Flinker Wolf 7 & Mutiger Otter 3", undefined), namen: ["Flinker Wolf 7", "Mutiger Otter 3"], looks: [["trikot-gruen", "kappe"], Object.values(LOOK_BRAUN)] },
    { ...zeile(2, "Kluge Möwe 9 & Gast", undefined), namen: ["Kluge Möwe 9", "Gast"], looks: [["trikot-gruen", "kappe"], []] }];
  await werten(`(() => { const s = globalThis.messhaken.scene.getScene("bestenliste"); s.kategorie = "zuzweit";
    s.liste = { eintraege: ${jsWert(paare)}, eigen: null, gesamt: 2 }; s.zustand = "da"; s.zeigen(); })()`);
  await bis(`g.scene.getScene("bestenliste").woelfe.fertig()`, 8000);
  const tp = [await texturVon("bestenliste", "zeile-0-wolf-0"), await texturVon("bestenliste", "zeile-0-wolf-1"),
    await texturVon("bestenliste", "zeile-1-wolf-0"), await texturVon("bestenliste", "zeile-1-wolf-1")];
  pruefe(tp[0] === kurzA && tp[1] === kurzB && tp[2] === kurzA && tp[3] === "wolf-titel", `zu zweit: je Name ein Wolf, der Gast im ausgelieferten (${tp.join(", ")})`);
  const texturen = await werten(`globalThis.messhaken.textures.getTextureKeys().filter((k) => k.startsWith("wolf~"))`);
  pruefe(texturen.length === 2, `gleiche Looks teilen sich eine Textur: ${texturen.length} Texturen fuer vier Woelfe`);
  await fotos("bestenliste-zuzweit");

  // --- Fotos: Quiz-Ende (dort steht kein Profil-Wolf, aber das Bild gehoert zur Abnahme) ------
  if (FOTOS) {
    await werten(speicherSetzen(speicher));
    await werten("location.reload()").catch(() => {});
    await schlaf(800);
    await bis(`g.scene.isActive("menue")`, 20000);
    await m(`(() => { s.knoepfe.find((k) => k.name === "profil-${A.id}")?.tun(); })()`);
    await werten(`globalThis.messhaken.scene.getScene("menue").scene.start("probe", { level: "probe" })`);
    await bis(`g.scene.getScene("probe")?.wolf && g.scene.isActive("probe") && g.scene.getScene("probe").uhr > 0.3`, 20000);
    await werten(`${MOD("spiel/quiz-ablage")}.then((q) => q.klasseSetzen(2))`);
    await werten(`(() => { const p = globalThis.messhaken.scene.getScene("probe"); p.scene.pause(); p.scene.launch("quiz", { laufPunkte: 120, fertig: () => {} }); })()`);
    await bis(`g.scene.isActive("quiz") && g.scene.getScene("quiz").seite === "start"`, 5000);
    await werten(`(() => { const q = globalThis.messhaken.scene.getScene("quiz"); q.knoepfe.find((k) => k.name === "los").tun(); })()`);
    await bis(`g.scene.getScene("quiz").seite === "frage"`, 3000);
    await werten(`(() => { const q = globalThis.messhaken.scene.getScene("quiz"); q.ergebnisse = [true, true, true, true]; q.nr = 4; q.naechste(); })()`);
    await bis(`g.scene.getScene("quiz").seite === "ergebnis"`, 3000);
    await fotos("quiz-ende");
  }
} catch (f) {
  rot++;
  console.log(`  ROT    Abbruch: ${f.stack ?? f.message}`);
} finally {
  schliessen();
}
console.log(`\n${gruen} gruen, ${rot} rot`);
process.exit(rot ? 1 : 0);
