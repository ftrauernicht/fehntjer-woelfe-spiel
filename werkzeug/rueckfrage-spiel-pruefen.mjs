#!/usr/bin/env node
/**
 * RUECKFRAGENUMMER UND SIGNIERTE NAMEN IM SPIEL (ADR 0103) - Entwicklungsserver, kopfloses Chrome.
 *
 *   node werkzeug/rueckfrage-spiel-pruefen.mjs [--port 9411] [--dienst-port 5398] [--vite-port <frei>] [--fotos <ordner>]
 *
 * Braucht den Atlas (ausgabe/atlas) und die Abhaengigkeiten des Dienstes (npm ci in server/).
 * Startet den Abgleich-Dienst (PGlite) und den Entwicklungsserver mit Dienstadresse und einem
 * oeffentlichen Schluessel (VITE_BETREIBER_SCHLUESSEL), dann je 1280 x 800 und 844 x 390:
 *
 *   1. Elternbereich, Profil, mit "Online": der Knopf "Rückfragenummer"; die Seite zeigt neun
 *      Ziffern in drei Gruppen, die Nummer kommt mit dem Abgleich beim Dienst an; "Neue Nummer"
 *      ersetzt sie, auch beim Dienst. Ohne Ueberlauf.
 *   2. Ohne "Online": kein Knopf, die Seite selbst fuehrt zurueck.
 *   3. Namen vom Betreiber (Teil "betreiber" direkt im Speicher): mit gueltiger Signatur steht er
 *      da, mit gefaelschter der gewuerfelte.
 *
 * Exit 0 gruen, 1 rot.
 */
import { spawn } from "node:child_process";
import { generateKeyPairSync, sign } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createServer as netzServer } from "node:net";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { jsWert } from "./mess-chrome.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";
import { anlegen, INDEX_SCHLUESSEL, leer, schluessel } from "../src/logik/profile.ts";
import { signaturText } from "../src/logik/betreiber.ts";
import { rueckfrageGilt } from "../src/logik/rueckfrage.ts";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const CDP_PORT = Number(arg("--port", 9411)), DIENST_PORT = Number(arg("--dienst-port", 5398));
const FOTOS = arg("--fotos", null) ? resolve(arg("--fotos")) : null;
const WINDOWS = process.platform === "win32";
const CHROME = process.env.CHROME_PFAD ?? (WINDOWS ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
  : ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => existsSync(p)) ?? "google-chrome");
const CHROME_SCHALTER = (process.env.CHROME_SCHALTER ?? "").split(/\s+/).filter(Boolean);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const freierPort = () => new Promise((r) => { const s = netzServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const bis = async (frage, frist = 15000) => { const ab = Date.now(); while (Date.now() - ab < frist) { if (await frage().catch(() => false)) return true; await schlaf(200); } return false; };
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); return ok; };
if (FOTOS) mkdirSync(FOTOS, { recursive: true });

// Ein Schluessel nur fuer diese Pruefung: der oeffentliche Teil in den Bau, mit dem privaten wird signiert.
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const pub = publicKey.export({ format: "jwk" });
const signiert = (text, seit, schl = 1) => ({ text, seit, schluessel: schl,
  signatur: sign("sha256", Buffer.from(signaturText({ text, seit, schluessel: schl }), "utf8"), { key: privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url") });

const aufraeumen = [];
const ende = async (code) => { for (const a of aufraeumen) await Promise.resolve().then(a).catch(() => {}); process.exit(code); };

const vitePort = process.argv.includes("--vite-port") ? Number(arg("--vite-port", 0)) : await freierPort();
const HERKUNFT = `http://127.0.0.1:${vitePort}`;
const db = await pglite();
const dienst = await dienstStarten({ port: DIENST_PORT, host: "127.0.0.1", datenbank: db, herkunft: HERKUNFT });
aufraeumen.push(() => dienst.schliessen(), () => db.schliessen?.());
const vite = spawn(process.execPath, [join(WURZEL, "node_modules", "vite", "bin", "vite.js"), "--port", String(vitePort), "--strictPort", "--host", "127.0.0.1"],
  { cwd: WURZEL, stdio: "ignore", env: { ...process.env, VITE_ABGLEICH_DIENST: `http://127.0.0.1:${DIENST_PORT}`,
    VITE_BETREIBER_SCHLUESSEL: JSON.stringify({ 1: { x: pub.x, y: pub.y } }) } });
aufraeumen.unshift(() => { try { vite.kill(); } catch { /* weg */ } if (WINDOWS) spawn("taskkill", ["/PID", String(vite.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {}); });
if (!(await bis(() => fetch(`${HERKUNFT}/`).then((r) => r.ok), 60000))) { console.error("Vite kam nicht hoch"); await ende(1); }

const profil = wegwerfProfil("rueckfrage-spiel");
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profil.pfad}`, "--no-first-run",
  "--no-default-browser-check", "--lang=de-DE", ...CHROME_SCHALTER, "about:blank"], { stdio: "ignore", detached: !WINDOWS });
profil.mitBrowser(chrome);
aufraeumen.push(() => {
  try { chrome.kill(); } catch { /* weg */ }
  if (WINDOWS) spawn("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {});
  else try { process.kill(-chrome.pid, "SIGKILL"); } catch { /* weg */ }
  return profil.wegraeumen();
});
let wsUrl = null;
for (let i = 0; i < 80 && !wsUrl; i++) {
  await schlaf(250);
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).json()).webSocketDebuggerUrl; } catch { /* noch nicht */ }
}
if (!wsUrl) { console.error(`Chrome kam nicht hoch (${CHROME})`); await ende(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
aufraeumen.unshift(() => ws.close());
let nr = 0;
const offen = new Map();
ws.onmessage = (e) => { const n = JSON.parse(e.data); if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } };
const cdp = (method, params = {}, sessionId) => new Promise((r, f) => {
  const id = ++nr;
  offen.set(id, (n) => (n.error ? f(new Error(`${method}: ${n.error.message}`)) : r(n.result)));
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});

// Zwei Profile: eins mit gueltig signiertem Namen, eins mit gefaelschtem.
// Je Bildschirm eigene Profile: Ein zweites Geraet mit derselben ID, aber ohne ihr Geheimnis, nimmt der Dienst nicht an.
let ID1 = "", ID2 = "", stand = null;
const profileFuer = (n) => {
  ID1 = `rueckfr${n}1`; ID2 = `rueckfr${n}2`;
  stand = anlegen(anlegen(leer(), { id: ID1, name: "Flinker Wolf", zahl: 7 }, () => 0.5), { id: ID2, name: "Kleine Moewe", zahl: 4, code: ["ball", "wolf", "stern"] }, () => 0.5);
};
const gut = signiert("Nebelwolf", 1_700_000_000_000), falsch = { ...signiert("Sturmwolf", 1_700_000_000_000), text: "Boeser Wolf" };
const betreiber = (name) => JSON.stringify({ version: 1, nr: 1, geaendert: 1, punkte: 0, name, level: { erfolge: {}, zusammen: {} }, frei: { saison: [], zusammen: [], levelmaker: false } });

async function geraet({ breite, hoehe, mobil, online }) {
  const { browserContextId } = await cdp("Target.createBrowserContext", {});
  const { targetId } = await cdp("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => cdp(m, p, sessionId);
  await s("Page.enable"); await s("Runtime.enable");
  await s("Emulation.setDeviceMetricsOverride", { width: breite, height: hoehe, deviceScaleFactor: 1, mobile: mobil,
    screenOrientation: { type: "landscapePrimary", angle: mobil ? 90 : 0 } });
  const speicher = { [INDEX_SCHLUESSEL]: JSON.stringify(stand), "fehntjer-woelfe:einstellungen": JSON.stringify({ online }),
    // Online an heisst: mit Einwilligung in der Fassung dieses Baus (ADR 0109).
    ...(online ? { "fehntjer-woelfe:einwilligung": JSON.stringify({ fassung: 1, zeit: Date.now() }) } : {}),
    [schluessel(ID1, "betreiber")]: betreiber(gut), [schluessel(ID2, "betreiber")]: betreiber(falsch) };
  await s("Page.addScriptToEvaluateOnNewDocument", { source: `(() => { if (location.protocol !== "http:" || localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)})) return;
    for (const [k, v] of Object.entries(${jsWert(speicher)})) localStorage.setItem(k, v); })();` });
  await s("Page.navigate", { url: `${HERKUNFT}/` });
  const werten = async (ausdruck) => {
    const a = await s("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true });
    if (a.exceptionDetails) throw new Error(a.exceptionDetails.exception?.description ?? "Fehler in der Seite");
    return a.result?.value;
  };
  const foto = async (datei) => {
    if (!FOTOS) return;
    const { data } = await s("Page.captureScreenshot", { format: "png" });
    const pfad = join(FOTOS, `${datei}.png`);
    writeFileSync(pfad, Buffer.from(data, "base64"));
    console.log(`         Foto: ${pfad}`);
  };
  const zu = () => cdp("Target.disposeBrowserContext", { browserContextId }).catch(() => {});
  return { werten, foto, zu };
}

const M = `messhaken.scene.getScene("menue")`;
/** Was nicht passt (wie in fehlerbericht-pruefen.mjs): Text ausserhalb der Tafel, Text auf Text oder Knopf, Knopf auf Knopf. */
const UEBERLAUF = `(() => { const m = ${M}, raus = [];
  const texte = m.ebene.list.filter((o) => typeof o.text === "string" && o.text && o.visible && o !== m.tastenZeile), b = (o) => o.getBounds();
  const ueber = (p, q) => p.x < q.x + q.width - 1 && q.x < p.x + p.width - 1 && p.y < q.y + q.height - 1 && q.y < p.y + p.height - 1;
  for (const t of texte) { const r = b(t), f = m.tafelMass ?? { links: 140, rechts: 1140, oben: 94, unten: 650 }; if (r.x < f.links || r.right > f.rechts || r.y < f.oben || r.bottom > f.unten) raus.push("ausserhalb: " + t.text); }
  texte.forEach((t, i) => texte.slice(i + 1).forEach((u) => { if (ueber(b(t), b(u))) raus.push("Text auf Text: " + t.text + " / " + u.text); }));
  for (const k of m.knoepfe) { const r = k.rahmen.getBounds();
    for (const t of texte) { const tb = b(t), drin = Math.abs(t.x - k.rahmen.x) < r.width / 2 && Math.abs(t.y - k.rahmen.y) < r.height / 2;
      if (drin && tb.width > r.width - 12) raus.push("zu breit fuer " + k.name + ": " + t.text);
      if (!drin && ueber(tb, r)) raus.push("Text auf Knopf " + k.name + ": " + t.text); } }
  m.knoepfe.forEach((k, i) => m.knoepfe.slice(i + 1).forEach((l) => { if (ueber(k.rahmen.getBounds(), l.rahmen.getBounds())) raus.push("Knopf auf Knopf: " + k.name + " / " + l.name); }));
  return raus; })()`;
const texte = `${M}.ebene.list.filter((o) => typeof o.text === "string" && o.visible).map((o) => o.text)`;
const imDienst = async (id) => {
  const z = (await db.abfrage("SELECT stand FROM abgleich_profil WHERE id = $1", [id])).rows[0];
  return z ? JSON.parse(z.stand).teile?.rueckfrage?.nummer ?? null : null;
};

try {
  for (const [breite, hoehe, mobil, name] of [[1280, 800, false, "1280x800"], [844, 390, true, "844x390"]]) {
    console.log(`\n${name}`);
    profileFuer(mobil ? "h" : "d");
    const g = await geraet({ breite, hoehe, mobil, online: true });
    if (!pruefe(await bis(() => g.werten(`!!globalThis.messhaken && messhaken.scene.isActive("menue") && ${M}.knoepfe.length > 0`), 90000), `${name}: das Menue steht`)) { await g.zu(); continue; }
    // 3. Die Namen: gueltig signiert erscheint, gefaelscht nicht (die Pruefung ist asynchron).
    await g.werten(`(() => { const m = ${M}; m.profilId = ${jsWert(ID1)}; m.zeigen("elternprofil"); })()`);
    pruefe(await bis(() => g.werten(`${texte}.includes("Nebelwolf")`), 8000), `${name}: gueltig signierter Name vom Betreiber steht da („Nebelwolf“)`);
    await g.werten(`(() => { const m = ${M}; m.profilId = ${jsWert(ID2)}; m.zeigen("elternprofil"); })()`);
    await schlaf(800);
    const t2 = await g.werten(texte);
    pruefe(!t2.includes("Boeser Wolf") && !t2.includes("Sturmwolf") && t2.includes("Kleine Moewe 4"), `${name}: gefaelschte Signatur - der gewuerfelte Name („Kleine Moewe 4“)`);
    // Mit Geheimbildern und Online: vier Knoepfe, enger gestellt.
    const vier = await g.werten(`${M}.knoepfe.map((k) => k.name)`);
    const f4 = await g.werten(UEBERLAUF);
    pruefe(["karte", "rueckfrage", "code-weg", "loeschen"].every((k) => vier.includes(k)) && f4.length === 0,
      `${name}: mit Geheimbildern vier Knoepfe ohne Ueberlauf${f4.length ? ": " + f4.join("; ") : ""}`);
    await g.foto(`spiel-elternprofil-geheimbilder-${name}`);
    // 1. Die Rueckfragenummer.
    await g.werten(`(() => { const m = ${M}; m.profilId = ${jsWert(ID1)}; m.zeigen("elternprofil"); })()`);
    await schlaf(500);
    const knoepfe = await g.werten(`${M}.knoepfe.map((k) => k.name)`);
    pruefe(knoepfe.includes("rueckfrage") && knoepfe.includes("karte"), `${name}: Profil im Elternbereich mit „Rückfragenummer“ (${knoepfe.join(", ")})`);
    let fehler = await g.werten(UEBERLAUF);
    pruefe(fehler.length === 0, `${name}: Profilseite ohne Ueberlauf${fehler.length ? ": " + fehler.join("; ") : ""}`);
    await g.foto(`spiel-elternprofil-${name}`);
    await g.werten(`void ${M}.zeigen("rueckfrage")`);
    await schlaf(600);
    const zeile = await g.werten(`${M}.ebene.list.find((o) => o.name === "rueckfrage-nummer")?.text ?? ""`);
    const nummer = zeile.replace(/ /g, "");
    pruefe(/^\d{3} \d{3} \d{3}$/.test(zeile) && rueckfrageGilt(nummer), `${name}: neun Ziffern in drei Gruppen, Pruefziffer stimmt („${zeile}“)`);
    pruefe((await g.werten(`${M}.knoepfe[${M}.wahl]?.name`)) === "zurueck", `${name}: vorgewaehlt ist „Zurück“, nicht „Neue Nummer“`);
    pruefe(await bis(() => imDienst(ID1).then((n) => n === nummer), 10000), `${name}: die Nummer kommt mit dem Abgleich beim Dienst an`);
    await schlaf(400);
    fehler = await g.werten(UEBERLAUF);
    pruefe(fehler.length === 0, `${name}: Seite „Rückfragenummer“ ohne Ueberlauf${fehler.length ? ": " + fehler.join("; ") : ""}`);
    await g.foto(`spiel-rueckfrage-${name}`);
    await g.werten(`${M}.knoepfe.find((k) => k.name === "neu").tun()`);
    await schlaf(500);
    const neu = (await g.werten(`${M}.ebene.list.find((o) => o.name === "rueckfrage-nummer")?.text ?? ""`)).replace(/ /g, "");
    pruefe(rueckfrageGilt(neu) && neu !== nummer && await bis(() => imDienst(ID1).then((n) => n === neu), 10000), `${name}: „Neue Nummer“ ersetzt sie, auch beim Dienst`);
    await g.werten(`void ${M}.zeigen("elternprofil")`);
    await schlaf(300);
    const wieder = (await g.werten(`${M}.knoepfe.map((k) => k.name)`)).join();
    await g.werten(`void ${M}.zeigen("rueckfrage")`);
    await schlaf(300);
    const bleibt = (await g.werten(`${M}.ebene.list.find((o) => o.name === "rueckfrage-nummer")?.text ?? ""`)).replace(/ /g, "");
    pruefe(bleibt === neu && wieder.includes("rueckfrage"), `${name}: beim naechsten Ansehen dieselbe Nummer`);
    await g.zu();

    // 2. Ohne Online.
    const h = await geraet({ breite, hoehe, mobil, online: false });
    if (await bis(() => h.werten(`!!globalThis.messhaken && messhaken.scene.isActive("menue") && ${M}.knoepfe.length > 0`), 90000)) {
      await h.werten(`(() => { const m = ${M}; m.profilId = ${jsWert(ID1)}; m.zeigen("elternprofil"); })()`);
      await schlaf(400);
      const k = await h.werten(`${M}.knoepfe.map((k) => k.name)`);
      await h.werten(`void ${M}.zeigen("rueckfrage")`);
      await schlaf(300);
      pruefe(!k.includes("rueckfrage") && !k.includes("karte") && (await h.werten(`${M}.seite`)) === "elternprofil",
        `${name}: ohne „Online“ kein Knopf, und die Seite fuehrt zurueck (${k.join(", ")})`);
      await h.foto(`spiel-elternprofil-offline-${name}`);
    } else pruefe(false, `${name}: das Menue steht (ohne Online)`);
    await h.zu();
  }
} catch (f) {
  pruefe(false, `Abbruch: ${f.message}`);
}
console.log(`\nrueckfrage-spiel-pruefen: ${rot ? `ROT (${rot})` : "GRUEN"}`);
await ende(rot ? 1 : 0);
