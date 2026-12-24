#!/usr/bin/env node
/**
 * DER ABGLEICH-DIENST - ein Profil auf jedem Geraet (ADR 0052, Plan
 * plaene/2026-12-24-fortschritt-auf-dem-server.md).
 *
 *   npm run abgleich-dienst            http://127.0.0.1:5290, Datei server/daten/abgleich.sqlite
 *   ABGLEICH_PORT=5291 ABGLEICH_DATEI=:memory: npm run abgleich-dienst
 *
 * Heute nur lokal: kein srv1, keine echten Daten. Das Spiel spricht ihn nur an,
 * wenn es mit VITE_ABGLEICH_DIENST gebaut ist UND der Abgleich hinter der
 * Elternschranke eingeschaltet ist.
 *
 * Schnittstelle, alles JSON:
 *   POST   /profil/abgleich  {id, geheimnis, stand|null}  -> {stand}       zusammengefuehrt
 *   POST   /profil/kopplung  {id, geheimnis}              -> {code, bis}   Kurzcode, 10 Minuten
 *   POST   /profil/koppeln   {code}                       -> {id, geheimnis, stand}
 *   POST   /profil/erneuern  {id, geheimnis, neu}         -> {ok}          altes Geheimnis ungueltig
 *   DELETE /profil           {id, geheimnis}              -> {ok}          alles weg
 *   GET    /gesund                                        -> {ok}
 *
 * Gespeichert wird je Profil: ID, Hash des Geheimnisses, der Stand (Name aus
 * der Wortliste, Farbe, Bildcode, Fortschritt, Fanshop-Besitz) und wann
 * zuletzt abgeglichen wurde. Keine IP, kein Geraet, kein Alter. Die
 * Ratenbegrenzung kennt IPs nur im Speicher und nur fuer ihr Zeitfenster.
 *
 * Zusammengefuehrt wird mit DERSELBEN Funktion wie im Spiel
 * (src/logik/abgleich.ts) - Geraet und Dienst rechnen garantiert gleich.
 */
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { profilZusammen } from "../src/logik/abgleich.ts";
import {
  KOPPEL_FRIST_MS, KOPPEL_LAENGE, STAND_HOECHSTENS, istGeheimnis, istId, istKoppelCode, koppelCodeAus, standPruefen, standText,
} from "../src/logik/kopplung.ts";

/** Voreinstellungen; das Pruefskript setzt kleinere, um sie zu erreichen. */
export const GRENZEN = {
  /** Anfragen je IP und Minute, alle zusammen. */
  jeMinute: 120,
  /** Einloeseversuche fuer Kurzcodes je IP in 10 Minuten. */
  koppelnJeIp: 10,
  /** Fehlversuche aller IPs zusammen in 10 Minuten; darueber ruht das Einloesen. Gegen verteiltes Raten. */
  koppelnFehlerGesamt: 200,
  /** Ohne Abgleich so lange, dann wird ein Profil geloescht (Frist mit Anwalt abstimmen, Plan). */
  aufbewahrenMs: 548 * 24 * 3600 * 1000,
};

const sha = (t) => createHash("sha256").update(t).digest();
const hashText = (t) => sha(t).toString("hex");
const gleich = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));

/**
 * Den Kurzcode selbst speichert der Dienst nicht, nur seinen Hash. Das Geheimnis,
 * das er dem neuen Geraet geben muss, liegt bis zum Einloesen verschluesselt -
 * mit einem Schluessel aus dem Code, den nur die beiden Geraete kennen.
 */
const codeText = (code) => code.join("-");
const codeHash = (code) => hashText(`fehntjer-woelfe:code:${codeText(code)}`);
const codeSchluessel = (code) => sha(`fehntjer-woelfe:schluessel:${codeText(code)}`);
function verschluesseln(code, text) {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", codeSchluessel(code), iv);
  const inhalt = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), inhalt]).toString("base64");
}
function entschluesseln(code, b64) {
  const b = Buffer.from(b64, "base64"), d = createDecipheriv("aes-256-gcm", codeSchluessel(code), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
}

class Fehler extends Error { constructor(status, text) { super(text); this.status = status; } }

/** Zaehler je Schluessel und Zeitfenster. Vergisst alles, was aelter ist. */
function zaehler(fensterMs, uhr) {
  const m = new Map();
  return {
    zaehlen(k) {
      const jetzt = uhr(), e = m.get(k);
      if (!e || jetzt - e.ab >= fensterMs) { m.set(k, { ab: jetzt, n: 1 }); return 1; }
      return ++e.n;
    },
    stand(k) { const e = m.get(k); return e && uhr() - e.ab < fensterMs ? e.n : 0; },
    aufraeumen() { const jetzt = uhr(); for (const [k, e] of m) if (jetzt - e.ab >= fensterMs) m.delete(k); },
  };
}

export async function dienstStarten({ port = 5290, host = "127.0.0.1", datei = ":memory:", uhr = Date.now, grenzen = {} } = {}) {
  const G = { ...GRENZEN, ...grenzen };
  if (datei !== ":memory:") mkdirSync(dirname(resolve(datei)), { recursive: true });
  const db = new DatabaseSync(datei);
  // secure_delete: Geloeschtes wird ueberschrieben, nicht nur freigegeben.
  db.exec(`
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS profil (id TEXT PRIMARY KEY, hash TEXT NOT NULL, stand TEXT NOT NULL, abgleich INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS kopplung (code_hash TEXT PRIMARY KEY, id TEXT NOT NULL, geheimnis TEXT NOT NULL, ablauf INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS geloescht (id_hash TEXT PRIMARY KEY, zeit INTEGER NOT NULL);`);
  const q = {
    profil: db.prepare("SELECT hash, stand FROM profil WHERE id = ?"),
    neu: db.prepare("INSERT INTO profil (id, hash, stand, abgleich) VALUES (?, ?, ?, ?)"),
    stand: db.prepare("UPDATE profil SET stand = ?, abgleich = ? WHERE id = ?"),
    hash: db.prepare("UPDATE profil SET hash = ? WHERE id = ?"),
    weg: db.prepare("DELETE FROM profil WHERE id = ?"),
    kopplungNeu: db.prepare("INSERT INTO kopplung (code_hash, id, geheimnis, ablauf) VALUES (?, ?, ?, ?)"),
    kopplung: db.prepare("SELECT id, geheimnis, ablauf FROM kopplung WHERE code_hash = ?"),
    kopplungWeg: db.prepare("DELETE FROM kopplung WHERE code_hash = ?"),
    kopplungenWeg: db.prepare("DELETE FROM kopplung WHERE id = ?"),
    abgelaufen: db.prepare("DELETE FROM kopplung WHERE ablauf <= ?"),
    grab: db.prepare("INSERT OR REPLACE INTO geloescht (id_hash, zeit) VALUES (?, ?)"),
    begraben: db.prepare("SELECT 1 FROM geloescht WHERE id_hash = ?"),
    alteProfile: db.prepare("DELETE FROM profil WHERE abgleich < ?"),
    alteGraeber: db.prepare("DELETE FROM geloescht WHERE zeit < ?"),
  };
  const aufraeumen = () => {
    const grenze = uhr() - G.aufbewahrenMs;
    q.alteProfile.run(grenze); q.alteGraeber.run(grenze); q.abgelaufen.run(uhr());
  };
  aufraeumen();

  const proMinute = zaehler(60_000, uhr), koppelnIp = zaehler(10 * 60_000, uhr), koppelnFehler = zaehler(10 * 60_000, uhr);

  /** Darf diese Anfrage an dieses Profil? Sonst 403 (falsches Geheimnis), 404, 410 (geloescht). */
  function anmelden(id, geheimnis, { darfFehlen = false } = {}) {
    if (!istId(id) || !istGeheimnis(geheimnis)) throw new Fehler(400, "ID oder Geheimnis fehlt");
    if (q.begraben.get(hashText(`fehntjer-woelfe:id:${id}`))) throw new Fehler(410, "Profil geloescht");
    const zeile = q.profil.get(id);
    if (!zeile) { if (darfFehlen) return null; throw new Fehler(404, "Profil unbekannt"); }
    if (!gleich(zeile.hash, hashText(geheimnis))) throw new Fehler(403, "Geheimnis stimmt nicht");
    return zeile;
  }

  const WEGE = {
    "POST /profil/abgleich": ({ id, geheimnis, stand }) => {
      const zeile = anmelden(id, geheimnis, { darfFehlen: true });
      const geprueft = stand === null || stand === undefined ? null : standPruefen(stand, id);
      if (stand && !geprueft) throw new Fehler(400, "Stand unlesbar oder zu gross");
      if (!zeile) {
        // Der erste Abgleich legt das Profil an; das Geraet hat das Geheimnis erzeugt.
        if (!geprueft) throw new Fehler(404, "Profil unbekannt");
        q.neu.run(id, hashText(geheimnis), standText(geprueft), uhr());
        return { stand: geprueft };
      }
      const alt = standPruefen(JSON.parse(zeile.stand), id);
      const neu = alt && geprueft ? profilZusammen(alt, geprueft) : (geprueft ?? alt);
      const text = standText(neu);
      if (text.length > STAND_HOECHSTENS) throw new Fehler(413, "Stand zu gross");
      q.stand.run(text, uhr(), id);
      return { stand: neu };
    },
    "POST /profil/kopplung": ({ id, geheimnis }) => {
      anmelden(id, geheimnis);
      q.abgelaufen.run(uhr());
      q.kopplungenWeg.run(id);   // je Profil gilt nur der juengste Kurzcode
      for (;;) {
        const code = koppelCodeAus([...randomBytes(KOPPEL_LAENGE)].map((b) => b & 15));
        if (q.kopplung.get(codeHash(code))) continue;
        const bis = uhr() + KOPPEL_FRIST_MS;
        q.kopplungNeu.run(codeHash(code), id, verschluesseln(code, geheimnis), bis);
        return { code, bis };
      }
    },
    "POST /profil/koppeln": ({ code }, ip) => {
      if (koppelnFehler.stand("alle") >= G.koppelnFehlerGesamt) throw new Fehler(429, "Gerade zu viele Fehlversuche");
      if (koppelnIp.zaehlen(ip) > G.koppelnJeIp) throw new Fehler(429, "Zu viele Versuche");
      const zeile = istKoppelCode(code) ? q.kopplung.get(codeHash(code)) : undefined;
      if (!zeile || zeile.ablauf <= uhr()) { koppelnFehler.zaehlen("alle"); throw new Fehler(404, "Code unbekannt oder abgelaufen"); }
      q.kopplungWeg.run(codeHash(code));   // einmal einloesbar
      const geheimnis = entschluesseln(code, zeile.geheimnis);
      const p = q.profil.get(zeile.id);
      if (!p || !gleich(p.hash, hashText(geheimnis))) throw new Fehler(404, "Code unbekannt oder abgelaufen");
      return { id: zeile.id, geheimnis, stand: JSON.parse(p.stand) };
    },
    "POST /profil/erneuern": ({ id, geheimnis, neu }) => {
      anmelden(id, geheimnis);
      if (!istGeheimnis(neu) || neu === geheimnis) throw new Fehler(400, "Neues Geheimnis fehlt");
      q.hash.run(hashText(neu), id);
      q.kopplungenWeg.run(id);
      return { ok: true };
    },
    "DELETE /profil": ({ id, geheimnis }) => {
      anmelden(id, geheimnis);
      q.weg.run(id); q.kopplungenWeg.run(id);
      // Ein Grab, damit ein zweites Geraet das Profil nicht beim naechsten Abgleich wieder anlegt.
      q.grab.run(hashText(`fehntjer-woelfe:id:${id}`), uhr());
      return { ok: true };
    },
    "GET /gesund": () => ({ ok: true }),
  };

  const KOPF = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "600",
    "Cache-Control": "no-store",
  };
  const antworten = (res, status, inhalt) => {
    res.writeHead(status, { ...KOPF, "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(inhalt));
  };

  const server = createServer((req, res) => {
    if (req.method === "OPTIONS") { res.writeHead(204, KOPF); res.end(); return; }
    const ip = req.socket.remoteAddress ?? "?";
    const weg = WEGE[`${req.method} ${(req.url ?? "").split("?")[0]}`];
    if (!weg) { antworten(res, 404, { fehler: "Unbekannter Weg" }); return; }
    if (proMinute.zaehlen(ip) > G.jeMinute) { antworten(res, 429, { fehler: "Zu viele Anfragen" }); return; }
    const teile = [];
    let laenge = 0, zuGross = false;
    req.on("data", (c) => {
      laenge += c.length;
      // Zu gross: sofort antworten, den Rest nur noch verwerfen - und wer nicht aufhoert, fliegt.
      if (laenge > STAND_HOECHSTENS + 4096) {
        if (!zuGross) { zuGross = true; teile.length = 0; antworten(res, 413, { fehler: "Zu gross" }); }
        if (laenge > 16 * STAND_HOECHSTENS) req.destroy();
        return;
      }
      teile.push(c);
    });
    req.on("end", () => {
      if (zuGross) return;
      try {
        const text = Buffer.concat(teile).toString("utf8");
        let koerper = {};
        if (text) { try { koerper = JSON.parse(text); } catch { throw new Fehler(400, "Kein JSON"); } }
        if (!koerper || typeof koerper !== "object") throw new Fehler(400, "Kein Objekt");
        antworten(res, 200, weg(koerper, ip));
      } catch (f) {
        antworten(res, f instanceof Fehler ? f.status : 500, { fehler: f instanceof Fehler ? f.message : "Fehler im Dienst" });
        if (!(f instanceof Fehler)) console.error(f);
      }
    });
  });
  const zeitgeber = setInterval(() => { aufraeumen(); proMinute.aufraeumen(); koppelnIp.aufraeumen(); koppelnFehler.aufraeumen(); }, 3600_000);
  zeitgeber.unref();
  await new Promise((r) => server.listen(port, host, r));
  const { port: echt } = server.address();
  return {
    adresse: `http://${host}:${echt}`,
    schliessen: () => new Promise((r) => { clearInterval(zeitgeber); server.close(() => { db.close(); r(); }); server.closeAllConnections?.(); }),
  };
}

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) {
  const datei = process.env.ABGLEICH_DATEI ?? fileURLToPath(new URL("./daten/abgleich.sqlite", import.meta.url));
  const d = await dienstStarten({ port: Number(process.env.ABGLEICH_PORT ?? 5290), host: process.env.ABGLEICH_HOST ?? "127.0.0.1", datei });
  console.log(`Abgleich-Dienst laeuft: ${d.adresse} (Datei: ${datei})`);
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => void d.schliessen().then(() => process.exit(0)));
}
