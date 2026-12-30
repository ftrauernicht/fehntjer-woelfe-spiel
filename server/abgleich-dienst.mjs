#!/usr/bin/env node
/**
 * DER ABGLEICH-DIENST - ein Profil auf jedem Geraet (ADR 0052, Plan
 * plaene/2026-12-24-fortschritt-auf-dem-server.md).
 *
 * Betrieb: ein Container mit diesem Dienst, daneben ein Postgres-Container
 * (server/Dockerfile; im Betrieb hinter einem Reverse Proxy unter einem eigenen
 * Host, https://api.fehntjer-woelfe.de - ADR 0052 und 0054).
 * Konfiguration nur ueber Umgebungsvariablen:
 *
 *   PGHOST, PGPORT, PGDATABASE, PGUSER   die Datenbank (liest der Treiber pg selbst)
 *   ABGLEICH_DB_PASSWORT_DATEI           Datei mit dem Passwort (Docker-Secret)
 *   DATABASE_URL                         statt der PG*-Variablen: postgres://...
 *                        Fehlt beides, nimmt der Dienst PGlite in server/daten/pglite
 *                        (nur mit Entwicklungsabhaengigkeiten, also nicht im Container).
 *   ABGLEICH_PORT        5290
 *   ABGLEICH_HOST        127.0.0.1 (im Container: 0.0.0.0)
 *   ABGLEICH_PFAD        Praefix vor allen Wegen, z. B. "/api". Leer (Vorgabe): die
 *                        Wege liegen direkt unter dem Host (/profil/..., /gesund).
 *   ABGLEICH_HERKUNFT    von welchen Seiten Browser fragen duerfen (CORS), als Liste:
 *                        "https://games.fehntjer-woelfe.de,https://fehntjer-woelfe.de".
 *                        Verglichen wird der Origin-Kopf genau, ohne Platzhalter.
 *                        Leer (Vorgabe): keine CORS-Kopfzeilen - dann geht es nur
 *                        vom selben Host (lokal: Vite reicht /api weiter).
 *   ABGLEICH_VERTRAUTER_PROXY  wem X-Forwarded-For geglaubt wird: IPs oder
 *                        IPv4-Netze, z. B. "192.0.2.10". Leer (Vorgabe): niemandem.
 *   ABGLEICH_BESTENLISTE "an": die Wege der Bestenliste (server/bestenliste.mjs,
 *                        ADR 0060). Sonst (Vorgabe) gibt es sie nicht. Nachgespielt
 *                        wird im Pruef-Arbeiter (server/pruefer/arbeiter.mjs).
 *   FEHLER_LESEN_TOKEN   wer die Fehlerberichte lesen darf (ADR 0088): GET /fehler/uebersicht
 *                        mit "Authorization: Bearer <Token>", mindestens 24 Zeichen.
 *                        Oder FEHLER_LESEN_TOKEN_DATEI (Docker-Secret). Fehlt beides,
 *                        gibt es den Weg nicht. Annehmen (POST /fehler) geht immer.
 *
 *   npm run abgleich-dienst          lokal, mit PGlite
 *
 * Beim Start wartet der Dienst auf die Datenbank (Wartezeit wachsend bis 15 s),
 * statt abzustuerzen. SIGTERM: nichts Neues mehr, laufende Anfragen zu Ende,
 * dann die Verbindungen zur Datenbank schliessen.
 *
 * Schnittstelle, alles JSON. Mit ABGLEICH_PFAD gilt jeder Weg mit und ohne das
 * Praefix davor (falls ein Proxy es schon abgeschnitten hat).
 *   POST   /profil/abgleich  {id, geheimnis, stand|null}  -> {stand}       zusammengefuehrt
 *   POST   /profil/kopplung  {id, geheimnis}              -> {code, bis}   Kurzcode, 10 Minuten
 *   POST   /profil/koppeln   {code}                       -> {id, geheimnis, stand}
 *   POST   /profil/erneuern  {id, geheimnis, neu}         -> {ok}          altes Geheimnis ungueltig
 *   DELETE /profil           {id, geheimnis}              -> {ok}          alles weg
 *   GET    /gesund                                        -> {ok}          503, wenn die Datenbank nicht antwortet
 *   POST   /bestenliste/...                               nur mit ABGLEICH_BESTENLISTE=an, siehe bestenliste.mjs
 *   POST   /fehler           ein Fehlerbericht des Spiels  -> {ok}          siehe fehlerberichte.mjs
 *   GET    /fehler/uebersicht                             -> {zaehlung, liste}  nur mit Lese-Token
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
import { isIP } from "node:net";
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { profilZusammen } from "../src/logik/abgleich.ts";
import {
  KOPPEL_FRIST_MS, KOPPEL_LAENGE, STAND_HOECHSTENS, istGeheimnis, istId, istKoppelCode, koppelCodeAus, standPruefen, standText,
} from "../src/logik/kopplung.ts";
import { einrichten, pglite, postgres, wartenAuf, zielAusUmgebung } from "./datenbank.mjs";
import { bestenlisteWege } from "./bestenliste.mjs";
import { fehlerWege, tokenAusUmgebung } from "./fehlerberichte.mjs";
import { LAUF_HOECHSTENS_BYTES } from "../src/logik/lauf.ts";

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
const idHash = (id) => hashText(`fehntjer-woelfe:id:${id}`);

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

// --- WER FRAGT? (hinter einem Reverse Proxy) -------------------------------------

const ohneV6Huelle = (ip) => (ip?.startsWith("::ffff:") && isIP(ip.slice(7)) === 4 ? ip.slice(7) : ip ?? "");
const v4Zahl = (ip) => ip.split(".").reduce((z, t) => z * 256 + Number(t), 0);

/** "127.0.0.1,172.16.0.0/12,::1" -> Pruefer, ob eine Adresse ein vertrauter Proxy ist. */
export function proxyPruefer(liste) {
  const regeln = String(liste ?? "").split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
    const [ip, bits] = t.split("/");
    if (bits !== undefined && isIP(ip) === 4) {
      const n = Number(bits), maske = n === 0 ? 0 : (0xffffffff << (32 - n)) >>> 0, netz = (v4Zahl(ip) & maske) >>> 0;
      return (a) => isIP(a) === 4 && ((v4Zahl(a) & maske) >>> 0) === netz;
    }
    return (a) => a === ip;
  });
  return (adresse) => { const a = ohneV6Huelle(adresse); return regeln.some((r) => r(a)); };
}

/**
 * Die Adresse des Fragenden. X-Forwarded-For zaehlt nur, wenn die Verbindung
 * von einem vertrauten Proxy kommt; dann von rechts gelesen, bis zur ersten
 * Adresse, die kein vertrauter Proxy ist. Sonst koennte jeder sich mit einem
 * erfundenen Kopf eine neue Ratenbegrenzung holen.
 */
export function clientIp(req, vertraut) {
  const direkt = ohneV6Huelle(req.socket.remoteAddress);
  if (!vertraut(direkt)) return direkt;
  const kette = String(req.headers["x-forwarded-for"] ?? "").split(",").map((t) => ohneV6Huelle(t.trim())).filter((t) => isIP(t));
  for (let i = kette.length - 1; i >= 0; i--) if (!vertraut(kette[i])) return kette[i];
  return kette[0] ?? direkt;
}

// --- DER DIENST --------------------------------------------------------------------

/**
 * Startet den Dienst auf einer Datenbank (siehe datenbank.mjs). Die Datenbank
 * gehoert dem Aufrufer: `schliessen` beendet nur den Dienst.
 */
export async function dienstStarten({
  port = 5290, host = "127.0.0.1", datenbank, uhr = Date.now, grenzen = {},
  pfad = "", herkunft = "", proxy = "", bestenliste = false, bestenlisteGrenzen = {},
  fehlerToken = "", fehlerGrenzen = {},
} = {}) {
  const G = { ...GRENZEN, ...grenzen };
  const db = datenbank;
  await einrichten(db);
  const vorn = pfad.replace(/\/+$/, "");
  const vertraut = proxyPruefer(proxy);
  const herkuenfte = String(herkunft ?? "").split(",").map((t) => t.trim()).filter(Boolean);

  const aufraeumen = async () => {
    const grenze = uhr() - G.aufbewahrenMs;
    await db.abfrage("DELETE FROM abgleich_profil WHERE abgleich < $1", [grenze]);
    await db.abfrage("DELETE FROM abgleich_geloescht WHERE zeit < $1", [grenze]);
    await db.abfrage("DELETE FROM abgleich_kopplung WHERE ablauf <= $1", [uhr()]);
  };
  await aufraeumen();

  const proMinute = zaehler(60_000, uhr), koppelnIp = zaehler(10 * 60_000, uhr), koppelnFehler = zaehler(10 * 60_000, uhr);

  /** Darf diese Anfrage an dieses Profil? Sonst 403 (falsches Geheimnis), 404, 410 (geloescht). `sperren`: Zeile fuer die Transaktion festhalten. */
  async function anmelden(q, id, geheimnis, { darfFehlen = false, sperren = false } = {}) {
    if (!istId(id) || !istGeheimnis(geheimnis)) throw new Fehler(400, "ID oder Geheimnis fehlt");
    if ((await q("SELECT 1 FROM abgleich_geloescht WHERE id_hash = $1", [idHash(id)])).rows.length) throw new Fehler(410, "Profil geloescht");
    const zeile = (await q(`SELECT hash, stand FROM abgleich_profil WHERE id = $1${sperren ? " FOR UPDATE" : ""}`, [id])).rows[0];
    if (!zeile) { if (darfFehlen) return null; throw new Fehler(404, "Profil unbekannt"); }
    if (!gleich(zeile.hash, hashText(geheimnis))) throw new Fehler(403, "Geheimnis stimmt nicht");
    return zeile;
  }

  const WEGE = {
    "POST /profil/abgleich": ({ id, geheimnis, stand }) => db.transaktion(async (q) => {
      // FOR UPDATE: Zwei Geraete zugleich warten aufeinander, keines ueberschreibt das andere.
      const zeile = await anmelden(q, id, geheimnis, { darfFehlen: true, sperren: true });
      const geprueft = stand === null || stand === undefined ? null : standPruefen(stand, id);
      if (stand && !geprueft) throw new Fehler(400, "Stand unlesbar oder zu gross");
      if (!zeile) {
        // Der erste Abgleich legt das Profil an; das Geraet hat das Geheimnis erzeugt.
        if (!geprueft) throw new Fehler(404, "Profil unbekannt");
        const r = await q("INSERT INTO abgleich_profil (id, hash, stand, abgleich) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING",
          [id, hashText(geheimnis), standText(geprueft), uhr()]);
        if (r.rowCount === 0) throw new Fehler(409, "Gerade angelegt - bitte noch einmal");
        return { stand: geprueft };
      }
      const alt = standPruefen(JSON.parse(zeile.stand), id);
      const neu = alt && geprueft ? profilZusammen(alt, geprueft) : (geprueft ?? alt);
      const text = standText(neu);
      if (text.length > STAND_HOECHSTENS) throw new Fehler(413, "Stand zu gross");
      await q("UPDATE abgleich_profil SET stand = $1, abgleich = $2 WHERE id = $3", [text, uhr(), id]);
      return { stand: neu };
    }),
    "POST /profil/kopplung": ({ id, geheimnis }) => db.transaktion(async (q) => {
      await anmelden(q, id, geheimnis, { sperren: true });
      await q("DELETE FROM abgleich_kopplung WHERE ablauf <= $1 OR id = $2", [uhr(), id]);   // je Profil gilt nur der juengste
      for (;;) {
        const code = koppelCodeAus([...randomBytes(KOPPEL_LAENGE)].map((b) => b & 15));
        const bis = uhr() + KOPPEL_FRIST_MS;
        const r = await q("INSERT INTO abgleich_kopplung (code_hash, id, geheimnis, ablauf) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING",
          [codeHash(code), id, verschluesseln(code, geheimnis), bis]);
        if (r.rowCount === 1) return { code, bis };
      }
    }),
    "POST /profil/koppeln": async ({ code }, ip) => {
      if (koppelnFehler.stand("alle") >= G.koppelnFehlerGesamt) throw new Fehler(429, "Gerade zu viele Fehlversuche");
      if (koppelnIp.zaehlen(ip) > G.koppelnJeIp) throw new Fehler(429, "Zu viele Versuche");
      // Loeschen und Lesen in einem: einmal einloesbar, auch wenn zwei Geraete gleichzeitig tippen.
      const zeile = istKoppelCode(code)
        ? (await db.abfrage("DELETE FROM abgleich_kopplung WHERE code_hash = $1 AND ablauf > $2 RETURNING id, geheimnis",
            [codeHash(code), uhr()])).rows[0]
        : undefined;
      if (!zeile) { koppelnFehler.zaehlen("alle"); throw new Fehler(404, "Code unbekannt oder abgelaufen"); }
      const geheimnis = entschluesseln(code, zeile.geheimnis);
      const p = (await db.abfrage("SELECT hash, stand FROM abgleich_profil WHERE id = $1", [zeile.id])).rows[0];
      if (!p || !gleich(p.hash, hashText(geheimnis))) throw new Fehler(404, "Code unbekannt oder abgelaufen");
      return { id: zeile.id, geheimnis, stand: JSON.parse(p.stand) };
    },
    "POST /profil/erneuern": ({ id, geheimnis, neu }) => db.transaktion(async (q) => {
      await anmelden(q, id, geheimnis, { sperren: true });
      if (!istGeheimnis(neu) || neu === geheimnis) throw new Fehler(400, "Neues Geheimnis fehlt");
      await q("UPDATE abgleich_profil SET hash = $1 WHERE id = $2", [hashText(neu), id]);
      await q("DELETE FROM abgleich_kopplung WHERE id = $1", [id]);
      return { ok: true };
    }),
    "DELETE /profil": ({ id, geheimnis }) => db.transaktion(async (q) => {
      await anmelden(q, id, geheimnis, { sperren: true });
      await q("DELETE FROM abgleich_profil WHERE id = $1", [id]);
      await q("DELETE FROM abgleich_kopplung WHERE id = $1", [id]);
      // Ein Grab, damit ein zweites Geraet das Profil nicht beim naechsten Abgleich wieder anlegt.
      await q("INSERT INTO abgleich_geloescht (id_hash, zeit) VALUES ($1, $2) ON CONFLICT (id_hash) DO UPDATE SET zeit = $2", [idHash(id), uhr()]);
      return { ok: true };
    }),
    "GET /gesund": async () => {
      try { await db.abfrage("SELECT 1"); } catch { throw new Fehler(503, "Datenbank antwortet nicht"); }
      return { ok: true };
    },
  };

  // Die Bestenliste (ADR 0060): eigene Wege, nur wenn eingeschaltet. Die Tabelle legt
  // die Migration immer an; ohne die Wege bleibt sie leer.
  const liste = bestenliste ? bestenlisteWege({ db, uhr, grenzen: bestenlisteGrenzen, anmelden, Fehler, zaehler }) : null;
  if (liste) Object.assign(WEGE, liste.wege);
  // Fehlerberichte (ADR 0088): Annehmen immer, Lesen nur mit Token. Eigene Grenzen ohne IP (siehe dort).
  const fehler = fehlerWege({ db, uhr, grenzen: fehlerGrenzen, token: fehlerToken, Fehler, zaehler });
  await fehler.aufraeumen();
  Object.assign(WEGE, fehler.wege);
  const ohneIp = (weg) => weg === "POST /fehler" || weg === "GET /fehler/uebersicht";
  /** Wie gross ein Koerper sein darf: ein Lauf ist groesser als ein Stand, ein Fehlerbericht klein. */
  const hoechstens = (weg) => (weg === "POST /fehler" ? fehler.hoechstens
    : (weg === "POST /bestenliste/lauf" ? LAUF_HOECHSTENS_BYTES : STAND_HOECHSTENS) + 4096);

  /**
   * CORS: Nur eine Herkunft aus der Liste bekommt sich selbst zurueck, nie "*".
   * Vary: Origin immer, sobald es eine Liste gibt - sonst koennte ein Zwischen-
   * speicher die Antwort fuer die eine Seite an eine andere ausliefern.
   */
  const kopf = (req) => {
    const k = { "Cache-Control": "no-store" };
    if (herkuenfte.length === 0) return k;
    k.Vary = "Origin";
    const von = req.headers.origin;
    if (von && herkuenfte.includes(von)) Object.assign(k, {
      "Access-Control-Allow-Origin": von, "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "content-type", "Access-Control-Max-Age": "7200",
    });
    return k;
  };
  const antworten = (req, res, status, inhalt) => {
    if (res.headersSent) return;
    res.writeHead(status, { ...kopf(req), "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(inhalt));
  };

  const server = createServer((req, res) => {
    if (req.method === "OPTIONS") { res.writeHead(204, kopf(req)); res.end(); return; }
    const ip = clientIp(req, vertraut);
    const roh = (req.url ?? "").split("?")[0];
    const url = vorn && roh.startsWith(`${vorn}/`) ? roh.slice(vorn.length) : roh;
    const schluessel = `${req.method} ${url}`, weg = WEGE[schluessel], grenze = hoechstens(schluessel);
    if (!weg) { antworten(req, res, 404, { fehler: "Unbekannter Weg" }); return; }
    // Die Fehlerwege zaehlen selbst, nur mit gehashter Verbindung: Dort soll keine IP im Speicher stehen.
    if (!ohneIp(schluessel) && proMinute.zaehlen(ip) > G.jeMinute) { antworten(req, res, 429, { fehler: "Zu viele Anfragen" }); return; }
    const teile = [];
    let laenge = 0, zuGross = false;
    req.on("data", (c) => {
      laenge += c.length;
      // Zu gross: sofort antworten, den Rest nur noch verwerfen - und wer nicht aufhoert, fliegt.
      if (laenge > grenze) {
        if (!zuGross) { zuGross = true; teile.length = 0; antworten(req, res, 413, { fehler: "Zu gross" }); }
        if (laenge > 16 * grenze) req.destroy();
        return;
      }
      teile.push(c);
    });
    req.on("end", async () => {
      if (zuGross) return;
      try {
        const text = Buffer.concat(teile).toString("utf8");
        let koerper = {};
        if (text) { try { koerper = JSON.parse(text); } catch { throw new Fehler(400, "Kein JSON"); } }
        if (!koerper || typeof koerper !== "object") throw new Fehler(400, "Kein Objekt");
        antworten(req, res, 200, await weg(koerper, ip, req));
      } catch (f) {
        antworten(req, res, f instanceof Fehler ? f.status : 500, { fehler: f instanceof Fehler ? f.message : "Fehler im Dienst" });
        if (!(f instanceof Fehler)) console.error(f);
      }
    });
  });
  const zeitgeber = setInterval(() => {
    void aufraeumen().catch((f) => console.error("Aufraeumen:", f.message));
    proMinute.aufraeumen(); koppelnIp.aufraeumen(); koppelnFehler.aufraeumen();
    if (liste) void liste.aufraeumen().catch((f) => console.error("Aufraeumen Bestenliste:", f.message));
    void fehler.aufraeumen().catch((f) => console.error("Aufraeumen Fehlerberichte:", f.message));
    fehler.raeumeZaehler();
  }, 3600_000);
  zeitgeber.unref();
  await new Promise((r) => server.listen(port, host, r));
  const { port: echt } = server.address();
  return {
    adresse: `http://${host === "0.0.0.0" ? "127.0.0.1" : host}:${echt}${vorn}`,
    fehlerLesen: fehler.lesenAn,
    /** Nimmt nichts Neues an, laesst laufende Anfragen zu Ende gehen (hoechstens `fristMs`). */
    schliessen: (fristMs = 10_000) => new Promise((r) => {
      clearInterval(zeitgeber);
      const hart = setTimeout(() => server.closeAllConnections?.(), fristMs);
      server.close(() => { clearTimeout(hart); r(); });
      server.closeIdleConnections?.();
    }),
  };
}

// --- ALS PROGRAMM ----------------------------------------------------------------------

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) {
  const e = process.env;
  let datenbank, beenden = null;
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { if (beenden) beenden(s); else process.exit(0); });
  const ziel = zielAusUmgebung(e);
  if (ziel !== null) {
    datenbank = await postgres(ziel);
    let abgebrochen = false;
    beenden = () => { abgebrochen = true; };
    if (!(await wartenAuf(datenbank, { abbruch: () => abgebrochen }))) { await datenbank.schliessen().catch(() => {}); process.exit(0); }
    beenden = null;
  } else {
    const ordner = fileURLToPath(new URL("./daten/pglite", import.meta.url));
    try { datenbank = await pglite(ordner); }
    catch { console.error("DATABASE_URL fehlt, und PGlite ist nicht installiert (nur Entwicklung: npm install in server/)."); process.exit(1); }
    console.log(`Ohne DATABASE_URL: PGlite in ${ordner}`);
  }
  const d = await dienstStarten({
    datenbank, port: Number(e.ABGLEICH_PORT ?? 5290), host: e.ABGLEICH_HOST ?? "127.0.0.1",
    pfad: e.ABGLEICH_PFAD ?? "", herkunft: e.ABGLEICH_HERKUNFT ?? "", proxy: e.ABGLEICH_VERTRAUTER_PROXY ?? "",
    bestenliste: e.ABGLEICH_BESTENLISTE === "an",
    fehlerToken: await tokenAusUmgebung(e),
  });
  // Nur ob, nie der Token selbst.
  console.log(`Abgleich-Dienst laeuft: ${d.adresse} (${datenbank.art}), Fehlerberichte lesen: ${d.fehlerLesen ? "an" : "aus"}`);
  // Sauber beenden: erst keine neuen Anfragen, laufende zu Ende, dann die Datenbank.
  let einmal = false;
  beenden = (s) => {
    if (einmal) return;
    einmal = true;
    console.log(`${s}: beende ...`);
    void d.schliessen().then(() => datenbank.schliessen()).then(() => process.exit(0), () => process.exit(1));
  };
}
