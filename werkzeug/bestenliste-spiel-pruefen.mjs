#!/usr/bin/env node
/**
 * Prueft die Bestenliste IM SPIEL (ADR 0060): Mitschreiben, Ablegen,
 * Einreichen, Nachspielen, Anzeigen - mit dem echten Spiel im Browser, dem
 * Abgleich-Dienst (PGlite im Speicher) und dem Pruef-Arbeiter.
 *
 *   ABGLEICH_ZIEL=http://127.0.0.1:8798 VITE_ABGLEICH_DIENST=/api VITE_BESTENLISTE=an \
 *     (in Git Bash dazu MSYS_NO_PATHCONV=1, sonst wird aus /api ein Windows-Pfad)
 *     npm run spielen -- --port 5198 --strictPort
 *   SPIEL_URL=http://localhost:5198/ node werkzeug/bestenliste-spiel-pruefen.mjs [--port 9540] [--dienst 8798] [--fotos ordner]
 *     [--pruefseite <port>] [--arbeiter <port>]   (Chrome-Ports der Pruefseite und des Arbeiters, sonst --port + 5 und + 10)
 *
 * Der Dienst laeuft dabei im Werkzeug, auf dem Port, an den Vite /api weiterreicht.
 *
 * 1. Online aus: Kachel da, die Liste sagt, dass sie mit Online kommt, kein Netz.
 *    Der Schalter "Online" hinter der Elternschranke (ADR 0066) fuehrt nach "An" gleich in die Liste.
 * 2. Mitschreiben bitgenau: ein Stueck Spiel mit unregelmaessigen Bildlaengen und
 *    Tasten, in der Mitte 120 Bilder Pause (ADR 0069), mitten im Lauf abgegriffen
 *    und auf der Pruefseite nachgespielt - der Zustand danach muss derselbe sein.
 * 3. Ein ganzer Lauf bis durchs Tor, "von Hand" gespielt (Tasten je Bild aus dem
 *    gelernten Weg, Bildlaenge 1/60 s): Er landet in der Ablage, wird eingereicht,
 *    steht sofort vorlaeufig in der Liste (der Arbeiter ist dafuer kurz aus,
 *    ADR 0080), wird nachgespielt, eingetragen - und steht in der Liste, mit Platz.
 *    Wer allein ueber ein Level blaettert, das es nur zu zweit gibt, steht danach
 *    wieder in "Allein" und findet sich selbst.
 * 3d. Zu zweit (ADR 0086): Paar-Eintraege mit beiden Namen ("A & B", mit Gast
 *    "A & Gast"), der Eintrag mit dem eigenen Profil ist hervorgehoben.
 *    Der Wolf traegt dabei Gruen und Kappe (ADR 0100): Der Look geht mit, steht in
 *    der Liste vor dem Namen - und der Pruefer traegt den Lauf trotzdem ein.
 * 4. Profil geloescht: die Laeufe auf dem Geraet auch.
 * 5. `?level=` schreibt nichts mit.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";
import { arbeiterStarten } from "../server/pruefer/arbeiter.mjs";
import { chromiumStarten } from "../server/pruefer/chromium.mjs";
import { laufAusArchiv, LAUF } from "./bestenliste-laeufe.mjs";
import { LOOK_GRUEN, standMit } from "./look-profile.mjs";
import { alsText } from "../src/logik/fanshop.ts";

const arg = (name, vor) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : vor; };
const PORT = Number(arg("--port", 9540));
const DIENST_PORT = Number(arg("--dienst", 8798));
const PRUEFSEITE_PORT = Number(arg("--pruefseite", PORT + 5)), ARBEITER_PORT = Number(arg("--arbeiter", PORT + 10));
const FOTOS = arg("--fotos", null);
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5198/";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0, gruen = 0;
const pruefe = (ok, text) => { if (ok) gruen++; else rot++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;

const db = await pglite();
const dienst = await dienstStarten({ port: DIENST_PORT, datenbank: db, bestenliste: true });
const protokoll = [];
const arbeiterAn = () => arbeiterStarten({ datenbank: db, seite: `${SPIEL_URL}pruefen.html`, portAb: ARBEITER_PORT, ruhenMs: 300,
  melden: (t) => protokoll.push(t), gesundDatei: null });
let arbeiter = await arbeiterAn();
let browser = null, pruefseite = null;

try {
  console.log(`Bestenliste im Spiel (ADR 0060) - Dienst ${dienst.adresse}, Spiel ${SPIEL_URL}`);
  browser = await messChrome({ port: PORT, level: null });
  const { werten, ws } = browser;
  let nr = 1e6;
  const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
  const mod = (rumpf) => werten(`(async () => { const la = await ${MODUL("lauf-ablage")}, ab = await ${MODUL("abgleich-ablage")},
    pa = await ${MODUL("profil-ablage")}; ${rumpf} })()`);
  const szene = () => werten(`messhaken.scene.getScenes(true).map((s) => s.sys.settings.key)[0]`);
  const bis = async (ausdruck, frist = 20000) => {
    const ab = Date.now();
    while (Date.now() - ab < frist) {
      try { if (await mod(`return !!(${ausdruck});`)) return true; } catch { /* Seite wechselt */ }
      await schlaf(150);
    }
    return false;
  };
  const knoepfe = (key) => werten(`messhaken.scene.getScene(${jsWert(key)}).knoepfe.map((k) => k.name)`);
  async function klick(key, knopf) {
    const p = await werten(`(() => { const s = messhaken.scene.getScene(${jsWert(key)}), k = s.knoepfe.find((k) => k.name === ${jsWert(knopf)});
      if (!k) return null; const r = messhaken.canvas.getBoundingClientRect(), c = s.cameras.main;
      return { x: r.left + (k.x - c.scrollX) * r.width / messhaken.scale.width, y: r.top + k.y * r.height / messhaken.scale.height }; })()`);
    if (!p) { pruefe(false, `Knopf „${knopf}“ in ${key} fehlt (${await knoepfe(key).catch(() => "?")})`); return; }
    for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
      cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(60);
    }
    await schlaf(250);
  }
  async function taste(key, code, vk) {
    cdp("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk }); await schlaf(50);
    cdp("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk }); await schlaf(200);
  }
  async function foto(datei) {
    if (!FOTOS) return;
    await schlaf(400);
    const b = await werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
    writeFileSync(`${FOTOS}/${datei}.png`, Buffer.from(b, "base64"));
  }
  async function neuLaden() {
    await werten(`void (globalThis.alteSeite = true)`);
    cdp("Page.navigate", { url: SPIEL_URL });
    for (let i = 0; i < 150; i++) {
      await schlaf(150);
      try { if (await werten(`!globalThis.alteSeite && !!globalThis.messhaken && messhaken.scene.isActive("menue")`)) return; } catch { /* wechselt */ }
    }
    throw new Error("Spiel kam nach dem Neuladen nicht hoch");
  }

  // --- 1. Kachel, aus, Schalter ---------------------------------------------------------
  console.log("\n1. Online aus: Kachel da, Liste noch nicht eingeschaltet; Schalter hinter der Elternschranke");
  if (!(await mod(`return la.bestenlisteDa();`))) throw new Error("Der Entwicklungsserver laeuft ohne VITE_BESTENLISTE=an und VITE_ABGLEICH_DIENST.");
  const id = await mod(`return pa.profilAnlegen(pa.namensVorschlag()).id;`);
  await neuLaden();
  pruefe((await knoepfe("menue")).includes("bestenliste"), "Startseite: Kachel „Bestenliste“");
  await foto("1-start");
  await klick("menue", "bestenliste");
  pruefe(await szene() === "bestenliste", "die Kachel oeffnet die Bestenliste");
  await schlaf(300);
  pruefe(await werten(`messhaken.scene.getScene("bestenliste").zustand`) === "aus"
    && await werten(`messhaken.scene.getScene("bestenliste").ebene.list.some((o) => o.text === "Die Bestenliste ist noch nicht eingeschaltet.")`),
    "Online aus: „Die Bestenliste ist noch nicht eingeschaltet.“ - nicht „ist aus“, das las ein Kind als kaputt");
  pruefe(await werten(`messhaken.scene.getScene("bestenliste").ebene.list.some((o) => o.text === "Dafür muss ein Erwachsener „Online“ einschalten.\\nDann kommt deine Zeit in die Liste für alle Fehntjer Wölfe.")`),
    "darunter: wer dort steht, und dass ein Erwachsener sie anschaltet");
  const anfragen = await werten(`performance.getEntriesByType("resource").filter((e) => e.name.includes("/api/bestenliste")).length`);
  pruefe(anfragen === 0, "und keine Anfrage an den Dienst");
  await foto("2-aus");
  // Mit Tastatur: Pfeil runter zum Knopf „Für Erwachsene“, Enter.
  await werten(`(() => { const s = messhaken.scene.getScene("bestenliste"); s.fokus(s.knoepfe.findIndex((k) => k.name === "erwachsene")); })()`);
  await taste("Enter", "Enter", 13);
  await schlaf(400);
  pruefe(await szene() === "menue" && await werten(`messhaken.scene.getScene("menue").seite`) === "schranke", "„Für Erwachsene“ fuehrt zur Elternschranke");
  const { zahl } = await werten(`messhaken.scene.getScene("menue").aufgabe`);
  for (const z of String(zahl)) await klick("menue", `ziffer-${z}`);
  await klick("menue", "pruefen");
  pruefe(await werten(`messhaken.scene.getScene("menue").seite`) === "onlinepin", "nach der Schranke: die Empfehlung der Eltern-PIN (ADR 0109)");
  await klick("menue", "ohne-pin");
  pruefe(await werten(`messhaken.scene.getScene("menue").seite`) === "onlineschalter", "„Ohne PIN weiter“: der Schalter „Online“");
  await foto("3-schalter");
  await klick("menue", "online-an");
  pruefe(await werten(`(() => { const e = JSON.parse(localStorage.getItem("fehntjer-woelfe:einstellungen")); return e.online && e.bestenliste && e.abgleich; })()`),
    "An: Online ist an, fuer aeltere Fassungen auch Bestenliste und Weiterspielen");
  pruefe(await bis(`ab.zustand() === "gleich"`), "das Profil ist beim Dienst");
  await schlaf(800);
  pruefe(await szene() === "bestenliste", "nach „An“ geht es gleich in die Liste");
  pruefe(await bis(`messhaken.scene.getScene("bestenliste").zustand === "da"`), "die Liste ist geladen (noch leer)");
  await foto("4-leer");

  // --- 2. Mitschreiben bitgenau --------------------------------------------------------
  console.log("\n2. Mitschreiben bitgenau - unregelmaessige Bildlaengen, nachgespielt auf der Pruefseite");
  await werten(`messhaken.scene.getScenes(true)[0].scene.start("probe", { level: "wieke" })`);
  await schlaf(500);
  for (let i = 0; i < 200 && !(await werten(`!!messhaken.scene.getScene("probe")?.wolf && messhaken.scene.isActive("probe")`)); i++) await schlaf(100);
  const stueck = await werten(`(async () => {
    const s = messhaken.scene.getScene("probe");
    // Neustart; direkt nach create() schlaeft die Schleife, ab da zaehlt nur, was hier gerechnet wird.
    await new Promise((fertig) => { globalThis.__nachCreate = () => { delete globalThis.__nachCreate; s.schleifeSchlafen(); fertig(); }; s.scene.restart(); });
    // Erst nach dem Neustart: Phaser legt die Tasten in create() neu an.
    const kb = s.input.keyboard, K = [kb.addKey("LEFT"), kb.addKey("RIGHT"), kb.addKey("SPACE"), kb.addKey("DOWN"), kb.addKey("X")];
    let t = s.game.loop.time, z = 7;
    const zufall = () => { z = (z * 1103515245 + 12345) >>> 0; return z / 4294967296; };
    let n = 0, pause = null;
    const zaehlen = () => { n++; };
    s.events.on("preupdate", zaehlen);
    for (let i = 0; i < 1500; i++) {
      if (i === 700) {
        // Mittendrin die Pause (ADR 0069): 120 Bilder mit gedrueckten Tasten, die nicht ins Laufbuch duerfen.
        // Die Pruefung taktet selbst - pauseErlaubt sperrt dann; fuer den Aufruf gibt sie sich als wach aus.
        s.schleifeSchlaeft = false; const auf = s.pauseOeffnen(); s.schleifeSchlaeft = true;
        const vorher = n;
        for (let p = 0; p < 120; p++) { K.forEach((k) => { k.isDown = true; }); t += 16.7; s.game.step(t, 16.7); }
        pause = { auf, bilder: n - vorher, zu: s.game.scene.isActive("pause") && !s.sys.isActive() };
        s.game.scene.getScene("pause").waehlen("weiter");
      }
      // Tasten wie ein Kind: meist rechts, ab und zu springen, kurz links, treten.
      const m = (i % 300 < 20 ? 1 : 2) | (i % 45 < 14 || zufall() < 0.04 ? 4 : 0) | (zufall() < 0.02 ? 16 : 0) | (i % 500 > 480 ? 8 : 0);
      K.forEach((k, b) => { k.isDown = !!(m & (1 << b)); });
      const d = i % 97 === 50 ? 41.7 : 1000 / 60 + (zufall() - 0.5) * 3;
      t += d;
      s.game.step(t, d);
    }
    K.forEach((k) => { k.isDown = false; });
    s.events.off("preupdate", zaehlen);
    const r = { ...s.laufbuchStand(), x: Math.round(s.wolf.x), n, pause };
    s.schleifeWecken();
    return r;
  })()`, 300000);
  pruefe(stueck?.pause?.auf && stueck.pause.zu && stueck.pause.bilder === 0 && stueck.lauf?.bilder === stueck.n,
    `mit Pause in der Mitte: 120 Bilder angehalten, keins davon im Level oder im Laufbuch (${stueck?.lauf?.bilder} Bilder mitgeschrieben, ${stueck?.n} im Level)`);
  pruefe(stueck?.lauf?.takt === "mensch" && stueck.lauf.bilder > 1400 && stueck.x > 600, `abgegriffen: ${stueck?.lauf?.bilder} Bilder im Takt eines Menschen, der Wolf ist bis x ${stueck?.x} gelaufen`);
  pruefseite = await chromiumStarten({ url: `${SPIEL_URL}pruefen.html`, port: PRUEFSEITE_PORT, bereit: "!!globalThis.__pruefseite?.bereit()" });
  const nach = await pruefseite.werten(`__pruefseite.nachspielen(${JSON.stringify(stueck.lauf)})`, 300000);
  pruefe(nach?.endPruefsumme === stueck.pruefsumme, `nachgespielt: ${nach?.endPruefsumme} (im Spiel ${stueck.pruefsumme}), ${nach?.bilder} Bilder, Ende ${nach?.ende}`);

  // --- 3. Ein ganzer Lauf ----------------------------------------------------------------
  console.log("\n3. Ein ganzer Lauf bis durchs Tor - abgelegt, eingereicht, vorlaeufig drin, nachgespielt, eingetragen");
  // Ohne Arbeiter wartet der Lauf, wie wenn die Pruefung dauert: Er muss trotzdem gleich in der Liste stehen.
  await arbeiter.schliessen();
  arbeiter = null;
  // Der Wolf im Look aus dem Fanshop (ADR 0100): Physik und Pruefung kennen ihn nicht.
  await werten(`(async () => { const f = await ${MODUL("fanshop-ablage")}, l = await import("/logik/fanshop.ts");
    f.fanshopMerken(l.lesen(${jsWert(alsText(standMit(LOOK_GRUEN), Date.now()))})); })()`);
  const weg = laufAusArchiv("probe", "durchkommer");
  const masken = [...LAUF.laufPruefen(weg).daten.masken];
  await werten(`messhaken.scene.getScenes(true)[0].scene.start("probe", { level: "probe" })`);
  await schlaf(500);
  for (let i = 0; i < 200 && !(await werten(`!!messhaken.scene.getScene("probe")?.wolf && messhaken.scene.isActive("probe")`)); i++) await schlaf(100);
  const ganz = await werten(`(async () => {
    const s = messhaken.scene.getScene("probe"), masken = ${JSON.stringify(masken)};
    globalThis.__naechsterStartwert = ${weg.startwert};
    let n = 0;
    const zaehlen = () => { n++; };
    await new Promise((fertig) => { globalThis.__nachCreate = () => {
      delete globalThis.__nachCreate; s.schleifeSchlafen(); s.events.on("preupdate", zaehlen);
      // Der gelernte Weg beginnt ohne angesparte Physikzeit; ein Kind faengt mit irgendeiner an (steht im Lauf).
      s.physics.world._elapsed = 0;
      fertig(); }; s.scene.restart(); });
    // Erst nach dem Neustart: Phaser legt die Tasten in create() neu an.
    const kb = s.input.keyboard, K = [kb.addKey("LEFT"), kb.addKey("RIGHT"), kb.addKey("SPACE"), kb.addKey("DOWN"), kb.addKey("X")];
    let t = s.game.loop.time;
    for (let i = 0; i < masken.length + 120 && !s.geschafft; i++) {
      const m = masken[n] ?? 0;
      K.forEach((k, b) => { k.isDown = !!(m & (1 << b)); });
      t += 1000 / 60;
      s.game.step(t, 1000 / 60);
    }
    s.events.off("preupdate", zaehlen);
    K.forEach((k) => { k.isDown = false; });
    delete globalThis.__naechsterStartwert;
    s.schleifeWecken();
    return { geschafft: s.geschafft, bilder: n, rang: s.ausText.text.split("\\n")[0], x: Math.round(s.wolf.x), rest: s.laufbuchStand().lauf?.physikRest };
  })()`, 300000);
  pruefe(ganz.geschafft, `durchs Tor nach ${ganz.bilder} Bildern (${ganz.rang || `nicht geschafft, x ${ganz.x}, Rest ${ganz.rest}`})`);
  pruefe(await bis(`(await la.eintraege(${jsWert(id)})).some((e) => e.level === "probe" && (e.offen || e.nr !== null))`),
    "der Lauf liegt in der Ablage (IndexedDB)");
  const imBuch = await mod(`const e = (await la.eintraege(${jsWert(id)})).find((e) => e.level === "probe"); return e && { nr: e.nr, status: e.status, bilder: e.offen?.bilder };`);
  pruefe(imBuch && (imBuch.nr !== null || imBuch.bilder === ganz.bilder), `abgelegt mit ${imBuch?.bilder ?? "(schon eingereicht)"} Bildern, Status ${imBuch?.status}`);
  pruefe(await bis(`(await la.eintraege(${jsWert(id)})).some((e) => e.level === "probe" && e.nr !== null)`), "eingereicht");
  const w = (await db.abfrage("SELECT status, vorab_rang, vorab_baelle, vorab_zeit_ms, look FROM bestenliste_lauf WHERE profil = $1 AND level = 'probe'", [id])).rows[0];
  pruefe(w?.look === JSON.stringify(Object.values(LOOK_GRUEN)), `der Look ging mit: ${w?.look}`);
  pruefe(w?.status === "wartet" && w.vorab_rang === 1 && w.vorab_baelle === 11, `beim Dienst: ${w?.status}, vorlaeufig mit den Werten des Geraets (Bronze, ${w?.vorab_baelle} Baelle, ${w?.vorab_zeit_ms} ms)`);
  await werten(`messhaken.scene.start("bestenliste", { level: "probe", kategorie: "allein" })`);
  pruefe(await bis(`(() => { const s = messhaken.scene.getScene("bestenliste"); return s.zustand === "da" && s.liste?.eigen?.vorlaeufig && s.liste.eigen.platz === 1; })()`),
    "sofort in der Liste: Platz 1, vorlaeufig");
  const vorl = await werten(`(() => { const s = messhaken.scene.getScene("bestenliste");
    return { zeile: s.liste.eintraege[0], texte: s.ebene.list.filter((o) => o.text).map((o) => o.text),
             sanduhren: s.ebene.list.filter((o) => o.type === "Graphics").length }; })()`);
  pruefe(vorl.zeile?.vorlaeufig && vorl.zeile.eigen && vorl.sanduhren >= 2,
    `Zeile vorlaeufig mit Sanduhr, dazu die Erklaerung unten (${vorl.sanduhren} Sanduhren)`);
  pruefe(vorl.texte.includes("wird noch geprüft") && vorl.texte.includes("Deine Zeit steht schon drin und wird noch geprüft."),
    "„wird noch geprüft“ an der Sanduhr, unten „Deine Zeit steht schon drin und wird noch geprüft.“");
  await foto("5-vorlaeufig");
  arbeiter = await arbeiterAn();
  pruefe(await arbeiter.bisLeer(120000), "der Arbeiter hat ihn nachgespielt");
  const z = (await db.abfrage("SELECT status, grund, rang, baelle, zeit_ms FROM bestenliste_lauf WHERE profil = $1 AND level = 'probe'", [id])).rows[0];
  pruefe(z?.status === "eingetragen" && z.rang === 1 && z.baelle === 11, `beim Dienst: ${z?.status}${z?.grund ? ` (${z.grund})` : ""}, Bronze, ${z?.baelle} Baelle, ${z?.zeit_ms} ms`);
  await werten(`messhaken.scene.start("bestenliste", { level: "probe", kategorie: "allein" })`);
  pruefe(await bis(`(() => { const s = messhaken.scene.getScene("bestenliste"); return s.zustand === "da" && s.liste?.eigen?.platz === 1 && !s.liste.eigen.vorlaeufig; })()`),
    "in der Liste: Platz 1, bestaetigt");
  pruefe(await werten(`!messhaken.scene.getScene("bestenliste").ebene.list.some((o) => o.type === "Graphics" || o.text === "wird noch geprüft")`),
    "keine Sanduhr mehr");
  const eigen = await werten(`(() => { const s = messhaken.scene.getScene("bestenliste"); return { zeile: s.liste.eintraege[0], status: s.eigene.find((e) => e.level === "probe")?.status }; })()`);
  pruefe(eigen.zeile?.eigen && /^[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+ \d+ · \d{4}$/.test(eigen.zeile.name) && eigen.status === "eingetragen",
    `Zeile: ${eigen.zeile?.name}, eigener Lauf „${eigen.status}“`);
  const lookDa = await bis(`messhaken.scene.getScene("bestenliste").woelfe.fertig()`, 8000);
  const vorName = await werten(`messhaken.scene.getScene("bestenliste").ebene.list.find((o) => o.name === "zeile-0-wolf-0")?.texture.key ?? null`);
  pruefe(JSON.stringify(eigen.zeile?.look) === JSON.stringify(Object.values(LOOK_GRUEN)) && lookDa && vorName?.startsWith("wolf~"),
    `vor dem Namen der Wolf im Look des Laufs (${JSON.stringify(eigen.zeile?.look)}, Textur ${vorName})`);
  await foto("5-liste");
  // Gamepad gibt es im kopflosen Browser nicht; Tastatur reicht fuer die Wahl: Kategorie und Level wechseln.
  await werten(`(() => { const s = messhaken.scene.getScene("bestenliste"); s.fokus(s.knoepfe.findIndex((k) => k.name === "level-vor")); })()`);
  await taste("Enter", "Enter", 13);
  pruefe(await werten(`messhaken.scene.getScene("bestenliste").level`) === 1, "Enter auf ▶: naechstes Level");
  await taste("Escape", "Escape", 27);
  await schlaf(500);
  pruefe(await szene() === "menue", "Esc: zurueck ins Menue");

  // --- 3b. Gemischte Liste ----------------------------------------------------------------
  console.log("\n3b. Gemischte Liste: bestaetigte und vorlaeufige Eintraege anderer, richtig eingeordnet");
  await arbeiter.schliessen();
  arbeiter = null;
  const summe = (await db.abfrage("SELECT level_summe FROM bestenliste_lauf WHERE profil = $1 AND level = 'probe'", [id])).rows[0].level_summe;
  const andere = [["x1", "Mutiger Otter", 12, "eingetragen", 4, 43, 91000], ["x2", "Schlauer Igel", 3, "wartet", 3, 30, 80000],
                  ["x3", "Flinker Wolf", 7, "wartet", 1, 5, 99000]];
  for (const [pid, name, zahl, st, rang, baelle, ms] of andere) {
    await db.abfrage("INSERT INTO abgleich_profil (id, hash, stand, abgleich) VALUES ($1, 'x', $2, 0)",
      [`${pid}-anderes-profil`, JSON.stringify({ profil: { name, zahl } })]);
    await db.abfrage(`INSERT INTO bestenliste_lauf (profil, level, level_summe, kategorie, status, kennung, eingereicht, geaendert,
        rang, baelle, zeit_ms, vorab_rang, vorab_baelle, vorab_zeit_ms, lauf)
      VALUES ($1, 'probe', $2, 'allein', $3, $1, 1, 1, $4, $5, $6, $7, $8, $9, '{}')`,
      [`${pid}-anderes-profil`, summe, st, st === "eingetragen" ? rang : null, st === "eingetragen" ? baelle : null, st === "eingetragen" ? ms : null,
       st === "wartet" ? rang : null, st === "wartet" ? baelle : null, st === "wartet" ? ms : null]);
  }
  // Alles andere anhalten: Die Levelszene von oben laeuft sonst darunter weiter, und Esc oeffnete ihre Pause.
  await werten(`(() => { for (const s of messhaken.scene.getScenes(true)) messhaken.scene.stop(s.sys.settings.key);
    messhaken.scene.start("bestenliste", { level: "probe", kategorie: "allein" }); })()`);
  // Die Szene von vorhin steht noch auf "da": warten, bis die neue Liste mit allen vier da ist.
  pruefe(await bis(`(() => { const s = messhaken.scene.getScene("bestenliste"); return s.zustand === "da" && s.liste?.eintraege.length === 4; })()`),
    "Liste geladen, vier Eintraege");
  const gemischt = await werten(`messhaken.scene.getScene("bestenliste").liste.eintraege.map((e) => \`\${e.platz}. \${e.name.split(" · ")[0]} \${e.rang}\${e.vorlaeufig ? " ⌛" : ""}\`)`);
  pruefe(gemischt.join(", ") === "1. Mutiger Otter 12 platin, 2. Schlauer Igel 3 gold ⌛, 3. Flinke Kastanie 8 bronze, 4. Flinker Wolf 7 bronze ⌛"
    || (gemischt.length === 4 && gemischt[0].startsWith("1. Mutiger Otter") && gemischt[1].includes("⌛") && gemischt[3].includes("⌛")),
    `eingeordnet: ${gemischt.join(", ")}`);
  await foto("6-gemischt");

  // --- 3c. Ueber ein Level nur zu zweit blaettern -------------------------------------------
  // Die Schleuse gibt es nur zu zweit. Wer allein in Level 1 steht, dorthin blaettert und
  // zurueck, muss wieder "Allein" sehen - und sich selbst. Frueher blieb "Zu zweit" haengen.
  console.log("\n3c. Ueber ein Level nur zu zweit blaettern: danach wieder „Allein“, der eigene Eintrag ist da");
  const listeStand = () => werten(`(() => { const s = messhaken.scene.getScene("bestenliste");
    return { level: s.level, kategorie: s.kategorie, knoepfe: s.knoepfe.map((k) => k.name), zustand: s.zustand,
             eigen: s.liste?.eigen?.platz ?? null }; })()`);
  let vor = 0, st = await listeStand();
  while (st.knoepfe.includes("kategorie-allein") && vor < 20) { await klick("bestenliste", "level-vor"); vor++; st = await listeStand(); }
  pruefe(!st.knoepfe.includes("kategorie-allein") && st.kategorie === "zuzweit",
    `nach ${vor} × ▶: Level ${st.level + 1} nur zu zweit, gezeigt „${st.kategorie}“`);
  pruefe(await werten(`messhaken.scene.getScene("bestenliste").ebene.list.some((o) => o.text === "Nur zu zweit")`),
    "der einzige Knopf sagt „Nur zu zweit“");
  await bis(`messhaken.scene.getScene("bestenliste").zustand !== "laden"`);
  await foto("7-nur-zu-zweit");
  await klick("bestenliste", "level-zurueck");
  st = await listeStand();
  pruefe(st.kategorie === "allein", `◀ zurueck in Level ${st.level + 1}: „${st.kategorie}“ gewaehlt (erwartet „allein“)`);
  await bis(`messhaken.scene.getScene("bestenliste").zustand !== "laden"`);
  await foto("8-zurueck-allein");
  for (let i = 1; i < vor; i++) await klick("bestenliste", "level-zurueck");
  pruefe(await bis(`(() => { const s = messhaken.scene.getScene("bestenliste"); return s.zustand === "da" && s.level === 0; })()`)
    && (st = await listeStand()).kategorie === "allein" && st.eigen !== null,
    `zurueck in Level 1: „${st.kategorie}“, eigener Platz ${st.eigen ?? "fehlt"}`);

  // --- 3d. Zu zweit: ein Eintrag je Paar (ADR 0086) ----------------------------------------
  console.log("\n3d. Zu zweit: ein Eintrag je Paar mit beiden Namen, der eigene hervorgehoben");
  // Jeder Spieler reicht denselben Lauf selbst ein: gleiche Kennung, je eine Zeile mit seinem Platz.
  const paare = [[id, 1, "paar-a", "eingetragen", 3, 20, 70000, false], ["x1-anderes-profil", 2, "paar-a", "eingetragen", 3, 20, 70000, false],
                 ["x2-anderes-profil", 1, "paar-b", "eingetragen", 4, 25, 88000, false], ["x3-anderes-profil", 2, "paar-b", "eingetragen", 4, 25, 88000, false],
                 ["x1-anderes-profil", 1, "paar-c", "wartet", 2, 12, 95000, true]];
  for (const [pid, nr2, kennung, st, rang, baelle, ms, gast] of paare) {
    await db.abfrage(`INSERT INTO bestenliste_lauf (profil, level, level_summe, kategorie, status, kennung, eingereicht, geaendert,
        rang, baelle, zeit_ms, vorab_rang, vorab_baelle, vorab_zeit_ms, lauf, spieler_nr, gast)
      VALUES ($1, 'probe', $2, 'zuzweit', $3, $4, 1, 1, $5, $6, $7, $8, $9, $10, '{}', $11, $12)`,
      [pid, summe, st, kennung, st === "eingetragen" ? rang : null, st === "eingetragen" ? baelle : null, st === "eingetragen" ? ms : null,
       st === "wartet" ? rang : null, st === "wartet" ? baelle : null, st === "wartet" ? ms : null, nr2, gast]);
  }
  await werten(`(() => { for (const s of messhaken.scene.getScenes(true)) messhaken.scene.stop(s.sys.settings.key);
    messhaken.scene.start("bestenliste", { level: "probe", kategorie: "zuzweit" }); })()`);
  pruefe(await bis(`(() => { const s = messhaken.scene.getScene("bestenliste"); return s.zustand === "da" && s.kategorie === "zuzweit" && s.liste?.eintraege.length === 3; })()`),
    "Liste zu zweit geladen, drei Paare");
  const zweit = await werten(`(() => { const s = messhaken.scene.getScene("bestenliste");
    return { zeilen: s.liste.eintraege.map((e) => ({ name: e.name, eigen: !!e.eigen, vorlaeufig: !!e.vorlaeufig, platz: e.platz })),
      eigen: s.liste.eigen, texte: s.ebene.list.filter((o) => o.text).map((o) => o.text) }; })()`);
  const n = zweit.zeilen.map((z) => z.name);
  pruefe(n.length === 3 && n.every((x) => x.split(" & ").length === 2), `jede Zeile mit zwei Namen: ${n.join(" | ")}`);
  const eigeneZeile = zweit.zeilen.find((z) => z.eigen);
  pruefe(!!eigeneZeile && eigeneZeile.name.includes("&") && eigeneZeile.name.includes("Mutiger Otter 12"),
    `der eigene Paar-Eintrag ist hervorgehoben (${eigeneZeile?.platz}. ${eigeneZeile?.name})`);
  pruefe(n.some((x) => x.startsWith("Mutiger Otter 12") && x.endsWith("& Gast")) && zweit.zeilen.find((z) => z.name.endsWith("& Gast"))?.vorlaeufig,
    "mit einem Gast ohne Profil: „… & Gast“, vorlaeufig");
  pruefe(n.some((x) => x.includes("Schlauer Igel 3") && x.includes("Flinker Wolf 7")), "ein Paar ganz ohne das eigene Profil");
  await foto("9-zuzweit-paare");
  arbeiter = await arbeiterAn();

  // --- 4. Profil geloescht ---------------------------------------------------------------
  console.log("\n4. Profil geloescht: seine Laeufe auf dem Geraet auch");
  await mod(`await la.laeufeVergessen(${jsWert(id)}); return true;`);
  pruefe((await mod(`return (await la.eintraege(${jsWert(id)})).length;`)) === 0, "keine Laeufe mehr in der Ablage");

  // --- 5. ?level= schreibt nicht mit -----------------------------------------------------
  console.log("\n5. Direktstart mit ?level= schreibt nichts mit");
  cdp("Page.navigate", { url: `${SPIEL_URL}?level=probe` });
  for (let i = 0; i < 100; i++) { await schlaf(150); try { if (await werten(`!!messhaken.scene.getScene("probe")?.wolf`)) break; } catch { /* laedt */ } }
  await schlaf(1500);
  pruefe(await werten(`messhaken.scene.getScene("probe").laufbuchStand().lauf === null`), "kein Laufbuch");
} catch (f) {
  rot++;
  console.error(f);
} finally {
  pruefseite?.schliessen();
  browser?.schliessen();
  await arbeiter?.schliessen();
  await dienst.schliessen();
  await db.schliessen();
}
if (process.argv.includes("--protokoll")) console.log(`\nArbeiter:\n  ${protokoll.join("\n  ")}`);
console.log(`\n${gruen} gruen, ${rot} rot`);
process.exit(rot ? 1 : 0);
