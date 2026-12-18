#!/usr/bin/env node
/**
 * DIE LERNKARTE - ein Fenster, in dem man dem Lerner zusieht.
 *
 * Aufruf: node werkzeug/lernkarte.mjs [--port 5199] [--beispiel]
 *         dann http://localhost:5199/?level=probe&persona=durchkommer
 *
 *   /                 werkzeug/lernkarte.html
 *   /archiv?level=probe&persona=durchkommer
 *                     probe/<level>-archiv-<persona>.json, bei jeder Anfrage
 *                     FRISCH von der Platte (mit --beispiel aus probe/beispiel/)
 *   /level?level=probe
 *                     die Geometrie aus src/logik/level-<level>.ts
 *
 * WOFUER: Sechs Messfenster nebeneinander sagen nicht, ob der Lerner
 * vorankommt oder seit zehn Minuten an derselben Stelle haengt - und genau
 * das will der Eigentuemer sehen ("ich will vor allem deswegen was sehen,
 * wenn irgendwo was haengt"). Die Karte zeigt das Level als Streifen, was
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
 */
import { createServer } from "node:http";
import { readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { levelLaden, NAME_OK, ORT } from "./lern-level.mjs";

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 5199));
const BEISPIEL = process.argv.includes("--beispiel");
const ORDNER = join(ORT, "probe", BEISPIEL ? "beispiel" : "");
const SEITE = join(ORT, "werkzeug", "lernkarte.html");

const levelSpeicher = new Map();
/** Pfad relativ zum Repo, mit Schraegstrichen - fuer Meldungen und X-Datei. */
const kurz = (pfad) => relative(ORT, pfad).replaceAll("\\", "/");

function senden(antwort, code, inhalt, typ = "application/json; charset=utf-8", koepfe = {}) {
  antwort.writeHead(code, { "Content-Type": typ, "Cache-Control": "no-store", ...koepfe });
  antwort.end(typeof inhalt === "string" || Buffer.isBuffer(inhalt) ? inhalt : JSON.stringify(inhalt));
}

/**
 * Die Datei lesen - und wenn sie gerade umbenannt wird, kurz nochmal.
 * Unter Windows kann ein Lesen genau im Augenblick des Umbenennens mit
 * EBUSY/EPERM scheitern; das ist kein Fehler des Lerners.
 */
function lesen(pfad) {
  for (let i = 0; ; i++) {
    try {
      const st = statSync(pfad);
      return { text: readFileSync(pfad, "utf8"), geaendert: st.mtimeMs };
    } catch (f) {
      if (f.code === "ENOENT" || i >= 4) throw f;
      const t = Date.now(); while (Date.now() - t < 30);
    }
  }
}

const server = createServer(async (anfrage, antwort) => {
  const url = new URL(anfrage.url ?? "/", `http://localhost:${PORT}`);
  const level = url.searchParams.get("level") ?? "probe";
  const persona = url.searchParams.get("persona") ?? "durchkommer";
  try {
    if (url.pathname === "/" || url.pathname === "/lernkarte.html") {
      // Auch die Seite frisch: wer an ihr baut, will nur neu laden.
      return senden(antwort, 200, readFileSync(SEITE), "text/html; charset=utf-8");
    }
    if (!NAME_OK.test(level) || !NAME_OK.test(persona))
      return senden(antwort, 400, { fehler: "level und persona: nur a-z, 0-9, -" });

    if (url.pathname === "/archiv") {
      const pfad = join(ORDNER, `${level}-archiv-${persona}.json`);
      let roh;
      try { roh = lesen(pfad); }
      catch (f) {
        if (f.code === "ENOENT") return senden(antwort, 404, {
          fehler: `Noch kein Archiv unter ${kurz(pfad)}`,
          tipp: BEISPIEL ? "node werkzeug/archiv-beispiel.mjs" : "Laeuft der Lerner? Sonst --beispiel" });
        throw f;
      }
      // Pruefen, dass es JSON ist - ein halbes Archiv soll als Fehler
      // ankommen, nicht als leere Karte.
      try { JSON.parse(roh.text); }
      catch { return senden(antwort, 503, { fehler: "Archiv nicht lesbar (halb geschrieben?)" }); }
      return senden(antwort, 200, roh.text, undefined, {
        "X-Geaendert": String(Math.round(roh.geaendert)),
        "X-Jetzt": String(Date.now()),
        "X-Datei": kurz(pfad),
      });
    }

    if (url.pathname === "/level") {
      if (!levelSpeicher.has(level)) levelSpeicher.set(level, await levelLaden(level));
      return senden(antwort, 200, levelSpeicher.get(level));
    }
    senden(antwort, 404, { fehler: "unbekannter Pfad" });
  } catch (f) {
    senden(antwort, 500, { fehler: String(f.message ?? f) });
  }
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
