#!/usr/bin/env node
/**
 * DER TREFF IM TEST (ADR 0058) - Raeume, Plaetze, Fristen, Grenzen, ohne Browser.
 *
 *   cd treff && npm ci && cd .. && node werkzeug/treff-pruefen.mjs
 *
 * Startet den Treff (treff/treff.mjs) im selben Prozess auf einem freien Port,
 * mit vorstellbarer Uhr, und spricht mit ihm ueber den WebSocket von Node:
 *
 *   1. Raum oeffnen, mit drei Bildwoertern beitreten, ein dritter kommt nicht hinein.
 *   2. Weitergereicht wird Text und Binaeres, beides unveraendert; Arten des Treffs,
 *      unbekannte Arten und zu Grosses nicht.
 *   3. Falsche Codes: nach zehn Fehlversuchen ist Schluss fuer diese IP.
 *   4. Abriss: Der andere hoert "weg"; mit dem Schluessel kommt man zurueck, mit
 *      einem falschen nicht; nach 90 Sekunden ist der Platz noch frei, nach zwei Minuten
 *      (Uhr vorgestellt) ist der Raum zu (WIEDERKOMMEN_MS, ADR 0076).
 *   5. Verlassen schliesst den Raum fuer beide.
 *   6. Nach 30 Minuten ist ein Raum mit zwei Kindern noch offen (ADR 0076), nach zwei
 *      Stunden ist jeder zu, nach 10 Minuten ohne Gast auch.
 *   7. Wer zu viele Nachrichten schickt oder zu grosse, fliegt.
 *   8. Fremde Herkunft wird abgewiesen, /gesund antwortet, SIGTERM schliesst sauber,
 *      und in der Ausgabe des Programms steht keine IP.
 *   9. Raeume je Tag (ADR 0103): nur ueber den eigenen Port (TREFF_ZAEHLUNG_PORT), dort nur
 *      GET /zaehlung; geoeffnet und zu zweit je Tag, sieben Tage, ohne Code oder IP.
 *
 * Laeuft in der CI (Job "bauen"). Exit 0 gruen, 1 rot.
 */
import { spawn } from "node:child_process";
import { request } from "node:http";
import { fileURLToPath } from "node:url";
import { treffStarten } from "../treff/treff.mjs";
import { FASSUNG, RAUM_LEBT_MS, SCHLUSS, WIEDERKOMMEN_MS, eingabeKodieren } from "../src/logik/fern-protokoll.ts";

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

let versatz = 0;
const uhr = () => Date.now() + versatz;
const t = await treffStarten({ port: 0, uhr, taktMs: 40, grenzen: { fehlversucheJeIp: 10, ersteNachrichtMs: 60_000 } });

/** Ein Geraet: Verbindung plus alles, was ankam. */
async function geraet(adresse = t.adresse) {
  const ws = new WebSocket(adresse);
  ws.binaryType = "arraybuffer";
  const post = [], g = { ws, post, zu: null };
  ws.onmessage = (e) => post.push(typeof e.data === "string" ? JSON.parse(e.data) : new Uint8Array(e.data));
  ws.onclose = (e) => { g.zu = e.code; };
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
  g.senden = (o) => ws.send(typeof o === "string" || o instanceof Uint8Array ? o : JSON.stringify(o));
  /** Wartet auf die naechste Nachricht, die `passt`. */
  g.warten = async (passt = () => true, ms = 2000) => {
    const bis = Date.now() + ms;
    while (Date.now() < bis) {
      const i = post.findIndex(passt);
      if (i >= 0) return post.splice(i, 1)[0];
      await schlaf(10);
    }
    return null;
  };
  g.zuWarten = async (ms = 2000) => { const bis = Date.now() + ms; while (g.zu === null && Date.now() < bis) await schlaf(10); return g.zu; };
  return g;
}
const art = (a) => (n) => !(n instanceof Uint8Array) && n.art === a;

/** Ein Raum mit zwei Geraeten darin. */
async function paar() {
  const a = await geraet();
  a.senden({ art: "oeffnen", fassung: FASSUNG });
  const raum = await a.warten(art("raum"));
  const b = await geraet();
  b.senden({ art: "beitreten", fassung: FASSUNG, code: raum.code });
  const rb = await b.warten(art("raum"));
  await a.warten(art("da"));
  return { a, b, raum, rb };
}

// --- 1. RAUM -------------------------------------------------------------------------------
console.log("Raum:");
{
  const a = await geraet();
  a.senden({ art: "oeffnen", fassung: FASSUNG });
  const raum = await a.warten(art("raum"));
  pruefe(raum?.platz === 0 && raum.code.length === 3 && /^[0-9a-f]{32}$/.test(raum.schluessel) && raum.andere === false,
    `Raum offen: ${raum?.code.join(" ")}, Platz 0`);
  const b = await geraet();
  b.senden({ art: "beitreten", fassung: FASSUNG, code: raum.code });
  const rb = await b.warten(art("raum"));
  pruefe(rb?.platz === 1 && rb.andere === true && rb.schluessel !== raum.schluessel, "beigetreten: Platz 1, eigener Schluessel");
  pruefe(!!(await a.warten(art("da"))), "der Gastgeber hoert: da");
  const c = await geraet();
  c.senden({ art: "beitreten", fassung: FASSUNG, code: raum.code });
  pruefe((await c.warten(art("fehler")))?.grund === "voll", "ein Dritter: voll");
  const d = await geraet();
  d.senden({ art: "oeffnen", fassung: FASSUNG + 1 });
  pruefe((await d.warten(art("fehler")))?.grund === "fassung", "andere Fassung: abgewiesen");
  for (const g of [a, b, c, d]) g.ws.close(SCHLUSS.verlassen);
}

// --- 2. WEITERREICHEN ----------------------------------------------------------------------
console.log("Weiterreichen:");
{
  const { a, b } = await paar();
  a.senden({ art: "summe", lauf: 1, epoche: 0, bild: 60, summe: "0badf00d" });
  pruefe((await b.warten(art("summe")))?.summe === "0badf00d", "Text kommt unveraendert an");
  const e = eingabeKodieren(1, 61, [1, 2, 3]);
  b.senden(e);
  const x = await a.warten((n) => n instanceof Uint8Array);
  pruefe(x && x.length === e.length && x.every((v, i) => v === e[i]), "Eingabe (binaer) kommt unveraendert an");
  a.senden({ art: "zurueck" });
  a.senden(new Uint8Array([9, 1, 2]));
  a.senden(new Uint8Array(65).fill(1));
  a.senden("kein json");
  a.senden({ art: "emote", nr: 1 });
  const naechste = await b.warten(() => true);
  pruefe(naechste?.art === "emote", "Art des Treffs, unbekannte Art, zu grosse Eingabe, kein JSON: nicht weitergereicht");
  a.ws.close(SCHLUSS.verlassen); b.ws.close(SCHLUSS.verlassen);
}

// --- 3. FALSCHE CODES -----------------------------------------------------------------------
console.log("Falsche Codes:");
// Der Dritte aus Teil 1 war schon ein Fehlversuch: das Fenster vorstellen, damit hier zehn bleiben.
versatz += 11 * 60 * 1000; t.pruefen(); versatz = 0;
{
  const a = await geraet();
  a.senden({ art: "oeffnen", fassung: FASSUNG });
  const raum = await a.warten(art("raum"));
  const falsch = raum.code[0] === "ball" ? ["wolf", "wolf", "wolf"] : ["ball", "ball", "ball"];
  const r = await geraet();
  const gruende = [];
  for (let i = 0; i < 11; i++) {
    r.senden({ art: "beitreten", fassung: FASSUNG, code: i === 0 ? falsch : [falsch[0], raum.code[1], "tee"] });
    gruende.push((await r.warten(art("fehler")))?.grund);
  }
  pruefe(gruende.slice(0, 10).every((g) => g === "unbekannt" || g === "voll") && gruende[10] === "zu-oft",
    `zehn Fehlversuche, dann zu-oft (${gruende.join(" ")})`);
  r.senden({ art: "beitreten", fassung: FASSUNG, code: raum.code });
  pruefe((await r.warten(art("fehler")))?.grund === "zu-oft", "auch der richtige Code geht dann nicht mehr");
  a.ws.close(SCHLUSS.verlassen); r.ws.close();
}
// Die Fehlversuche dieser IP vergessen lassen (das Fenster vorstellen).
versatz += 11 * 60 * 1000; t.pruefen(); versatz = 0;

// --- 4. ABRISS UND WIEDERKOMMEN ---------------------------------------------------------------
console.log("Abriss und Wiederkommen:");
{
  const { a, b, raum, rb } = await paar();
  b.ws.close();                                   // kein "verlassen": abgerissen
  pruefe(!!(await a.warten(art("weg"))), "der andere hoert: weg");
  const falsch = await geraet();
  falsch.senden({ art: "wiederkommen", fassung: FASSUNG, code: raum.code, platz: 1, schluessel: "0".repeat(32) });
  pruefe((await falsch.warten(art("fehler")))?.grund === "schluessel", "falscher Schluessel: abgewiesen");
  const b2 = await geraet();
  b2.senden({ art: "wiederkommen", fassung: FASSUNG, code: raum.code, platz: 1, schluessel: rb.schluessel });
  const r2 = await b2.warten(art("raum"));
  pruefe(r2?.platz === 1 && r2.andere === true, "mit dem Schluessel wieder drin");
  pruefe(!!(await a.warten(art("zurueck"))), "der andere hoert: zurueck");
  a.senden({ art: "emote", nr: 0 });
  pruefe(!!(await b2.warten(art("emote"))), "danach geht es weiter");
  b2.ws.close();
  await a.warten(art("weg"));
  versatz += 90_000;
  pruefe(!(await a.warten(art("zu"), 2500)) && t.raeume() === 1, "nach 90 Sekunden ohne Rueckkehr: der Platz ist noch frei");
  versatz = WIEDERKOMMEN_MS + 1000;
  const zu = await a.warten(art("zu"), 3000);
  versatz = 0;
  pruefe(WIEDERKOMMEN_MS === 2 * 60 * 1000 && zu?.grund === "weg", "nach zwei Minuten ohne Rueckkehr: Raum zu (weg)");
  const b3 = await geraet();
  b3.senden({ art: "wiederkommen", fassung: FASSUNG, code: raum.code, platz: 1, schluessel: rb.schluessel });
  pruefe((await b3.warten(art("fehler")))?.grund === "abgelaufen", "danach kommt keiner mehr zurueck");
  for (const g of [falsch, b3]) g.ws.close();
}

// --- 5. VERLASSEN -------------------------------------------------------------------------------
console.log("Verlassen:");
{
  const { a, b } = await paar();
  a.ws.close(SCHLUSS.verlassen);
  pruefe((await b.warten(art("zu")))?.grund === "verlassen" && (await b.zuWarten()) === SCHLUSS.zu, "der andere hoert: zu (verlassen)");
  pruefe(t.raeume() === 0, "kein Raum mehr offen");
}

// --- 6. FRISTEN ----------------------------------------------------------------------------------
console.log("Fristen:");
{
  const { a, b } = await paar();
  // Bis ADR 0076 war hier nach 30 Minuten Schluss, mitten im Spiel. Jetzt spielen beide weiter.
  versatz += 30 * 60 * 1000 + 1000;
  const frueh = await a.warten(art("zu"), 2500);
  a.senden({ art: "summe", lauf: 1, epoche: 0, bild: 60, summe: "0badf00d" });
  const noch = await b.warten(art("summe"), 2000);
  pruefe(!frueh && !!noch && t.raeume() === 1, "nach 30 Minuten: der Raum ist noch offen, es wird weitergereicht");
  versatz = RAUM_LEBT_MS + 1000;
  const za = await a.warten(art("zu"), 3000), zb = await b.warten(art("zu"), 3000);
  versatz = 0;
  pruefe(RAUM_LEBT_MS === 2 * 60 * 60 * 1000 && za?.grund === "abgelaufen" && zb?.grund === "abgelaufen",
    "nach zwei Stunden: zu (abgelaufen), fuer beide");
  const c = await geraet();
  c.senden({ art: "oeffnen", fassung: FASSUNG });
  await c.warten(art("raum"));
  versatz += 10 * 60 * 1000 + 1000;
  pruefe((await c.warten(art("zu"), 3000))?.grund === "abgelaufen", "10 Minuten ohne Gast: zu");
  versatz = 0;
  pruefe(t.raeume() === 0, "kein Raum mehr offen");
}

// --- 7. GRENZEN ----------------------------------------------------------------------------------
console.log("Grenzen:");
{
  const { a, b } = await paar();
  for (let i = 0; i < 600; i++) a.senden({ art: "emote", nr: 0 });
  pruefe((await a.zuWarten()) === SCHLUSS.zuSchnell, "600 Nachrichten auf einmal: Verbindung zu (zu schnell)");
  pruefe(!!(await b.warten(art("weg"))), "der andere hoert: weg - der Platz bleibt frei");
  b.ws.close(SCHLUSS.verlassen);
  const c = await geraet();
  c.senden({ art: "oeffnen", fassung: FASSUNG });
  await c.warten(art("raum"));
  c.senden(new Uint8Array(256 * 1024 + 100).fill(2));
  pruefe((await c.zuWarten()) === 1009, "eine Nachricht ueber 256 KB: Verbindung zu");
  const d = await geraet();
  d.senden(new Uint8Array([1, 0, 0, 0, 0, 0, 1, 0]));
  pruefe((await d.zuWarten()) === SCHLUSS.kaputt, "vor dem Raum etwas anderes als oeffnen/beitreten: Verbindung zu");
}

// --- 8. HERKUNFT, GESUND, PROGRAMM ----------------------------------------------------------------
console.log("Herkunft, Gesundheit, Programm:");
{
  const t2 = await treffStarten({ port: 0, herkunft: "https://games.fehntjer-woelfe.de" });
  const status = (origin) => new Promise((r) => {
    const q = request({ port: t2.port, host: "127.0.0.1", path: "/", headers: {
      Connection: "Upgrade", Upgrade: "websocket", "Sec-WebSocket-Version": "13", "Sec-WebSocket-Key": "dGhlIHNhbXBsZSBub25jZQ==",
      ...(origin ? { Origin: origin } : {}) } });
    q.on("upgrade", (res, s) => { s.destroy(); r(res.statusCode); });
    q.on("response", (res) => { r(res.statusCode); res.resume(); });
    q.on("error", () => r(0));
    q.end();
  });
  pruefe((await status("https://example.org")) === 403 && (await status(null)) === 403, "fremde oder fehlende Herkunft: 403");
  pruefe((await status("https://games.fehntjer-woelfe.de")) === 101, "das Spiel selbst: angenommen");
  const g = await (await fetch(`http://127.0.0.1:${t2.port}/gesund`)).json();
  pruefe(g.ok === true && g.raeume === 0, "/gesund antwortet");
  await t2.schliessen();
}
{
  const programm = fileURLToPath(new URL("../treff/treff.mjs", import.meta.url));
  const kind = spawn(process.execPath, [programm], { env: { ...process.env, TREFF_PORT: "0" }, stdio: ["ignore", "pipe", "pipe"] });
  let ausgabe = "";
  kind.stdout.on("data", (d) => { ausgabe += d; }); kind.stderr.on("data", (d) => { ausgabe += d; });
  for (let i = 0; i < 100 && !/Port (\d+)/.test(ausgabe); i++) await schlaf(50);
  const port = Number(/Port (\d+)/.exec(ausgabe)?.[1]);
  const a = await geraet(`ws://127.0.0.1:${port}`);
  a.senden({ art: "oeffnen", fassung: FASSUNG });
  const raum = await a.warten(art("raum"));
  const b = await geraet(`ws://127.0.0.1:${port}`);
  b.senden({ art: "beitreten", fassung: FASSUNG, code: raum.code });
  await b.warten(art("raum"));
  b.ws.close();
  await a.warten(art("weg"));
  const ende = new Promise((r) => kind.on("exit", (c) => r(c)));
  kind.kill("SIGTERM");
  if (process.platform === "win32") {
    // Windows kennt kein SIGTERM: kill() beendet den Prozess hart. Geprueft wird das in der CI (Linux).
    await ende;
    console.log("  (SIGTERM unter Windows nicht pruefbar - in der CI unter Linux)");
  } else {
    const zu = await a.warten(art("zu"), 3000);
    pruefe(zu?.grund === "ende" && (await ende) === 0, "SIGTERM: allen Raeumen zu (ende), Exit 0");
  }
  pruefe(!/\d+\.\d+\.\d+\.\d+|::1|::ffff/.test(ausgabe), `keine IP in der Ausgabe: ${JSON.stringify(ausgabe.trim())}`);
}

// --- 9. RAEUME JE TAG ---------------------------------------------------------------------------
console.log("Raeume je Tag (Zaehl-Port fuer den Leitstand):");
{
  let jetzt = Date.parse("2027-01-10T12:00:00Z");
  const t3 = await treffStarten({ port: 0, uhr: () => jetzt, zaehlungPort: 0 });
  pruefe(t.zaehlungPort === null && typeof t3.zaehlungPort === "number" && t3.zaehlungPort !== t3.port, "ohne Angabe kein Zaehl-Port; mit Angabe ein eigener");
  const zaehlung = async () => (await fetch(`http://127.0.0.1:${t3.zaehlungPort}/zaehlung`)).json();
  const oeffnen = async () => {
    const a = await geraet(t3.adresse);
    a.senden({ art: "oeffnen", fassung: FASSUNG });
    return { a, raum: await a.warten(art("raum")) };
  };
  const { a: a1, raum } = await oeffnen();
  const b1 = await geraet(t3.adresse);
  b1.senden({ art: "beitreten", fassung: FASSUNG, code: raum.code });
  await b1.warten(art("raum"));
  const { a: a2 } = await oeffnen();
  let z = await zaehlung();
  pruefe(z.tage.length === 1 && z.tage[0].tag === "2027-01-10" && z.tage[0].geoeffnet === 2 && z.tage[0].zuzweit === 1 && typeof z.seit === "number",
    "zwei Raeume geoeffnet, einer davon zu zweit");
  const text = JSON.stringify(z);
  pruefe(!text.includes(raum.code.join?.("") ?? String(raum.code)) && !/127\.0\.0\.1|::1/.test(text) && Object.keys(z).join() === "seit,tage",
    "darin kein Code und keine IP, nur Tage und Zahlen");
  for (const x of [a1, b1, a2]) x.ws.close();
  for (let i = 1; i <= 9; i++) { jetzt += 86_400_000; const { a } = await oeffnen(); a.ws.close(); }
  z = await zaehlung();
  pruefe(z.tage.length === 7 && z.tage.at(-1).tag === "2027-01-19", "hoechstens sieben Tage im Speicher");
  const anders = await fetch(`http://127.0.0.1:${t3.zaehlungPort}/gesund`);
  const imSpiel = await fetch(`http://127.0.0.1:${t3.port}/zaehlung`);
  pruefe(anders.status === 404 && imSpiel.status !== 200, "auf dem Zaehl-Port nur /zaehlung; auf dem Port des Spiels keine Zaehlung");
  await t3.schliessen();
}

await t.schliessen();
console.log(rot ? `\n${rot} ROT` : "\nALLES GRUEN");
process.exit(rot ? 1 : 0);
