/**
 * DIE SCHNITTSTELLE DES DEBUG-MENUES - ein Vite-Plugin, nur im Entwicklungsserver.
 *
 * Das Menue im Spiel (F2, src/spiel/debug-menue.ts) kann selbst keinen
 * Prozess starten. Dieses Plugin haengt dafuer ein paar Wege in den
 * Vite-Server, der ohnehin laeuft:
 *
 *   GET  /__debug/lerner/stand?persona=&quelle=   Prozess, Archiv in Zahlen, letzte Ausgabe
 *   POST /__debug/lerner/start   {persona, quelle, arbeiter, minuten, startwert,
 *                                 bisGeschafft, sichtbar, nurPruefen, port}
 *   POST /__debug/lerner/stop    sanft anhalten (Halt-Datei), notfalls hart
 *   GET  /__debug/lerner/weg?persona=&quelle=&art=best|neueste|zelle[&zelle=|&x=]
 *                                die Folge, die das Spiel abspielen soll
 *   GET  /__debug/lernkarte/...  die Lernkarte (werkzeug/lernkarte.mjs), eingebettet
 *   GET  /__debug/bauplan/<name> ein Bauplan fuer `?bauplan=` (ADR 0094): ausgabe/bauplaene/<name>.json
 *                                oder das eingebaute Level <name>, umgewandelt
 *
 * `apply: "serve"`: Im Bau (vite build) gibt es das Plugin nicht. Die Wege
 * antworten nur Anfragen von diesem Rechner, und Starten/Anhalten nur mit
 * JSON und ohne fremden Origin - sonst koennte jede offene Webseite per
 * Formular einen Lerner starten.
 *
 * EIN LERNER ZUR ZEIT. Auch einer aus dem Terminal zaehlt: Er hinterlaesst
 * <archiv>.lauf mit seiner pid (lerner.mjs). Aeltere Lerner ohne diese Datei
 * verraet das Archiv selbst - "laeuft": true und vor kurzem geschrieben.
 *
 * FRISCH ODER WEITER. Ein Lauf ohne Archiv (--ohne-archiv) schreibt in eine
 * EIGENE Datei <level>-archiv-<persona>-frisch.json (lern-level.mjs,
 * archivDatei). Ein Klick im Menue soll nie 45 000 Versuche ueberschreiben
 * koennen; eine Warnung liest man genau einmal. Die Frisch-Datei ist in
 * .gitignore - sie ist ein Versuch, kein Ergebnis.
 *
 * Fuer Tests: DEBUG_ARCHIV_ORDNER zeigt auf einen anderen Archivordner (eine
 * Kopie), DEBUG_LERNER_PORT setzt den ersten Debug-Port vor (Standard 9490),
 * DEBUG_HALT_FRIST_MS die Frist bis zum harten Beenden (Standard 90 s).
 */
import { spawn } from "node:child_process";
import { closeSync, fstatSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { archivDatei, folgenAufloesen, NAME_OK, ORT } from "./lern-level.mjs";
import { lernkarteBeantworten } from "./lernkarte.mjs";

const PERSONAS = ["durchkommer", "sammler"];
const LERNER = join(ORT, "werkzeug", "lerner.mjs");
const AUSGABE_ZEILEN = 300;
/**
 * So lange darf der Lerner nach der Halt-Datei brauchen, bevor hart beendet
 * wird. Eine Runde dauert Sekunden; ein Nachspielen vom Levelanfang auch
 * mit langem Weg unter einer Minute. DEBUG_HALT_FRIST_MS nur zum Pruefen
 * des harten Wegs.
 */
const HALT_FRIST_MS = Number(process.env.DEBUG_HALT_FRIST_MS ?? 90_000);
/** Ein Archiv mit "laeuft": true, das juenger ist, gehoert zu einem lebenden Lerner. */
const FREMD_FRISCH_MS = 15_000;

const kurz = (pfad) => {
  const r = relative(ORT, pfad);
  // Ausserhalb des Repos (Testkopie) der volle Pfad - "../../.." sagt niemandem etwas.
  return (r.startsWith("..") ? pfad : r).replaceAll("\\", "/");
};
const jetztText = () => {
  const d = new Date(), z = (n) => String(n).padStart(2, "0");
  return `${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;
};
const lebt = (pid) => { try { process.kill(pid, 0); return true; } catch (f) { return f.code === "EPERM"; } };

export function debugSchnittstelle() {
  const ORDNER = resolve(process.env.DEBUG_ARCHIV_ORDNER ?? join(ORT, "probe"));
  const PORT_VOR = Number(process.env.DEBUG_LERNER_PORT ?? 9490);
  /** Die Level des Spiels, aus level-liste.ts: Name -> Grenzen (Pokal, Tor). Nicht abgetippt. */
  let grenzen = new Map(), levelLesen = async () => {};
  const levelPruefen = (name) => {
    if (!grenzen.has(name)) throw new Error(`level: ${[...grenzen.keys()].join(" oder ")}`);
    return name;
  };
  /** Der Lerner, den DIESER Server gestartet hat (auch nachdem er fertig ist). */
  let lauf = null;
  let spielUrl = "http://localhost:5173/";

  // ------------------------------------------------------------ Archiv --

  /**
   * Gelesen und zerlegt nur, wenn sich die Datei geaendert hat - es sind Megabytes.
   * Zeit, Groesse und Inhalt kommen aus derselben geoeffneten Datei; ein stat()
   * auf den Namen vor dem Lesen saehe womoeglich noch die alte, die der Lerner
   * gerade ersetzt.
   */
  const speicher = new Map();
  function archivLesen(datei) {
    const alt = speicher.get(datei);
    for (let i = 0; ; i++) {
      let fd;
      try {
        fd = openSync(datei, "r");
        const st = fstatSync(fd);
        if (alt && alt.mtime === st.mtimeMs && alt.groesse === st.size) return alt;
        const a = JSON.parse(readFileSync(fd, "utf8"));
        const neu = { mtime: st.mtimeMs, groesse: st.size, a };
        speicher.set(datei, neu);
        return neu;
      } catch (f) {
        if (f.code === "ENOENT") return null;
        // Unter Windows kann das Lesen genau beim Umbenennen scheitern.
        if (i >= 4) return alt ?? null;
        const t = Date.now(); while (Date.now() - t < 30);
      } finally {
        if (fd !== undefined) closeSync(fd);
      }
    }
  }

  function sperreLesen(datei) {
    try {
      const s = JSON.parse(readFileSync(datei + ".lauf", "utf8"));
      return s.pid && lebt(s.pid) ? s : null;
    } catch { return null; }
  }

  /** Laeuft auf diesem Archiv ein Lerner, den nicht dieser Server gestartet hat? */
  function fremderLerner(datei) {
    const s = sperreLesen(datei);
    if (s && s.pid !== lauf?.kind.pid) return { pid: s.pid, beginn: s.beginn, port: s.port, wie: "Sperrdatei" };
    if (lauf && !lauf.ende && resolve(lauf.datei) === resolve(datei)) return null;
    const g = archivLesen(datei);
    if (g?.a.laeuft && Date.now() - g.mtime < FREMD_FRISCH_MS)
      return { pid: null, beginn: null, port: null, wie: "Archiv sagt laeuft und wird geschrieben" };
    return null;
  }

  /** Das Archiv in den Zahlen, die das Menue zeigt. */
  function archivZahlen(datei, level) {
    const g = archivLesen(datei);
    if (!g) return { datei: kurz(datei), vorhanden: false };
    const a = g.a;
    const zellen = Object.entries(a.zellen ?? {});
    let neueste = null;
    for (const [k, z] of zellen) {
      const t = z.gefunden ?? "";
      if (!neueste || t > neueste.gefunden || (t === neueste.gefunden && (z.versuch ?? 0) > neueste.versuch))
        neueste = { zelle: k, gefunden: t, versuch: z.versuch ?? 0, x: z.x };
    }
    const sitzung = a.sitzungen?.at(-1) ?? null;
    const standMs = Date.parse(a.stand);
    return {
      datei: kurz(datei), vorhanden: true, laeuft: !!a.laeuft, stand: a.stand,
      // Das Juengere zaehlt, wie in der Lernkarte.
      alterS: (Date.now() - Math.max(Number.isFinite(standMs) ? standMs : 0, g.mtime)) / 1000,
      versuche: a.versuche ?? 0, zellen: zellen.length, startwert: a.startwert,
      levelPruefsumme: a.levelPruefsumme,
      bestwert: a.bestwert ?? null,
      ziel: a.ziel ? { bilder: a.ziel.bilder, gefuellt: a.ziel.gefuellt, gefunden: a.ziel.gefunden,
                       geprueft: a.ziel.geprueft ?? null, x: a.ziel.x,
                       getreten: a.ziel.getreten ?? null } : null,
      // Nur der Sammler hat das: wie viele Baelle er schafft und bis wohin lueckenlos.
      sammeln: a.sammeln ?? null, torBaelle: grenzen.get(a.level ?? level)?.torBaelle ?? null,
      torBraucht: grenzen.get(a.level ?? level)?.bronze ?? null,
      pokalGold: grenzen.get(a.level ?? level)?.gold ?? null,
      arbeiter: a.arbeiter ?? [],
      ereignisse: [...(a.ereignisse ?? [])]
        .sort((p, q) => (q.versuch ?? 0) - (p.versuch ?? 0) || q.bild - p.bild).slice(0, 12),
      sitzung: sitzung ? { nr: sitzung.nr, beginn: sitzung.beginn, versuche: sitzung.versuche ?? 0,
                           arbeiter: sitzung.arbeiter, ohneArchiv: !!sitzung.ohneArchiv } : null,
      stichproben: a.stichproben ? { gut: a.stichproben.gut, schlecht: a.stichproben.schlecht } : null,
      veraendertSitzung: sitzung ? (a.veraendert ?? []).filter((v) => v.sitzung === sitzung.nr).length : 0,
      neueste,
    };
  }

  /** Eine Folge aus dem Archiv, aufgeloest vom Wegbaum (Schema Abschnitt 4). */
  function wegHolen(datei, art, zelle, x) {
    const g = archivLesen(datei);
    if (!g) return { fehler: `Kein Archiv unter ${kurz(datei)}` };
    const a = g.a;
    let k = null, was = "";
    let ziel = false;
    if (art === "best") {
      if (a.ziel) { ziel = true; was = `Zielweg (${a.ziel.bilder} Bilder, ${a.ziel.gefuellt} im Pokal)`; }
      else if (a.bestwert?.zelle && a.zellen[a.bestwert.zelle]) {
        k = a.bestwert.zelle; was = `Weg zum Bestwert ${a.bestwert.x} (noch kein Zielweg)`;
      }
    } else if (art === "neueste") {
      k = archivZahlen(datei).neueste?.zelle ?? null;
      if (k) was = `Neueste Entdeckung ${k} (gefunden ${a.zellen[k].gefunden})`;
    } else if (art === "zelle") {
      if (zelle && a.zellen[zelle]) k = zelle;
      else if (Number.isFinite(x)) {
        // Die beste Zelle in der Kachel - oder in der naechsten, in der es eine gibt.
        let best = null;
        for (const [kk, z] of Object.entries(a.zellen)) {
          const d = Math.abs(Math.floor(z.x) - Math.floor(x));
          const g2 = (z.gefuellt ?? 0) - 5 * (z.karten ?? 0);
          if (!best || d < best.d || (d === best.d && (g2 > best.g || (g2 === best.g && z.bilder < best.b))))
            best = { k: kk, d, g: g2, b: z.bilder };
        }
        k = best?.k ?? null;
      }
      if (k) was = `Lauf bis ${k}`;
    }
    if (!ziel && !k) return { fehler: art === "best" ? "Im Archiv ist noch kein Weg." : "Keine passende Zelle im Archiv." };
    const teil = { wege: a.wege, zellen: k ? { [k]: { ...a.zellen[k] } } : {},
                   ziel: ziel ? { ...a.ziel } : null };
    folgenAufloesen(teil);
    const o = ziel ? teil.ziel : teil.zellen[k];
    return { was, zelle: ziel ? a.ziel.zelle : k, ziel, x: o.x, bilder: o.bilder, gefuellt: o.gefuellt ?? null,
             folge: o.folge, startwert: a.startwert, startKachel: a.startKachel ?? null,
             persona: a.persona, levelPruefsumme: a.levelPruefsumme };
  }

  // ------------------------------------------------------------ Lerner --

  function ausgabe(text, quelle = "") {
    if (!lauf) return;
    for (const z of String(text).split(/\r?\n/)) {
      if (!z.trim()) continue;
      lauf.ausgabe.push(`${jetztText()} ${quelle}${z}`);
    }
    if (lauf.ausgabe.length > AUSGABE_ZEILEN) lauf.ausgabe.splice(0, lauf.ausgabe.length - AUSGABE_ZEILEN);
  }

  function einstellungenPruefen(e) {
    const ganz = (v, a, b, name) => {
      const n = Number(v);
      if (!Number.isInteger(n) || n < a || n > b) throw new Error(`${name}: ganze Zahl ${a}-${b}`);
      return n;
    };
    if (!PERSONAS.includes(e.persona)) throw new Error(`persona: ${PERSONAS.join(" oder ")}`);
    if (!["archiv", "frisch"].includes(e.quelle)) throw new Error("quelle: archiv oder frisch");
    return {
      level: levelPruefen(e.level ?? "probe"), persona: e.persona, quelle: e.quelle,
      arbeiter: ganz(e.arbeiter, 1, 3, "arbeiter"),
      minuten: ganz(e.minuten, 0, 24 * 60, "minuten"),
      startwert: ganz(e.startwert, 0, 2 ** 32 - 1, "startwert"),
      port: ganz(e.port ?? PORT_VOR, 1024, 65000, "port"),
      bisGeschafft: !!e.bisGeschafft, sichtbar: !!e.sichtbar, nurPruefen: !!e.nurPruefen,
    };
  }

  async function portBelegt(port) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(600) });
      return r.ok;
    } catch { return false; }
  }

  async function starten(roh) {
    if (lauf && !lauf.ende) return { code: 409, fehler: `Es laeuft schon ein Lerner (pid ${lauf.kind.pid}), aus diesem Menue gestartet.` };
    const e = einstellungenPruefen(roh);
    const datei = archivDatei(ORDNER, e.level, e.persona, e.quelle);
    const fremd = fremderLerner(datei);
    if (fremd) return { code: 409, fehler: `Auf ${kurz(datei)} lernt schon ein Lerner`
      + (fremd.pid ? ` (pid ${fremd.pid}, seit ${fremd.beginn}, Ports ab ${fremd.port})` : ` (${fremd.wie})`)
      + ` - vermutlich aus einem Terminal. Erst anhalten.` };
    for (let i = 0; i < e.arbeiter; i++)
      if (await portBelegt(e.port + i)) return { code: 409, fehler: `Port ${e.port + i} ist belegt - `
        + `dort laeuft schon ein Chrome. Anderen Port waehlen oder mess-fenster-zu.mjs --ports.` };
    // Eine liegengebliebene Halt-Datei hielte den neuen Lauf sofort wieder an.
    rmSync(datei + ".halt", { force: true });
    const args = [LERNER, e.level, e.persona, "--arbeiter", String(e.arbeiter), "--port", String(e.port),
      "--minuten", String(e.minuten), "--startwert", String(e.startwert), "--archiv", datei, "--url", spielUrl];
    if (e.quelle === "frisch") args.push("--ohne-archiv");
    if (e.bisGeschafft) args.push("--bis-geschafft");
    if (e.sichtbar) args.push("--sichtbar");
    if (e.nurPruefen) args.push("--nur-pruefen");
    const kind = spawn(process.execPath, args, { cwd: ORT, windowsHide: true,
      env: { ...process.env, SPIEL_URL: spielUrl }, stdio: ["ignore", "pipe", "pipe"] });
    lauf = { kind, datei, einstellungen: e, beginn: Date.now(), ausgabe: [], ende: null,
             halt: null, hart: false, befehl: `node ${args.map((a) => a === LERNER ? "werkzeug/lerner.mjs" : a.includes(" ") ? `"${a}"` : a).join(" ")}` };
    const meinLauf = lauf;
    ausgabe(`gestartet: ${lauf.befehl}`, "[menue] ");
    kind.stdout.setEncoding("utf8"); kind.stderr.setEncoding("utf8");
    kind.stdout.on("data", (t) => { if (lauf === meinLauf) ausgabe(t); });
    kind.stderr.on("data", (t) => { if (lauf === meinLauf) ausgabe(t, "! "); });
    kind.on("error", (f) => { meinLauf.ende ??= { code: null, zeit: Date.now(), fehler: f.message }; });
    kind.on("exit", (code) => {
      meinLauf.ende ??= { code, zeit: Date.now() };
      if (lauf === meinLauf) ausgabe(`Lerner beendet, Code ${code}${meinLauf.hart ? " (hart beendet)" : ""}`, "[menue] ");
    });
    console.log(`[debug-menue] Lerner gestartet, pid ${kind.pid}: ${lauf.befehl}`);
    return { code: 200, ok: true, pid: kind.pid, datei: kurz(datei) };
  }

  /**
   * HART BEENDEN, wenn die Halt-Datei nicht wirkt (der Lerner haengt in
   * einem Aufruf). Der ganze Baum - samt der Chromes, die er gestartet hat
   * -, dann das Archiv auf "laeuft": false. Was im Archiv steht, ist der
   * Stand des letzten Zwei-Sekunden-Schreibens: atomar geschrieben, also
   * lesbar, nur ohne die letzten Sekunden.
   */
  function hartBeenden(l) {
    l.hart = true;
    ausgabe(`Halt-Datei wirkt nach ${HALT_FRIST_MS / 1000} s nicht - beende hart (taskkill /T).`, "[menue] ");
    try { spawn("taskkill", ["/PID", String(l.kind.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* egal */ }
    setTimeout(() => {
      try {
        const text = readFileSync(l.datei, "utf8");
        // Nur diese zwei Zeilen, im Format von archivText (lerner.mjs): ein Eintrag je
        // Zeile, zwei Leerzeichen eingerueckt. Ein gieriges Muster ass hier einmal
        // alles bis zum Ende von "sitzungen" - darum danach der Vergleich.
        const neu = text.replace(/\n "laeuft": true,/, '\n "laeuft": false,')
          .replace(/\n "arbeiter": \[\n(?: {2}[^\n]*\n)* \],/, '\n "arbeiter": [],');
        if (neu !== text) {
          const vorher = JSON.parse(text), nachher = JSON.parse(neu);
          const gleich = Object.keys(vorher).join() === Object.keys(nachher).join()
            && JSON.stringify({ ...vorher, laeuft: 0, arbeiter: 0 }) === JSON.stringify({ ...nachher, laeuft: 0, arbeiter: 0 });
          if (!gleich) throw new Error("Nachziehen haette mehr geaendert als laeuft/arbeiter - gelassen");
          writeFileSync(l.datei + ".tmp", neu);
          renameSync(l.datei + ".tmp", l.datei);
          ausgabe(`Archiv auf "laeuft": false gesetzt (Stand des letzten Schreibens).`, "[menue] ");
        }
      } catch (f) { ausgabe(`Archiv nicht nachgezogen: ${f.message}`, "[menue] "); }
      rmSync(l.datei + ".halt", { force: true });
      try { if (JSON.parse(readFileSync(l.datei + ".lauf", "utf8")).pid === l.kind.pid) rmSync(l.datei + ".lauf"); }
      catch { /* schon weg */ }
    }, 1500);
  }

  function anhalten(roh) {
    if (lauf && !lauf.ende) {
      if (!lauf.halt) {
        writeFileSync(lauf.datei + ".halt", `Debug-Menue ${new Date().toISOString()}\n`);
        lauf.halt = Date.now();
        ausgabe("Anhalten angefordert (Halt-Datei) - der Lerner beendet seine Runde, schreibt und schliesst die Chromes.", "[menue] ");
        const l = lauf;
        l.wache = setTimeout(() => { if (!l.ende) hartBeenden(l); }, HALT_FRIST_MS);
        l.kind.once("exit", () => clearTimeout(l.wache));
      }
      return { code: 200, ok: true, meldung: "Anhalten angefordert." };
    }
    // Einen Lerner aus dem Terminal kann man nur bitten: Halt-Datei.
    if (PERSONAS.includes(roh.persona) && ["archiv", "frisch"].includes(roh.quelle)) {
      const datei = archivDatei(ORDNER, levelPruefen(roh.level ?? "probe"), roh.persona, roh.quelle);
      const fremd = fremderLerner(datei);
      if (fremd) {
        writeFileSync(datei + ".halt", `Debug-Menue ${new Date().toISOString()}\n`);
        return { code: 200, ok: true, meldung: `Halt-Datei fuer den fremden Lerner angelegt (${kurz(datei)}.halt).` };
      }
    }
    return { code: 409, fehler: "Es laeuft kein Lerner." };
  }

  function stand(url) {
    const persona = url.searchParams.get("persona") ?? "durchkommer";
    const quelle = url.searchParams.get("quelle") ?? "archiv";
    const level = levelPruefen(url.searchParams.get("level") ?? "probe");
    if (!NAME_OK.test(persona) || !["archiv", "frisch"].includes(quelle)) return { code: 400, fehler: "persona/quelle" };
    // Laeuft ein eigener Lerner, zeigt das Menue SEIN Archiv, egal was gerade eingestellt ist.
    const datei = lauf && !lauf.ende ? lauf.datei : archivDatei(ORDNER, level, persona, quelle);
    return {
      code: 200, jetzt: Date.now(), ordner: ORDNER, portVor: PORT_VOR, spielUrl, personas: PERSONAS,
      prozess: lauf ? { pid: lauf.kind.pid, laeuft: !lauf.ende, beginn: lauf.beginn, einstellungen: lauf.einstellungen,
                        datei: kurz(lauf.datei), halt: lauf.halt, hart: lauf.hart, ende: lauf.ende, befehl: lauf.befehl } : null,
      fremd: fremderLerner(datei),
      ausgabe: lauf ? lauf.ausgabe.slice(-60) : [],
      archiv: archivZahlen(datei, level),
    };
  }

  // ------------------------------------------------------------ HTTP --

  const vonHier = (anfrage) => ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(anfrage.socket.remoteAddress ?? "");
  function senden(antwort, code, o) {
    antwort.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    antwort.end(JSON.stringify(o));
  }
  function koerperLesen(anfrage) {
    return new Promise((r, f) => {
      let t = "";
      anfrage.setEncoding("utf8");
      anfrage.on("data", (d) => { t += d; if (t.length > 20_000) { f(new Error("zu gross")); anfrage.destroy(); } });
      anfrage.on("end", () => { try { r(t ? JSON.parse(t) : {}); } catch { f(new Error("kein JSON")); } });
      anfrage.on("error", f);
    });
  }

  return {
    name: "fehntjer-debug-schnittstelle",
    apply: "serve",
    async configureServer(server) {
      // Ueber Vite geladen, nicht mit import(): Node behielte die erste Fassung bis zum Neustart
      // des Servers, und ein gerade angelegtes Level gaebe es im Menue nicht.
      levelLesen = async () => {
        const { LEVEL_LISTE } = await server.ssrLoadModule("/logik/level-liste.ts");
        grenzen = new Map(LEVEL_LISTE.map((l) => [l.name, l.daten.GRENZEN]));
      };
      server.httpServer?.once("listening", () => {
        const a = server.httpServer.address();
        if (a && typeof a === "object") spielUrl = `http://localhost:${a.port}/`;
      });
      // Geht der Server, soll der Lerner nicht verwaist weiterlaufen.
      server.httpServer?.once("close", () => {
        if (lauf && !lauf.ende) writeFileSync(lauf.datei + ".halt", "Vite-Server beendet\n");
      });
      server.middlewares.use(async (anfrage, antwort, weiter) => {
        const u = anfrage.url ?? "";
        if (!u.startsWith("/__debug/")) return weiter();
        if (!vonHier(anfrage)) return senden(antwort, 403, { fehler: "nur von diesem Rechner" });
        const url = new URL(u, "http://localhost");
        const pfad = url.pathname;
        try {
          // Ein Bauplan fuer `?bauplan=<name>` (ADR 0094, src/spiel/bauplan-laden.ts): die Datei aus
          // ausgabe/bauplaene/ (werkzeug/bauplan-pruefen.mjs --schreiben) oder das eingebaute Level, frisch
          // umgewandelt. Geprueft wird erst im Spiel, mit demselben strengen Leser wie fuer das Netz.
          if (pfad.startsWith("/__debug/bauplan/")) {
            const name = pfad.slice("/__debug/bauplan/".length);
            if (!NAME_OK.test(name)) return senden(antwort, 400, { fehler: "Name" });
            const datei = join(ORT, "ausgabe", "bauplaene", `${name}.json`);
            let text = null;
            try { text = readFileSync(datei, "utf8"); } catch { /* keine Datei: dann das eingebaute Level */ }
            if (text === null) {
              const { levelEintrag } = await server.ssrLoadModule("/logik/level-liste.ts");
              const { bauplanAusLevel } = await server.ssrLoadModule("/logik/bauplan.ts");
              const e = levelEintrag(name);
              if (!e) return senden(antwort, 404, { fehler: `kein Bauplan und kein Level "${name}"` });
              text = JSON.stringify(bauplanAusLevel(e));
            }
            antwort.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
            return antwort.end(text);
          }
          if (pfad.startsWith("/__debug/lernkarte")) {
            const rest = pfad.slice("/__debug/lernkarte".length) || "/";
            return await lernkarteBeantworten(rest, url, antwort, { ordner: ORDNER });
          }
          await levelLesen();
          if (anfrage.method === "POST") {
            const herkunft = anfrage.headers.origin;
            if (herkunft && new URL(herkunft).host !== anfrage.headers.host)
              return senden(antwort, 403, { fehler: "fremder Origin" });
            if (!String(anfrage.headers["content-type"] ?? "").startsWith("application/json"))
              return senden(antwort, 415, { fehler: "nur application/json" });
            const koerper = await koerperLesen(anfrage);
            const r = pfad === "/__debug/lerner/start" ? await starten(koerper)
              : pfad === "/__debug/lerner/stop" ? anhalten(koerper) : { code: 404, fehler: "unbekannt" };
            const { code, ...rest } = r;
            return senden(antwort, code, rest);
          }
          if (pfad === "/__debug/lerner/stand") {
            const { code, ...rest } = stand(url);
            return senden(antwort, code, rest);
          }
          if (pfad === "/__debug/lerner/weg") {
            const persona = url.searchParams.get("persona") ?? "durchkommer";
            const quelle = url.searchParams.get("quelle") ?? "archiv";
            const level = levelPruefen(url.searchParams.get("level") ?? "probe");
            if (!PERSONAS.includes(persona) || !["archiv", "frisch"].includes(quelle)) return senden(antwort, 400, { fehler: "persona/quelle" });
            const datei = lauf && !lauf.ende ? lauf.datei : archivDatei(ORDNER, level, persona, quelle);
            const x = url.searchParams.has("x") ? Number(url.searchParams.get("x")) : NaN;
            const r = wegHolen(datei, url.searchParams.get("art") ?? "best", url.searchParams.get("zelle"), x);
            return senden(antwort, r.fehler ? 404 : 200, r);
          }
          senden(antwort, 404, { fehler: "unbekannter Pfad" });
        } catch (f) {
          senden(antwort, 400, { fehler: String(f.message ?? f) });
        }
      });
    },
  };
}
