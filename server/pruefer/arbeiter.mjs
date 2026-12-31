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
 * wenigen.
 *
 * Technische Fehler verwerfen nie einen Lauf (ADR 0080):
 *   - Beim Start prueft sich der Arbeiter selbst (Browser starten, Pruefseite
 *     laden). Scheitert das, sagt er es laut, versucht es alle
 *     `wiederholenMs` wieder und fasst bis dahin keinen Lauf an. Ohne Laeufe
 *     prueft er sich alle `selbsttestMs` (der offene Browser antwortet, oder
 *     ein frischer kommt hoch).
 *   - Kommt der Browser fuer einen Lauf nicht hoch, geht der Lauf zurueck nach
 *     "wartet", der Versuch zaehlt nicht.
 *   - Scheitert das Nachspielen mittendrin (Frist um, Browser weg), folgt
 *     sofort ein Selbsttest. Ist der Browser danach kaputt: wie oben. Ist er
 *     gesund, lag es am Lauf; das zaehlt, nach drei Malen ist er nicht
 *     anerkannt ("zeit" oder "absturz").
 * Wie es ihm geht, schreibt er in eine kleine Datei (server/pruefer/gesund.mjs)
 * - fuer den HEALTHCHECK im Container und eine Ueberwachung.
 *
 * DER MARKT (ADR 0099): Ein eingereichtes Level aus dem Levelmaker (markt_level, Status
 * "wartet") kommt mit dem Lauf seines Erbauers. Der Arbeiter spielt ihn im Level des
 * Bauplans nach (`__pruefseite.marktPruefen`), dazu die roten Regeln des Levelmakers; erst
 * wenn beides haelt, steht das Level im Markt ("offen"). Laeufe der Bestenliste gehen vor.
 * Technische Fehler wie oben: Das Level wartet weiter.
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
 *   PRUEFER_GESUND_DATEI   wohin die Gesundheitsauskunft geht (Vorgabe: eigener 0700-Ordner unter os.tmpdir())
 *   PRUEFER_SELBSTTEST_MS  Selbsttest ohne Laeufe (300000)
 *   PRUEFER_WIEDERHOLEN_MS kaputt: so oft wieder versuchen (60000)
 */
import { createHash } from "node:crypto";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromiumStarten } from "./chromium.mjs";
import { gesundDatei as gesundDateiAusUmgebung, gesundSchreiben } from "./gesund.mjs";
import { haengendeLoesen, nachpruefungEintragen, nachzupruefen, naechsterLauf, urteilEintragen, zurueckstellen } from "../bestenliste.mjs";
import { marktHaengendeLoesen, marktUrteilEintragen, marktZurueckstellen, naechstesMarktLevel } from "../levelmarkt.mjs";
import { einrichten, pglite, postgres, wartenAuf, zielAusUmgebung } from "../datenbank.mjs";
import { laufPruefen, urteilen } from "../../src/logik/lauf.ts";
import { einreichungPruefen, marktUrteil } from "../../src/logik/levelmarkt-einreichen.ts";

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
  selbsttestMs = 300_000, wiederholenMs = 60_000, gesundDatei = gesundDateiAusUmgebung(), rueckoffMs,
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
  const bereitAusdruck = "!!globalThis.__pruefseite?.bereit()";
  const rueckoff = rueckoffMs === undefined ? {} : { rueckoffMs };

  // --- GESUNDHEIT (ADR 0080) ---------------------------------------------------------
  // Mit Wanduhr, nicht mit `uhr`: Die Pruefwerkzeuge stellen `uhr` fuer die Datenbank, die
  // Auskunft liest Docker mit der echten Zeit.
  const gesundheit = { gesund: false, zeit: 0, geprueft: 0, fehler: "noch kein Selbsttest" };
  const auskunft = () => {
    if (!gesundDatei) return;
    try { gesundSchreiben(gesundDatei, gesundheit); }
    catch (f) { melden(`Pruef-Arbeiter: Gesundheitsauskunft ${gesundDatei} nicht schreibbar (${f.message})`); }
  };
  const gelungen = () => {
    Object.assign(gesundheit, { gesund: true, zeit: Date.now(), geprueft: Date.now(), fehler: undefined });
    auskunft();
  };
  const gescheitert = (f) => {
    Object.assign(gesundheit, { gesund: false, geprueft: Date.now(), fehler: f.message });
    auskunft();
  };

  /** Ein Browserplatz: startet bei Bedarf, rechnet einen Lauf, wird nach Fehlern neu gestartet. */
  function platz(i) {
    let browser = null, gerechnet = 0, zuGehend = null;
    const weg = () => { if (browser) zuGehend = browser.schliessen(); browser = null; return zuGehend; };
    const starten = async () => {
      await zuGehend;   // erst wenn der alte weg ist, ist sein Debug-Port wieder frei
      browser = await chromiumStarten({ url, port: portAb + i, bereit: bereitAusdruck, schalter });
      gerechnet = 0;
    };
    return {
      weg,
      /**
       * Der Selbsttest: Der offene Browser antwortet, oder ein frischer kommt mit der
       * Pruefseite hoch (und bleibt fuer den naechsten Lauf offen). Wirft sonst.
       */
      async bereitMachen() {
        if (browser) {
          try { if (await browser.werten(bereitAusdruck, 10_000)) return; } catch { /* dann frisch */ }
          weg();
        }
        await starten();
      },
      async nachspielen(lauf) {
        return this.werten(`__pruefseite.nachspielen(${JSON.stringify(lauf)})`);
      },
      /** Markt: Lauf und Bauplan; zurueck kommt das Nachgespielte und `regeln` (rote Regeln, leer = gut). */
      async marktPruefen(lauf, bauplan) {
        return this.werten(`__pruefseite.marktPruefen(${JSON.stringify(lauf)}, ${JSON.stringify(bauplan)})`);
      },
      async werten(ausdruck) {
        if (browser && gerechnet >= laeufeJeBrowser) weg();
        if (!browser) await starten();   // ein StartFehler: der Lauf hat noch nichts damit zu tun
        gerechnet++;
        try {
          const r = await browser.werten(ausdruck, fristMs);
          if (!r || r.fehler) throw new Error(r?.fehler ?? "keine Antwort");
          return r;
        } catch (f) { weg(); throw f; }
      },
    };
  }

  /** Gleich nach einem Fehler mittendrin: Ist der Browser gesund? Dann lag es am Lauf. */
  async function gesundDanach(p) {
    try { await p.bereitMachen(); gelungen(); return true; }
    catch (f) { return f; }
  }

  /** Einen Lauf aus der Schlange: true, wenn es etwas zu tun gab. Wirft bei kaputtem Browser. */
  async function einer(p) {
    const offen = await naechsterLauf(db, uhr);
    if (offen) {
      const g = laufPruefen(offen.lauf);
      if (!g.ok) { await urteilEintragen(db, uhr, offen.nr, { eingetragen: false, grund: g.fehler }, pruefbau); return true; }
      const ab = Date.now();
      let n;
      try {
        n = await p.nachspielen(g.daten.lauf);
      } catch (f) {
        if (f.start) {
          await zurueckstellen(db, uhr, offen.nr, { technisch: true });
          melden(`Lauf ${offen.nr}: Browser kam nicht hoch - der Lauf wartet weiter, der Versuch zaehlt nicht`);
          throw f;
        }
        const zeit = Date.now() - ab >= fristMs || /Zeitlimit/.test(f.message);
        const danach = await gesundDanach(p);
        if (danach !== true) {
          await zurueckstellen(db, uhr, offen.nr, { technisch: true });
          melden(`Lauf ${offen.nr}: Nachspielen gescheitert (${f.message}), und der Browser kommt nicht wieder - der Lauf wartet weiter`);
          throw danach;
        }
        const status = await zurueckstellen(db, uhr, offen.nr, { grund: zeit ? "zeit" : "absturz", ...rueckoff });
        melden(`Lauf ${offen.nr}: Nachspielen gescheitert (${f.message}) bei gesundem Browser - ${status === "abgelehnt" ? "nicht anerkannt" : "spaeter noch einmal"}`);
        return true;
      }
      gelungen();
      // Ausserhalb des try: Scheitert hier die Datenbank, ist das nicht die Schuld des Laufs. Er bleibt
      // "pruefen" und kommt nach der Frist ohne gezaehlten Versuch zurueck (haengendeLoesen).
      const urteil = urteilen(g.daten, n);
      const status = await urteilEintragen(db, uhr, offen.nr, urteil, pruefbau);
      melden(`Lauf ${offen.nr} (${g.daten.lauf.level}, ${g.daten.kategorie}): ${status}${urteil.eingetragen ? "" : ` - ${urteil.grund}`} in ${n.ms} ms`);
      return true;
    }
    if (await marktEiner(p)) return true;
    if (!nachpruefen) return false;
    const alt = await nachzupruefen(db, pruefbau);
    if (!alt) return false;
    const g = laufPruefen(alt.lauf);
    try {
      const n = g.ok ? await p.nachspielen(g.daten.lauf) : null;
      if (n) gelungen();
      const urteil = g.ok ? urteilen(g.daten, n) : { eingetragen: false, grund: g.fehler };
      const bleibt = await nachpruefungEintragen(db, uhr, alt.nr, urteil, alt.vorher, pruefbau);
      melden(`Nachpruefung Lauf ${alt.nr}: ${bleibt ? "bleibt" : "faellt heraus"}`);
    } catch (f) {
      melden(`Nachpruefung Lauf ${alt.nr} gescheitert (${f.message}) - spaeter wieder`);
      if (f.start) throw f;
      return false;
    }
    return true;
  }

  /** Ein Level aus dem Markt: true, wenn es etwas zu tun gab. Wirft bei kaputtem Browser. */
  async function marktEiner(p) {
    const offen = await naechstesMarktLevel(db, uhr);
    if (!offen) return false;
    // Dieselbe strenge Lesung wie beim Einreichen - die Zeile kam aus der Datenbank, nicht von hier.
    const e = einreichungPruefen({ bauplan: offen.bauplan, lauf: offen.lauf });
    if (!e.ok) { await marktUrteilEintragen(db, uhr, offen.id, { ok: false, grund: e.fehler === "bauplan" ? "bauplan" : "leveldaten" }, pruefbau); return true; }
    const ab = Date.now();
    let n;
    try {
      n = await p.marktPruefen(e.lauf.lauf, offen.bauplan);
    } catch (f) {
      if (f.start) {
        await marktZurueckstellen(db, uhr, offen.id, { technisch: true });
        melden(`Markt ${offen.id}: Browser kam nicht hoch - das Level wartet weiter`);
        throw f;
      }
      const zeit = Date.now() - ab >= fristMs || /Zeitlimit/.test(f.message);
      const danach = await gesundDanach(p);
      if (danach !== true) {
        await marktZurueckstellen(db, uhr, offen.id, { technisch: true });
        melden(`Markt ${offen.id}: Nachspielen gescheitert (${f.message}), und der Browser kommt nicht wieder - das Level wartet weiter`);
        throw danach;
      }
      const status = await marktZurueckstellen(db, uhr, offen.id, { grund: zeit ? "zeit" : "absturz", ...rueckoff });
      melden(`Markt ${offen.id}: Nachspielen gescheitert (${f.message}) bei gesundem Browser - ${status === "abgelehnt" ? "abgelehnt" : "spaeter noch einmal"}`);
      return true;
    }
    gelungen();
    const urteil = n.bauplanPruefsumme !== e.pruefsumme ? { ok: false, grund: "bauplan" } : marktUrteil(e.lauf, n, n.regeln ?? []);
    const status = await marktUrteilEintragen(db, uhr, offen.id, urteil, pruefbau);
    melden(`Markt ${offen.id} (${e.bauplan.kopf.typ}): ${status}${urteil.ok ? "" : ` - ${urteil.grund}`}${n.regeln?.length ? ` (${n.regeln.join("; ")})` : ""} in ${n.ms} ms`);
    return true;
  }

  const schlafen = async (ms) => { for (const bis = Date.now() + ms; !aus && Date.now() < bis;) await new Promise((r) => setTimeout(r, Math.min(100, ms))); };

  const fertig = [];
  for (let i = 0; i < parallel; i++) {
    const p = platz(i);
    plaetze.push(p);
    fertig.push((async () => {
      let gesund = false, naechsterTest = 0, fehlversuche = 0, letzterFehler = null;
      const krank = (f) => {
        gescheitert(f);
        gesund = false;
        fehlversuche++;
        // Laut beim ersten Mal und wenn sich der Grund aendert, danach eine kurze Zeile je Versuch.
        const kurz = f.kurz ?? f.message;
        if (kurz !== letzterFehler) melden(`PRUEF-ARBEITER KAPUTT (Platz ${i + 1}): ${f.message} - kein Lauf wird angefasst, neuer Versuch alle ${Math.round(wiederholenMs / 1000)} s`);
        else melden(`Pruef-Arbeiter (Platz ${i + 1}): immer noch kaputt (Versuch ${fehlversuche})`);
        letzterFehler = kurz;
      };
      while (!aus) {
        if (!gesund || Date.now() >= naechsterTest) {
          try {
            // Der Selbsttest: Datenbank antwortet, Browser mit Pruefseite ist da.
            await db.abfrage("SELECT 1");
            await p.bereitMachen();
            gelungen();
            if (!gesund && fehlversuche) melden(`Pruef-Arbeiter (Platz ${i + 1}): wieder gesund nach ${fehlversuche} Fehlversuchen`);
            gesund = true; fehlversuche = 0; letzterFehler = null;
            naechsterTest = Date.now() + selbsttestMs;
          } catch (f) {
            krank(f);
            await schlafen(wiederholenMs);
            continue;
          }
        }
        let getan = false;
        try {
          getan = await einer(p);
        } catch (f) {
          if (f.start) { krank(f); await schlafen(wiederholenMs); continue; }
          // Etwas anderes (meist die Datenbank): gleich den Selbsttest, der sagt, ob es weitergeht.
          melden(`Pruef-Arbeiter: ${f.message}`);
          gescheitert(f);
          naechsterTest = 0;
        }
        if (!getan && !aus) await schlafen(ruhenMs);
      }
    })());
  }
  // Haengen gebliebene Pruefungen (Arbeiter abgestuerzt) nach doppelter Frist zurueck - nie verworfen.
  const waechter = setInterval(() => {
    void haengendeLoesen(db, uhr, 2 * fristMs, rueckoff).catch(() => {});
    void marktHaengendeLoesen(db, uhr, 2 * fristMs).catch(() => {});
  }, fristMs);
  waechter.unref();

  return {
    pruefbau,
    /** Wie es dem Arbeiter geht (dasselbe steht in der Gesundheitsauskunft). */
    gesundheit: () => ({ ...gesundheit }),
    /** Bis nichts mehr wartet (fuer Pruefwerkzeuge). */
    async bisLeer(hoechstensMs = 600_000) {
      const bis = Date.now() + hoechstensMs;
      while (Date.now() < bis) {
        const { rows } = await db.abfrage(`SELECT (SELECT count(*) FROM bestenliste_lauf WHERE status IN ('wartet', 'pruefen'))
                                                + (SELECT count(*) FROM markt_level WHERE status IN ('wartet', 'pruefen')) AS n`);
        if (Number(rows[0].n) === 0) return true;
        await new Promise((r) => setTimeout(r, 300));
      }
      return false;
    },
    async schliessen() {
      aus = true;
      clearInterval(waechter);
      await Promise.all(fertig);
      await Promise.all(plaetze.map((p) => p.weg()));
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
    selbsttestMs: Number(e.PRUEFER_SELBSTTEST_MS ?? 300_000), wiederholenMs: Number(e.PRUEFER_WIEDERHOLEN_MS ?? 60_000),
  });
}
