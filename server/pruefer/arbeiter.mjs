#!/usr/bin/env node
/**
 * DER PRUEF-ARBEITER DER BESTENLISTE (ADR 0060).
 *
 * Holt eingereichte Laeufe aus der Warteschlange in der Datenbank
 * (bestenliste_lauf, Status "wartet"), spielt sie in einem kopflosen Chromium
 * auf der Pruefseite nach (src/pruefen.html, gebaut mit
 * `npx vite build --mode pruefen` nach ausgabe/pruefen/) und traegt das Urteil
 * ein. Was in der Liste steht, kommt allein aus diesem Nachspielen.
 *
 * Warum ein Browser und kein reines Node: wissen/2026-12-25-bestenliste-nachspielen.md.
 *
 * Grenzen: `parallel` Browser zugleich (Vorgabe 1), je Lauf hoechstens `fristMs`
 * (Vorgabe 120 s; der laengste erlaubte Lauf braucht gemessen unter 90 s), und
 * nach `laeufeJeBrowser` Laeufen ein frischer Browser - ein Lauf, der den
 * Browser in einen schlechten Zustand bringt, trifft hoechstens die naechsten
 * wenigen. Scheitert das Nachspielen selbst (Browser haengt, Frist um), geht
 * der Lauf zurueck in die Warteschlange; nach drei Versuchen gilt er als
 * nicht anerkannt.
 *
 * Ist nichts zu tun, prueft der Arbeiter eingetragene Laeufe nach, die ein
 * anderer Bau der Pruefseite gerechnet hat (neue Spielfassung, gleiche
 * Leveldaten). Kommt dabei etwas anderes heraus, faellt der Eintrag heraus.
 *
 * Konfiguration als Programm (Umgebung):
 *   PGHOST ... / DATABASE_URL    wie der Abgleich-Dienst (server/datenbank.mjs)
 *   PRUEFER_SEITE      Ordner der gebauten Pruefseite (Vorgabe: ausgabe/pruefen neben
 *                      dem Repo-Wurzelordner) oder eine URL (Entwicklung: Vite)
 *   PRUEFER_PARALLEL   Browser zugleich (1)
 *   PRUEFER_FRIST_MS   je Lauf (120000)
 *   PRUEFER_PORT       erster Debug-Port der Browser (9520), je Browser einer mehr
 *   CHROMIUM_PFAD      wo Chromium liegt
 *   PRUEFER_CHROMIUM_SCHALTER  weitere Schalter, mit Leerzeichen getrennt
 *                      (im Container: --no-sandbox, siehe deploy/pruefer.Dockerfile)
 */
import { createHash } from "node:crypto";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromiumStarten } from "./chromium.mjs";
import { haengendeLoesen, nachpruefungEintragen, nachzupruefen, naechsterLauf, urteilEintragen, zurueckstellen } from "../bestenliste.mjs";
import { einrichten, pglite, postgres, wartenAuf, zielAusUmgebung } from "../datenbank.mjs";
import { laufPruefen, urteilen } from "../../src/logik/lauf.ts";

const ARTEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json",
                ".png": "image/png", ".webp": "image/webp", ".css": "text/css" };

/** Liefert die gebaute Pruefseite aus - nur an 127.0.0.1, nur lesend, nur aus dem Ordner. */
async function seiteAusliefern(ordner) {
  const wurzel = resolve(ordner);
  const server = createServer((req, res) => {
    const pfad = normalize(join(wurzel, decodeURIComponent((req.url ?? "/").split("?")[0])));
    const datei = pfad === wurzel || pfad === wurzel + sep ? join(wurzel, "pruefen.html") : pfad;
    if (req.method !== "GET" || !datei.startsWith(wurzel + sep) || !existsSync(datei) || !statSync(datei).isFile()) {
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { "Content-Type": ARTEN[extname(datei)] ?? "application/octet-stream" });
    createReadStream(datei).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${server.address().port}/pruefen.html`, schliessen: () => new Promise((r) => server.close(r)) };
}

/** Kennung des Pruefseiten-Baus: Hash ueber die Seite (sie nennt die Bundles mit Fingerabdruck). */
const bauVon = (html) => createHash("sha256").update(html).digest("hex").slice(0, 12);

export async function arbeiterStarten({
  datenbank, seite, uhr = Date.now, parallel = 1, fristMs = 120_000, portAb = 9520,
  laeufeJeBrowser = 50, ruhenMs = 2000, nachpruefen = true, schalter = [], melden = console.log,
} = {}) {
  const db = datenbank;
  await einrichten(db);
  let auslieferung = null, url = seite, pruefbau;
  if (!/^https?:/.test(seite)) {
    auslieferung = await seiteAusliefern(seite);
    url = auslieferung.url;
    pruefbau = bauVon(readFileSync(join(seite, "pruefen.html")));
  } else {
    pruefbau = bauVon(await (await fetch(seite)).text());
  }
  melden(`Pruef-Arbeiter: Seite ${url}, Bau ${pruefbau}, ${parallel} Browser`);

  let aus = false;
  const plaetze = [];

  /** Ein Browserplatz: startet bei Bedarf, rechnet einen Lauf, wird nach Fehlern neu gestartet. */
  function platz(i) {
    let browser = null, gerechnet = 0;
    const weg = () => { browser?.schliessen(); browser = null; };
    return {
      weg,
      async nachspielen(lauf) {
        if (browser && gerechnet >= laeufeJeBrowser) weg();
        if (!browser) {
          browser = await chromiumStarten({ url, port: portAb + i, bereit: "!!globalThis.__pruefseite?.bereit()", schalter });
          gerechnet = 0;
        }
        gerechnet++;
        try {
          const r = await browser.werten(`__pruefseite.nachspielen(${JSON.stringify(lauf)})`, fristMs);
          if (!r || r.fehler) throw new Error(r?.fehler ?? "keine Antwort");
          return r;
        } catch (f) { weg(); throw f; }
      },
    };
  }

  /** Einen Lauf aus der Schlange: true, wenn es etwas zu tun gab. */
  async function einer(p) {
    const offen = await naechsterLauf(db, uhr);
    if (offen) {
      const g = laufPruefen(offen.lauf);
      if (!g.ok) { await urteilEintragen(db, uhr, offen.nr, { eingetragen: false, grund: g.fehler }, pruefbau); return true; }
      try {
        const n = await p.nachspielen(g.daten.lauf);
        const urteil = urteilen(g.daten, n);
        const status = await urteilEintragen(db, uhr, offen.nr, urteil, pruefbau);
        melden(`Lauf ${offen.nr} (${g.daten.lauf.level}, ${g.daten.kategorie}): ${status}${urteil.eingetragen ? "" : ` - ${urteil.grund}`} in ${n.ms} ms`);
      } catch (f) {
        melden(`Lauf ${offen.nr}: Nachspielen gescheitert (${f.message}) - zurueck in die Schlange`);
        await zurueckstellen(db, uhr, offen.nr, { grund: /Zeitlimit|Frist|timeout/i.test(f.message) ? "zeit" : "pruefung-gescheitert" });
      }
      return true;
    }
    if (!nachpruefen) return false;
    const alt = await nachzupruefen(db, pruefbau);
    if (!alt) return false;
    const g = laufPruefen(alt.lauf);
    try {
      const n = g.ok ? await p.nachspielen(g.daten.lauf) : null;
      const urteil = g.ok ? urteilen(g.daten, n) : { eingetragen: false, grund: g.fehler };
      const bleibt = await nachpruefungEintragen(db, uhr, alt.nr, urteil, alt.vorher, pruefbau);
      melden(`Nachpruefung Lauf ${alt.nr}: ${bleibt ? "bleibt" : "faellt heraus"}`);
    } catch (f) {
      melden(`Nachpruefung Lauf ${alt.nr} gescheitert (${f.message}) - spaeter wieder`);
      return false;
    }
    return true;
  }

  const fertig = [];
  for (let i = 0; i < parallel; i++) {
    const p = platz(i);
    plaetze.push(p);
    fertig.push((async () => {
      while (!aus) {
        let getan = false;
        try { getan = await einer(p); } catch (f) { melden(`Pruef-Arbeiter: ${f.message}`); }
        if (!getan && !aus) await new Promise((r) => setTimeout(r, ruhenMs));
      }
    })());
  }
  // Haengen gebliebene Pruefungen (Arbeiter abgestuerzt) nach doppelter Frist zurueck.
  const waechter = setInterval(() => void haengendeLoesen(db, uhr, 2 * fristMs).catch(() => {}), fristMs);
  waechter.unref();

  return {
    pruefbau,
    /** Bis nichts mehr wartet (fuer Pruefwerkzeuge). */
    async bisLeer(hoechstensMs = 600_000) {
      const bis = Date.now() + hoechstensMs;
      while (Date.now() < bis) {
        const { rows } = await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE status IN ('wartet', 'pruefen')");
        if (rows[0].n === 0) return true;
        await new Promise((r) => setTimeout(r, 300));
      }
      return false;
    },
    async schliessen() {
      aus = true;
      clearInterval(waechter);
      await Promise.all(fertig);
      for (const p of plaetze) p.weg();
      await auslieferung?.schliessen();
    },
  };
}

// --- ALS PROGRAMM ----------------------------------------------------------------------

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) {
  const e = process.env;
  const ziel = zielAusUmgebung(e);
  let abgebrochen = false, a = null, datenbank;
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => {
    abgebrochen = true;
    if (a) void a.schliessen().then(() => datenbank.schliessen()).then(() => process.exit(0), () => process.exit(1));
    else process.exit(0);
  });
  if (ziel !== null) {
    datenbank = await postgres(ziel, { verbindungen: 2 });
    if (!(await wartenAuf(datenbank, { abbruch: () => abgebrochen }))) process.exit(0);
  } else {
    datenbank = await pglite(fileURLToPath(new URL("../daten/pglite", import.meta.url)));
  }
  a = await arbeiterStarten({
    datenbank,
    seite: e.PRUEFER_SEITE ?? fileURLToPath(new URL("../../ausgabe/pruefen", import.meta.url)),
    parallel: Number(e.PRUEFER_PARALLEL ?? 1), fristMs: Number(e.PRUEFER_FRIST_MS ?? 120_000),
    portAb: Number(e.PRUEFER_PORT ?? 9520),
    schalter: String(e.PRUEFER_CHROMIUM_SCHALTER ?? "").split(/\s+/).filter(Boolean),
  });
}
