#!/usr/bin/env node
/**
 * DER TREFF - vermittelt "Online zu zweit" (ADR 0058).
 *
 * Zwei Geraete verbinden sich per WebSocket mit diesem Dienst, nie miteinander:
 * Keines sieht die IP des anderen. Der Treff vergibt Raeume mit einem Code aus
 * drei Bildwoertern, hoechstens zwei Plaetze je Raum, und reicht danach jede
 * Nachricht unveraendert an den anderen Platz weiter. Spiellogik kennt er nicht;
 * er sieht nur auf Art und Groesse (src/logik/fern-protokoll.ts, `weiterreichbar`).
 *
 * Gespeichert wird nichts. Raeume leben im Speicher, hoechstens zwei Stunden nach
 * dem Oeffnen (ADR 0076; bis dahin 30 Minuten, was mitten im Spiel endete), und
 * auf den zweiten wird hoechstens 10 Minuten gewartet. Reisst
 * eine Verbindung ab, bleibt der Platz zwei Minuten frei (WIEDERKOMMEN_MS, so lange
 * wie das Spiel wartet, ADR 0076); wer mit dem Schluessel
 * seines Platzes wiederkommt, sitzt wieder drin. IP-Adressen kennt der Treff nur
 * im Speicher, fuer die Ratenbegrenzung und nur fuer ihr Zeitfenster. Er schreibt
 * keine ins Protokoll; ausgegeben wird nur, dass er laeuft und dass er endet.
 *
 * Konfiguration nur ueber Umgebungsvariablen:
 *
 *   TREFF_PORT          8797
 *   TREFF_HOST          127.0.0.1 (im Container: 0.0.0.0)
 *   TREFF_PFAD          Pfad, unter dem Verbindungen angenommen werden, z. B. "/treff".
 *                       Leer (Vorgabe): jeder Pfad. Mit Pfad gilt er mit und ohne
 *                       das Praefix (falls ein Proxy es schon abgeschnitten hat).
 *   TREFF_HERKUNFT      von welchen Seiten Browser sich verbinden duerfen, als Liste:
 *                       "https://games.fehntjer-woelfe.de". Verglichen wird der
 *                       Origin-Kopf genau. Leer (Vorgabe): jede Herkunft (lokal).
 *   TREFF_VERTRAUTER_PROXY  wem X-Forwarded-For geglaubt wird: IPs oder IPv4-Netze.
 *                       Leer (Vorgabe): niemandem.
 *
 *   cd treff && npm ci && node treff.mjs      lokal
 *   TREFF_ZAEHLUNG_PORT  eigener Port NUR fuer den Leitstand (ADR 0103): GET /zaehlung ->
 *                       {"seit":ms,"tage":[{"tag":"JJJJ-MM-TT","geoeffnet":n,"zuzweit":n}]}, die
 *                       geoeffneten Raeume und die, in die ein Zweiter kam, je Tag (UTC), sieben Tage,
 *                       nur im Speicher. Leer (Vorgabe): kein solcher Port. Nicht ueber den Proxy
 *                       veroeffentlichen; der Leitstand holt die Zahlen im internen Netz ab.
 *   TREFF_ZAEHLUNG_HOST  wo dieser Port lauscht, Vorgabe wie TREFF_HOST.
 *
 *   cd treff && npm ci && node treff.mjs      lokal
 *   GET /gesund   -> {"ok":true,"raeume":n}   fuer den Healthcheck des Containers
 *
 * SIGTERM: keine neuen Verbindungen, allen Raeumen "zu", dann beenden.
 */
import { createServer } from "node:http";
import { isIP } from "node:net";
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import {
  FASSUNG, GRENZE, RAUM_LEBT_MS, RAUM_WARTET_MS, SCHLUSS, WIEDERKOMMEN_MS, anTreffLesen, raumCodeAus, raumCodeText,
  weiterreichbar,
} from "../src/logik/fern-protokoll.ts";

/** Voreinstellungen; das Pruefskript setzt kleinere, um sie zu erreichen. */
export const GRENZEN = {
  /** Offene Raeume zugleich. Darueber: "voll". */
  raeume: 500,
  /** Verbindungen zugleich, alle zusammen und je IP (Familien hinter einem Anschluss). */
  verbindungen: 1000,
  verbindungenJeIp: 12,
  /** Raeume oeffnen je IP im Zeitfenster. */
  oeffnenJeIp: 30,
  /** Falsche Codes je IP im Zeitfenster (ADR 0058: 10 in 10 Minuten). */
  fehlversucheJeIp: 10,
  /** Falsche Codes aller IPs zusammen; darueber ruht das Beitreten. Gegen verteiltes Raten. */
  fehlversucheGesamt: 200,
  fensterMs: 10 * 60 * 1000,
  /** So lange darf eine Verbindung bleiben, ohne einen Raum zu oeffnen oder zu betreten. */
  ersteNachrichtMs: 15 * 1000,
  /** Lebenszeichen: alle so viele ms ein Ping; wer zweimal nicht antwortet, fliegt. */
  pingMs: 15 * 1000,
};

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

// --- WER FRAGT? (hinter einem Reverse Proxy; wie im Abgleich-Dienst) --------------------------

const ohneV6Huelle = (ip) => (ip?.startsWith("::ffff:") && isIP(ip.slice(7)) === 4 ? ip.slice(7) : ip ?? "");
const v4Zahl = (ip) => ip.split(".").reduce((z, t) => z * 256 + Number(t), 0);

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

/** X-Forwarded-For zaehlt nur von einem vertrauten Proxy, von rechts gelesen. */
function clientIp(req, vertraut) {
  const direkt = ohneV6Huelle(req.socket.remoteAddress);
  if (!vertraut(direkt)) return direkt;
  const kette = String(req.headers["x-forwarded-for"] ?? "").split(",").map((t) => ohneV6Huelle(t.trim())).filter((t) => isIP(t));
  for (let i = kette.length - 1; i >= 0; i--) if (!vertraut(kette[i])) return kette[i];
  return kette[0] ?? direkt;
}

const gleicherSchluessel = (a, b) => typeof a === "string" && typeof b === "string" && a.length === b.length
  && timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));

// --- DER TREFF ------------------------------------------------------------------------------------

/**
 * Startet den Treff. `uhr` und `taktMs` lassen sich fuer die Pruefung vorstellen:
 * Fristen prueft ein Takt gegen die Uhr, statt sich auf Zeitgeber zu verlassen.
 */
export async function treffStarten({
  port = 8797, host = "127.0.0.1", pfad = "", herkunft = "", proxy = "", uhr = Date.now, taktMs = 1000, grenzen = {},
  zaehlungPort = null, zaehlungHost = host,
} = {}) {
  const G = { ...GRENZEN, ...grenzen };
  const vorn = pfad.replace(/\/+$/, "");
  const erlaubt = String(herkunft).split(",").map((t) => t.trim()).filter(Boolean);
  const vertraut = proxyPruefer(proxy);
  const oeffnenIp = zaehler(G.fensterMs, uhr), fehlerIp = zaehler(G.fensterMs, uhr), fehlerAlle = zaehler(G.fensterMs, uhr);
  /** Code als Text -> Raum. */
  const raeume = new Map();
  /** IP -> offene Verbindungen. Nur im Speicher. */
  const jeIp = new Map();
  let verbindungen = 0, endet = false;
  /**
   * RAEUME JE TAG (ADR 0103): nur zwei Zahlen je Tag, kein Code, keine Zeit, keine IP. Der
   * Leitstand holt sie ueber den eigenen Port ab (TREFF_ZAEHLUNG_PORT). Ein Neustart beginnt bei 0.
   */
  const gestartet = uhr(), tage = new Map();
  const tagZaehlen = (art) => {
    const tag = new Date(uhr()).toISOString().slice(0, 10), e = tage.get(tag) ?? { geoeffnet: 0, zuzweit: 0 };
    e[art]++;
    tage.set(tag, e);
    for (const t of [...tage.keys()].sort().slice(0, -7)) tage.delete(t);
  };
  const zaehlung = () => ({ seit: gestartet, tage: [...tage.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([tag, e]) => ({ tag, ...e })) });

  const schicken = (ws, o) => { if (ws && ws.readyState === ws.OPEN) ws.send(JSON.stringify(o)); };
  const schliessen = (ws, code) => { if (ws && ws.readyState <= ws.OPEN) ws.close(code); };

  /** Den Raum ganz schliessen: beiden Bescheid, beide Verbindungen zu. */
  function raumZu(raum, grund) {
    if (!raeume.has(raum.text)) return;
    raeume.delete(raum.text);
    for (const p of raum.plaetze) if (p?.ws) {
      p.ws.treff.raum = null;
      schicken(p.ws, { art: "zu", grund });
      schliessen(p.ws, SCHLUSS.zu);
    }
  }

  function fehlversuch(ws, grund) {
    fehlerIp.zaehlen(ws.treff.ip);
    fehlerAlle.zaehlen("alle");
    schicken(ws, { art: "fehler", grund });
  }

  function oeffnen(ws) {
    if (oeffnenIp.zaehlen(ws.treff.ip) > G.oeffnenJeIp) return schicken(ws, { art: "fehler", grund: "zu-oft" });
    if (raeume.size >= G.raeume) return schicken(ws, { art: "fehler", grund: "voll" });
    let code = null;
    for (let i = 0; i < 64 && !code; i++) {
      const c = raumCodeAus([randomInt(16), randomInt(16), randomInt(16)]);
      if (!raeume.has(raumCodeText(c))) code = c;
    }
    if (!code) return schicken(ws, { art: "fehler", grund: "voll" });
    const jetzt = uhr();
    const raum = { code, text: raumCodeText(code), seit: jetzt, beitretbar: true, plaetze: [null, null] };
    raum.plaetze[0] = { ws, schluessel: randomBytes(16).toString("hex"), wegSeit: null };
    raeume.set(raum.text, raum);
    ws.treff.raum = raum; ws.treff.platz = 0;
    tagZaehlen("geoeffnet");
    schicken(ws, { art: "raum", code, platz: 0, schluessel: raum.plaetze[0].schluessel, andere: false });
  }

  function beitreten(ws, code) {
    if (fehlerIp.stand(ws.treff.ip) >= G.fehlversucheJeIp || fehlerAlle.stand("alle") >= G.fehlversucheGesamt)
      return schicken(ws, { art: "fehler", grund: "zu-oft" });
    const raum = raeume.get(raumCodeText(code));
    if (!raum) return fehlversuch(ws, "unbekannt");
    // Ein Raum nimmt genau einen Gast, einmal. Danach kommt nur noch zurueck, wer den Schluessel hat.
    if (!raum.beitretbar) return fehlversuch(ws, "voll");
    raum.beitretbar = false;
    raum.plaetze[1] = { ws, schluessel: randomBytes(16).toString("hex"), wegSeit: null };
    ws.treff.raum = raum; ws.treff.platz = 1;
    tagZaehlen("zuzweit");
    const gastgeber = raum.plaetze[0];
    schicken(ws, { art: "raum", code: raum.code, platz: 1, schluessel: raum.plaetze[1].schluessel, andere: !!gastgeber?.ws });
    schicken(gastgeber?.ws, { art: "da" });
  }

  function wiederkommen(ws, code, platz, schluessel) {
    if (fehlerIp.stand(ws.treff.ip) >= G.fehlversucheJeIp) return schicken(ws, { art: "fehler", grund: "zu-oft" });
    const raum = raeume.get(raumCodeText(code)), p = raum?.plaetze[platz];
    if (!raum) return fehlversuch(ws, "abgelaufen");
    if (!p || !gleicherSchluessel(p.schluessel, schluessel)) return fehlversuch(ws, "schluessel");
    // Haengt die alte Verbindung noch (halb offen), wird sie abgeloest - der Schluessel weist aus.
    if (p.ws && p.ws !== ws) { p.ws.treff.raum = null; schliessen(p.ws, SCHLUSS.zu); }
    p.ws = ws; p.wegSeit = null;
    ws.treff.raum = raum; ws.treff.platz = platz;
    const anderer = raum.plaetze[1 - platz];
    schicken(ws, { art: "raum", code: raum.code, platz, schluessel: p.schluessel, andere: !!anderer?.ws });
    schicken(anderer?.ws, { art: "zurueck" });
  }

  /** Eine Verbindung ist zu. Endgueltig (verlassen) oder abgerissen (Platz bleibt frei). */
  function weg(ws, code) {
    const raum = ws.treff.raum;
    ws.treff.raum = null;
    if (!raum || !raeume.has(raum.text)) return;
    const p = raum.plaetze[ws.treff.platz];
    if (!p || p.ws !== ws) return;
    if (code === SCHLUSS.verlassen) { p.ws = null; raumZu(raum, "verlassen"); return; }
    p.ws = null; p.wegSeit = uhr();
    // Ist keiner mehr da, wartet der Raum nur noch auf eine Rueckkehr (pruefen()).
    schicken(raum.plaetze[1 - ws.treff.platz]?.ws, { art: "weg" });
  }

  /** Einmal je Takt: abgelaufene Raeume und freigehaltene Plaetze. */
  function pruefen() {
    const jetzt = uhr();
    for (const raum of [...raeume.values()]) {
      if (jetzt - raum.seit >= RAUM_LEBT_MS) { raumZu(raum, "abgelaufen"); continue; }
      if (raum.beitretbar && jetzt - raum.seit >= RAUM_WARTET_MS) { raumZu(raum, "abgelaufen"); continue; }
      const verlassen = raum.plaetze.some((p) => p && p.ws === null && p.wegSeit !== null && jetzt - p.wegSeit >= WIEDERKOMMEN_MS);
      if (verlassen) raumZu(raum, "weg");
    }
    for (const ws of wss.clients) {
      if (!ws.treff.raum && jetzt - ws.treff.seit >= G.ersteNachrichtMs) schliessen(ws, SCHLUSS.zu);
    }
    oeffnenIp.aufraeumen(); fehlerIp.aufraeumen(); fehlerAlle.aufraeumen();
  }

  function nachricht(ws, daten, binaer) {
    const t = ws.treff;
    // Ratenbegrenzung je Verbindung: ein Vorrat, der mit GRENZE.jeSekunde nachwaechst.
    const jetzt = uhr();
    t.vorrat = Math.min(GRENZE.vorrat, t.vorrat + ((jetzt - t.zuletzt) / 1000) * GRENZE.jeSekunde);
    t.zuletzt = jetzt;
    if (t.vorrat < 1) { schliessen(ws, SCHLUSS.zuSchnell); return; }
    t.vorrat -= 1;
    const inhalt = binaer ? new Uint8Array(daten.buffer, daten.byteOffset, daten.byteLength) : daten.toString("utf8");
    if (!t.raum) {
      const n = binaer ? null : anTreffLesen(inhalt);
      if (!n) { schliessen(ws, SCHLUSS.kaputt); return; }
      if (n.fassung !== FASSUNG) { schicken(ws, { art: "fehler", grund: "fassung" }); return; }
      if (endet) return;
      if (n.art === "oeffnen") oeffnen(ws);
      else if (n.art === "beitreten") beitreten(ws, n.code);
      else wiederkommen(ws, n.code, n.platz, n.schluessel);
      return;
    }
    if (!weiterreichbar(inhalt)) return;
    const anderer = t.raum.plaetze[1 - t.platz]?.ws;
    if (anderer && anderer.readyState === anderer.OPEN) anderer.send(daten, { binary: binaer });
  }

  const server = createServer((req, res) => {
    const weg_ = (req.url ?? "/").split("?")[0];
    if (req.method === "GET" && (weg_ === "/gesund" || weg_ === `${vorn}/gesund`)) {
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
      res.end(JSON.stringify({ ok: true, raeume: raeume.size }));
      return;
    }
    res.writeHead(404, { "content-type": "application/json" });
    res.end('{"fehler":"Nicht gefunden"}');
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: GRENZE.stand, perMessageDeflate: false, clientTracking: true });

  server.on("upgrade", (req, socket, kopf) => {
    const abweisen = (status) => { socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`); };
    const weg_ = (req.url ?? "/").split("?")[0];
    if (vorn && weg_ !== vorn && weg_ !== "/") return abweisen("404 Not Found");
    if (erlaubt.length && !erlaubt.includes(String(req.headers.origin ?? ""))) return abweisen("403 Forbidden");
    if (endet) return abweisen("503 Service Unavailable");
    const ip = clientIp(req, vertraut);
    if (verbindungen >= G.verbindungen || (jeIp.get(ip) ?? 0) >= G.verbindungenJeIp) return abweisen("429 Too Many Requests");
    wss.handleUpgrade(req, socket, kopf, (ws) => {
      verbindungen++;
      jeIp.set(ip, (jeIp.get(ip) ?? 0) + 1);
      ws.treff = { ip, raum: null, platz: 0, seit: uhr(), vorrat: GRENZE.vorrat, zuletzt: uhr(), lebt: true };
      ws.on("pong", () => { ws.treff.lebt = true; });
      ws.on("message", (d, binaer) => nachricht(ws, d, binaer));
      ws.on("error", () => { /* kommt als close */ });
      ws.on("close", (code) => {
        verbindungen--;
        const n = (jeIp.get(ip) ?? 1) - 1;
        if (n > 0) jeIp.set(ip, n); else jeIp.delete(ip);
        weg(ws, code);
      });
    });
  });

  const takt = setInterval(pruefen, taktMs);
  takt.unref();
  const lebenszeichen = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.treff.lebt) { ws.terminate(); continue; }
      ws.treff.lebt = false;
      ws.ping();
    }
  }, G.pingMs);
  lebenszeichen.unref();

  await new Promise((r) => server.listen(port, host, r));
  const { port: echt } = server.address();
  // Der eigene Port fuer die Zaehlung: nur GET /zaehlung, sonst nichts - auch keine Verbindungen fuers Spiel.
  const innen = zaehlungPort === null || zaehlungPort === undefined ? null : createServer((req, res) => {
    const ok = req.method === "GET" && (req.url ?? "").split("?")[0] === "/zaehlung";
    res.writeHead(ok ? 200 : 404, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(ok ? JSON.stringify(zaehlung()) : '{"fehler":"Nicht gefunden"}');
  });
  if (innen) await new Promise((r) => innen.listen(zaehlungPort, zaehlungHost, r));
  return {
    adresse: `ws://${host === "0.0.0.0" ? "127.0.0.1" : host}:${echt}${vorn}`,
    port: echt,
    /** Der Port fuer die Zaehlung, wenn es ihn gibt. */
    zaehlungPort: innen ? innen.address().port : null,
    /** Fuer die Pruefung: wie viele Raeume offen sind. */
    raeume: () => raeume.size,
    /** Raeume je Tag, wie unter GET /zaehlung. */
    zaehlung,
    pruefen,
    /** Allen Raeumen "zu", keine neuen Verbindungen, dann den Dienst schliessen. */
    schliessen: () => new Promise((r) => {
      endet = true;
      clearInterval(takt); clearInterval(lebenszeichen);
      innen?.close();
      for (const raum of [...raeume.values()]) raumZu(raum, "ende");
      for (const ws of wss.clients) schliessen(ws, SCHLUSS.zu);
      const hart = setTimeout(() => { for (const ws of wss.clients) ws.terminate(); server.closeAllConnections?.(); }, 3000);
      wss.close(() => server.close(() => { clearTimeout(hart); r(); }));
    }),
  };
}

// --- ALS PROGRAMM --------------------------------------------------------------------------------

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) {
  const e = process.env;
  const t = await treffStarten({
    port: Number(e.TREFF_PORT ?? 8797), host: e.TREFF_HOST ?? "127.0.0.1", pfad: e.TREFF_PFAD ?? "",
    herkunft: e.TREFF_HERKUNFT ?? "", proxy: e.TREFF_VERTRAUTER_PROXY ?? "",
    zaehlungPort: e.TREFF_ZAEHLUNG_PORT ? Number(e.TREFF_ZAEHLUNG_PORT) : null, zaehlungHost: e.TREFF_ZAEHLUNG_HOST ?? e.TREFF_HOST ?? "127.0.0.1",
  });
  // Nur der Port: Der Treff gibt keine Adresse aus, auch nicht die eigene.
  console.log(`Treff laeuft auf Port ${t.port}${t.zaehlungPort ? `, Zaehlung auf Port ${t.zaehlungPort}` : ""}`);
  let einmal = false;
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => {
    if (einmal) return;
    einmal = true;
    console.log(`${s}: beende ...`);
    void t.schliessen().then(() => process.exit(0), () => process.exit(1));
  });
}
