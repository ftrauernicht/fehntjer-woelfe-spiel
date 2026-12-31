#!/usr/bin/env node
/**
 * Prueft den Leitstand (server/leitstand-dienst.mjs, ADR 0096) ueber echtes HTTP,
 * mit echten Datenbankrollen und einem Passkey in Software (passkey-attrappe.mjs).
 * Erfundene Profile, keine echten Daten.
 *
 *   node werkzeug/leitstand-pruefen.mjs              PGlite im Speicher
 *   node werkzeug/leitstand-pruefen.mjs --pg-draht   ueber den Treiber pg, PGlite hinter einem Socket
 *   PGHOST=... PGUSER=... (oder DATABASE_URL) node werkzeug/leitstand-pruefen.mjs
 *                                                    gegen ein echtes Postgres: eigene Schemata und
 *                                                    Rollen mit Zufallsnamen, danach wieder weg.
 *                                                    Braucht einen Benutzer, der Rollen anlegen darf.
 *
 * Rollen wie im Betrieb: Besitzer des Schemas (nur die Migration), Rolle des
 * laufenden Dienstes, Rolle des Abgleichs. Jede Abfrage einer Rolle laeuft in
 * einer Transaktion mit SET LOCAL ROLE - so prueft dieselbe Verbindung, was
 * jede Rolle darf, auch ohne Passwoerter.
 *
 * Braucht die Abhaengigkeiten des Dienstes: einmal `npm install` in server/.
 */
import { randomBytes } from "node:crypto";
import { pglite, postgres, einrichten, leitstandProtokollLeeren, leitstandRechte, zielAusUmgebung } from "../server/datenbank.mjs";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { aufSchemaWarten, CSP, leitstandStarten } from "../server/leitstand-dienst.mjs";
import { allesSperren, codeErzeugen } from "../server/leitstand/anmeldung.mjs";
import { LS_MIGRATIONEN_ZAHL, schemaEinrichten } from "../server/leitstand/schema.mjs";
import { geheimnisText } from "../src/logik/kopplung.ts";
import { kontostand, lesen as fanshopLesen } from "../src/logik/fanshop.ts";
import { lesen as erfolgeLesen } from "../src/logik/erfolge.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { unterscheidung } from "../src/logik/bestenliste.ts";
import { passkeyAttrappe } from "./passkey-attrappe.mjs";

let fehler = 0, gut = 0;
const pruefe = (ok, text) => { if (ok) gut++; else fehler++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);

// --- DATENBANK UND ROLLEN ----------------------------------------------------------------

const Z = randomBytes(3).toString("hex");
const R = { besitzer: `ls_${Z}_besitzer`, dienst: `ls_${Z}_dienst`, abgleich: `ls_${Z}_abgleich`, fremd: `ls_${Z}_fremd` };
const LS = `ls_${Z}`;
let ABG = "public", db, ende = async () => {}, echt = false;
if (process.argv.includes("--pg-draht")) {
  const { PGlite } = await import("../server/node_modules/@electric-sql/pglite/dist/index.js");
  const { PGLiteSocketServer } = await import("../server/node_modules/@electric-sql/pglite-socket/dist/index.js");
  const roh = await PGlite.create();
  const draht = new PGLiteSocketServer({ db: roh, port: 0, host: "127.0.0.1" });
  await draht.start();
  db = await postgres(`postgres://postgres@${draht.getServerConn()}/postgres`, { verbindungen: 1 });
  ende = async () => { await db.schliessen(); await draht.stop(); await roh.close(); };
  console.log("Datenbank: Treiber pg ueber PGlite hinter einem Socket");
} else if (zielAusUmgebung() !== null) {
  echt = true;
  ABG = `pruefung_${Z}`;
  const verwaltung = await postgres(zielAusUmgebung(), { verbindungen: 1 });
  await verwaltung.abfrage(`CREATE SCHEMA ${ABG}`);
  db = await postgres(zielAusUmgebung(), { schema: ABG, verbindungen: 1 });
  ende = async () => {
    await db.schliessen();
    const dbname = (await verwaltung.abfrage("SELECT current_database() AS d")).rows[0].d;
    await verwaltung.abfrage(`DROP SCHEMA IF EXISTS ${LS} CASCADE`);
    await verwaltung.abfrage(`DROP SCHEMA IF EXISTS ${ABG} CASCADE`);
    for (const r of Object.values(R)) {
      await verwaltung.abfrage(`REVOKE ALL ON DATABASE "${dbname.replace(/"/g, '""')}" FROM ${r}`).catch(() => {});
      await verwaltung.abfrage(`DROP OWNED BY ${r}`).catch(() => {});
      await verwaltung.abfrage(`DROP ROLE IF EXISTS ${r}`).catch((f) => console.error(f.message));
    }
    await verwaltung.schliessen();
  };
  console.log(`Datenbank: Postgres, Schemata ${ABG} und ${LS}, Rollen ls_${Z}_* (werden danach geloescht)`);
} else {
  db = await pglite();
  ende = () => db.schliessen();
  console.log("Datenbank: PGlite im Speicher");
}

/** Dieselbe Verbindung, aber jede Abfrage als `rolle`. */
const alsRolle = (rolle) => ({
  art: db.art,
  abfrage: (sql, werte = []) => db.transaktion(async (q) => { await q(`SET LOCAL ROLE ${rolle}`); return q(sql, werte); }),
  transaktion: (tun) => db.transaktion(async (q) => { await q(`SET LOCAL ROLE ${rolle}`); return tun(q); }),
  schliessen: async () => {},
});
const verboten = async (dbx, sql, werte) => { try { await dbx.abfrage(sql, werte); return false; } catch (f) { return /permission denied|keine Berechtigung|must be owner/i.test(f.message); } };

await einrichten(db);
for (const r of Object.values(R)) await db.abfrage(`CREATE ROLE ${r}`);
const dbname = (await db.abfrage("SELECT current_database() AS d")).rows[0].d;
await db.abfrage(`GRANT CREATE ON DATABASE "${dbname.replace(/"/g, '""')}" TO ${R.besitzer}`);
const besitzer = alsRolle(R.besitzer), dienstDb = alsRolle(R.dienst), abgleichDb = alsRolle(R.abgleich), fremdDb = alsRolle(R.fremd);

// --- 1. Schema und Rechte ----------------------------------------------------------------
abschnitt("1. Schema, Rollen und Rechte");
pruefe((await leitstandRechte(db, { dienst: R.dienst, besitzer: R.besitzer })).length === 2, "der Abgleich vergibt die Leserechte an Dienst und Besitzer");
pruefe((await leitstandRechte(db, { dienst: "gibt_es_nicht", besitzer: "auch_nicht" })).length === 0, "ohne die Rollen passiert nichts");
await schemaEinrichten(besitzer, { schema: LS, abgleich: ABG, dienstRolle: R.dienst, abgleichRolle: R.abgleich });
await schemaEinrichten(besitzer, { schema: LS, abgleich: ABG, dienstRolle: R.dienst, abgleichRolle: R.abgleich });
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.migration`)).rows[0].n) === LS_MIGRATIONEN_ZAHL, "Migrationen laufen einmal, ein zweiter Lauf aendert nichts");
pruefe((await db.abfrage("SELECT nspowner::regrole::text AS r FROM pg_namespace WHERE nspname = $1", [LS])).rows[0]?.r === R.besitzer, "das Schema gehoert der Besitzerrolle");
let fehlerBeiName = false;
try { await schemaEinrichten(besitzer, { schema: "x; DROP TABLE y" }); } catch { fehlerBeiName = true; }
pruefe(fehlerBeiName, "ein Schemaname mit Sonderzeichen wird abgelehnt");

await dienstDb.abfrage(`INSERT INTO ${LS}.protokoll (zeit, aktion) VALUES ($1, 'probe')`, [Date.now()]);
pruefe(true, "der Dienst darf ins Protokoll schreiben");
pruefe(await verboten(dienstDb, `UPDATE ${LS}.protokoll SET aktion = 'x'`), "der Dienst darf das Protokoll NICHT aendern");
pruefe(await verboten(dienstDb, `DELETE FROM ${LS}.protokoll`), "der Dienst darf das Protokoll NICHT loeschen");
pruefe(await verboten(dienstDb, `TRUNCATE ${LS}.protokoll`), "der Dienst darf das Protokoll NICHT leeren (TRUNCATE)");
pruefe(await verboten(dienstDb, `CREATE TABLE ${LS}.fremd (x int)`), "der Dienst darf im Schema nichts anlegen");
pruefe(await verboten(dienstDb, `ALTER TABLE ${LS}.protokoll DISABLE TRIGGER ALL`), "der Dienst darf Tabellen nicht umbauen");
pruefe(await verboten(dienstDb, "SELECT hash FROM abgleich_profil"), "der Dienst sieht den Hash des Geheimnisses NICHT");
pruefe(!(await verboten(dienstDb, "SELECT id, stand, abgleich FROM abgleich_profil")), "der Dienst liest ID, Stand und letzten Abgleich");
pruefe(await verboten(dienstDb, "SELECT * FROM abgleich_kopplung"), "der Dienst sieht keine Kopplungen");
pruefe(await verboten(dienstDb, "UPDATE abgleich_profil SET stand = stand"), "der Dienst aendert in Stufe 1 keine Profile");
pruefe(await verboten(dienstDb, "DELETE FROM bestenliste_lauf"), "der Dienst loescht nichts in der Bestenliste");
pruefe(await verboten(abgleichDb, `SELECT * FROM ${LS}.protokoll`), "der Abgleich liest das Protokoll NICHT");
pruefe(await verboten(abgleichDb, `SELECT * FROM ${LS}.zugang`), "der Abgleich sieht keine Passkeys");
pruefe(!(await verboten(abgleichDb, `SELECT ${LS}.protokoll_geloeschte()`)), "der Abgleich darf Eintraege geloeschter Profile leeren lassen");
pruefe(await verboten(abgleichDb, `SELECT ${LS}.protokoll_aufraeumen()`), "der Abgleich darf das Protokoll nicht aufraeumen");
pruefe(await verboten(fremdDb, `SELECT ${LS}.protokoll_geloeschte()`), "eine fremde Rolle darf keine der Funktionen aufrufen (kein PUBLIC)");
pruefe((await db.abfrage(`SELECT count(*)::int AS n FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = $1 AND p.prosecdef AND array_to_string(p.proconfig, ',') LIKE '%search_path=pg_catalog, pg_temp%'`, [LS])).rows[0].n === 2,
  "beide Funktionen: SECURITY DEFINER mit festem search_path");
await db.abfrage(`DELETE FROM ${LS}.protokoll`);
const still = () => {};
pruefe(await aufSchemaWarten(dienstDb, LS, { melden: still }) === true, "der Dienst erkennt: Schema und Leserechte sind da");
let versuche = 0;
pruefe(await aufSchemaWarten(dienstDb, `${LS}_fehlt`, { melden: () => versuche++, abbruch: () => versuche > 0 }) === false && versuche === 1,
  "ohne Schema wartet er (statt abzustuerzen), bis SIGTERM das Warten beendet");

// --- DIENSTE --------------------------------------------------------------------------------

let jetzt = Date.now();
const uhr = () => jetzt;
const HERKUNFT = "https://leitstand.fehntjer-woelfe.de";
const ZAEHLUNG = "zaehl-" + randomBytes(18).toString("base64url");
const GRENZEN = { versucheJeIp: 10_000, jeMinute: 10_000 };
const starten = (mehr = {}) => leitstandStarten({ datenbank: dienstDb, herkunft: HERKUNFT, port: 0, schema: LS, uhr, grenzen: GRENZEN, zaehlungToken: ZAEHLUNG, ...mehr });
const ls = await starten();
// Der Abgleich auf derselben Datenbank, damit das Loeschen eines Profils echt durchlaeuft.
const abgleich = await dienstStarten({ port: 0, datenbank: db, uhr, leitstand: { dienst: R.dienst, besitzer: R.besitzer, schema: LS } });

/** Ein Browser: haelt das Cookie und das Schutz-Token. */
class Browser {
  constructor(dienst = ls) { this.dienst = dienst; this.cookie = null; this.schutz = null; this.setCookie = null; }
  async post(weg, koerper = {}, { herkunft = HERKUNFT, art = "application/json", schutz = this.schutz, roh = null } = {}) {
    const kopf = { "content-type": art };
    if (herkunft) kopf.origin = herkunft;
    if (this.cookie) kopf.cookie = `__Host-leitstand=${this.cookie}`;
    if (schutz) kopf["x-leitstand-schutz"] = schutz;
    const r = await fetch(this.dienst.adresse + weg, { method: "POST", headers: kopf, body: roh ?? JSON.stringify(koerper) });
    const sc = r.headers.getSetCookie?.() ?? [];
    this.setCookie = sc[0] ?? null;
    for (const c of sc) {
      const m = /^__Host-leitstand=([^;]*)/.exec(c);
      if (m) this.cookie = m[1] || null;
    }
    const daten = await r.json().catch(() => ({}));
    if (daten?.schutz) this.schutz = daten.schutz;
    return { status: r.status, daten, kopf: r.headers };
  }
}

/** Komplett anmelden mit einem Passkey. */
async function anmelden(b, pk, f = {}) {
  const o = await b.post("/api/anmelden/optionen");
  if (o.status !== 200) return o;
  return b.post("/api/anmelden", { antwort: pk.anmelden(o.daten.optionen, f) });
}
const protokoll = async () => (await db.abfrage(`SELECT * FROM ${LS}.protokoll ORDER BY nr`)).rows;
const letzte = async () => (await protokoll()).at(-1);
const minuten = (n) => { jetzt += n * 60_000; };

// --- 2. Kopfzeilen, Seite, Herkunft -----------------------------------------------------------
abschnitt("2. Kopfzeilen, Seite und Schutz vor fremden Seiten");
let r = await fetch(ls.adresse + "/");
let html = await r.text();
pruefe(r.status === 200 && /<title>Leitstand/.test(html), "GET / liefert die Seite");
pruefe(r.headers.get("content-security-policy") === CSP, "CSP wie im Plan");
pruefe(/frame-ancestors 'none'/.test(CSP) && /require-trusted-types-for 'script'/.test(CSP) && !/unsafe/.test(CSP), "CSP: kein Einbetten, Trusted Types, nichts mit unsafe");
pruefe(r.headers.get("strict-transport-security")?.startsWith("max-age=") && r.headers.get("x-content-type-options") === "nosniff"
  && r.headers.get("referrer-policy") === "no-referrer" && r.headers.get("cross-origin-opener-policy") === "same-origin", "HSTS, nosniff, Referrer-Policy, COOP");
pruefe(r.headers.get("x-robots-tag") === "noindex, nofollow" && /noindex/.test(html), "nicht fuer Suchmaschinen");
pruefe(!r.headers.get("access-control-allow-origin"), "keine CORS-Kopfzeilen");
// Jedes Skript-Element muss eine Quelle haben; Gross- und Kleinschreibung zaehlen nicht (<SCRIPT>).
const skripte = html.match(/<script\b[^>]*>/gi) ?? [];
pruefe(!/\son\w+=|\sstyle=/i.test(html) && skripte.length > 0 && skripte.every((s) => /\ssrc=/i.test(s)), "kein Inline-Skript, keine Inline-Ereignisse, kein Inline-Stil in der Seite");
r = await fetch(ls.adresse + "/leitstand.js");
const js = await r.text();
pruefe(r.status === 200 && !/innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function|document\.write/.test(js.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")), "das Skript baut nichts aus HTML-Text");
r = await fetch(ls.adresse + "/robots.txt");
pruefe(r.status === 200 && /Disallow: \//.test(await r.text()), "robots.txt sperrt alles");
r = await fetch(ls.adresse + "/gesund");
pruefe(r.status === 200 && (await r.json()).ok === true, "GET /gesund");
r = await fetch(ls.adresse + "/../server/leitstand-dienst.mjs");
pruefe(r.status === 404, "keine Dateien ausserhalb der Liste");
r = await fetch(ls.adresse + "/api/sitzung", { method: "PUT" });
pruefe(r.status === 405, "andere Methoden: 405");
const b0 = new Browser();
pruefe((await b0.post("/api/sitzung", {}, { herkunft: null })).status === 403, "ohne Origin: 403");
pruefe((await b0.post("/api/sitzung", {}, { herkunft: "https://fehntjer-woelfe.de" })).status === 403, "fremde Origin (auch die eigene Hauptdomain): 403");
pruefe((await b0.post("/api/sitzung", {}, { herkunft: "https://leitstand.fehntjer-woelfe.de.boese.example" })).status === 403, "aehnliche Origin: 403");
pruefe((await b0.post("/api/sitzung", {}, { art: "text/plain" })).status === 415, "text/plain (Formular ohne Vorabfrage): 415");
pruefe((await b0.post("/api/sitzung", {}, { art: "application/x-www-form-urlencoded" })).status === 415, "Formular: 415");
pruefe((await b0.post("/api/sitzung", null, { roh: "[1,2]" })).status === 400, "kein Objekt: 400");
pruefe((await b0.post("/api/sitzung", null, { roh: "{kaputt" })).status === 400, "kaputtes JSON: 400");
pruefe((await b0.post("/api/sitzung", null, { roh: JSON.stringify({ x: "y".repeat(70_000) }) })).status === 413, "zu gross: 413");
let s = await b0.post("/api/sitzung");
pruefe(s.status === 200 && s.daten.angemeldet === false && s.daten.eingerichtet === false, "ohne Anmeldung: nicht angemeldet, noch nicht eingerichtet");
pruefe(s.kopf.get("cache-control") === "no-store", "Antworten der Schnittstelle: no-store");
for (const w of ["/api/uebersicht", "/api/statistik", "/api/profil", "/api/profile/suchen", "/api/protokoll", "/api/fehler", "/api/bestenliste", "/api/passkeys", "/api/passkey/neu/optionen", "/api/abmelden"])
  if ((await b0.post(w, { id: "x" })).status !== 401) pruefe(false, `${w} ohne Anmeldung muss 401 sein`);
pruefe(true, "alle geschuetzten Wege ohne Anmeldung: 401");

// --- 3. Einrichten mit Code -----------------------------------------------------------------
abschnitt("3. Erster Passkey mit Einrichtungscode");
const pk1 = passkeyAttrappe({ herkunft: HERKUNFT });
const b1 = new Browser();
r = await b1.post("/api/einrichten/code", { code: "AAAA-BBBB-CCCC-DDDD", bezeichnung: "Handy" });
pruefe(r.status === 401, "ohne erzeugten Code: abgelehnt");
pruefe((await letzte()).aktion === "einrichtungscode-falsch" && (await letzte()).ergebnis === "abgelehnt", "der Fehlversuch steht im Protokoll");
const code1 = await codeErzeugen(dienstDb, { schema: LS, uhr });
pruefe(/^([A-Z2-7]{4}-){7}[A-Z2-7]{4}$/.test(code1), `Code: 32 Zeichen Basis 32, 160 Bit (${code1.slice(0, 4)}-…)`);
pruefe(!JSON.stringify((await db.abfrage(`SELECT * FROM ${LS}.einrichtung`)).rows).includes(code1.replace(/-/g, "")), "in der Datenbank steht nur der Hash des Codes");
r = await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "<script>" });
pruefe(r.status === 400, "Bezeichnung mit Sonderzeichen: 400");
r = await b1.post("/api/einrichten/code", { code: code1.toLowerCase().replace(/-/g, " "), bezeichnung: "Handy" });
const reg = r.daten.optionen;
pruefe(r.status === 200 && reg.rp.id === "leitstand.fehntjer-woelfe.de", "Code gilt auch klein und mit Leerzeichen; rpID ist genau der Host");
pruefe(reg.authenticatorSelection.userVerification === "required" && reg.authenticatorSelection.residentKey === "required" && reg.attestation === "none",
  "Benutzerpruefung Pflicht, auffindbarer Schluessel, keine Attestierung");
pruefe(JSON.stringify(reg.pubKeyCredParams.map((p) => p.alg)) === "[-8,-7,-257]", "Algorithmen EdDSA, ES256, RS256");
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg, { herkunft: "https://boese.example" }) });
pruefe(r.status === 401 && !b1.cookie, "Registrierung von fremder Herkunft: abgelehnt");
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg) });
pruefe(r.status === 401, "dieselbe Herausforderung ein zweites Mal: abgelehnt (einmal gueltig)");
let reg2 = (await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "Handy" })).daten.optionen;
pruefe(!!reg2, "der Code gilt nach einem gescheiterten Versuch weiter");
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg2, { ohneUv: true }) });
pruefe(r.status === 401, "ohne Benutzerpruefung (UV): abgelehnt");
reg2 = (await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "Handy" })).daten.optionen;
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg2, { rpId: "fehntjer-woelfe.de" }) });
pruefe(r.status === 401, "falsche rpID: abgelehnt");
reg2 = (await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "Handy" })).daten.optionen;
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg2, { typ: "webauthn.get" }) });
pruefe(r.status === 401, "falsche Art (get statt create): abgelehnt");
reg2 = (await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "Handy" })).daten.optionen;
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg2) });
pruefe(r.status === 200 && r.daten.angemeldet && !!b1.cookie && !!b1.schutz, "richtiger Code und Passkey: angelegt und angemeldet");
pruefe(/^__Host-leitstand=[A-Za-z0-9_-]{43}; Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=7200$/.test(b1.setCookie ?? ""), "Cookie: __Host-, Secure, HttpOnly, SameSite=Strict, Path=/, 2 Stunden");
pruefe(b1.schutz !== b1.cookie, "das Schutz-Token ist nicht das Cookie");
pruefe((await new Browser().post("/api/einrichten/code", { code: code1, bezeichnung: "Zweit" })).status === 401, "der Code ist verbraucht");
const zeilen = JSON.stringify(await protokoll());
pruefe(zeilen.includes('"passkey-angelegt"') && zeilen.includes('"einrichtungscode"'), "Protokoll: Passkey angelegt, auf dem Weg Einrichtungscode");
const sitzungDb = JSON.stringify((await db.abfrage(`SELECT * FROM ${LS}.sitzung`)).rows);
pruefe(!sitzungDb.includes(b1.cookie) && !sitzungDb.includes(b1.schutz), "in der Datenbank weder Sitzungstoken noch Schutz-Token");

// --- 4. Sitzung und Schutz-Token ---------------------------------------------------------------
abschnitt("4. Sitzung, Schutz-Token");
s = await b1.post("/api/sitzung");
pruefe(s.daten.angemeldet && s.daten.passkey.bezeichnung === "Handy" && s.daten.schutz === b1.schutz, "die Sitzung kennt Passkey und Schutz-Token");
pruefe((await b1.post("/api/uebersicht", {}, { schutz: "" })).status === 403, "ohne Schutz-Token: 403");
pruefe((await b1.post("/api/uebersicht", {}, { schutz: b1.schutz.slice(0, -2) + "xx" })).status === 403, "falsches Schutz-Token: 403");
pruefe((await b1.post("/api/uebersicht", {}, { herkunft: "https://boese.example" })).status === 403, "mit Cookie, aber fremder Origin: 403");
pruefe((await b1.post("/api/uebersicht")).status === 200, "mit Cookie, Origin und Schutz-Token: 200");
const gestohlen = new Browser(); gestohlen.schutz = b1.schutz;
pruefe((await gestohlen.post("/api/uebersicht")).status === 401, "Schutz-Token allein (ohne Cookie): 401");

// --- 5. Anmelden ------------------------------------------------------------------------------
abschnitt("5. Anmelden mit Passkey, und was abgelehnt wird");
minuten(11);   // eigenes Fenster fuer die Fehlversuche
const b2 = new Browser();
let o = await b2.post("/api/anmelden/optionen");
pruefe(o.daten.optionen.allowCredentials.length === 0 && o.daten.optionen.userVerification === "required" && o.daten.optionen.rpId === "leitstand.fehntjer-woelfe.de",
  "Optionen: ohne Liste der Passkeys (kein Hinweis, welche es gibt), UV Pflicht, rpID");
const falsch = [
  [{ herkunft: "https://boese.example" }, "fremde Herkunft"], [{ herkunft: "http://leitstand.fehntjer-woelfe.de" }, "http statt https"],
  [{ rpId: "boese.example" }, "fremde rpID"], [{ ohneUv: true }, "ohne Benutzerpruefung"], [{ ohneUp: true }, "ohne Anwesenheit (UP)"],
  [{ falscheSignatur: true }, "falsche Signatur"], [{ typ: "webauthn.create" }, "falsche Art"], [{ challenge: "AAAA" }, "fremde Herausforderung"],
];
for (const [f, text] of falsch) {
  const x = await anmelden(b2, pk1, f);
  pruefe(x.status === 401 && !b2.cookie, `${text}: abgelehnt`);
}
const fremderPk = passkeyAttrappe({ herkunft: HERKUNFT });
fremderPk.erstellen({ user: { id: "AAAA" }, challenge: "AAAA", rp: { id: "leitstand.fehntjer-woelfe.de" } });
pruefe((await anmelden(b2, fremderPk)).status === 401, "unbekannter Passkey: abgelehnt");
minuten(11);   // 9 Fehlversuche: vor dem zehnten ein neues Fenster, die Sperre prueft Teil 6
o = await b2.post("/api/anmelden/optionen");
const gute = pk1.anmelden(o.daten.optionen);
pruefe((await b2.post("/api/anmelden", { antwort: gute })).status === 200, "richtiger Passkey: angemeldet");
const b2b = new Browser();
pruefe((await b2b.post("/api/anmelden", { antwort: gute })).status === 401, "dieselbe Antwort noch einmal (Wiederholung): abgelehnt");
pruefe((await anmelden(b2b, pk1, { zaehler: 1 })).status === 401, "Signaturzaehler rueckwaerts (geklonter Schluessel): abgelehnt");
const fehlZeilen = (await protokoll()).filter((z) => z.ergebnis === "abgelehnt" && z.aktion === "anmeldung-fehlgeschlagen");
pruefe(fehlZeilen.length >= 9 && fehlZeilen.every((z) => z.grund && !/\d+\.\d+\.\d+\.\d+/.test(z.grund)), "jeder Fehlversuch im Protokoll, mit Grund, ohne IP");

// --- 6. Sperre fuer alle -------------------------------------------------------------------------
abschnitt("6. Sperre nach 10 Fehlversuchen, fuer alle");
minuten(11);
const b3 = new Browser();
for (let i = 0; i < 9; i++) await anmelden(b3, pk1, { falscheSignatur: true });
pruefe((await anmelden(b3, pk1)).status === 200, "nach 9 Fehlversuchen geht es noch");
await anmelden(b3, pk1, { falscheSignatur: true });
r = await anmelden(new Browser(), pk1);
pruefe(r.status === 429 && /ruht bis/.test(r.daten.fehler), "nach dem 10. Fehlversuch ruht die Anmeldung - auch mit richtigem Passkey");
pruefe((await protokoll()).some((z) => z.aktion === "anmeldung-gesperrt"), "die Sperre steht im Protokoll");
s = await new Browser().post("/api/sitzung");
pruefe(s.daten.ruhtBis > jetzt, "die Seite erfaehrt, bis wann");
const lsNeu = await starten();
r = await anmelden(new Browser(lsNeu), pk1);
pruefe(r.status === 429, "die Sperre ueberlebt einen Neustart (sie steht in der Datenbank)");
await lsNeu.schliessen();
pruefe((await b3.post("/api/uebersicht")).status === 200, "laufende Sitzungen bleiben bestehen");
minuten(16);
pruefe((await anmelden(new Browser(), pk1)).status === 200, "nach 15 Minuten geht es wieder");

// --- 7. Zeitgrenzen der Sitzung --------------------------------------------------------------------
abschnitt("7. 15 Minuten ohne Aktion, hoechstens 2 Stunden");
const b4 = new Browser();
await anmelden(b4, pk1);
minuten(14);
pruefe((await b4.post("/api/uebersicht")).status === 200, "nach 14 Minuten: noch da (und verlaengert)");
minuten(14);
pruefe((await b4.post("/api/uebersicht")).status === 200, "weitere 14 Minuten: noch da");
minuten(16);
pruefe((await b4.post("/api/uebersicht")).status === 401, "16 Minuten ohne Aktion: abgelaufen");
const b5 = new Browser();
await anmelden(b5, pk1);
let ok = true;
for (let i = 0; i < 11; i++) { minuten(10); ok &&= (await b5.post("/api/sitzung")).daten.angemeldet === true; }
pruefe(ok, "mit Aktionen alle 10 Minuten: 110 Minuten lang angemeldet");
minuten(11);
pruefe((await b5.post("/api/uebersicht")).status === 401, "nach mehr als 2 Stunden ist trotzdem Schluss");

// --- 8. Frische Bestaetigung, Passkeys verwalten -------------------------------------------------------
abschnitt("8. Frische Bestaetigung, zweiter Passkey, sperren");
const b6 = new Browser();
await anmelden(b6, pk1);
pruefe((await b6.post("/api/sitzung")).daten.frisch === true, "direkt nach der Anmeldung: frisch");
minuten(6);
r = await b6.post("/api/passkey/neu/optionen", { bezeichnung: "Laptop" });
pruefe(r.status === 403 && r.daten.bestaetigen === true, "nach 6 Minuten: Passkey anlegen verlangt Bestaetigung");
pruefe((await b6.post("/api/uebersicht")).status === 200, "Lesen verlangt keine Bestaetigung");
o = await b6.post("/api/bestaetigen/optionen");
const b6fremd = new Browser(); await anmelden(b6fremd, pk1);
pruefe((await b6fremd.post("/api/bestaetigen", { antwort: pk1.anmelden(o.daten.optionen) })).status === 401, "Bestaetigung gehoert zur Sitzung, die sie angefordert hat");
o = await b6.post("/api/bestaetigen/optionen");
pruefe((await b6.post("/api/bestaetigen", { antwort: pk1.anmelden(o.daten.optionen) })).status === 200, "mit dem Passkey bestaetigt");
r = await b6.post("/api/passkey/neu/optionen", { bezeichnung: "Laptop" });
pruefe(r.status === 200 && r.daten.optionen.excludeCredentials.length === 1, "jetzt geht es; der vorhandene Passkey ist ausgeschlossen");
const pk2 = passkeyAttrappe({ herkunft: HERKUNFT });
r = await b6.post("/api/passkey/neu", { antwort: pk2.erstellen(r.daten.optionen) });
pruefe(r.status === 200 && r.daten.passkey.bezeichnung === "Laptop", "zweiter Passkey angelegt");
const b7 = new Browser();
pruefe((await anmelden(b7, pk2)).status === 200, "mit dem zweiten Passkey anmelden");
r = await b6.post("/api/passkeys");
pruefe(r.daten.passkeys.length === 2 && r.daten.passkeys.filter((p) => p.dieser).length === 1, "Liste der Passkeys, diese Sitzung markiert");
pruefe(!JSON.stringify(r.daten).includes("schluessel") && !JSON.stringify(r.daten).includes("credential"), "die Liste zeigt keine Schluessel");
minuten(6);
pruefe((await b6.post("/api/passkey/sperren", { id: r.daten.passkeys[1].id })).status === 403, "Sperren verlangt ebenfalls frische Bestaetigung");
o = await b6.post("/api/bestaetigen/optionen");
await b6.post("/api/bestaetigen", { antwort: pk1.anmelden(o.daten.optionen) });
const id2 = r.daten.passkeys.find((p) => p.bezeichnung === "Laptop").id, id1 = r.daten.passkeys.find((p) => p.bezeichnung === "Handy").id;
r = await b6.post("/api/passkey/sperren", { id: id2 });
pruefe(r.status === 200, "zweiten Passkey gesperrt");
pruefe((await b7.post("/api/uebersicht")).status === 401, "seine Sitzungen enden sofort");
pruefe((await anmelden(new Browser(), pk2)).status === 401, "mit dem gesperrten Passkey geht keine Anmeldung mehr");
r = await b6.post("/api/passkey/sperren", { id: id1 });
pruefe(r.status === 409, "den letzten aktiven Passkey sperrt man nicht (409)");
const gesperrt = (await protokoll()).find((z) => z.aktion === "passkey-gesperrt");
pruefe(gesperrt && gesperrt.zugang === id1 && gesperrt.ziel === String(id2) && gesperrt.vorher && gesperrt.nachher, "Protokoll: wer wen gesperrt hat, vorher und nachher");

// --- 9. Abmelden --------------------------------------------------------------------------------------
abschnitt("9. Abmelden, ueberall abmelden");
const b8 = new Browser(), b9 = new Browser();
await anmelden(b8, pk1); await anmelden(b9, pk1);
r = await b8.post("/api/abmelden");
pruefe(r.status === 200 && /Max-Age=0/.test(b8.setCookie ?? "") && !b8.cookie, "abmelden loescht das Cookie");
pruefe((await b8.post("/api/sitzung")).daten.angemeldet === false, "und die Sitzung");
pruefe((await b9.post("/api/sitzung")).daten.angemeldet === true, "andere Sitzungen bleiben");
r = await b9.post("/api/ueberall-abmelden");
pruefe(r.status === 200 && r.daten.sitzungen >= 2, "ueberall abmelden beendet alle Sitzungen");
pruefe((await b6.post("/api/sitzung")).daten.angemeldet === false, "auch die auf anderen Geraeten");
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.sitzung`)).rows[0].n) === 0, "keine Sitzung mehr in der Datenbank");

// --- 10. Ansichten ---------------------------------------------------------------------------------------
abschnitt("10. Statistik, Profile, Bestenliste, Fehlerberichte (nur lesen)");
const [L1, L2] = LEVEL_LISTE.map((l) => l.name);
const ids = [];
const NAMEN = ["Flinker Wolf", "Schlauer Fuchs", "Mutiger Otter", "Kleine Moewe", "Wilder Wolf", "Frecher Dachs", "Stiller Reiher"];
for (let i = 0; i < 7; i++) {
  const id = `prof${Z}${i}`;
  ids.push(id);
  const erfolge = { version: 1, level: { [L1]: { rang: i < 3 ? "gold" : "silber", baelle: 3 + i, zeit: 60 + i * 5 }, ...(i < 2 ? { [L2]: { rang: "bronze", baelle: 1, zeit: 200 } } : {}) } };
  const dinge = [`hat:trikot-blau:40`, ...(i < 2 ? ["hat:schuhe-gelb:20"] : []), `trage:trikot:${jetzt}:trikot-blau`];
  const stand = { profil: { id, name: NAMEN[i], zahl: i + 1, farbe: i, code: null }, teile: { erfolge, fanshop: { version: 1, dinge } } };
  await db.abfrage("INSERT INTO abgleich_profil (id, hash, stand, abgleich) VALUES ($1, 'h', $2, $3)", [id, JSON.stringify(stand), jetzt - i * 3 * 86400_000]);
}
const ba = new Browser();
minuten(11);   // die Statistik von vorhin (ohne Profile) ist dann nicht mehr zwischengespeichert
await anmelden(ba, pk1);
const st = (await ba.post("/api/statistik")).daten;
const z1 = st.level.find((l) => l.name === L1 && l.teil === "allein"), z2 = st.level.find((l) => l.name === L2 && l.teil === "allein");
pruefe(st.aktiv.gesamt === 7 && st.aktiv.monat === 7, "aktive Profile: 7 gesamt, 7 in 30 Tagen");
pruefe(st.aktiv.tag === null && st.aktiv.woche === null, "unter 5 (1 heute, 3 in 7 Tagen): nicht gezeigt");
pruefe(z1.geschafft === 7 && z1.zeitMedian === 75 && z1.baelleMittel === 6, "Level mit 7 Profilen: Anzahl, Median der Zeit, Mittel der Baelle");
pruefe(z1.raenge.gold === null && z1.raenge.silber === null && z1.goldPlus === null, "Raenge darin: 3 Gold und 4 Silber - beide unter 5, beide verborgen, auch zusammengefasst");
pruefe(z2.geschafft === null && z2.raenge === null && z2.zeitMedian === null && z2.zeitBeste === null, "Level mit 2 Profilen: nichts ausser 'unter 5'");
pruefe(st.fanshop.gekauft.liste.length === 1 && st.fanshop.gekauft.liste[0].id === "trikot-blau" && st.fanshop.gekauft.weitereUnterSchwelle === 1,
  "Fanshop: 7x gekauft gezeigt, 2x gekauft nur als 'weitere unter 5'");
pruefe(st.fanshop.getragen.liste[0]?.anzahl === 7, "Fanshop: getragen");
pruefe(!JSON.stringify(st).includes(ids[0]) && !JSON.stringify(st).includes("Flinker"), "die Statistik nennt kein Profil");
await db.abfrage("UPDATE abgleich_profil SET abgleich = $1 WHERE id = $2", [jetzt, ids[6]]);
pruefe((await ba.post("/api/statistik")).daten.aktiv.woche === null, "die Statistik wird zehn Minuten zwischengespeichert");

const vorher = (await protokoll()).length;
let su = await ba.post("/api/profile/suchen", { text: "wolf" });
pruefe(su.status === 200 && su.daten.treffer.length === 2, "Suche nach Namensteil (gross/klein egal): 2 Woelfe");
su = await ba.post("/api/profile/suchen", { text: "Flinker Wolf 1" });
pruefe(su.daten.treffer.length === 1 && su.daten.treffer[0].id === ids[0], "Suche nach Name mit Zahl");
su = await ba.post("/api/profile/suchen", { nummer: unterscheidung(ids[3]) });
pruefe(su.daten.treffer.some((t) => t.id === ids[3]), "Suche nach der Nummer aus der Bestenliste");
pruefe((await ba.post("/api/profile/suchen", {})).status === 400, "ohne Suchbegriff: 400");
pruefe((await protokoll()).length === vorher, "Suchen steht nicht im Protokoll (zeigt nur Name und Nummer)");
let p = await ba.post("/api/profil", { id: ids[0] });
pruefe(p.status === 200 && p.daten.name === "Flinker Wolf" && p.daten.nummer === unterscheidung(ids[0]), "Profil ansehen");
const eintrag = await letzte();
pruefe(eintrag.aktion === "profil-angesehen" && eintrag.ziel_art === "profil" && eintrag.ziel === ids[0] && eintrag.zugang === id1, "das Ansehen steht im Protokoll, mit Passkey und Profil");
const roh0 = JSON.parse((await db.abfrage("SELECT stand FROM abgleich_profil WHERE id = $1", [ids[0]])).rows[0].stand);
const erw = kontostand(fanshopLesen(JSON.stringify(roh0.teile.fanshop)), erfolgeLesen(JSON.stringify(roh0.teile.erfolge)), LEVEL_LISTE.map((l) => l.name), erfolgeLesen(null), KOOP_LEVEL.map((l) => l.name));
pruefe(p.daten.punkte.kontostand === erw && p.daten.punkte.ausgegeben === 60, `Kontostand wie im Spiel gerechnet (${erw}), Ausgaben 60`);
pruefe(p.daten.level.find((l) => l.name === L1).allein.rang === "gold" && p.daten.fanshop.besitz.length === 2 && p.daten.fanshop.getragen[0].id === "trikot-blau", "Level und Fanshop des Profils");
pruefe(!("hash" in p.daten) && !JSON.stringify(p.daten).includes('"h"'), "kein Hash in der Antwort");
pruefe((await ba.post("/api/profil", { id: "gibtsnicht1" })).status === 404, "unbekanntes Profil: 404");
pruefe((await ba.post("/api/profil", { id: "../x" })).status === 400, "ungueltige ID: 400");

const S1 = (await import("../src/logik/level-pruefsumme.ts")).levelPruefsumme(LEVEL_LISTE[0].daten);
const lauf = (nr, profil, status, rang, summe = S1) => db.abfrage(`INSERT INTO bestenliste_lauf (profil, level, level_summe, kategorie, status, kennung, eingereicht, geaendert, rang, baelle, zeit_ms, grund)
  VALUES ($1, $2, $3, 'allein', $4, $5, $6, $6, $7, 4, 61000, $8)`, [profil, L1, summe, status, `k${nr}${Z}`, jetzt - nr, rang, status === "abgelehnt" ? "Lauf passt nicht" : null]);
await lauf(1, ids[0], "eingetragen", 3); await lauf(2, ids[1], "abgelehnt", null); await lauf(3, ids[2], "eingetragen", 2, "alte-summe");
const bl = await ba.post("/api/bestenliste", { level: L1, kategorie: "allein" });
pruefe(bl.status === 200 && bl.daten.eintraege.length === 3, "Bestenliste: alle Laeufe, auch abgelehnte");
pruefe(bl.daten.eintraege[0].name === "Flinker Wolf 1" && bl.daten.eintraege[0].rang === "gold", "mit Namen und Medaille");
pruefe(bl.daten.eintraege.find((e) => e.name === "Mutiger Otter 3")?.alteFassung === true && bl.daten.eintraege[0].alteFassung === false, "Laeufe einer alten Levelfassung sind markiert");
pruefe(bl.daten.eintraege.find((e) => e.status === "abgelehnt")?.grund === "Lauf passt nicht", "abgelehnt mit Grund");
pruefe((await ba.post("/api/bestenliste", { level: "gibtsnicht", kategorie: "allein" })).status === 400, "unbekanntes Level: 400");

await db.abfrage(`INSERT INTO fehler_bericht (schluessel, anzahl, erstes, letztes, beispiel, browser, zeichner) VALUES ($1, 3, $2, $2, $3, '{"Chrome 140": 3}', '{"WebGL2": 3}')`,
  ["ab".repeat(32), jetzt - 3600_000, JSON.stringify({ text: "TypeError: x ist undefined", stelle: "spiel.ts:12", stapel: ["a@spiel.ts:12", "b@main.ts:3"], stand: "v1.2.3", art: "fehler" })]);
let fe = await ba.post("/api/fehler");
pruefe(fe.status === 200 && fe.daten.liste[0].kennung === "ab".repeat(6) && fe.daten.liste[0].neu && fe.daten.zaehlung.meldungen === 3, "Fehlerberichte: Liste und Zaehlung");
fe = await ba.post("/api/fehler/eintrag", { kennung: "ab".repeat(6) });
pruefe(fe.status === 200 && fe.daten.stapel.length === 2 && fe.daten.browser["Chrome 140"] === 3, "ein Fehlerbericht mit Stapel und Browsern");
pruefe((await ba.post("/api/fehler/eintrag", { kennung: "zz" })).status === 400, "ungueltige Kennung: 400");
const ue = await ba.post("/api/uebersicht");
pruefe(ue.status === 200 && ue.daten.fehler.neu24h === 1 && ue.daten.letzte.length > 0 && ue.daten.verlauf.length === 1, "Uebersicht: Fehler, letzte Eintraege, Verlauf mit dem heutigen Tag");
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.stat_tag`)).rows[0].n) === 4, "Tagesstand: vier Zahlen (aktiv 24 h, 7 Tage, 30 Tage, gesamt), kein Wert je Profil");
for (let i = 0; i < 60; i++) await dienstDb.abfrage(`INSERT INTO ${LS}.protokoll (zeit, aktion) VALUES ($1, 'probe')`, [jetzt]);
const p1 = await ba.post("/api/protokoll");
const p2 = await ba.post("/api/protokoll", { vor: p1.daten.weiter });
pruefe(p1.daten.eintraege.length === 50 && p2.daten.eintraege[0].nr < p1.daten.eintraege.at(-1).nr, "Protokoll seitenweise, neueste zuerst");
pruefe(p1.daten.eintraege.some((e) => e.passkey === "Handy" || e.aktion === "probe"), "mit der Bezeichnung des Passkeys");

// --- 11. Profil loeschen: Protokoll ohne ID ------------------------------------------------------
abschnitt("11. Geloeschte Profile verschwinden sofort aus dem Protokoll");
const gh = geheimnisText(randomBytes(16)), pid = `loesch${Z}`;
const st0 = { profil: { id: pid, name: "Treuer Wolf", zahl: 9, farbe: 1, code: null }, teile: { erfolge: { version: 1, level: {} } } };
r = await fetch(abgleich.adresse + "/profil/abgleich", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: pid, geheimnis: gh, stand: st0 }) });
pruefe(r.status === 200, "ein Profil ueber den Abgleich angelegt");
await ba.post("/api/profil", { id: pid });
pruefe((await protokoll()).some((z) => z.ziel === pid), "angesehen - steht im Protokoll");
r = await fetch(abgleich.adresse + "/profil", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: pid, geheimnis: gh }) });
pruefe(r.status === 200, "das Kind (oder die Eltern) loeschen das Profil ueber den Abgleich");
const nach = await protokoll();
pruefe(!JSON.stringify(nach).includes(pid), "danach steht die ID nirgends mehr im Protokoll");
pruefe(nach.some((z) => z.ziel_art === "profil-geloescht" && z.ziel === null && z.aktion === "profil-angesehen"), "der Eintrag bleibt, als 'Profil geloescht' ohne ID");
pruefe(nach.filter((z) => z.ziel_art === "profil").length > 0, "Eintraege zu noch vorhandenen Profilen bleiben");
await db.abfrage("DELETE FROM abgleich_profil WHERE id = $1", [ids[6]]);
await leitstandProtokollLeeren(abgleichDb, LS);
pruefe(true, "auch als Rolle des Abgleichs aufrufbar (Aufraeumen nach 400 Tagen ohne Abgleich)");

// --- 12. Aufbewahrung -------------------------------------------------------------------------------
abschnitt("12. Protokoll 400 Tage, Sitzungen und Codes aufraeumen");
await db.abfrage(`INSERT INTO ${LS}.protokoll (zeit, aktion) VALUES ($1, 'uralt'), ($2, 'alt')`, [Date.now() - 401 * 86400_000, Date.now() - 399 * 86400_000]);
await ls.aufraeumen();
const nachAuf = (await protokoll()).map((z) => z.aktion);
pruefe(!nachAuf.includes("uralt") && nachAuf.includes("alt"), "aelter als 400 Tage: weg; 399 Tage: bleibt (nach der Uhr der Datenbank)");
await codeErzeugen(dienstDb, { schema: LS, uhr });
const bz = new Browser(); await anmelden(bz, pk1);
minuten(121);
await ls.aufraeumen();
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.sitzung`)).rows[0].n) === 0, "abgelaufene Sitzungen sind geloescht");
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.einrichtung`)).rows[0].n) === 0, "abgelaufene Codes sind geloescht");

// --- 13. Einrichtungscode raten --------------------------------------------------------------------
abschnitt("13. Codes raten: nach 5 Fehlversuchen ruht das Einrichten eine Stunde");
const code2 = await codeErzeugen(dienstDb, { schema: LS, uhr });
const bc = new Browser();
for (let i = 0; i < 5; i++) await bc.post("/api/einrichten/code", { code: `ZZZZ-ZZZZ-${i}`, bezeichnung: "Raten" });
r = await bc.post("/api/einrichten/code", { code: code2, bezeichnung: "Raten" });
pruefe(r.status === 429, "danach ruht das Einrichten, auch mit richtigem Code");
minuten(61);
r = await bc.post("/api/einrichten/code", { code: code2, bezeichnung: "Raten" });
pruefe(r.status === 401, "eine Stunde spaeter: der alte Code gilt nicht mehr (alle offenen Codes verworfen)");
pruefe((await protokoll()).some((z) => z.aktion === "einrichten-gesperrt"), "steht im Protokoll");

// --- 14. Bremse je IP ---------------------------------------------------------------------------------
abschnitt("14. Bremse je IP (nur im Speicher)");
const lsIp = await starten({ grenzen: { versucheJeIp: 3, jeMinute: 5 } });
const bi = new Browser(lsIp);
for (let i = 0; i < 3; i++) await bi.post("/api/anmelden/optionen");
pruefe((await bi.post("/api/anmelden/optionen")).status === 429, "mehr als 3 Anmeldeversuche je IP im Fenster: 429");
await bi.post("/api/sitzung");
pruefe((await bi.post("/api/sitzung")).status === 429, "mehr als 5 Anfragen je Minute: 429");
await lsIp.schliessen();

// --- 15. Zaehlung fuer die Ueberwachung --------------------------------------------------------------
abschnitt("15. GET /gesund/zaehlung (Ueberwachung)");
r = await fetch(ls.adresse + "/gesund/zaehlung");
pruefe(r.status === 401, "ohne Bearer: 401");
r = await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: "Bearer falsch-falsch-falsch-falsch" } });
pruefe(r.status === 401, "falscher Bearer: 401");
r = await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: `Bearer ${ZAEHLUNG}` } });
const zl = await r.json();
pruefe(r.status === 200 && typeof zl.fehlversuche1h === "number" && typeof zl.anmeldungen24h === "number" && zl.passkeys === 1 && "sperre" in zl,
  `mit Bearer: Anmeldungen, Fehlversuche, Passkeys, Sperren (${zl.fehlversuche24h} Fehlversuche in 24 h)`);
pruefe(!JSON.stringify(zl).match(/Handy|prof|[0-9a-f]{64}/), "nur Zahlen, keine Namen, keine Hashes");
for (let i = 0; i < 10; i++) await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: "Bearer x" } });
r = await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: `Bearer ${ZAEHLUNG}` } });
pruefe(r.status === 429, "nach 10 falschen Bearern: 429");
const ohneToken = await starten({ zaehlungToken: "" });
pruefe((await fetch(ohneToken.adresse + "/gesund/zaehlung")).status === 404, "ohne konfigurierten Bearer gibt es den Weg nicht");
await ohneToken.schliessen();
let kurz = false;
try { await starten({ zaehlungToken: "zu-kurz" }); } catch { kurz = true; }
pruefe(kurz, "ein zu kurzer Bearer wird beim Start abgelehnt");

// --- 16. Notschalter, Notfall ----------------------------------------------------------------------------
abschnitt("16. Notschalter und Notfall-Sperre");
const lsAus = await starten({ aus: true });
r = await fetch(lsAus.adresse + "/gesund");
pruefe(r.status === 200 && (await r.json()).aus === true, "abgeschaltet: /gesund sagt es");
pruefe((await fetch(lsAus.adresse + "/")).status === 503 && (await new Browser(lsAus).post("/api/sitzung")).status === 503, "abgeschaltet: keine Seite, keine Schnittstelle");
await lsAus.schliessen();
const bn = new Browser(); await anmelden(bn, pk1);
const n = await allesSperren(dienstDb, { schema: LS, uhr });
pruefe(n.passkeys === 1 && n.sitzungen >= 1, "Notfall von der Kommandozeile: alle Passkeys gesperrt, alle Sitzungen beendet");
pruefe((await bn.post("/api/sitzung")).daten.angemeldet === false && (await anmelden(new Browser(), pk1)).status === 401, "danach geht nichts mehr");
s = await new Browser().post("/api/sitzung");
pruefe(s.daten.eingerichtet === false, "die Seite bietet wieder das Einrichten mit Code an");

// --- 17. Keine IPs, keine Geheimnisse -------------------------------------------------------------------
abschnitt("17. Was in den Tabellen steht");
let alles = "";
for (const t of ["zugang", "einrichtung", "sitzung", "sperre", "protokoll", "stat_tag"]) alles += JSON.stringify((await db.abfrage(`SELECT * FROM ${LS}.${t}`)).rows);
pruefe(!/127\.0\.0\.1|::1|::ffff|localhost/.test(alles), "keine IP-Adresse in irgendeiner Tabelle des Leitstands");
pruefe(![b1.cookie, b1.schutz, b6.cookie, ZAEHLUNG, code1, code2].some((g) => g && alles.includes(g)), "kein Token, kein Code, kein Bearer im Klartext");
pruefe(!/user-agent|mozilla|chrome/i.test(alles), "keine Geraetedaten");

await ls.schliessen();
await abgleich.schliessen();
await ende();
console.log(`\nleitstand-pruefen: ${fehler ? `ROT (${fehler} von ${gut + fehler})` : `GRUEN (${gut} Pruefungen)`}${echt ? " - Postgres" : ""}`);
process.exit(fehler ? 1 : 0);
