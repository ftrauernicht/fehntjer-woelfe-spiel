#!/usr/bin/env node
/**
 * DIE LERNKARTE - ein Fenster, in dem man dem Lerner zusieht.
 *
 * Aufruf: node werkzeug/lernkarte.mjs [--port 5199] [--beispiel]
 *         dann http://localhost:5199/?level=probe&persona=durchkommer
 *
 *   /                 werkzeug/lernkarte.html
 *   /archiv?level=probe&persona=durchkommer[&quelle=frisch]
 *                     probe/<level>-archiv-<persona>.json, bei jeder Anfrage
 *                     FRISCH von der Platte (mit --beispiel aus probe/beispiel/);
 *                     quelle=frisch liest <...>-frisch.json (Lauf ohne Archiv)
 *   /level?level=probe
 *                     die Geometrie aus src/logik/level-<level>.ts
 *
 * WOFUER: Sechs Messfenster nebeneinander sagen nicht, ob der Lerner
 * vorankommt oder seit zehn Minuten an derselben Stelle haengt - und genau
 * das soll man sehen koennen: vor allem, wenn irgendwo etwas haengt. Die Karte zeigt das Level als Streifen, was
 * erreicht ist, wo es endet und warum, was die Arbeiter gerade tun und wie
 * alt der Stand ist.
 *
 * Nur node:http und eine HTML-Datei ohne fremden Code: Die Karte soll auch
 * dann laufen, wenn sonst nichts laeuft - kein Vite, kein npm, kein Netz.
 *
 * Das Archiv wird absichtlich NICHT zwischengespeichert. Der Lerner
 * schreibt es atomar (.tmp, dann umbenennen); jede Anfrage liest den
 * Stand, der gerade auf der Platte liegt. Wann die Datei zuletzt geaendert
 * wurde, steht im Kopf X-Geaendert - daran erkennt die Seite, ob der Lerner
 * noch schreibt, auch wenn "stand" in der Datei etwas anderes behauptet.
 *
 * DIESELBE KARTE IM SPIEL: `lernkarteBeantworten` ist der ganze Server ohne
 * den Port. Das Debug-Menue (werkzeug/debug-schnittstelle.mjs) haengt ihn
 * unter /__debug/lernkarte/ in den Vite-Server - eine Karte, nicht zwei.
 */
import { createServer } from "node:http";
import { closeSync, fstatSync, openSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { archivDatei, levelLaden, NAME_OK, ORT } from "./lern-level.mjs";

const SEITE = join(ORT, "werkzeug", "lernkarte.html");

/** Pfad relativ zum Repo, mit Schraegstrichen - fuer Meldungen und X-Datei. */
const kurz = (pfad) => {
  const r = relative(ORT, pfad);
  // Ausserhalb des Repos (Testkopie) der volle Pfad - "../../.." sagt niemandem etwas.
  return (r.startsWith("..") ? pfad : r).replaceAll("\\", "/");
};

function senden(antwort, code, inhalt, typ = "application/json; charset=utf-8", koepfe = {}) {
  antwort.writeHead(code, { "Content-Type": typ, "Cache-Control": "no-store", ...koepfe });
  antwort.end(typeof inhalt === "string" || Buffer.isBuffer(inhalt) ? inhalt : JSON.stringify(inhalt));
}

/**
 * Die Datei lesen - und wenn sie gerade umbenannt wird, kurz nochmal.
 * Unter Windows kann ein Lesen genau im Augenblick des Umbenennens mit
 * EBUSY/EPERM scheitern; das ist kein Fehler des Lerners.
 *
 * Zeit und Inhalt kommen aus DERSELBEN geoeffneten Datei: Zwischen einem
 * stat() auf den Namen und dem Lesen koennte der Lerner sie schon ersetzt
 * haben, und die Karte zeigte den neuen Inhalt mit der alten Zeit.
 */
function lesen(pfad) {
  for (let i = 0; ; i++) {
    let fd;
    try {
      fd = openSync(pfad, "r");
      const geaendert = fstatSync(fd).mtimeMs;
      return { text: readFileSync(fd, "utf8"), geaendert };
    } catch (f) {
      if (f.code === "ENOENT" || i >= 4) throw f;
      const t = Date.now(); while (Date.now() - t < 30);
    } finally {
      if (fd !== undefined) closeSync(fd);
    }
  }
}

/**
 * Eine Anfrage beantworten. `pfad` ist der Teil hinter dem Praefix
 * ("/", "/archiv", "/level"), `ordner` der Archivordner.
 */
export async function lernkarteBeantworten(pfad, url, antwort, { ordner, beispiel = false }) {
  const level = url.searchParams.get("level") ?? "probe";
  const persona = url.searchParams.get("persona") ?? "durchkommer";
  try {
    if (pfad === "/" || pfad === "/lernkarte.html") {
      // Auch die Seite frisch: wer an ihr baut, will nur neu laden.
      return senden(antwort, 200, readFileSync(SEITE), "text/html; charset=utf-8");
    }
    if (!NAME_OK.test(level) || !NAME_OK.test(persona))
      return senden(antwort, 400, { fehler: "level und persona: nur a-z, 0-9, -" });

    if (pfad === "/archiv") {
      const datei = archivDatei(ordner, level, persona, url.searchParams.get("quelle") ?? "archiv");
      let roh;
      try { roh = lesen(datei); }
      catch (f) {
        if (f.code === "ENOENT") return senden(antwort, 404, {
          fehler: `Noch kein Archiv unter ${kurz(datei)}`,
          tipp: beispiel ? "node werkzeug/archiv-beispiel.mjs" : "Laeuft der Lerner? Sonst --beispiel" });
        throw f;
      }
      // Pruefen, dass es JSON ist - ein halbes Archiv soll als Fehler
      // ankommen, nicht als leere Karte.
      try { JSON.parse(roh.text); }
      catch { return senden(antwort, 503, { fehler: "Archiv nicht lesbar (halb geschrieben?)" }); }
      return senden(antwort, 200, roh.text, undefined, {
        "X-Geaendert": String(Math.round(roh.geaendert)),
        "X-Jetzt": String(Date.now()),
        "X-Datei": kurz(datei),
      });
    }

    if (pfad === "/level") {
      return senden(antwort, 200, await levelLaden(level));
    }
    senden(antwort, 404, { fehler: "unbekannter Pfad" });
  } catch (f) {
    // Einzelheiten (Pfade, Stapel) nur ins eigene Protokoll, nicht in die Antwort.
    console.error("Lernkarte: Anfrage gescheitert:", f);
    senden(antwort, 500, { fehler: "Interner Fehler der Lernkarte, Einzelheiten im Server-Protokoll" });
  }
}

// Nur als eigenes Programm einen Server aufmachen - nicht, wenn das Debug-Menue importiert.
const alsProgramm = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (alsProgramm) {
  const schalter = (n, vor) => {
    const i = process.argv.indexOf(n);
    return i < 0 ? vor : (process.argv[i + 1] ?? vor);
  };
  const PORT = Number(schalter("--port", 5199));
  const BEISPIEL = process.argv.includes("--beispiel");
  const ORDNER = join(ORT, "probe", BEISPIEL ? "beispiel" : "");

  const server = createServer((anfrage, antwort) => {
    const url = new URL(anfrage.url ?? "/", `http://localhost:${PORT}`);
    lernkarteBeantworten(url.pathname, url, antwort, { ordner: ORDNER, beispiel: BEISPIEL });
  });

  server.on("error", (f) => {
    console.error(f.code === "EADDRINUSE"
      ? `Port ${PORT} ist belegt - laeuft die Lernkarte schon? Sonst --port waehlen.`
      : String(f));
    process.exit(1);
  });
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`Lernkarte: http://localhost:${PORT}/?level=probe&persona=durchkommer`
      + (BEISPIEL ? "   (BEISPIELDATEN aus probe/beispiel/)" : ""));
  });
}
