#!/usr/bin/env node
/**
 * Prueft den Abgleich-Dienst (server/abgleich-dienst.mjs, ADR 0052) mit zwei
 * simulierten Geraeten - ueber echtes HTTP, gegen eine Wegwerf-Datenbank.
 * Erfundene Profile, keine echten Daten.
 *
 *   npm run dienst:pruefen                 PGlite im Speicher (echtes Postgres als WebAssembly)
 *   DATABASE_URL=postgres://... node werkzeug/dienst-pruefen.mjs
 *   PGHOST=... PGUSER=... PGDATABASE=... ABGLEICH_DB_PASSWORT_DATEI=... node werkzeug/dienst-pruefen.mjs
 *                                          gegen ein echtes Postgres (dieselben Variablen
 *                                          wie der Dienst): in einem eigenen, frischen
 *                                          Schema, das danach wieder geloescht wird
 *   Teil 8: die Fehlerberichte des Spiels (ADR 0088, server/fehlerberichte.mjs).
 *
 *   node werkzeug/dienst-pruefen.mjs --pg-draht
 *                                          ueber den Treiber `pg` und das Postgres-Protokoll,
 *                                          gegen PGlite hinter einem Socket - prueft den Weg,
 *                                          den der Container nimmt, ohne Postgres zu installieren
 *
 * Braucht die Abhaengigkeiten des Dienstes: einmal `npm install` in server/.
 *
 * Ein "Geraet" hier ist, was das Spiel je Profil haelt: Eintrag, Teile,
 * Geheimnis. Es fuehrt mit DERSELBEN Funktion zusammen wie Spiel und Dienst.
 */
import { randomBytes } from "node:crypto";
import { clientIp, dienstStarten, proxyPruefer } from "../server/abgleich-dienst.mjs";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createServer as netzServer } from "node:net";
import { pglite, postgres, wartenAuf, zielAusUmgebung } from "../server/datenbank.mjs";
import { profilZusammen } from "../src/logik/abgleich.ts";
import { geheimnisText, KOPPEL_FRIST_MS, KOPPELZEICHEN, standPruefen, standText } from "../src/logik/kopplung.ts";
import { lesen as fanshopLesen, look } from "../src/logik/fanshop.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";
import { wegwerfProfil } from "./wegwerf-profil.mjs";

let fehler = 0, gut = 0;
const pruefe = (ok, text) => { if (ok) gut++; else fehler++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);

// Die Datenbank: PGlite im Speicher, oder ein eigenes Schema in einem echten Postgres.
const SCHEMA = `pruefung_${randomBytes(4).toString("hex")}`;
let verwaltung = null, draht = null, db;
if (process.argv.includes("--pg-draht")) {
  // PGlite kennt nur eine Sitzung: eine Verbindung, sonst mischten sich Transaktionen.
  const { PGlite } = await import("../server/node_modules/@electric-sql/pglite/dist/index.js");
  const { PGLiteSocketServer } = await import("../server/node_modules/@electric-sql/pglite-socket/dist/index.js");
  const roh = await PGlite.create();
  draht = new PGLiteSocketServer({ db: roh, port: 0, host: "127.0.0.1" });
  await draht.start();
  const url = `postgres://postgres@${draht.getServerConn()}/postgres`;
  db = await postgres(url, { verbindungen: 1 });
  db.ende = async () => { await draht.stop(); await roh.close(); };
  console.log(`Datenbank: Treiber pg ueber ${url} (PGlite hinter einem Socket)`);
} else if (zielAusUmgebung() !== null) {
  verwaltung = await postgres(zielAusUmgebung(), { verbindungen: 1 });
  await verwaltung.abfrage(`CREATE SCHEMA ${SCHEMA}`);
  db = await postgres(zielAusUmgebung(), { schema: SCHEMA });
  console.log(`Datenbank: Postgres, Schema ${SCHEMA} (wird danach geloescht)`);
} else {
  db = await pglite();
  console.log("Datenbank: PGlite im Speicher");
}

let uhr = Date.UTC(2026, 11, 24, 10, 0, 0);
const GRENZEN = { jeMinute: 400, koppelnJeIp: 6, koppelnFehlerGesamt: 1000 };
const starten = (mehr = {}) => dienstStarten({ port: 0, datenbank: db, uhr: () => uhr, grenzen: GRENZEN, ...mehr });
let dienst = await starten();
/** Alles, was in den Tabellen steht, als ein Text. */
const tabellen = async () => {
  const t = [];
  for (const n of ["abgleich_profil", "abgleich_kopplung", "abgleich_geloescht", "fehler_bericht"]) t.push(JSON.stringify((await db.abfrage(`SELECT * FROM ${n}`)).rows));
  return t.join("\n");
};

async function rufe(weg, koerper, methode = "POST") {
  const r = await fetch(dienst.adresse + weg, {
    method: methode, headers: { "content-type": "application/json" },
    body: typeof koerper === "string" ? koerper : JSON.stringify(koerper),
  });
  return { status: r.status, daten: await r.json().catch(() => ({})) };
}

const geheimnis = () => geheimnisText(randomBytes(16));
const ERFOLGE = (level) => ({ version: 1, level, geaendert: uhr });

/** Ein Geraet mit einem Profil. */
class Geraet {
  constructor(name) { this.name = name; this.stand = null; this.geheimnis = null; }
  anlegen(id, name, farbe) {
    this.stand = { profil: { id, name, zahl: 7, farbe, code: null, geaendert: uhr }, teile: { erfolge: ERFOLGE({}) } };
    this.geheimnis = geheimnis();
  }
  spielen(level, erfolg) {
    const e = this.stand.teile.erfolge;
    this.stand = { ...this.stand, teile: { ...this.stand.teile, erfolge: ERFOLGE({ ...e.level, [level]: erfolg }) } };
  }
  kaufen(ding) {
    const f = this.stand.teile.fanshop ?? { version: 1, dinge: [] };
    this.stand = { ...this.stand, teile: { ...this.stand.teile, fanshop: { version: 1, dinge: [...f.dinge, ding].sort(), geaendert: uhr } } };
  }
  umbenennen(name) { this.stand = { ...this.stand, profil: { ...this.stand.profil, name, geaendert: uhr } }; }
  async abgleichen() {
    const r = await rufe("/profil/abgleich", { id: this.stand.profil.id, geheimnis: this.geheimnis, stand: this.stand });
    if (r.status === 200) this.stand = profilZusammen(this.stand, standPruefen(r.daten.stand, this.stand.profil.id));
    return r.status;
  }
  text() { return standText(this.stand); }
}

// --- 1. Zwei Geraete, ein Profil -----------------------------------------------------------
abschnitt("1. Anlegen, koppeln, auseinanderspielen, abgleichen");
const a = new Geraet("Tablet"), b = new Geraet("Handy");
a.anlegen("k3x9q2m7a0bc", "Flinker Wolf", 2);
a.spielen("probe", { rang: "silber", baelle: 3, zeit: 90 });
pruefe(await a.abgleichen() === 200, "erster Abgleich legt das Profil beim Dienst an");

let r = await rufe("/profil/kopplung", { id: "k3x9q2m7a0bc", geheimnis: a.geheimnis });
const code = r.daten.code;
pruefe(r.status === 200 && Array.isArray(code) && code.length === 8 && code.every((z) => KOPPELZEICHEN.includes(z))
  && r.daten.bis === uhr + KOPPEL_FRIST_MS, `Kurzcode: acht Bildzeichen, 10 Minuten (${code?.join(" ")})`);

r = await rufe("/profil/koppeln", { code });
pruefe(r.status === 200 && r.daten.id === "k3x9q2m7a0bc" && r.daten.geheimnis === a.geheimnis,
  "Handy loest den Code ein: bekommt ID und Geheimnis");
b.stand = standPruefen(r.daten.stand, r.daten.id); b.geheimnis = r.daten.geheimnis;
pruefe(b.text() === a.text(), "... und den ganzen Stand");
pruefe((await rufe("/profil/koppeln", { code })).status === 404, "derselbe Code ein zweites Mal: ungueltig");

uhr += 60_000;
a.spielen("wieke", { rang: "bronze", baelle: 1, zeit: 200 });
a.kaufen("schal");
uhr += 1000;
b.spielen("dorf", { rang: "gold", baelle: 5, zeit: 150 });
b.spielen("probe", { rang: "gold", baelle: 2, zeit: 70 });
b.kaufen("muetze");
b.umbenennen("Mutiger Wolf");
pruefe(a.text() !== b.text(), "die Staende sind auseinander");
pruefe(await a.abgleichen() === 200 && await b.abgleichen() === 200 && await a.abgleichen() === 200, "Tablet, Handy, Tablet gleichen ab");
pruefe(a.text() === b.text(), "danach sind beide gleich");
const e = a.stand.teile.erfolge.level;
pruefe(Object.keys(e).join() === "dorf,probe,wieke", `alle drei Level da (${Object.keys(e)})`);
pruefe(e.probe.rang === "gold" && e.probe.baelle === 3 && e.probe.zeit === 70, "probe: bester Rang, meiste Baelle, beste Zeit");
pruefe(a.stand.teile.fanshop.dinge.join() === "muetze,schal", "Fanshop: beide Kaeufe (Vereinigung)");
pruefe(a.stand.profil.name === "Mutiger Wolf", "Name: der juengere gewinnt");
pruefe(await a.abgleichen() === 200 && a.text() === b.text(), "noch ein Abgleich aendert nichts");

// Fanshop-Eintraege, wie das Spiel sie schreibt - auch die Augenfarben (ADR 0071). Der Dienst
// prueft Teile nur auf Form und Groesse; neue Artikel muessen durchgehen, ohne ihn anzufassen.
a.kaufen("hat:augen-gruen:20"); a.kaufen(`trage:augen:${uhr}:augen-gruen`);
uhr += 1000;
b.kaufen("hat:augen-bernstein:25"); b.kaufen(`trage:augen:${uhr}:augen-bernstein`);
pruefe(await a.abgleichen() === 200 && await b.abgleichen() === 200 && await a.abgleichen() === 200 && a.text() === b.text(),
  "Augenfarben gehen durch den Dienst (Tablet gruen, Handy spaeter Bernstein)");
const augen = fanshopLesen(JSON.stringify(a.stand.teile.fanshop));
pruefe(augen && augen.besitz["augen-gruen"] === 20 && augen.besitz["augen-bernstein"] === 25 && look(augen, KATALOG).augen === "#E0A020",
  "danach gehoeren beide Augenfarben dem Profil, die juengere Wahl (Bernstein) ist angezogen");

// Zusammen Geschafftes (ADR 0078): ein eigener Teil "zusammen" in der Form der Erfolge. Der Dienst
// nimmt ihn an wie jeden Teil (nur Form und Groesse) und fuehrt ihn je Level zum Besten zusammen.
{
  const zu = (g, level, erfolg) => {
    const alt = g.stand.teile.zusammen?.level ?? {};
    g.stand = { ...g.stand, teile: { ...g.stand.teile, zusammen: ERFOLGE({ ...alt, [level]: erfolg }) } };
  };
  zu(a, "schleuse", { rang: "silber", baelle: 4, zeit: 120 });
  uhr += 1000;
  zu(b, "schleuse", { rang: "gold", baelle: 2, zeit: 140 });
  zu(b, "probe", { rang: "platin", baelle: 26, zeit: 80 });
  pruefe(await a.abgleichen() === 200 && await b.abgleichen() === 200 && await a.abgleichen() === 200 && a.text() === b.text(),
    "Teil „zusammen“ geht durch den Dienst (Tablet Silber, Handy Gold in der Schleuse)");
  const z = a.stand.teile.zusammen.level;
  pruefe(z.schleuse.rang === "gold" && z.schleuse.baelle === 4 && z.schleuse.zeit === 120 && z.probe.rang === "platin",
    "zusammen: bester Rang, meiste Baelle, beste Zeit je Level - wie die Erfolge");
  pruefe(a.stand.teile.erfolge.level.probe.rang === "gold", "Platin zu zweit aendert die Erfolge allein nicht (probe bleibt Gold)");
}

// Andere Reihenfolge, gleiches Ergebnis: zwei frische Geraete, Handy zuerst.
{
  const x1 = new Geraet(), x2 = new Geraet();
  for (const [g, erst] of [[x1, true], [x2, false]]) {
    g.anlegen(erst ? "reihenfolge01" : "reihenfolge02", "Kluger Seehund", 1);
    g.geheimnis = "a".repeat(26 - 1) + (erst ? "b" : "c");
  }
  const zwei = async (erst, dann) => {
    const id = erst.stand.profil.id;
    const ga = new Geraet(), gb = new Geraet();
    ga.anlegen(id, "Kluger Seehund", 1); ga.geheimnis = erst.geheimnis; gb.geheimnis = erst.geheimnis;
    gb.stand = structuredClone(ga.stand);
    ga.spielen("hafen", { rang: "bronze", baelle: 0, zeit: 300 }); ga.kaufen("fahne");
    gb.spielen("hafen", { rang: "silber", baelle: 4, zeit: 320 }); gb.kaufen("ball");
    const [p, q] = dann ? [gb, ga] : [ga, gb];
    await p.abgleichen(); await q.abgleichen(); await p.abgleichen();
    return ga.text();
  };
  const t1 = await zwei(x1, false), t2 = await zwei(x2, true);
  pruefe(t1.replaceAll("reihenfolge01", "X") === t2.replaceAll("reihenfolge02", "X"), "welches Geraet zuerst abgleicht, ist egal");
}

// --- 2. Kurzcodes -----------------------------------------------------------------------
abschnitt("2. Kurzcode: Ablauf, nur der juengste gilt, Fehlversuche");
r = await rufe("/profil/kopplung", { id: "k3x9q2m7a0bc", geheimnis: a.geheimnis });
const alt = r.daten.code;
uhr += KOPPEL_FRIST_MS + 1;
pruefe((await rufe("/profil/koppeln", { code: alt })).status === 404, "nach 10 Minuten ist der Code abgelaufen");
const c1 = (await rufe("/profil/kopplung", { id: "k3x9q2m7a0bc", geheimnis: a.geheimnis })).daten.code;
const c2 = (await rufe("/profil/kopplung", { id: "k3x9q2m7a0bc", geheimnis: a.geheimnis })).daten.code;
pruefe((await rufe("/profil/koppeln", { code: c1 })).status === 404, "ein neuer Code macht den vorigen ungueltig");
pruefe((await rufe("/profil/kopplung", { id: "k3x9q2m7a0bc", geheimnis: b.geheimnis.replace(/.$/, "x") })).status === 403,
  "Kurzcode nur mit dem richtigen Geheimnis");
pruefe((await rufe("/profil/koppeln", { code: ["ball", "ball"] })).status === 404, "kaputter Code: abgelehnt");
const versuche = [];
for (let i = 0; i < GRENZEN.koppelnJeIp; i++) versuche.push((await rufe("/profil/koppeln", { code: Array(8).fill("tee") })).status);
pruefe(versuche.at(-1) === 429, `Fehlversuche je IP begrenzt (${GRENZEN.koppelnJeIp} in 10 Minuten: ${versuche.join(" ")})`);
pruefe((await rufe("/profil/koppeln", { code: c2 })).status === 429, "... auch der richtige Code wartet dann");
uhr += 10 * 60_000;
pruefe((await rufe("/profil/koppeln", { code: Array(8).fill("tee") })).status === 404, "nach 10 Minuten darf wieder probiert werden");

// --- 3. Erneuern ------------------------------------------------------------------------
abschnitt("3. Karte erneuern");
const vorher = a.geheimnis, neu = geheimnis();
const offen = (await rufe("/profil/kopplung", { id: "k3x9q2m7a0bc", geheimnis: a.geheimnis })).daten.code;
pruefe((await rufe("/profil/erneuern", { id: "k3x9q2m7a0bc", geheimnis: vorher, neu })).status === 200, "Tablet erneuert die Karte");
a.geheimnis = neu;
pruefe(await a.abgleichen() === 200, "mit dem neuen Geheimnis geht es weiter");
pruefe(await b.abgleichen() === 403, "das Handy mit dem alten Geheimnis ist getrennt (403)");
pruefe((await rufe("/profil/koppeln", { code: offen })).status === 404, "ein Kurzcode von vorher gilt nicht mehr");
pruefe((await rufe("/profil/erneuern", { id: "k3x9q2m7a0bc", geheimnis: vorher, neu: geheimnis() })).status === 403,
  "mit dem alten Geheimnis laesst sich nicht wieder erneuern");

// --- 4. Was der Dienst ablehnt -------------------------------------------------------------
abschnitt("4. Was der Dienst ablehnt");
const id = "k3x9q2m7a0bc", g = a.geheimnis;
pruefe((await rufe("/profil/abgleich", { id, geheimnis: g, stand: { ...a.stand, profil: { ...a.stand.profil, id: "anderes123" } } })).status === 400,
  "ein Stand mit fremder ID");
pruefe((await rufe("/profil/abgleich", { id, geheimnis: g, stand: { ...a.stand, teile: { abgleich: { geheimnis: g } } } })).status === 400,
  "ein Teil, der auf dem Geraet bleiben muss (\"abgleich\")");
pruefe((await rufe("/profil/abgleich", { id, geheimnis: g, stand: { ...a.stand, teile: { gross: { x: "w".repeat(70_000) } } } })).status === 413,
  "zu gross (ueber 64 KB): 413, ohne zu lesen");
pruefe((await rufe("/profil/abgleich", { id, geheimnis: g, stand: { ...a.stand, teile: { gross: { x: "w".repeat(65_600) } } } })).status === 400,
  "knapp unter der Leitungsgrenze, aber als Stand zu gross: 400");
pruefe((await rufe("/profil/abgleich", "{kein json")).status === 400, "kein JSON");
pruefe((await rufe("/profil/abgleich", { id: "Robert", geheimnis: g, stand: null })).status === 400, "ID in falscher Form");
pruefe((await rufe("/profil/abgleich", { id: "unbekannt1234", geheimnis: geheimnis(), stand: null })).status === 404,
  "unbekanntes Profil ohne Stand: 404 (nichts wird angelegt)");
pruefe((await rufe("/profil/abgleich", { id, geheimnis: geheimnis(), stand: a.stand })).status === 403,
  "fremdes Geheimnis fuer ein bekanntes Profil: 403, nichts ueberschrieben");
pruefe((await rufe("/profil/irgendwas", {})).status === 404, "unbekannter Weg");
{
  const v = await fetch(dienst.adresse + "/profil/abgleich", { method: "OPTIONS" });
  pruefe(v.status === 204 && v.headers.get("access-control-allow-origin") === null,
    "ohne erlaubte Herkunft: Vorabfrage beantwortet, aber keine CORS-Kopfzeilen (gleicher Host)");
}
pruefe((await fetch(dienst.adresse + "/api/gesund")).status === 404, "ohne ABGLEICH_PFAD liegen die Wege direkt unter dem Host (/api/... ist unbekannt)");
{
  const mit = await starten({ pfad: "/api" });
  const ohne = mit.adresse.replace(/\/api$/, "");
  pruefe((await fetch(mit.adresse + "/gesund")).status === 200 && (await fetch(ohne + "/gesund")).status === 200
    && (await fetch(mit.adresse + "/api/gesund")).status === 404,
    "mit ABGLEICH_PFAD=/api: mit und ohne Praefix (falls ein Proxy es abschneidet), nur einmal abgenommen");
  await mit.schliessen();
}
{
  const wettlauf = await Promise.all(Array.from({ length: 6 }, (_, i) => {
    const g2 = new Geraet(); g2.stand = structuredClone(a.stand); g2.geheimnis = a.geheimnis;
    g2.kaufen(`ding${i}`);
    return g2.abgleichen().then((st) => ({ st, g2 }));
  }));
  const zuletzt = new Geraet(); zuletzt.stand = structuredClone(a.stand); zuletzt.geheimnis = a.geheimnis;
  await zuletzt.abgleichen();
  pruefe(wettlauf.every((w) => w.st === 200) && [0, 1, 2, 3, 4, 5].every((i) => zuletzt.stand.teile.fanshop.dinge.includes(`ding${i}`)),
    "sechs Geraete gleichzeitig: keines ueberschreibt ein anderes (Zeilensperre)");
  a.stand = zuletzt.stand;
}

// --- 5. Was in der Datenbank steht ------------------------------------------------------------------
abschnitt("5. Datenbank: nur Hashes, keine IP, bleibt ueber einen Neustart");
const frisch = (await rufe("/profil/kopplung", { id, geheimnis: a.geheimnis })).daten.code;
await dienst.schliessen();
const inhalt = await tabellen();
pruefe(!inhalt.includes(a.geheimnis) && !inhalt.includes(vorher), "kein Geheimnis im Klartext");
pruefe(!inhalt.includes("127.0.0.1") && !inhalt.includes("::1") && !inhalt.includes("ffff"), "keine IP");
pruefe(![c2, offen, frisch].some((k) => inhalt.includes(k.join("-")) || inhalt.includes(JSON.stringify(k))), "kein Kurzcode im Klartext");
const { einrichten, MIGRATIONEN_ZAHL } = await import("../server/datenbank.mjs");
await einrichten(db);
pruefe((await db.abfrage("SELECT count(*)::int AS n FROM abgleich_migration")).rows[0].n === MIGRATIONEN_ZAHL,
  `das Schema anzulegen ist wiederholbar (jede der ${MIGRATIONEN_ZAHL} Migrationen einmal)`);
dienst = await starten();
const c = new Geraet(); c.stand = structuredClone(a.stand); c.geheimnis = a.geheimnis;
pruefe(await c.abgleichen() === 200 && c.text() === a.text(), "nach dem Neustart ist alles noch da");

// --- 6. Loeschen ------------------------------------------------------------------------------
abschnitt("6. Loeschen");
pruefe((await rufe("/profil", { id, geheimnis: "b".repeat(26) }, "DELETE")).status === 403, "Loeschen nur mit Geheimnis");
pruefe((await rufe("/profil", { id, geheimnis: a.geheimnis }, "DELETE")).status === 200, "Tablet loescht das Profil");
pruefe(await a.abgleichen() === 410, "ein Abgleich danach legt es NICHT wieder an (410)");
pruefe((await rufe("/profil/kopplung", { id, geheimnis: a.geheimnis })).status === 410, "Kurzcode: geloescht");
await dienst.schliessen();
const danach = await tabellen();
pruefe(inhalt.includes("Mutiger Wolf") && !danach.includes("Mutiger Wolf") && !danach.includes(id),
  "geloescht: weder Name noch ID stehen noch in einer Tabelle (nur der Hash der ID)");
dienst = await starten();
r = await rufe("/profil/abgleich", { id, geheimnis: a.geheimnis, stand: null });
pruefe(r.status === 410, "auch nach einem Neustart weiss der Dienst nur: geloescht");

// Die Warteschlange der Loeschauftraege im Spiel (ADR 0109) verlaesst sich auf diese Antworten.
pruefe((await rufe("/profil", { id, geheimnis: a.geheimnis }, "DELETE")).status === 410,
  "zweimal loeschen (zweiter Tab, Auftrag noch einmal): 410 - auch das ist fertig");
pruefe((await rufe("/profil", { id: "n0chn1eda0zz", geheimnis: geheimnis() }, "DELETE")).status === 404,
  "ein Profil, das nie angekommen ist: 404 - dort liegt nichts");
pruefe((await db.abfrage("SELECT hash FROM abgleich_geloescht")).rows.every((z) => typeof z.hash === "string" && z.hash.length > 20 && z.hash !== a.geheimnis),
  "das Grab merkt sich nur den Hash des Geheimnisses von damals (Migration grab-1)");

abschnitt("6a. Online loeschen und spaeter wieder einschalten (ADR 0109)");
{
  const neu = new Geraet(); neu.stand = structuredClone(a.stand); neu.geheimnis = geheimnis();
  pruefe(await a.abgleichen() === 410, "mit dem alten Geheimnis bleibt es geloescht (410)");
  pruefe(await neu.abgleichen() === 200, "mit einem neuen Geheimnis legt der erste Abgleich das Profil neu an");
  pruefe((await db.abfrage("SELECT count(*)::int AS n FROM abgleich_geloescht")).rows[0].n === 0, "das Grab ist danach weg");
  pruefe(await a.abgleichen() === 403, "das alte Geheimnis gilt auch jetzt nicht (403, das Geraet gilt als getrennt)");
  pruefe((await rufe("/profil", { id, geheimnis: neu.geheimnis }, "DELETE")).status === 200, "noch einmal online loeschen: 200");
  pruefe(await neu.abgleichen() === 410, "ein Abgleich mit dem Geheimnis von eben legt es nicht wieder an (410)");
  pruefe((await rufe("/profil/kopplung", { id, geheimnis: geheimnis() })).status === 410, "andere Wege als der Abgleich legen nie an (Kurzcode: 410)");
  await db.abfrage("UPDATE abgleich_geloescht SET hash = NULL");
  const drittes = new Geraet(); drittes.stand = structuredClone(a.stand); drittes.geheimnis = geheimnis();
  pruefe(await drittes.abgleichen() === 410, "ein Grab von vorher (ohne Hash) sperrt wie bisher, auch ein neues Geheimnis");
}

// --- 7. Ratenbegrenzung und Aufraeumen -------------------------------------------------------------
abschnitt("7. Ratenbegrenzung und Aufraeumen");
await dienst.schliessen();
dienst = await starten({ grenzen: { ...GRENZEN, jeMinute: 5 } });
const folge = [];
for (let i = 0; i < 7; i++) folge.push((await fetch(dienst.adresse + "/profil/abgleich", { method: "POST", body: "{}" })).status);
pruefe(folge.slice(0, 5).every((s) => s !== 429) && folge.slice(5).every((s) => s === 429), `je IP und Minute begrenzt (${folge.join(" ")})`);
uhr += 61_000;
pruefe((await fetch(dienst.adresse + "/profil/abgleich", { method: "POST", body: "{}" })).status === 400, "nach einer Minute wieder offen");
await dienst.schliessen();

// Hinter einem Reverse Proxy: X-Forwarded-For nur vom vertrauten Proxy.
const mitKopf = (ip) => fetch(dienst.adresse + "/profil/abgleich", { method: "POST", body: "{}", headers: { "x-forwarded-for": ip } }).then((r) => r.status);
dienst = await starten({ grenzen: { ...GRENZEN, jeMinute: 2 }, proxy: "127.0.0.1" });
const hinterProxy = [await mitKopf("203.0.113.7"), await mitKopf("203.0.113.7"), await mitKopf("203.0.113.7"), await mitKopf("198.51.100.9")];
pruefe(hinterProxy.join() === "400,400,429,400", `vertrauter Proxy: jede echte Client-IP hat ihre eigene Grenze (${hinterProxy})`);
await dienst.schliessen();
dienst = await starten({ grenzen: { ...GRENZEN, jeMinute: 2 }, proxy: "" });
const ohneProxy = [await mitKopf("203.0.113.1"), await mitKopf("203.0.113.2"), await mitKopf("203.0.113.3")];
pruefe(ohneProxy.join() === "400,400,429", `ohne vertrauten Proxy zaehlt der Kopf nicht: erfundene IPs helfen nicht (${ohneProxy})`);
await dienst.schliessen();
{
  const v = proxyPruefer("10.0.0.1, 172.16.0.0/12");
  const req = (direkt, xff) => ({ socket: { remoteAddress: direkt }, headers: xff ? { "x-forwarded-for": xff } : {} });
  pruefe(clientIp(req("::ffff:172.18.0.5", "198.51.100.1, 10.0.0.1"), v) === "198.51.100.1"
    && clientIp(req("172.18.0.5", "6.6.6.6, 198.51.100.2"), v) === "198.51.100.2"
    && clientIp(req("192.0.2.4", "198.51.100.3"), v) === "192.0.2.4",
    "X-Forwarded-For von rechts gelesen, Netze (CIDR) und IPv6-Huelle verstanden, Fremden nicht geglaubt");
}

// CORS: das Spiel auf games.…, spaeter eingebettet auf der Vereinsseite - ein anderer Host als der Dienst.
dienst = await starten({ herkunft: "https://games.fehntjer-woelfe.de, https://fehntjer-woelfe.de" });
{
  const vorab = (von) => fetch(dienst.adresse + "/profil/abgleich", { method: "OPTIONS",
    headers: { origin: von, "access-control-request-method": "POST", "access-control-request-headers": "content-type" } });
  const spiel = await vorab("https://games.fehntjer-woelfe.de");
  pruefe(spiel.status === 204 && spiel.headers.get("access-control-allow-origin") === "https://games.fehntjer-woelfe.de"
    && /POST/.test(spiel.headers.get("access-control-allow-methods")) && /content-type/.test(spiel.headers.get("access-control-allow-headers"))
    && spiel.headers.get("vary") === "Origin" && spiel.headers.get("access-control-max-age") === "7200",
    "Vorabfrage vom Spiel-Host: 204, die Herkunft selbst zurueck (nie *), POST und content-type erlaubt, Vary: Origin, 2 Stunden gemerkt");
  pruefe((await vorab("https://fehntjer-woelfe.de")).headers.get("access-control-allow-origin") === "https://fehntjer-woelfe.de",
    "zweiter Eintrag der Liste (Vereinsseite) ebenso");
  const fremd = await vorab("https://fehntjer-woelfe.de.boese.example");
  const aehnlich = await vorab("https://games.fehntjer-woelfe.de:8443");
  pruefe(fremd.headers.get("access-control-allow-origin") === null && aehnlich.headers.get("access-control-allow-origin") === null
    && fremd.headers.get("vary") === "Origin",
    "genauer Vergleich: aehnliche Herkuenfte bekommen nichts (aber Vary: Origin)");
  const echt = await fetch(dienst.adresse + "/gesund", { headers: { origin: "https://games.fehntjer-woelfe.de" } });
  pruefe(echt.headers.get("access-control-allow-origin") === "https://games.fehntjer-woelfe.de", "auch die eigentliche Antwort traegt den CORS-Kopf");
  await dienst.schliessen();
  dienst = await starten({ herkunft: "*" });
  pruefe((await vorab("https://irgendwer.example")).headers.get("access-control-allow-origin") === null, "\"*\" ist kein Platzhalter: niemand bekommt CORS");
}
await dienst.schliessen();

dienst = await starten();
const alt2 = new Geraet(); alt2.anlegen("vergessen0001", "Stiller Wolf", 3);
await alt2.abgleichen();
await dienst.schliessen();
uhr += 549 * 24 * 3600 * 1000;
dienst = await starten();
pruefe((await rufe("/profil/abgleich", { id: "vergessen0001", geheimnis: alt2.geheimnis, stand: null })).status === 404,
  "ein Profil ohne Abgleich seit 18 Monaten ist weg");
pruefe((await fetch(dienst.adresse + "/gesund")).status === 200, "GET /gesund: 200, solange die Datenbank antwortet");
await dienst.schliessen();

// Gesundheit ohne Datenbank, und sauberes Beenden mit einer laufenden Anfrage.
{
  const kaputt = { art: "kaputt", abfrage: () => Promise.reject(new Error("weg")), transaktion: () => Promise.reject(new Error("weg")) };
  const echt = await pglite();
  let aus = false, langsam = false;
  const abfrage = async (...x) => {
    if (aus) return kaputt.abfrage();
    if (langsam) await new Promise((r) => setTimeout(r, 400));
    return echt.abfrage(...x);
  };
  const d2 = await dienstStarten({ port: 0, datenbank: { ...echt, abfrage } });
  aus = true;
  pruefe((await fetch(d2.adresse + "/gesund")).status === 503, "GET /gesund: 503, wenn die Datenbank nicht antwortet");
  aus = false; langsam = true;
  const laufend = fetch(d2.adresse + "/gesund").then((r) => r.status, () => 0);
  await new Promise((r) => setTimeout(r, 150));   // die Anfrage steckt jetzt in der Datenbank
  await d2.schliessen();
  pruefe(await laufend === 200, "Beenden laesst eine laufende Anfrage zu Ende gehen");
  pruefe(await fetch(d2.adresse + "/gesund").then(() => false, () => true), "danach nimmt der Dienst nichts mehr an");
  await echt.schliessen();
}

// Warten auf die Datenbank: erst zwei Fehlschlaege, dann da; und abbrechbar.
{
  let n = 0;
  const wackelig = { abfrage: async () => { if (++n <= 2) throw new Error("noch nicht"); return { rows: [] }; } };
  const meldungen = [];
  pruefe(await wartenAuf(wackelig, { anfang: 20, melden: (t) => meldungen.push(t) }) === true && n === 3 && meldungen.length === 2,
    "beim Start wartet der Dienst auf die Datenbank, statt abzustuerzen");
  pruefe(await wartenAuf({ abfrage: () => Promise.reject(new Error("weg")) }, { anfang: 20, abbruch: () => true, melden: () => {} }) === false,
    "das Warten laesst sich abbrechen (SIGTERM)");
}

// --- 8. Fehlerberichte (ADR 0088) -------------------------------------------------------------
abschnitt("8. Fehlerberichte: annehmen, zusammenfassen, bremsen, lesen, aufraeumen");
{
  const TOKEN = "pruef-token-" + randomBytes(12).toString("hex");
  const gleich = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const bericht = (mehr = {}) => ({
    v: 1, art: "fehler", text: "TypeError: e.load.addFile is not a function", stelle: "index-Ab12.js:4001:7854",
    stapel: ["index-Ab12.js:4001:7854", "index-Ab12.js:1:200"], szene: "menue", zustand: "laedt", level: null, modus: null,
    stand: "2026-12-30", bau: "0.0.1-abcdef123456", zeichner: "WebGL2", textur: 4096, speicher: 2, browser: "Chrome", version: 131, webview: true,
    ...mehr,
  });
  const senden = (d, koerper, kopf = { "content-type": "text/plain;charset=UTF-8" }) =>
    fetch(`${d.adresse}/fehler`, { method: "POST", headers: kopf, body: typeof koerper === "string" ? koerper : JSON.stringify(koerper) }).then((r) => r.status);
  const lesen = (d, frage = "", kopf = { authorization: `Bearer ${TOKEN}` }) =>
    fetch(`${d.adresse}/fehler/uebersicht${frage}`, { headers: kopf }).then(async (r) => ({ status: r.status, daten: await r.json().catch(() => ({})) }));
  const zeilen = async () => (await db.abfrage("SELECT * FROM fehler_bericht ORDER BY erstes")).rows;
  await db.abfrage("DELETE FROM fehler_bericht");

  let d = await starten({ fehlerToken: TOKEN });
  pruefe(d.fehlerLesen === true, "mit Token in der Umgebung ist Lesen an");
  pruefe(await senden(d, bericht()) === 200, "POST /fehler als text/plain (wie das Spiel ihn schickt): 200");
  // Was ein Geraet zu viel schickt, darf nie in die Datenbank.
  pruefe(await senden(d, bericht({
    text: "TypeError: e.load.addFile is not a function",
    profil: "k3x9q2m7a0bc", id: "k3x9q2m7a0bc", name: "Flinker Wolf 7", url: "https://games.fehntjer-woelfe.de/?level=probe&wer=Robert",
    geraet: "a1b2c3d4e5f6", stand2: { erfolge: 1 },
  }), { "content-type": "application/json" }) === 200, "derselbe Fehler noch einmal, mit verbotenen Feldern dazu: 200");
  let z = await zeilen();
  const roh = JSON.stringify(z);
  pruefe(z.length === 1 && z[0].anzahl === 2, `ein Eintrag mit Anzahl 2 (${z.length} Eintraege, Anzahl ${z[0]?.anzahl})`);
  pruefe(!/k3x9q2m7a0bc|Flinker|Robert|level=|a1b2c3d4e5f6|https?:|127\.0\.0\.1|::1|erfolge/.test(roh),
    "in der Tabelle keine Profil-ID, kein Name, keine Adresse, keine Geraete-ID, kein Spielstand, keine IP");
  const b0 = JSON.parse(z[0].beispiel);
  pruefe(gleich(Object.keys(b0).sort(), ["art", "bau", "browser", "level", "modus", "speicher", "stand", "stapel", "stelle", "szene", "text", "textur", "v", "version", "webview", "zeichner", "zustand"]),
    "das Beispiel hat genau die erlaubten Felder");
  pruefe(gleich(JSON.parse(z[0].browser), { "Chrome 131 wv": 2 }) && gleich(JSON.parse(z[0].zeichner), { "WebGL2 4096": 2 }),
    `grob gezaehlt je Browser und Zeichenweg (${z[0].browser}, ${z[0].zeichner})`);
  uhr += 1000;
  await senden(d, bericht({ text: "TypeError: Probe bei https://boese.example/x?profil=k3x9q2m7a0bc in C:\\Nutzer\\Kind\\spiel.js an Stelle 12", browser: "Firefox", version: 133, webview: false, zeichner: "Canvas", textur: null }));
  await senden(d, bericht({ text: "TypeError: Probe bei https://anders.example/ in /home/x/y.js an Stelle 13", browser: "Firefox", version: 133, webview: false, zeichner: "Canvas", textur: null }));
  z = await zeilen();
  const probe = z.find((e) => JSON.parse(e.beispiel).text.startsWith("TypeError: Probe"));
  pruefe(z.length === 2 && probe?.anzahl === 2, "Zahlen, Adressen und Pfade im Text machen keinen neuen Eintrag (Stelle 12 und 13 sind einer)");
  pruefe(!/boese|anders\.example|Nutzer|home\/x|k3x9q2m7a0bc/.test(probe?.beispiel ?? "x"), `der Text im Dienst noch einmal gesaeubert (${JSON.parse(probe?.beispiel ?? "{}").text})`);
  uhr += 1000;
  await senden(d, bericht({ stand: "2026-12-31" }));
  pruefe((await zeilen()).length === 3, "ein anderer Stand ist ein eigener Eintrag");
  pruefe(await senden(d, { ...bericht(), polster: "x".repeat(4200) }) === 413, "groesser als 4 KB: 413, ohne zu lesen");
  pruefe(await senden(d, "{kein json") === 400 && await senden(d, bericht({ art: "irgendwas" })) === 400 && await senden(d, bericht({ v: 2 })) === 400
    && await senden(d, bericht({ text: "" })) === 400, "kaputt, unbekannte Art, andere Fassung, ohne Text: 400");
  pruefe((await zeilen()).length === 3, "... und nichts davon steht in der Tabelle");

  // Lesen
  pruefe((await lesen(d, "", {})).status === 401 && (await lesen(d, "", { authorization: "Bearer falsch-falsch-falsch-falsch" })).status === 401
    && (await lesen(d, `?token=${TOKEN}`, {})).status === 401, "Uebersicht ohne oder mit falschem Token: 401 (auch nicht als ?token=)");
  let u = await lesen(d);
  pruefe(u.status === 200 && u.daten.zaehlung?.eintraege === 3 && u.daten.liste?.length === 3, `mit Token: 200, drei Eintraege (${JSON.stringify(u.daten.zaehlung)})`);
  pruefe(u.daten.liste.every((e, i, a) => i === 0 || a[i - 1].letztes >= e.letztes) && u.daten.liste[0].stand === "2026-12-31",
    "sortiert nach letztem Auftreten, das juengste zuerst");
  pruefe(u.daten.zaehlung.neu24h === 3 && u.daten.zaehlung.letzte24h === 3 && u.daten.zaehlung.meldungen === 5, "Zaehlung: drei neu in 24 h, fuenf Meldungen");
  pruefe(!JSON.stringify(u.daten).includes(TOKEN), "der Token steht nicht in der Antwort");
  const t1 = uhr + 1;
  uhr += 2 * 86400_000;
  await senden(d, bericht({ text: "RangeError: zu tief", stelle: "index-Ab12.js:9:9" }));
  u = await lesen(d, `?seit=${t1}`);
  pruefe(u.daten.zaehlung.neu === 1 && u.daten.liste.filter((e) => e.neu).length === 1 && u.daten.zaehlung.neu24h === 1 && u.daten.zaehlung.letzte24h === 1,
    `?seit=: nur was danach zuerst auftrat ist neu (${JSON.stringify(u.daten.zaehlung)})`);
  u = await lesen(d, `?seit=${new Date(t1).toISOString()}&nur=zaehlung`);
  pruefe(u.status === 200 && u.daten.zaehlung.neu === 1 && !("liste" in u.daten), "?seit= als ISO-Datum, ?nur=zaehlung ohne Liste (fuer einen Ueberwachungs-Check)");
  u = await lesen(d, "?stand=2026-12-31");
  pruefe(u.daten.zaehlung.eintraege === 1, "?stand=: nur Baue ab diesem Stand");
  const versuche = [];
  for (let i = 0; i < 4; i++) versuche.push((await lesen(d, "", { authorization: "Bearer immer-noch-falsch-1234567890" })).status);
  await d.schliessen();

  // Bremsen: je Verbindung und gesamt; ohne Token gibt es den Leseweg nicht.
  d = await starten({ fehlerGrenzen: { jeVerbindung: 3, lesenFehlerJeVerbindung: 3 }, fehlerToken: TOKEN });
  const folge = [];
  for (let i = 0; i < 5; i++) folge.push(await senden(d, bericht({ text: `Error: Folge ${i}x` })));
  pruefe(folge.join() === "200,200,200,429,429", `je Verbindung begrenzt (3 in 10 Minuten: ${folge.join(" ")})`);
  const falsch = [];
  for (let i = 0; i < 4; i++) falsch.push((await lesen(d, "", { authorization: "Bearer immer-noch-falsch-1234567890" })).status);
  pruefe(falsch.join() === "401,401,401,429" && (await lesen(d)).status === 429, `falsche Token je Verbindung begrenzt (${falsch.join(" ")}), dann wartet auch der richtige`);
  uhr += 10 * 60_000 + 1;
  pruefe(await senden(d, bericht({ text: "Error: nach der Pause" })) === 200 && (await lesen(d)).status === 200, "nach 10 Minuten wieder offen");
  await d.schliessen();
  d = await starten({ fehlerGrenzen: { gesamtJeMinute: 2, jeVerbindung: 100 } });
  const alle = [];
  for (let i = 0; i < 3; i++) alle.push(await senden(d, bericht({ text: `Error: gesamt ${i}x` })));
  pruefe(alle.join() === "200,200,429", `alle zusammen je Minute begrenzt (${alle.join(" ")})`);
  pruefe(d.fehlerLesen === false && (await lesen(d)).status === 404, "ohne Token in der Umgebung: kein Leseweg (404)");
  await d.schliessen();
  d = await starten({ fehlerToken: "zu-kurz" });
  pruefe(d.fehlerLesen === false && (await lesen(d, "", { authorization: "Bearer zu-kurz" })).status === 404, "ein Token unter 24 Zeichen schaltet Lesen nicht ein");
  await d.schliessen();
  await db.abfrage("DELETE FROM fehler_bericht");
  d = await starten({ fehlerGrenzen: { eintraegeHoechstens: 2, jeVerbindung: 100 } });
  for (const t of ["Error: eins", "Error: zwei", "Error: drei"]) await senden(d, bericht({ text: t }));
  await senden(d, bericht({ text: "Error: eins" }));
  z = await zeilen();
  pruefe(z.length === 2 && z.find((e) => JSON.parse(e.beispiel).text === "Error: eins")?.anzahl === 2,
    "voll (2 Eintraege): ein neuer Fehler wird nicht angelegt, ein bekannter weiter gezaehlt");
  await d.schliessen();

  // Aufraeumen: 90 Tage nach dem letzten Auftreten - beim Start und beim Schreiben.
  await db.abfrage("DELETE FROM fehler_bericht");
  d = await starten({ fehlerGrenzen: { jeVerbindung: 100 } });
  const t0 = uhr;
  await senden(d, bericht({ text: "Error: alt" }));
  await senden(d, bericht({ text: "Error: aufgefrischt" }));
  uhr += 60 * 86400_000;
  await senden(d, bericht({ text: "Error: aufgefrischt" }));
  await d.schliessen();
  uhr = t0 + 91 * 86400_000;
  d = await starten();
  z = await zeilen();
  pruefe(z.length === 1 && JSON.parse(z[0].beispiel).text === "Error: aufgefrischt",
    "nach 91 Tagen ist ein Fehler weg, der seither nicht mehr kam; einer, der vor 31 Tagen noch kam, bleibt (beim Start)");
  uhr = t0 + 151 * 86400_000;
  await senden(d, bericht({ text: "Error: neu" }));
  z = await zeilen();
  pruefe(z.length === 1 && JSON.parse(z[0].beispiel).text === "Error: neu", "auch ohne Neustart: beim naechsten Schreiben wird aufgeraeumt");
  await d.schliessen();
  await db.abfrage("DELETE FROM fehler_bericht");
}

// --- 9. Der Look in der Bestenliste (ADR 0100) -------------------------------------------------
// Ohne Pruefer: Die Laeufe stehen vorlaeufig in der Liste, mit den Werten des Geraets (ADR 0080).
abschnitt("9. Bestenliste: der Look des Laufs hin und zurueck, Unbekanntes faellt weg, alte Laeufe ohne Look");
{
  const { laufAusArchiv, laufAusZuzweit } = await import("./bestenliste-laeufe.mjs");
  const d = await starten({ bestenliste: true });
  const ruf = async (weg, k) => { const r = await fetch(d.adresse + weg, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(k) });
    return { status: r.status, daten: await r.json().catch(() => ({})) }; };
  const profil = async (pid, name, zahl) => {
    const p = { id: pid, geheimnis: geheimnis() };
    await ruf("/profil/abgleich", { ...p, stand: { profil: { id: pid, name, zahl, farbe: 1, code: null, geaendert: uhr }, teile: {} } });
    return p;
  };
  const anna = await profil("lookanna0001", "Flinker Wolf", 7), ben = await profil("lookben00002", "Mutiger Otter", 12);
  const cara = await profil("lookcara0003", "Schlauer Igel", 3), dirk = await profil("lookdirk0004", "Kluge Möwe", 9);
  const allein = { ...laufAusArchiv("probe", "durchkommer"), geraet: { rang: "bronze", baelle: 11, zeitMs: 1 } };
  const paar = { ...laufAusZuzweit("schleuse"), geraet: { rang: "silber", baelle: 30, zeitMs: 1 } };
  const GRUEN = ["trikot-gruen", "kappe"], BRAUN = ["fell-braun", "trikot-gelb", "muetze", "augen-gruen"];
  // Unbekannt, zu lang, keine Zeichenkette, Grundausstattung, ein zweites Trikot: faellt alles weg.
  const wirr = ["quatsch", "trikot-gruen", "trikot-blau", "<b>kappe</b>", 42, "x".repeat(80), "trikot-heim", "kappe", null];
  const ein = [
    await ruf("/bestenliste/lauf", { ...anna, lauf: allein, look: wirr }),
    await ruf("/bestenliste/lauf", { ...ben, lauf: allein, look: BRAUN }),
    await ruf("/bestenliste/lauf", { ...cara, lauf: allein }),                       // ein Spiel von vorher: kein Look
    await ruf("/bestenliste/lauf", { ...dirk, lauf: allein, look: "trikot-gruen" }), // kein Liste: kein Look
  ];
  pruefe(ein.every((r) => r.status === 200 && r.daten.status === "wartet"),
    `vier Laeufe angenommen - mit Look, mit wirrem Look, ohne Look, mit kaputtem Feld (${ein.map((r) => r.daten.status ?? r.status).join(", ")})`);
  const l = (await ruf("/bestenliste/liste", { level: "probe", kategorie: "allein" })).daten;
  const lookVonName = (n) => l.eintraege?.find((e) => e.name.startsWith(n))?.look;
  pruefe(JSON.stringify(lookVonName("Flinker Wolf")) === JSON.stringify(GRUEN),
    `aus dem wirren Look bleiben Gruen und Kappe (${JSON.stringify(lookVonName("Flinker Wolf"))})`);
  pruefe(JSON.stringify(lookVonName("Mutiger Otter")) === JSON.stringify(BRAUN), "der braune Look kommt so zurueck, wie er geschickt wurde");
  pruefe(JSON.stringify(lookVonName("Schlauer Igel")) === "[]" && JSON.stringify(lookVonName("Kluge Möwe")) === "[]",
    "ohne Look und mit kaputtem Feld: eine leere Liste");
  const gespeichert = (await db.abfrage("SELECT look, lauf FROM bestenliste_lauf WHERE profil = 'lookanna0001'")).rows[0];
  pruefe(gespeichert.look === JSON.stringify(GRUEN) && !gespeichert.lauf.includes("kappe"),
    "gespeichert ist nur der gefilterte Look, und neben dem Lauf, nicht in ihm");
  const kennungen = (await db.abfrage("SELECT DISTINCT kennung FROM bestenliste_lauf WHERE profil LIKE 'look%' AND kategorie = 'allein'")).rows;
  pruefe(kennungen.length === 1, "derselbe Lauf mit anderem Look hat dieselbe Kennung - der Pruefer sieht den Look nie");
  // Zu zweit: je Name ein Look, in derselben Reihenfolge; der Gast hat keinen.
  await ruf("/bestenliste/lauf", { ...anna, lauf: paar, spielerNr: 1, look: GRUEN });
  await ruf("/bestenliste/lauf", { ...ben, lauf: paar, spielerNr: 2, look: BRAUN });
  const z1 = (await ruf("/bestenliste/liste", { level: "schleuse", kategorie: "zuzweit" })).daten.eintraege?.[0];
  pruefe(z1?.namen?.length === 2 && JSON.stringify(z1.looks) === JSON.stringify([GRUEN, BRAUN]),
    `zu zweit: beide Looks, Spieler 1 zuerst (${JSON.stringify(z1?.looks)})`);
  await db.abfrage("DELETE FROM bestenliste_lauf WHERE kategorie = 'zuzweit'");
  await ruf("/bestenliste/lauf", { ...cara, lauf: paar, spielerNr: 1, gast: true, look: BRAUN });
  const z2 = (await ruf("/bestenliste/liste", { level: "schleuse", kategorie: "zuzweit" })).daten.eintraege?.[0];
  pruefe(z2?.name?.endsWith("& Gast") && JSON.stringify(z2.looks) === JSON.stringify([BRAUN, []]), "mit Gast: der Gast ohne Look");
  // Ein Look, den ein neuer Bau nicht mehr kennt, steht nicht in der Liste.
  await db.abfrage(`UPDATE bestenliste_lauf SET look = '["trikot-gelb","laengst-weg"]' WHERE profil = 'lookben00002'`);
  await db.abfrage(`UPDATE bestenliste_lauf SET look = 'kein json' WHERE profil = 'lookdirk0004'`);
  const l2 = (await ruf("/bestenliste/liste", { level: "probe", kategorie: "allein" })).daten;
  pruefe(JSON.stringify(l2.eintraege?.find((e) => e.name.startsWith("Mutiger Otter"))?.look) === '["trikot-gelb"]'
    && JSON.stringify(l2.eintraege?.find((e) => e.name.startsWith("Kluge Möwe"))?.look) === "[]",
    "beim Lesen noch einmal gefiltert: Unbekanntes und Kaputtes aus der Datenbank fallen weg");
  await d.schliessen();
  await db.abfrage("DELETE FROM bestenliste_lauf");

  // Die beiden Wege der Migration, in einer eigenen Datenbank: frisch, und eine von vor
  // Migration 6, vor "betreiber-1" (ADR 0096) und vor dem Markt (ADR 0099), mit einem alten Lauf.
  const { einrichten: schemaAnlegen, MIGRATIONEN_ZAHL: zahl, TEIL_MIGRATIONEN_NAMEN } = await import("../server/datenbank.mjs");
  const spalten = async (x) => (await x.abfrage(`SELECT column_name FROM information_schema.columns WHERE table_name = 'bestenliste_lauf'`)).rows.map((z) => z.column_name);
  const frisch = await pglite();
  await schemaAnlegen(frisch);
  await schemaAnlegen(frisch);
  const sp = await spalten(frisch);
  const marktDa = async (x) => (await x.abfrage("SELECT to_regclass('markt_level') IS NOT NULL AS da")).rows[0].da;
  pruefe(sp.includes("look") && sp.includes("korrigiert") && await marktDa(frisch)
    && (await frisch.abfrage("SELECT count(*)::int AS n FROM abgleich_migration")).rows[0].n === zahl,
    `frische Datenbank, zweimal eingerichtet: ${zahl} Migrationen, look, korrigiert und der Markt da`);
  // Zurueck auf den Stand vor allen dreien, mit einem Lauf von damals.
  for (const sql of ["DROP TABLE markt_favorit, markt_meldung, markt_bewertung, markt_level, levelmarkt_migration, abgleich_migration_teil",
    "ALTER TABLE bestenliste_lauf DROP COLUMN look", "ALTER TABLE bestenliste_lauf DROP COLUMN korrigiert",
    "DELETE FROM abgleich_migration WHERE nr > 5"]) await frisch.abfrage(sql);
  await frisch.abfrage("INSERT INTO abgleich_profil (id, hash, stand, abgleich) VALUES ('altprofil0001', 'h', '{}', 1)");
  await frisch.abfrage(`INSERT INTO bestenliste_lauf (profil, level, level_summe, kategorie, status, kennung, eingereicht, geaendert, lauf)
    VALUES ('altprofil0001', 'probe', 'x', 'allein', 'wartet', 'k', 1, 1, '{}')`);
  pruefe(!(await spalten(frisch)).includes("look") && !(await marktDa(frisch)), "Datenbank auf den Stand vor Migration 6, betreiber-1 und Markt gebracht");
  await schemaAnlegen(frisch);
  const alt = (await frisch.abfrage("SELECT look, korrigiert FROM bestenliste_lauf WHERE profil = 'altprofil0001'")).rows[0];
  const teile = (await frisch.abfrage("SELECT name FROM abgleich_migration_teil")).rows.map((z) => z.name);
  pruefe(alt?.look === null && alt?.korrigiert === false && await marktDa(frisch) && TEIL_MIGRATIONEN_NAMEN.every((n) => teile.includes(n))
    && (await frisch.abfrage("SELECT max(nr)::int AS n FROM abgleich_migration")).rows[0].n === zahl,
    "von damals nachgezogen: Migration 6 (alter Lauf ohne Look), betreiber-1 und Markt, der Lauf bleibt");
  await frisch.schliessen();
}

// Das Programm selbst, wie im Container: Postgres ueber PG*-Variablen und eine
// Passwortdatei, die Datenbank kommt erst nach dem Dienst hoch.
if (draht) {
  const frei = await new Promise((r) => { const s = netzServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
  const dPort = await new Promise((r) => { const s = netzServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
  const wegwerf = wegwerfProfil("abgleich-pruefen"), ordner = wegwerf.pfad;
  writeFileSync(join(ordner, "passwort"), "geheim\n");
  const kind = spawn(process.execPath, [new URL("../server/abgleich-dienst.mjs", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")], {
    env: { ...process.env, DATABASE_URL: "", PGHOST: "127.0.0.1", PGPORT: String(frei), PGDATABASE: "postgres", PGUSER: "postgres",
      ABGLEICH_DB_PASSWORT_DATEI: join(ordner, "passwort"), ABGLEICH_PORT: String(dPort), ABGLEICH_HOST: "127.0.0.1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let ausgabe = "";
  kind.stdout.on("data", (c) => { ausgabe += c; });
  kind.stderr.on("data", (c) => { ausgabe += c; });
  await new Promise((r) => setTimeout(r, 1500));
  const { PGlite } = await import("../server/node_modules/@electric-sql/pglite/dist/index.js");
  const { PGLiteSocketServer } = await import("../server/node_modules/@electric-sql/pglite-socket/dist/index.js");
  const spaet = await PGlite.create();
  const spaetDraht = new PGLiteSocketServer({ db: spaet, port: frei, host: "127.0.0.1" });
  await spaetDraht.start();
  let gesund = 0;
  for (let i = 0; i < 100 && gesund !== 200; i++) {
    await new Promise((r) => setTimeout(r, 200));
    gesund = await fetch(`http://127.0.0.1:${dPort}/gesund`).then((r) => r.status, () => 0);
  }
  pruefe(gesund === 200 && /Datenbank antwortet nicht/.test(ausgabe) && /laeuft: .*\(postgres\)/.test(ausgabe),
    "als Programm: PG*-Variablen und Passwortdatei, wartet auf die spaete Datenbank, dann gesund");
  kind.kill();
  await new Promise((r) => kind.once("exit", r));
  await spaetDraht.stop(); await spaet.close();
  await wegwerf.wegraeumen();
}

await db.schliessen();
await db.ende?.();
if (verwaltung) { await verwaltung.abfrage(`DROP SCHEMA ${SCHEMA} CASCADE`); await verwaltung.schliessen(); }

console.log(`\ndienst-pruefen: ${fehler ? `ROT (${fehler} von ${gut + fehler})` : `GRUEN (${gut} Pruefungen)`}`);
process.exit(fehler ? 1 : 0);
