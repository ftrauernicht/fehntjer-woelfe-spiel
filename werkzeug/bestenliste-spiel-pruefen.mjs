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
 *    nachgespielt, eingetragen - und steht in der Liste, mit Platz.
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
const arbeiter = await arbeiterStarten({ datenbank: db, seite: `${SPIEL_URL}pruefen.html`, portAb: ARBEITER_PORT, ruhenMs: 300,
  melden: (t) => protokoll.push(t) });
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
  pruefe(await werten(`messhaken.scene.getScene("bestenliste").ebene.list.some((o) => o.text === "Das kann ein Erwachsener machen.\\nDann kommt deine Zeit in die Liste für alle Fehntjer Wölfe.")`),
    "darunter: wer dort steht, und dass ein Erwachsener sie anschaltet");
  const anfragen = await werten(`performance.getEntriesByType("resource").filter((e) => e.name.includes("/api/bestenliste")).length`);
  pruefe(anfragen === 0, "und keine Anfrage an den Dienst");
  await foto("2-aus");
  // Mit Tastatur: Pfeil runter zum Knopf „Für Erwachsene“, Enter.
  await werten(`(() => { const s = messhaken.scene.getScene("bestenliste"); s.fokus(s.knoepfe.findIndex((k) => k.name === "erwachsene")); })()`);
  await taste("Enter", "Enter", 13);
  await schlaf(400);
  pruefe(await szene() === "menue" && await werten(`messhaken.scene.getScene("menue").seite`) === "schranke", "„Für Erwachsene“ fuehrt zur Elternschranke");
  const { a, b } = await werten(`messhaken.scene.getScene("menue").aufgabe`);
  for (const z of String(a * b)) await klick("menue", `ziffer-${z}`);
  await klick("menue", "pruefen");
  pruefe(await werten(`messhaken.scene.getScene("menue").seite`) === "onlineschalter", "nach der Schranke: der Schalter „Online“");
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
  console.log("\n3. Ein ganzer Lauf bis durchs Tor - abgelegt, eingereicht, nachgespielt, eingetragen");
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
  pruefe(await arbeiter.bisLeer(120000), "der Arbeiter hat ihn nachgespielt");
  const z = (await db.abfrage("SELECT status, grund, rang, baelle, zeit_ms FROM bestenliste_lauf WHERE profil = $1 AND level = 'probe'", [id])).rows[0];
  pruefe(z?.status === "eingetragen" && z.rang === 1 && z.baelle === 11, `beim Dienst: ${z?.status}${z?.grund ? ` (${z.grund})` : ""}, Bronze, ${z?.baelle} Baelle, ${z?.zeit_ms} ms`);
  await werten(`messhaken.scene.start("bestenliste", { level: "probe", kategorie: "allein" })`);
  pruefe(await bis(`(() => { const s = messhaken.scene.getScene("bestenliste"); return s.zustand === "da" && s.liste?.eigen?.platz === 1; })()`),
    "in der Liste: Platz 1");
  const eigen = await werten(`(() => { const s = messhaken.scene.getScene("bestenliste"); return { zeile: s.liste.eintraege[0], status: s.eigene.find((e) => e.level === "probe")?.status }; })()`);
  pruefe(eigen.zeile?.eigen && /^[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+ \d+ · \d{4}$/.test(eigen.zeile.name) && eigen.status === "eingetragen",
    `Zeile: ${eigen.zeile?.name}, eigener Lauf „${eigen.status}“`);
  await foto("5-liste");
  // Gamepad gibt es im kopflosen Browser nicht; Tastatur reicht fuer die Wahl: Kategorie und Level wechseln.
  await werten(`(() => { const s = messhaken.scene.getScene("bestenliste"); s.fokus(s.knoepfe.findIndex((k) => k.name === "level-vor")); })()`);
  await taste("Enter", "Enter", 13);
  pruefe(await werten(`messhaken.scene.getScene("bestenliste").level`) === 1, "Enter auf ▶: naechstes Level");
  await taste("Escape", "Escape", 27);
  await schlaf(500);
  pruefe(await szene() === "menue", "Esc: zurueck ins Menue");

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
  await arbeiter.schliessen();
  await dienst.schliessen();
  await db.schliessen();
}
if (process.argv.includes("--protokoll")) console.log(`\nArbeiter:\n  ${protokoll.join("\n  ")}`);
console.log(`\n${gruen} gruen, ${rot} rot`);
process.exit(rot ? 1 : 0);
