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
 *   ABGLEICH_MARKT       "an": die Wege des Markts fuer Level aus dem Levelmaker
 *                        (server/levelmarkt.mjs, ADR 0099). Sonst (Vorgabe) gibt es sie
 *                        nicht. Nachgespielt wird wie bei der Bestenliste im Pruef-Arbeiter.
 *   ABGLEICH_LEITSTAND_LESER, ABGLEICH_LEITSTAND_SCHEMA
 *                        Leserolle und Schema des Leitstands (ADR 0096), Vorgabe leitstand_leser
 *                        und leitstand. Gibt es die Rolle und besitzt der Abgleich seine Tabellen,
 *                        bekommt sie beim Start Leserechte auf genau die Spalten, die der
 *                        Leitstand zeigt. Mit eigener Besitzerrolle des Abgleichs vergibt sie
 *                        stattdessen server/abgleich-einrichten.mjs migrieren - dort laufen dann
 *                        auch die Migrationen; der Dienst selbst aendert am Schema nichts.
 *   ABGLEICH_LEITSTAND_KORREKTOR  Rolle des Leitstands fuer Korrekturen der Bestenliste
 *                        (Stufe 2), Vorgabe leitstand_korrektor; Rechte wie beim Leser.
 *   ABGLEICH_LEITSTAND_MODERATOR  Rolle des Leitstands fuer die Moderation des Markts (ADR 0101),
 *                        Vorgabe leitstand_moderator; Rechte wie beim Leser. Fehlt sie, warnt der
 *                        Dienst nur und startet trotzdem.
 *   FEHLER_LESEN_TOKEN   wer die Fehlerberichte lesen darf (ADR 0088): GET /fehler/uebersicht
 *                        mit "Authorization: Bearer <Token>", mindestens 24 Zeichen.
 *                        Oder FEHLER_LESEN_TOKEN_DATEI (Docker-Secret). Fehlt beides,
 *                        gibt es den Weg nicht. Annehmen (POST /fehler) geht immer.
 *
 * Eingriffe des Betreibers (ADR 0096, Stufe 2): Bei jedem Abgleich und jedem Koppeln haengt
 * der Dienst den Teil "betreiber" an den Stand, gebaut aus den Zeilen des Leitstands
 * (betreiber-teil.mjs). Gespeichert wird er nie; was ein Geraet als "betreiber" schickt,
 * zeigt nur, welchen Stand es schon hat. Ohne Rechte auf das Schema des Leitstands
 * (LEITSTAND_ABGLEICH_ROLLE beim Migrieren des Leitstands) geht alles ohne diesen Teil.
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
 *   POST   /markt/...                                     nur mit ABGLEICH_MARKT=an, siehe levelmarkt.mjs
 *   POST   /fehler           ein Fehlerbericht des Spiels  -> {ok}          siehe fehlerberichte.mjs
 *   POST   /statistik        anonyme Tagessummen, ohne Profil -> {ok}       siehe statistik.mjs (ADR 0103)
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
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { profilZusammen } from "../src/logik/abgleich.ts";
import {
  KOPPEL_FRIST_MS, KOPPEL_LAENGE, STAND_HOECHSTENS, istGeheimnis, istId, istKoppelCode, koppelCodeAus, standPruefen, standText,
} from "../src/logik/kopplung.ts";
import { betreiberFuer, betreiberNamen, geraetNr, mitBetreiber, ohneBetreiber } from "./betreiber-teil.mjs";
import { einrichten, leitstandProtokollLeeren, leitstandRechte, pglite, postgres, wartenAuf, zielAusUmgebung } from "./datenbank.mjs";
import { bestenlisteWege } from "./bestenliste.mjs";
import { levelmarktWege } from "./levelmarkt.mjs";
import { fehlerWege, tokenAusUmgebung } from "./fehlerberichte.mjs";
import { statistikWege } from "./statistik.mjs";
import { LAUF_HOECHSTENS_BYTES } from "../src/logik/lauf.ts";
import { clientIp, proxyPruefer, zaehler } from "./netz.mjs";

// Wie bisher von hier zu haben (werkzeug/dienst-pruefen.mjs).
export { clientIp, proxyPruefer };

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

// --- DER DIENST --------------------------------------------------------------------

/**
 * Startet den Dienst auf einer Datenbank (siehe datenbank.mjs). Die Datenbank
 * gehoert dem Aufrufer: `schliessen` beendet nur den Dienst.
 */
export async function dienstStarten({
  port = 5290, host = "127.0.0.1", datenbank, uhr = Date.now, grenzen = {},
  pfad = "", herkunft = "", proxy = "", bestenliste = false, bestenlisteGrenzen = {},
  markt = false, marktGrenzen = {}, fehlerToken = "", fehlerGrenzen = {}, statistikGrenzen = {}, leitstand = {},
} = {}) {
  const G = { ...GRENZEN, ...grenzen };
  const db = datenbank;
  await einrichten(db);
  const ls = { leser: "leitstand_leser", korrektor: "leitstand_korrektor", moderator: "leitstand_moderator", schema: "leitstand", ...leitstand };
  await leitstandRechte(db, { leser: ls.leser, korrektor: ls.korrektor, moderator: ls.moderator });
  const vorn = pfad.replace(/\/+$/, "");
  const vertraut = proxyPruefer(proxy);
  const herkuenfte = String(herkunft ?? "").split(",").map((t) => t.trim()).filter(Boolean);

  const aufraeumen = async () => {
    const grenze = uhr() - G.aufbewahrenMs;
    const weg = await db.abfrage("DELETE FROM abgleich_profil WHERE abgleich < $1", [grenze]);
    if (weg.rowCount > 0) await leitstandProtokollLeeren(db, ls.schema);
    await db.abfrage("DELETE FROM abgleich_geloescht WHERE zeit < $1", [grenze]);
    await db.abfrage("DELETE FROM abgleich_kopplung WHERE ablauf <= $1", [uhr()]);
  };
  await aufraeumen();

  const proMinute = zaehler(60_000, uhr), koppelnIp = zaehler(10 * 60_000, uhr), koppelnFehler = zaehler(10 * 60_000, uhr);

  /** Darf diese Anfrage an dieses Profil? Sonst 403 (falsches Geheimnis), 404, 410 (geloescht). `sperren`: Zeile fuer die Transaktion festhalten. */
  async function anmelden(q, id, geheimnis, { darfFehlen = false, sperren = false } = {}) {
    if (!istId(id) || !istGeheimnis(geheimnis)) throw new Fehler(400, "ID oder Geheimnis fehlt");
    // Das Grab eines geloeschten Profils: Wer das Geheimnis von damals hat (ein zweites Geraet, ein alter
    // Tab), bekommt 410 und legt es nicht wieder an. Nur der erste Abgleich mit einem NEUEN Geheimnis darf
    // neu anfangen - so nach "Online ausschalten und online loeschen" und spaeterem Wiedereinschalten
    // (ADR 0109). Ein Grab ohne Hash (von vor dieser Regel) sperrt wie bisher.
    const grab = (await q("SELECT hash FROM abgleich_geloescht WHERE id_hash = $1", [idHash(id)])).rows[0];
    if (grab && (!darfFehlen || !grab.hash || gleich(grab.hash, hashText(geheimnis)))) throw new Fehler(410, "Profil geloescht");
    const zeile = (await q(`SELECT hash, stand FROM abgleich_profil WHERE id = $1${sperren ? " FOR UPDATE" : ""}`, [id])).rows[0];
    if (!zeile) { if (darfFehlen) return null; throw new Fehler(404, "Profil unbekannt"); }
    if (grab) throw new Fehler(410, "Profil geloescht");
    if (!gleich(zeile.hash, hashText(geheimnis))) throw new Fehler(403, "Geheimnis stimmt nicht");
    return zeile;
  }

  const WEGE = {
    "POST /profil/abgleich": ({ id, geheimnis, stand }) => db.transaktion(async (q) => {
      // FOR UPDATE: Zwei Geraete zugleich warten aufeinander, keines ueberschreibt das andere.
      const zeile = await anmelden(q, id, geheimnis, { darfFehlen: true, sperren: true });
      const roh = stand === null || stand === undefined ? null : standPruefen(stand, id);
      if (stand && !roh) throw new Fehler(400, "Stand unlesbar oder zu gross");
      // Den Teil "betreiber" schreibt nur der Dienst (ADR 0096): Die Kopie des Geraets sagt nur, welchen Stand es hat.
      const hat = geraetNr(roh), geprueft = roh && ohneBetreiber(roh);
      if (!zeile) {
        // Der erste Abgleich legt das Profil an; das Geraet hat das Geheimnis erzeugt.
        if (!geprueft) throw new Fehler(404, "Profil unbekannt");
        const r = await q("INSERT INTO abgleich_profil (id, hash, stand, abgleich) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING",
          [id, hashText(geheimnis), standText(geprueft), uhr()]);
        if (r.rowCount === 0) throw new Fehler(409, "Gerade angelegt - bitte noch einmal");
        // Neu angelegt nach einem Grab (ADR 0109): Das Grab hat seinen Zweck erfuellt.
        await q("DELETE FROM abgleich_geloescht WHERE id_hash = $1", [idHash(id)]);
        return { stand: geprueft };
      }
      const alt = ohneBetreiber(standPruefen(JSON.parse(zeile.stand), id));
      const neu = alt && geprueft ? profilZusammen(alt, geprueft) : (geprueft ?? alt);
      const text = standText(neu);
      if (text.length > STAND_HOECHSTENS) throw new Fehler(413, "Stand zu gross");
      await q("UPDATE abgleich_profil SET stand = $1, abgleich = $2 WHERE id = $3", [text, uhr(), id]);
      return { stand: mitBetreiber(neu, await betreiberFuer(q, ls.schema, id, { hat, uhr })) };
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
      const teil = await db.transaktion((q) => betreiberFuer(q, ls.schema, zeile.id, { uhr }));
      return { id: zeile.id, geheimnis, stand: mitBetreiber(JSON.parse(p.stand), teil) };
    },
    "POST /profil/erneuern": ({ id, geheimnis, neu }) => db.transaktion(async (q) => {
      await anmelden(q, id, geheimnis, { sperren: true });
      if (!istGeheimnis(neu) || neu === geheimnis) throw new Fehler(400, "Neues Geheimnis fehlt");
      await q("UPDATE abgleich_profil SET hash = $1 WHERE id = $2", [hashText(neu), id]);
      await q("DELETE FROM abgleich_kopplung WHERE id = $1", [id]);
      return { ok: true };
    }),
    "DELETE /profil": async ({ id, geheimnis }) => {
      await db.transaktion(async (q) => {
        const zeile = await anmelden(q, id, geheimnis, { sperren: true });
        await q("DELETE FROM abgleich_profil WHERE id = $1", [id]);
        await q("DELETE FROM abgleich_kopplung WHERE id = $1", [id]);
        // Ein Grab, damit ein zweites Geraet das Profil nicht beim naechsten Abgleich wieder anlegt. Mit dem
        // Hash des Geheimnisses von damals: Nur ein neues Geheimnis darf neu anfangen (ADR 0109, `anmelden`).
        await q("INSERT INTO abgleich_geloescht (id_hash, zeit, hash) VALUES ($1, $2, $3) ON CONFLICT (id_hash) DO UPDATE SET zeit = $2, hash = $3",
          [idHash(id), uhr(), zeile.hash]);
      });
      // Erst nach dem Loeschen, ausserhalb der Transaktion: Scheitert es, bleibt das Profil trotzdem weg.
      await leitstandProtokollLeeren(db, ls.schema);
      return { ok: true };
    },
    "GET /gesund": async () => {
      try { await db.abfrage("SELECT 1"); } catch { throw new Fehler(503, "Datenbank antwortet nicht"); }
      return { ok: true };
    },
  };

  // Die Bestenliste (ADR 0060): eigene Wege, nur wenn eingeschaltet. Die Tabelle legt
  // die Migration immer an; ohne die Wege bleibt sie leer.
  // Aufgeraeumt wird auch, wenn die Wege aus sind (ADR 0109): Was vorher eingereicht wurde, haelt sich an
  // dieselben Fristen, statt liegen zu bleiben, bis jemand die Funktion wieder einschaltet.
  const liste = bestenlisteWege({ db, uhr, grenzen: bestenlisteGrenzen, anmelden, Fehler, zaehler,
    betreiberNamen: (q, ids) => betreiberNamen(q, ls.schema, ids) });
  if (bestenliste) Object.assign(WEGE, liste.wege);
  // Der Markt (ADR 0099): ebenso. Die Tabellen legt levelmarkt-schema.mjs immer an.
  const levelmarkt = levelmarktWege({ db, uhr, grenzen: marktGrenzen, anmelden, Fehler, zaehler,
    betreiberNamen: (q, ids) => betreiberNamen(q, ls.schema, ids) });
  if (markt) Object.assign(WEGE, levelmarkt.wege);
  // Fehlerberichte (ADR 0088): Annehmen immer, Lesen nur mit Token. Eigene Grenzen ohne IP (siehe dort).
  const fehler = fehlerWege({ db, uhr, grenzen: fehlerGrenzen, token: fehlerToken, Fehler, zaehler });
  await fehler.aufraeumen();
  Object.assign(WEGE, fehler.wege);
  // Anonyme Zaehler (ADR 0103): immer; ohne Profil, ohne IP (eigene Bremse mit gehashter Verbindung).
  const statistik = statistikWege({ db, uhr, grenzen: statistikGrenzen, Fehler, zaehler });
  await statistik.aufraeumen();
  Object.assign(WEGE, statistik.wege);
  const ohneIp = (weg) => weg === "POST /fehler" || weg === "GET /fehler/uebersicht" || weg === "POST /statistik";
  /** Wie gross ein Koerper sein darf: ein Lauf ist groesser als ein Stand, ein Fehlerbericht klein. */
  const hoechstens = (weg) => (weg === "POST /fehler" ? fehler.hoechstens : weg === "POST /statistik" ? statistik.hoechstens
    : (markt ? levelmarkt.hoechstens(weg) : null) ?? (weg === "POST /bestenliste/lauf" ? LAUF_HOECHSTENS_BYTES : STAND_HOECHSTENS) + 4096);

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
    void liste.aufraeumen().catch((f) => console.error("Aufraeumen Bestenliste:", f.message));
    void levelmarkt.aufraeumen().catch((f) => console.error("Aufraeumen Markt:", f.message));
    void fehler.aufraeumen().catch((f) => console.error("Aufraeumen Fehlerberichte:", f.message));
    fehler.raeumeZaehler();
    void statistik.aufraeumen().catch((f) => console.error("Aufraeumen Statistik:", f.message));
    statistik.raeumeZaehler();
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
    markt: e.ABGLEICH_MARKT === "an",
    fehlerToken: await tokenAusUmgebung(e),
    leitstand: {
      ...(e.ABGLEICH_LEITSTAND_LESER ? { leser: e.ABGLEICH_LEITSTAND_LESER } : {}),
      ...(e.ABGLEICH_LEITSTAND_KORREKTOR ? { korrektor: e.ABGLEICH_LEITSTAND_KORREKTOR } : {}),
      ...(e.ABGLEICH_LEITSTAND_MODERATOR ? { moderator: e.ABGLEICH_LEITSTAND_MODERATOR } : {}),
      ...(e.ABGLEICH_LEITSTAND_SCHEMA ? { schema: e.ABGLEICH_LEITSTAND_SCHEMA } : {}),
    },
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
