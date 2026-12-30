/**
 * FEHLERBERICHTE IM ABGLEICH-DIENST (ADR 0088).
 *
 * Das Spiel meldet einen unbehandelten Fehler einmal hierher (src/spiel/fehlerbericht.ts).
 * Gespeichert wird nicht jeder Bericht, sondern je Fehler EIN Eintrag:
 *
 *   Schluessel  SHA-256 aus Fehlertext (Zahlen gleich gemacht), Datei:Stelle und Stand
 *   anzahl, erstes, letztes      wie oft und wann
 *   beispiel                     die Felder des ersten Berichts (geprueft, siehe unten)
 *   browser, zeichner            Zaehler je Browser mit Hauptversion und je Zeichenweg
 *
 * Was ein Bericht enthalten darf, prueft `berichtPruefen` (src/logik/fehlerbericht.ts):
 * nur bekannte Felder in ihrer Form, gekuerzt; alles andere faellt weg. Keine IP,
 * kein Kopf der Anfrage, keine Uhrzeit des Geraets wird gespeichert. Die
 * Ratenbegrenzung kennt die Verbindung nur als Hash mit einem Salz, das nur im
 * Speicher liegt und taeglich wechselt - nach einem Tag laesst sich nicht einmal
 * mehr sagen, ob zwei Berichte vom selben Anschluss kamen. Geloggt wird nichts
 * davon.
 *
 * Aufbewahrt wird ein Eintrag 90 Tage nach seinem letzten Auftreten
 * (`aufraeumen`: beim Start, stuendlich mit dem Dienst und hoechstens einmal je
 * Stunde beim Schreiben).
 *
 * Wege:
 *   POST /fehler              ein Bericht als JSON (Content-Type egal: das Spiel schickt
 *                             text/plain, dann braucht es keine CORS-Vorabfrage) -> {ok}
 *                             Hoechstens 4 KB. Auch abgelehnte oder gebremste Berichte
 *                             bekommen nur einen knappen Status, nie Einzelheiten.
 *   GET  /fehler/uebersicht   nur mit "Authorization: Bearer <FEHLER_LESEN_TOKEN>";
 *                             ohne Token in der Umgebung gibt es den Weg nicht (404).
 *        ?seit=<ms|ISO>       was davor zuerst auftrat, ist nicht "neu" (Vorgabe: 24 h)
 *        ?stand=JJJJ-MM-TT    nur Baue ab diesem Stand
 *        ?nur=zaehlung        ohne Liste (fuer einen Ueberwachungs-Check)
 *        -> {jetzt, seit, zaehlung: {eintraege, neu, letzte24h, neu24h, meldungen}, liste}
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { BERICHT_HOECHSTENS_BYTES, berichtPruefen, schluesselText } from "../src/logik/fehlerbericht.ts";

const TAG_MS = 24 * 3600 * 1000;

export const FEHLER_GRENZEN = {
  /** Berichte je Verbindung (gehasht) in 10 Minuten. Ein Geraet schickt hoechstens 5 am Tag. */
  jeVerbindung: 10,
  /** Alle Berichte zusammen je Minute; darueber wird verworfen, nicht gespeichert. */
  gesamtJeMinute: 300,
  /** So viele verschiedene Fehler hoechstens; neue darueber werden nicht mehr angelegt, bekannte weiter gezaehlt. */
  eintraegeHoechstens: 5000,
  /** So viele verschiedene Browser bzw. Zeichenwege je Eintrag; mehr landet unter "andere". */
  zaehlerHoechstens: 24,
  /** Aufbewahrung nach dem letzten Auftreten (Entscheidung des Betreibers). */
  aufbewahrenMs: 90 * TAG_MS,
  /** Falsche Token je Verbindung in 10 Minuten. */
  lesenFehlerJeVerbindung: 10,
  /** So viele Eintraege liefert die Uebersicht hoechstens. */
  listeHoechstens: 500,
};

/** Ein Lese-Token taugt erst ab dieser Laenge; kuerzer heisst: Lesen bleibt aus. */
export const TOKEN_MINDESTENS = 24;

const sha = (t) => createHash("sha256").update(t).digest();

/** Ein Zaehler mehr unter `k`, hoechstens `grenze` verschiedene Schluessel. */
function hochzaehlen(text, k, grenze) {
  let m = {};
  try { m = JSON.parse(text ?? "{}") ?? {}; } catch { m = {}; }
  const schluessel = k in m || Object.keys(m).length < grenze ? k : "andere";
  m[schluessel] = (Number(m[schluessel]) || 0) + 1;
  return JSON.stringify(m);
}

/** "?seit=" als Millisekunden: Zahl oder ISO-Datum; sonst die Vorgabe. */
function zeitAus(wert, vorgabe) {
  if (wert === null || wert === "") return vorgabe;
  if (/^\d{1,15}$/.test(wert)) return Number(wert);
  const t = Date.parse(wert);
  return Number.isFinite(t) ? t : vorgabe;
}

/**
 * Die Wege fuer abgleich-dienst.mjs. `token`: der Lese-Token (leer oder zu kurz:
 * kein Lesen). `zaehler` und `Fehler` kommen vom Dienst, damit alles gleich zaehlt.
 */
export function fehlerWege({ db, uhr, grenzen = {}, token = "", Fehler, zaehler }) {
  const G = { ...FEHLER_GRENZEN, ...grenzen };
  const lesenAn = typeof token === "string" && token.length >= TOKEN_MINDESTENS;
  const tokenHash = lesenAn ? sha(`fehntjer-woelfe:fehler-lesen:${token}`) : null;

  // Das Salz fuer die Verbindung: nur im Speicher, neu nach einem Tag.
  let salz = randomBytes(32), salzAb = uhr();
  const verbindung = (ip) => {
    if (uhr() - salzAb >= TAG_MS) { salz = randomBytes(32); salzAb = uhr(); }
    return createHmac("sha256", salz).update(String(ip ?? "")).digest("base64url").slice(0, 22);
  };
  const jeVerbindung = zaehler(10 * 60_000, uhr), gesamt = zaehler(60_000, uhr), lesenFehler = zaehler(10 * 60_000, uhr);

  let zuletztAufgeraeumt = 0;
  const aufraeumen = async () => {
    zuletztAufgeraeumt = uhr();
    await db.abfrage("DELETE FROM fehler_bericht WHERE letztes < $1", [uhr() - G.aufbewahrenMs]);
  };

  const wege = {
    "POST /fehler": async (koerper, ip) => {
      // Gebremst wird still: Ein Geraet soll an der Antwort nichts ablesen, und es wartet ohnehin nicht darauf.
      if (jeVerbindung.zaehlen(verbindung(ip)) > G.jeVerbindung) throw new Fehler(429, "Zu viele Berichte");
      if (gesamt.zaehlen("alle") > G.gesamtJeMinute) throw new Fehler(429, "Zu viele Berichte");
      const b = berichtPruefen(koerper);
      if (!b) throw new Fehler(400, "Kein Bericht");
      if (uhr() - zuletztAufgeraeumt >= 3600_000) await aufraeumen();
      const schluessel = sha(schluesselText(b)).toString("hex");
      const browser = `${b.browser} ${b.version ?? "?"}${b.webview ? " wv" : ""}`;
      const zeichner = b.zeichner.startsWith("WebGL") && b.textur ? `${b.zeichner} ${b.textur}` : b.zeichner;
      const jetzt = uhr();
      await db.transaktion(async (q) => {
        const alt = (await q("SELECT browser, zeichner FROM fehler_bericht WHERE schluessel = $1 FOR UPDATE", [schluessel])).rows[0];
        if (alt) {
          await q("UPDATE fehler_bericht SET anzahl = anzahl + 1, letztes = $2, browser = $3, zeichner = $4 WHERE schluessel = $1",
            [schluessel, jetzt, hochzaehlen(alt.browser, browser, G.zaehlerHoechstens), hochzaehlen(alt.zeichner, zeichner, G.zaehlerHoechstens)]);
          return;
        }
        if ((await q("SELECT count(*)::int AS n FROM fehler_bericht")).rows[0].n >= G.eintraegeHoechstens) return;
        // ON CONFLICT: Zwei gleiche Berichte zugleich (zwei Verbindungen) werden einer mit Anzahl 2.
        await q(`INSERT INTO fehler_bericht (schluessel, anzahl, erstes, letztes, beispiel, browser, zeichner) VALUES ($1, 1, $2, $2, $3, $4, $5)
                 ON CONFLICT (schluessel) DO UPDATE SET anzahl = fehler_bericht.anzahl + 1, letztes = $2`,
          [schluessel, jetzt, JSON.stringify(b), JSON.stringify({ [browser]: 1 }), JSON.stringify({ [zeichner]: 1 })]);
      });
      return { ok: true };
    },
  };

  if (lesenAn) wege["GET /fehler/uebersicht"] = async (_koerper, ip, req) => {
    const v = verbindung(ip);
    if (lesenFehler.stand(v) >= G.lesenFehlerJeVerbindung) throw new Fehler(429, "Zu viele Versuche");
    const kopf = String(req.headers.authorization ?? "");
    const gegeben = /^Bearer \S+$/.test(kopf) ? sha(`fehntjer-woelfe:fehler-lesen:${kopf.slice(7)}`) : null;
    if (!gegeben || !timingSafeEqual(gegeben, tokenHash)) { lesenFehler.zaehlen(v); throw new Fehler(401, "Nicht berechtigt"); }
    const frage = new URL(req.url ?? "/", "http://dienst").searchParams;
    const jetzt = uhr(), seit = zeitAus(frage.get("seit"), jetzt - TAG_MS);
    const stand = /^\d{4}-\d{2}-\d{2}$/.test(frage.get("stand") ?? "") ? frage.get("stand") : null;
    const zeilen = (await db.abfrage("SELECT schluessel, anzahl, erstes, letztes, beispiel, browser, zeichner FROM fehler_bericht ORDER BY letztes DESC")).rows
      .map((z) => ({ ...z, beispiel: JSON.parse(z.beispiel), browser: JSON.parse(z.browser), zeichner: JSON.parse(z.zeichner) }))
      .filter((z) => !stand || (z.beispiel.stand !== "?" && z.beispiel.stand >= stand));
    const zaehlung = {
      eintraege: zeilen.length,
      neu: zeilen.filter((z) => z.erstes >= seit).length,
      letzte24h: zeilen.filter((z) => z.letztes >= jetzt - TAG_MS).length,
      neu24h: zeilen.filter((z) => z.erstes >= jetzt - TAG_MS).length,
      meldungen: zeilen.reduce((a, z) => a + z.anzahl, 0),
    };
    const antwort = { jetzt, seit, ...(stand ? { stand } : {}), zaehlung };
    if (frage.get("nur") === "zaehlung") return antwort;
    return {
      ...antwort,
      liste: zeilen.slice(0, G.listeHoechstens).map((z) => ({
        kennung: z.schluessel.slice(0, 12), neu: z.erstes >= seit, anzahl: z.anzahl, erstes: z.erstes, letztes: z.letztes,
        text: z.beispiel.text, stelle: z.beispiel.stelle, stapel: z.beispiel.stapel, stand: z.beispiel.stand, bau: z.beispiel.bau,
        szene: z.beispiel.szene, zustand: z.beispiel.zustand, level: z.beispiel.level, modus: z.beispiel.modus, art: z.beispiel.art,
        browser: z.browser, zeichner: z.zeichner, speicher: z.beispiel.speicher,
      })),
    };
  };

  return {
    wege,
    lesenAn,
    hoechstens: BERICHT_HOECHSTENS_BYTES,
    aufraeumen,
    raeumeZaehler() { jeVerbindung.aufraeumen(); gesamt.aufraeumen(); lesenFehler.aufraeumen(); },
  };
}

/**
 * Der Lese-Token aus der Umgebung: FEHLER_LESEN_TOKEN, oder FEHLER_LESEN_TOKEN_DATEI
 * (eine Datei mit dem Token, wie ein Docker-Secret). Fehlt beides: leer, Lesen aus.
 */
export async function tokenAusUmgebung(e = process.env) {
  if (e.FEHLER_LESEN_TOKEN) return e.FEHLER_LESEN_TOKEN.trim();
  if (e.FEHLER_LESEN_TOKEN_DATEI) {
    const { readFileSync } = await import("node:fs");
    return readFileSync(e.FEHLER_LESEN_TOKEN_DATEI, "utf8").trim();
  }
  return "";
}
