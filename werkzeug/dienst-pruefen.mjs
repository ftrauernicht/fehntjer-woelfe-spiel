#!/usr/bin/env node
/**
 * Prueft den Abgleich-Dienst (server/abgleich-dienst.mjs, ADR 0052) mit zwei
 * simulierten Geraeten - ueber echtes HTTP, gegen eine Wegwerf-Datenbank.
 * Erfundene Profile, keine echten Daten, kein srv1.
 *
 *   node werkzeug/dienst-pruefen.mjs        (npm run dienst:pruefen)
 *
 * Ein "Geraet" hier ist, was das Spiel je Profil haelt: Eintrag, Teile,
 * Geheimnis. Es fuehrt mit DERSELBEN Funktion zusammen wie Spiel und Dienst.
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { profilZusammen } from "../src/logik/abgleich.ts";
import { geheimnisText, KOPPEL_FRIST_MS, KOPPELZEICHEN, standPruefen, standText } from "../src/logik/kopplung.ts";

let fehler = 0, gut = 0;
const pruefe = (ok, text) => { if (ok) gut++; else fehler++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);

const ordner = mkdtempSync(join(tmpdir(), "abgleich-pruefen-"));
const datei = join(ordner, "abgleich.sqlite");
let uhr = Date.UTC(2026, 11, 24, 10, 0, 0);
const GRENZEN = { jeMinute: 400, koppelnJeIp: 6, koppelnFehlerGesamt: 1000 };
let dienst = await dienstStarten({ port: 0, datei, uhr: () => uhr, grenzen: GRENZEN });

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
  pruefe(v.status === 204 && v.headers.get("access-control-allow-origin") === "*", "Vorabfrage des Browsers (CORS) beantwortet");
}

// --- 5. Was in der Datei steht ------------------------------------------------------------------
abschnitt("5. Datenbank: nur Hashes, keine IP, bleibt ueber einen Neustart");
await dienst.schliessen();
const inhalt = readFileSync(datei).toString("latin1");
pruefe(!inhalt.includes(a.geheimnis) && !inhalt.includes(vorher), "kein Geheimnis im Klartext");
pruefe(!inhalt.includes("127.0.0.1") && !inhalt.includes("::1"), "keine IP");
pruefe(![c2, offen].some((k) => inhalt.includes(k.join("-")) || inhalt.includes(JSON.stringify(k))), "kein Kurzcode im Klartext");
dienst = await dienstStarten({ port: 0, datei, uhr: () => uhr, grenzen: GRENZEN });
const c = new Geraet(); c.stand = structuredClone(a.stand); c.geheimnis = a.geheimnis;
pruefe(await c.abgleichen() === 200 && c.text() === a.text(), "nach dem Neustart ist alles noch da");

// --- 6. Loeschen ------------------------------------------------------------------------------
abschnitt("6. Loeschen");
pruefe((await rufe("/profil", { id, geheimnis: "b".repeat(26) }, "DELETE")).status === 403, "Loeschen nur mit Geheimnis");
pruefe((await rufe("/profil", { id, geheimnis: a.geheimnis }, "DELETE")).status === 200, "Tablet loescht das Profil");
pruefe(await a.abgleichen() === 410, "ein Abgleich danach legt es NICHT wieder an (410)");
pruefe((await rufe("/profil/kopplung", { id, geheimnis: a.geheimnis })).status === 410, "Kurzcode: geloescht");
await dienst.schliessen();
const danach = readFileSync(datei).toString("latin1");
pruefe(inhalt.includes("Mutiger Wolf") && !danach.includes("Mutiger Wolf"), "geloescht heisst ueberschrieben: der Name steht nicht mehr in der Datei");
dienst = await dienstStarten({ port: 0, datei, uhr: () => uhr, grenzen: GRENZEN });
r = await rufe("/profil/abgleich", { id, geheimnis: a.geheimnis, stand: null });
pruefe(r.status === 410, "auch nach einem Neustart weiss der Dienst nur: geloescht");

// --- 7. Ratenbegrenzung und Aufraeumen -------------------------------------------------------------
abschnitt("7. Ratenbegrenzung und Aufraeumen");
await dienst.schliessen();
dienst = await dienstStarten({ port: 0, datei, uhr: () => uhr, grenzen: { ...GRENZEN, jeMinute: 5 } });
const folge = [];
for (let i = 0; i < 7; i++) folge.push((await fetch(dienst.adresse + "/profil/abgleich", { method: "POST", body: "{}" })).status);
pruefe(folge.slice(0, 5).every((s) => s !== 429) && folge.slice(5).every((s) => s === 429), `je IP und Minute begrenzt (${folge.join(" ")})`);
uhr += 61_000;
pruefe((await fetch(dienst.adresse + "/profil/abgleich", { method: "POST", body: "{}" })).status === 400, "nach einer Minute wieder offen");
await dienst.schliessen();
dienst = await dienstStarten({ port: 0, datei, uhr: () => uhr, grenzen: GRENZEN });
const alt2 = new Geraet(); alt2.anlegen("vergessen0001", "Stiller Wolf", 3);
await alt2.abgleichen();
await dienst.schliessen();
uhr += 549 * 24 * 3600 * 1000;
dienst = await dienstStarten({ port: 0, datei, uhr: () => uhr, grenzen: GRENZEN });
pruefe((await rufe("/profil/abgleich", { id: "vergessen0001", geheimnis: alt2.geheimnis, stand: null })).status === 404,
  "ein Profil ohne Abgleich seit 18 Monaten ist weg");
await dienst.schliessen();
rmSync(ordner, { recursive: true, force: true });

console.log(`\ndienst-pruefen: ${fehler ? `ROT (${fehler} von ${gut + fehler})` : `GRUEN (${gut} Pruefungen)`}`);
process.exit(fehler ? 1 : 0);
