#!/usr/bin/env node
/**
 * DER LEITSTAND - der Verwaltungsbereich des Betreibers (ADR 0096, Plan
 * plaene/2026-12-31-leitstand.md). Stufe 1: anmelden und lesen. Stufe 2: Eingriffe an
 * Profilen und Bestenliste, jeder mit Grund, Protokoll und Ruecknahme (leitstand/aktionen.mjs).
 * Dazu die Moderation des Markts (leitstand/markt.mjs, ADR 0101), im selben Register.
 *
 * Eine eigene Webseite unter eigener Herkunft (https://leitstand.fehntjer-woelfe.de),
 * nicht in der App, ohne Knopf im Spiel. Der Dienst liefert Seite und Schnittstelle
 * selbst aus, darum gilt fuer beides dieselbe Herkunft: Cookie mit SameSite=Strict,
 * keine CORS-Kopfzeilen, CSP mit 'self'.
 *
 * Konfiguration nur ueber Umgebungsvariablen:
 *
 *   LEITSTAND_HERKUNFT   https://leitstand.fehntjer-woelfe.de - genau so muss der Kopf
 *                        Origin lauten, und daraus kommt die rpID der Passkeys. Pflicht.
 *   PGHOST, PGPORT, PGDATABASE, PGUSER   die Datenbank, PGUSER ist die Rolle des laufenden
 *                        Dienstes (leitstand_dienst), nicht der Besitzer des Schemas
 *   LEITSTAND_DB_PASSWORT_DATEI   Datei mit dem Passwort (Docker-Secret)
 *   DATABASE_URL         statt der PG*-Variablen. Fehlt beides: PGlite im Speicher, mit
 *                        leeren Tabellen (nur Entwicklung)
 *   LEITSTAND_SCHEMA     "leitstand"
 *   LEITSTAND_PORT       5295
 *   LEITSTAND_HOST       127.0.0.1 (im Container: 0.0.0.0)
 *   LEITSTAND_VERTRAUTER_PROXY  wem X-Forwarded-For geglaubt wird (wie beim Abgleich)
 *   LEITSTAND_ZAEHLUNG_TOKEN_DATEI  Bearer fuer GET /gesund/zaehlung (Icinga), mindestens
 *                        24 Zeichen. Fehlt sie, gibt es den Weg nicht.
 *   LEITSTAND_AUS        "an": Notschalter, dann antwortet nur noch /gesund.
 *   LEITSTAND_SIGNATUR_DATEI  privater Schluessel fuer die Namen des Betreibers (Stufe 2,
 *                        einrichten.mjs schluessel). Fehlt sie, bleiben Namen unsigniert.
 *   LEITSTAND_TREFF      interne Adresse des Zaehl-Ports im Treff (Stufe 3), etwa http://treff:8798
 *                        (dort TREFF_ZAEHLUNG_PORT). Dann holt der Leitstand stuendlich die Raeume je Tag
 *                        ab. Fehlt sie, bleibt die Karte "Treff" leer.
 *   LEITSTAND_QUELLKARTEN  Ordner mit den Quellkarten der Spielbaue, ein Unterordner je Bau
 *                        (Inhalt des Images "fehntjer-woelfe-quellkarten:<tag>", ADR 0108),
 *                        nur lesend eingehaengt. Dann zeigt ein Fehlerbericht seine Stellen im
 *                        Quelltext. Neue Baue im Ordner sieht der Dienst nach 5 Minuten, ohne
 *                        Neustart; die Startzeile nennt, wie viele Karten und Baue er vorfand.
 *
 *   LEITSTAND_HERKUNFT=http://localhost:5295 npm run leitstand --prefix server
 *                        lokal, mit PGlite im Speicher; der Einrichtungscode steht dann in der Ausgabe
 *
 * Die Migrationen des Schemas laufen NICHT hier, sondern mit der Besitzerrolle in
 * einem eigenen Lauf (server/leitstand/einrichten.mjs migrieren). Der Dienst wartet,
 * bis Schema und Leserechte da sind. Jede Abfrage laeuft abgeschirmt (fester
 * search_path, row_security=off; leitstand/gemeinsam.mjs), Tabellen des Abgleichs
 * liest er nur ueber die Funktionen des Lesers (leitstand/schema.mjs).
 *
 * Wege (siehe Plan, Abschnitt "Endpunkte"): GET fuer die Seite, /robots.txt, /gesund und
 * /gesund/zaehlung; alles andere POST mit JSON unter /api/, auch zum Lesen - so steht
 * keine Profil-ID und kein Suchbegriff in einer Adresse und damit in keinem Protokoll
 * eines Proxys. Keine IP wird gespeichert; die Bremsen kennen sie nur im Speicher.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pglite, postgres, wartenAuf, zielAusUmgebung, einrichten } from "./datenbank.mjs";
import { clientIp, ipSchluessel, proxyPruefer, zaehler } from "./netz.mjs";
import { anmeldung, ANMELDE_GRENZEN, codeErzeugen } from "./leitstand/anmeldung.mjs";
import { aktionen } from "./leitstand/aktionen.mjs";
import { marktModeration } from "./leitstand/markt.mjs";
import { signiererLaden } from "./leitstand/signatur.mjs";
import { ansichten } from "./leitstand/ansichten.mjs";
import { zaehlerAnsicht } from "./leitstand/zaehler.mjs";
import { namenNachsignieren, namenStand } from "./leitstand/namen.mjs";
import { abgeschirmt, Fehler, gleich, gesperrtBis, sha } from "./leitstand/gemeinsam.mjs";
import { kartenStand } from "./quellkarten.mjs";
import { istName, LS_MIGRATIONEN_ZAHL, schemaEinrichten, schemaStand, schemaTeileFehlen } from "./leitstand/schema.mjs";

export const LEITSTAND_GRENZEN = {
  ...ANMELDE_GRENZEN,
  /** Anfragen an /api je IP und Minute (nur im Speicher). */
  jeMinute: 120,
  /** Falsche Bearer an /gesund/zaehlung je IP in 10 Minuten. */
  zaehlungFehler: 10,
  koerperHoechstens: 64 * 1024,
};

/**
 * Die Kopfzeilen jeder Antwort. Die CSP verbietet Skript ausser der eigenen Datei,
 * jeden Stil ausser der eigenen Datei, jedes Einbetten, und mit Trusted Types jedes
 * innerHTML: Die Seite baut alles mit textContent (server/leitstand/seite/leitstand.js).
 */
export const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; manifest-src 'self'; "
  + "base-uri 'none'; form-action 'self'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'";
const KOPF = {
  "Content-Security-Policy": CSP,
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "X-Robots-Tag": "noindex, nofollow",
};

const SEITE = fileURLToPath(new URL("./leitstand/seite/", import.meta.url));
const ARTEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
                ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const DATEIEN = { "/": "index.html", "/leitstand.js": "leitstand.js", "/stil.css": "stil.css", "/symbol.svg": "symbol.svg",
                  "/manifest.webmanifest": "manifest.webmanifest" };

/**
 * Startet den Leitstand auf einer Datenbank, deren Schema schon eingerichtet ist.
 * `datenbank` gehoert dem Aufrufer.
 */
export async function leitstandStarten({
  datenbank, herkunft, port = 5295, host = "127.0.0.1", schema = "leitstand", uhr = Date.now, grenzen = {},
  zaehlungToken = "", proxy = "", aus = false, signierer = null, quellkarten = null, treff = null, treffAbholen = fetch, rueckfrageGrenzen = {},
} = {}) {
  if (!istName(schema)) throw new Error(`Kein gueltiges Schema: ${schema}`);
  const h = new URL(herkunft);
  if (!/^https?:$/.test(h.protocol) || h.origin !== herkunft) throw new Error(`LEITSTAND_HERKUNFT muss eine Herkunft sein wie https://leitstand.fehntjer-woelfe.de, nicht ${herkunft}`);
  if (zaehlungToken && zaehlungToken.length < 24) throw new Error("Der Bearer fuer /gesund/zaehlung braucht mindestens 24 Zeichen");
  const G = { ...LEITSTAND_GRENZEN, ...grenzen };
  const db = abgeschirmt(datenbank), S = schema;
  const vertraut = proxyPruefer(proxy);
  const a = anmeldung({ db, S, uhr, grenzen: G, herkunft });
  // Die Namen der Erbauer rechnet die Ansicht (Name vom Betreiber vorn); sie entsteht erst nach den Aktionen.
  let v = null;
  const markt = marktModeration({ db, S, uhr, namen: (ids) => v.namenVon(ids) });
  const k = aktionen({ db, S, uhr, signierer, register: [markt] });
  v = ansichten({ db, S, uhr, betreiberSicht: k.betreiberSicht, quellkarten, marktZaehlung: markt.zaehlung,
    namenStand: () => namenStand({ db, S, signierer }), rueckfrageGrenzen });
  // Stufe 3: die anonymen Zaehler und die Raeume im Treff.
  const z = zaehlerAnsicht({ db, S, uhr, treff: treff ? String(treff).replace(/\/+$/, "") : null, abholen: treffAbholen });
  const WEGE = { ...a.wege, ...v.wege, ...k.wege, ...markt.wege, ...z.wege };
  const proMinute = zaehler(60_000, uhr), zaehlungFehler = zaehler(10 * 60_000, uhr);
  const tokenHash = zaehlungToken ? sha(`fehntjer-woelfe:leitstand:zaehlung:${zaehlungToken}`) : null;

  const dateien = new Map(Object.entries(DATEIEN).map(([weg, datei]) => {
    const inhalt = readFileSync(join(SEITE, datei));
    return [weg, { inhalt, art: ARTEN[extname(datei)], etag: `"${sha(inhalt).toString("base64url").slice(0, 16)}"` }];
  }));

  const senden = (res, status, kopf, inhalt) => {
    if (res.headersSent) return;
    res.writeHead(status, { ...KOPF, ...kopf });
    res.end(inhalt);
  };
  const json = (res, status, inhalt, kopf = {}) =>
    senden(res, status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...kopf }, JSON.stringify(inhalt));

  async function zaehlung() {
    const jetzt = uhr(), stunde = jetzt - 3600_000, tag = jetzt - 24 * 3600_000;
    const z = (await db.abfrage(`SELECT
        count(*) FILTER (WHERE aktion = 'anmeldung' AND zeit >= $1)::int AS anmeldungen1h,
        count(*) FILTER (WHERE aktion = 'anmeldung' AND zeit >= $2)::int AS anmeldungen24h,
        count(*) FILTER (WHERE ergebnis = 'abgelehnt' AND zeit >= $1)::int AS fehlversuche1h,
        count(*) FILTER (WHERE ergebnis = 'abgelehnt' AND zeit >= $2)::int AS fehlversuche24h,
        count(*) FILTER (WHERE aktion = 'passkey-angelegt' AND zeit >= $2)::int AS neue_passkeys24h,
        count(*) FILTER (WHERE aktion IN ('rueckfrage-gesucht', 'rueckfrage-gebremst') AND zeit >= $1)::int AS rueckfragen1h
      FROM ${S}.protokoll WHERE zeit >= $2`, [stunde, tag])).rows[0];
    const p = (await db.abfrage(`SELECT count(*) FILTER (WHERE gesperrt IS NULL)::int AS aktiv FROM ${S}.zugang`)).rows[0];
    // fehlversuche: was im Protokoll steht (mit offener Herausforderung); verworfen1h: Antworten ohne
    // eine, nur im Speicher - viele davon sind Rauschen oder ein Versuch, die Bremse auszuloesen.
    const m = a.stand();
    return {
      jetzt, anmeldungen1h: z.anmeldungen1h, anmeldungen24h: z.anmeldungen24h, fehlversuche1h: z.fehlversuche1h,
      fehlversuche24h: z.fehlversuche24h, verworfen1h: m.verworfen1h, neuePasskeys24h: z.neue_passkeys24h, passkeys: p.aktiv,
      // Stufe 3: Suchen nach Rueckfragenummern in der letzten Stunde (viele: jemand zaehlt durch).
      rueckfragen1h: z.rueckfragen1h,
      // Markt (ADR 0101): Level, die auf den Betreiber warten; null, solange die Moderation nicht eingerichtet ist.
      marktGemeldet: (await markt.zaehlung())?.gemeldet ?? null,
      sperre: { anmeldung: await gesperrtBis(db.abfrage, S, uhr, "alle"), einrichtenIps: m.einrichtenRuht },
    };
  }

  async function get(req, res, weg, ip) {
    if (weg === "/gesund") {
      try { await db.abfrage("SELECT 1"); } catch { json(res, 503, { ok: false }); return; }
      json(res, 200, { ok: true, ...(aus ? { aus: true } : {}) });
      return;
    }
    if (aus) { json(res, 503, { fehler: "Der Leitstand ist abgeschaltet." }); return; }
    if (weg === "/gesund/zaehlung") {
      if (!tokenHash) { json(res, 404, { fehler: "Unbekannter Weg" }); return; }
      if (zaehlungFehler.stand(ip) >= G.zaehlungFehler) { json(res, 429, { fehler: "Zu viele Versuche" }); return; }
      const kopf = String(req.headers.authorization ?? "");
      const gegeben = /^Bearer \S+$/.test(kopf) ? sha(`fehntjer-woelfe:leitstand:zaehlung:${kopf.slice(7)}`) : null;
      if (!gegeben || !gleich(gegeben.toString("hex"), tokenHash.toString("hex"))) { zaehlungFehler.zaehlen(ip); json(res, 401, { fehler: "Nicht berechtigt" }); return; }
      json(res, 200, await zaehlung());
      return;
    }
    if (weg === "/robots.txt") { senden(res, 200, { "Content-Type": "text/plain; charset=utf-8" }, "User-agent: *\nDisallow: /\n"); return; }
    const d = dateien.get(weg);
    if (!d) { json(res, 404, { fehler: "Unbekannter Weg" }); return; }
    if (req.headers["if-none-match"] === d.etag) { senden(res, 304, { ETag: d.etag, "Cache-Control": "no-cache" }); return; }
    senden(res, 200, { "Content-Type": d.art, ETag: d.etag, "Cache-Control": "no-cache" }, req.method === "HEAD" ? undefined : d.inhalt);
  }

  async function post(req, res, weg, ip, text) {
    const w = WEGE[weg];
    if (!w) throw new Fehler(404, "Unbekannter Weg");
    let koerper = {};
    if (text) { try { koerper = JSON.parse(text); } catch { throw new Fehler(400, "Kein JSON"); } }
    if (!koerper || typeof koerper !== "object" || Array.isArray(koerper)) throw new Fehler(400, "Kein Objekt");
    const ctx = { ip, sitzung: await a.sitzungLesen(req), cookie: null };
    if (!w.frei) {
      if (!ctx.sitzung) throw new Fehler(401, "Nicht angemeldet");
      // Gegen fremde Formulare, zusaetzlich zu SameSite und Origin.
      if (!gleich(String(req.headers["x-leitstand-schutz"] ?? ""), ctx.sitzung.schutz)) throw new Fehler(403, "Schutz-Token fehlt oder stimmt nicht");
      if (w.frisch && !a.istFrisch(ctx.sitzung)) throw new Fehler(403, "Bitte zuerst mit dem Passkey bestätigen.", { bestaetigen: true });
    }
    try {
      const ergebnis = await w.tun(koerper, ctx);
      json(res, 200, ergebnis, ctx.cookie ? { "Set-Cookie": ctx.cookie } : {});
    } catch (f) {
      if (ctx.cookie && f instanceof Fehler) f.cookie = ctx.cookie;
      throw f;
    }
  }

  const server = createServer((req, res) => {
    // Die Bremsen zaehlen je IPv4-Adresse oder IPv6-/64-Netz; gespeichert wird beides nie.
    const ip = ipSchluessel(clientIp(req, vertraut));
    const weg = (req.url ?? "").split("?")[0];
    const fehler = (f) => {
      // Ohne Detail und Parameter der Datenbank (darin koennen Werte aus der Anfrage stehen).
      if (!(f instanceof Fehler)) console.error("Fehler im Leitstand:", f?.code ?? "", String(f?.message ?? f).slice(0, 200));
      // Nur eigene Fehlertexte gehen hinaus, und nur als JSON mit nosniff; fremde Ausnahmen bleiben im Log.
      const text = f instanceof Fehler ? String(f.message) : "Fehler im Leitstand";
      json(res, f instanceof Fehler ? f.status : 500, { fehler: text, ...(f instanceof Fehler ? f.mehr ?? {} : {}) },
        f?.cookie ? { "Set-Cookie": f.cookie } : {});
    };
    if (req.method === "GET" || req.method === "HEAD") { get(req, res, weg, ip).catch(fehler); return; }
    if (req.method !== "POST" || !weg.startsWith("/api/")) { json(res, 405, { fehler: "Nicht erlaubt" }, { Allow: "GET, POST" }); req.resume(); return; }
    if (aus) { json(res, 503, { fehler: "Der Leitstand ist abgeschaltet." }); req.resume(); return; }
    if (proMinute.zaehlen(ip) > G.jeMinute) { json(res, 429, { fehler: "Zu viele Anfragen" }); req.resume(); return; }
    // Genau die eigene Herkunft, und nur JSON: Ein fremdes Formular kann beides nicht.
    if (req.headers.origin !== herkunft) { json(res, 403, { fehler: "Fremde Herkunft" }); req.resume(); return; }
    if (!/^application\/json(;|$)/i.test(String(req.headers["content-type"] ?? ""))) { json(res, 415, { fehler: "Nur JSON" }); req.resume(); return; }
    const teile = [];
    let laenge = 0, zuGross = false;
    req.on("data", (c) => {
      laenge += c.length;
      if (laenge > G.koerperHoechstens) {
        if (!zuGross) { zuGross = true; teile.length = 0; json(res, 413, { fehler: "Zu gross" }); }
        if (laenge > 4 * G.koerperHoechstens) req.destroy();
        return;
      }
      teile.push(c);
    });
    req.on("end", () => { if (!zuGross) post(req, res, weg, ip, Buffer.concat(teile).toString("utf8")).catch(fehler); });
  });

  const aufraeumen = async () => {
    proMinute.aufraeumen(); zaehlungFehler.aufraeumen();
    await a.aufraeumen();
    await db.abfrage(`SELECT ${S}.protokoll_aufraeumen()`);
    await db.abfrage(`SELECT ${S}.protokoll_geloeschte()`);
    await v.tagesstandSchreiben();
    // Stufe 3: Namen mit dem jetzigen Schluessel signieren (nach einem Wechsel oder ohne Schluessel gesetzt).
    const n = await namenNachsignieren({ db, S, uhr, signierer });
    if (n.signiert) console.log(`Namen nachsigniert: ${n.signiert} (Schluessel ${signierer.nummer})`);
    // Raeume im Treff: Tage aelter als 90 Tage zu Wochen, Wochen nach zwei Jahren weg (ADR 0103, Nachtrag).
    await z.treffVerdichten();
    await z.treffAbholen();
  };
  await aufraeumen();
  const zeitgeber = setInterval(() => { void aufraeumen().catch((f) => console.error("Aufraeumen:", f.message)); }, 3600_000);
  zeitgeber.unref();

  await new Promise((r) => server.listen(port, host, r));
  const { port: echt } = server.address();
  return {
    adresse: `http://${host === "0.0.0.0" ? "127.0.0.1" : host}:${echt}`,
    aufraeumen,
    treffAbholen: z.treffAbholen,
    treffVerdichten: z.treffVerdichten,
    schliessen: (fristMs = 10_000) => new Promise((r) => {
      clearInterval(zeitgeber);
      const hart = setTimeout(() => server.closeAllConnections?.(), fristMs);
      server.close(() => { clearTimeout(hart); r(); });
      server.closeIdleConnections?.();
    }),
  };
}

/**
 * Wartet, bis das Schema den Stand hat, den dieser Dienst kennt, und die Leserechte
 * auf die Tabellen des Abgleichs da sind. Beim Start im Betrieb kann der Dienst vor
 * der Migration oder vor dem Abgleich bereit sein.
 */
export async function aufSchemaWarten(datenbank, schema, { abbruch = () => false, melden = console.error } = {}) {
  if (!istName(schema)) throw new Error(`Kein gueltiges Schema: ${schema}`);
  const db = abgeschirmt(datenbank);
  for (let n = 1; ; n++) {
    const stand = await schemaStand(db, schema);
    // Die Migrationen mit Namen (Stufe 3) zaehlen mit: Der Dienst braucht ihre Tabellen und Rechte.
    const fehlen = stand >= LS_MIGRATIONEN_ZAHL ? await schemaTeileFehlen(db, schema) : ["?"];
    let rechte = false;
    // Ueber die Funktionen des Lesers: Sie scheitern, solange der Abgleich ihm keine Leserechte gegeben hat.
    if (stand >= LS_MIGRATIONEN_ZAHL) {
      try {
        await db.abfrage(`SELECT 1 FROM ${schema}.abgleich_zaehlung(0, 0, 0)`);
        await db.abfrage(`SELECT 1 FROM ${schema}.bestenliste_laeufe('', '')`);
        await db.abfrage(`SELECT 1 FROM ${schema}.bestenliste_eintraege('', '')`);
        await db.abfrage(`SELECT 1 FROM ${schema}.fehler_berichte() LIMIT 1`);
        rechte = true;
      } catch { /* noch nicht */ }
    }
    if (stand >= LS_MIGRATIONEN_ZAHL && !fehlen.length && rechte) return true;
    melden(`Warte auf ${stand < LS_MIGRATIONEN_ZAHL ? `das Schema ${schema} (Stand ${stand}, gebraucht ${LS_MIGRATIONEN_ZAHL})`
      : fehlen.length ? `die Migrationen ${fehlen.join(", ")} (einrichten.mjs migrieren)` : "die Leserechte vom Abgleich-Dienst"} - Versuch ${n}`);
    for (let t = 0; t < 5000; t += 100) { if (abbruch()) return false; await new Promise((r) => setTimeout(r, 100)); }
  }
}

// --- ALS PROGRAMM ----------------------------------------------------------------------

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) {
  const e = process.env;
  let beenden = null, abgebrochen = false;
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { abgebrochen = true; if (beenden) beenden(s); else process.exit(0); });
  const schema = e.LEITSTAND_SCHEMA ?? "leitstand";
  const herkunft = e.LEITSTAND_HERKUNFT ?? "";
  if (!herkunft) { console.error("LEITSTAND_HERKUNFT fehlt (etwa https://leitstand.fehntjer-woelfe.de)."); process.exit(1); }
  const ziel = zielAusUmgebung({ ...e, ABGLEICH_DB_PASSWORT_DATEI: e.LEITSTAND_DB_PASSWORT_DATEI });
  let datenbank;
  if (ziel !== null) {
    datenbank = await postgres(ziel);
    if (!(await wartenAuf(datenbank, { abbruch: () => abgebrochen }))) process.exit(0);
    if (!(await aufSchemaWarten(datenbank, schema, { abbruch: () => abgebrochen }))) process.exit(0);
  } else {
    // Nur Entwicklung: alles in einer Datenbank im Speicher, als ein Benutzer.
    try { datenbank = await pglite(); }
    catch { console.error("Ohne Datenbank braucht der Leitstand PGlite (npm install in server/)."); process.exit(1); }
    await einrichten(datenbank);
    await schemaEinrichten(datenbank, { schema, dienstRolle: null });
    console.log("Ohne DATABASE_URL: PGlite im Speicher, leere Tabellen");
  }
  let zaehlungToken = "";
  if (e.LEITSTAND_ZAEHLUNG_TOKEN_DATEI) zaehlungToken = readFileSync(e.LEITSTAND_ZAEHLUNG_TOKEN_DATEI, "utf8").trim();
  // Stufe 2: Schluessel fuer die Namen (ohne: Namen ohne Signatur) und die Quellkarten der Spielbaue.
  let signierer = null;
  try { signierer = signiererLaden(e.LEITSTAND_SIGNATUR_DATEI || ""); }
  catch (f) { console.error(`LEITSTAND_SIGNATUR_DATEI: ${f.message}`); process.exit(1); }
  const quellkarten = e.LEITSTAND_QUELLKARTEN || null;
  const kartenText = quellkarten ? (({ karten, baue }) => karten ? `ja (${karten} Karten, ${baue} ${baue === 1 ? "Bau" : "Baue"})`
    : "ja (Ordner leer oder nicht lesbar)")(kartenStand(quellkarten)) : "nein";
  const d = await leitstandStarten({
    datenbank, herkunft, schema, port: Number(e.LEITSTAND_PORT ?? 5295), host: e.LEITSTAND_HOST ?? "127.0.0.1",
    proxy: e.LEITSTAND_VERTRAUTER_PROXY ?? "", zaehlungToken, aus: e.LEITSTAND_AUS === "an", signierer, quellkarten,
    treff: e.LEITSTAND_TREFF || null,
  });
  console.log(`Leitstand laeuft: ${d.adresse} fuer ${herkunft} (${datenbank.art})${e.LEITSTAND_AUS === "an" ? " - ABGESCHALTET" : ""}, Zaehlung: ${zaehlungToken ? "an" : "aus"}`
    + `, Namen signiert: ${signierer ? "ja" : "nein"}, Quellkarten: ${kartenText}, Treff: ${e.LEITSTAND_TREFF ? "ja" : "nein"}`);
  // Nur Entwicklung: Die Kommandozeile erreicht die Datenbank im Speicher nicht, darum gleich hier ein Code.
  if (ziel === null) console.log(`Einrichtungscode (eine Stunde): ${await codeErzeugen(abgeschirmt(datenbank), { schema })}`);
  let einmal = false;
  beenden = (s) => {
    if (einmal) return;
    einmal = true;
    console.log(`${s}: beende ...`);
    void d.schliessen().then(() => datenbank.schliessen()).then(() => process.exit(0), () => process.exit(1));
  };
}
