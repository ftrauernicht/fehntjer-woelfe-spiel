#!/usr/bin/env node
/**
 * DER TREIBER - verteilt Messaufträge auf mehrere Chrome-Instanzen.
 *
 * Warum eigene Chrome-Instanzen und nicht mehrere Browser-Panes: wmux gibt
 * jedem Agenten GENAU EINE Browserflaeche; ein zweites `browser_open` liefert
 * dieselbe zurueck. Mehrere Tabs derselben Herkunft teilen sich ausserdem
 * meist einen Renderer-Prozess, laufen also nicht wirklich nebeneinander -
 * und ein Tab im Hintergrund wird gedrosselt.
 *
 * Darum: je Arbeiter eine eigene Chrome-Instanz mit eigenem Debug-Port. Die
 * laufen auf eigenen Kernen und wirklich parallel. Zugeschaut wird im
 * sichtbaren Pane, gemessen wird hier.
 *
 * Gesprochen wird das DevTools-Protokoll direkt ueber das WebSocket, das
 * Node seit v22 selbst mitbringt - kein puppeteer noetig.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mitLevel } from "./mess-chrome.mjs";

const CHROME = process.env.CHROME_PFAD
  ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

function argWert(name, standard) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : standard;
}

const ADRESSE = mitLevel(argWert("url", "http://localhost:5180/"), argWert("level", "probe"));
const ARBEITER = Number(argWert("arbeiter", "3"));
const ERSTER_PORT = Number(argWert("port", "9323"));
const AUFTRAGSDATEI = argWert("auftraege", "werkzeug/bot-auftraege.json");
/**
 * Wohin die Ergebnisse geschrieben werden.
 *
 * Nach JEDEM Auftrag, nicht erst am Ende: mit --offenlassen wartet das
 * Programm bis zum Abbruch, und ein am Ende gedruckter Bericht kommt dann
 * nie. Eine Messung, die nur im laufenden Prozess steht, ist verloren.
 */
const ERGEBNISDATEI = argWert("ergebnisse", "ausgabe/treiber-ergebnisse.json");
/** Standard ist SICHTBAR. Kopflos nur, wenn ausdruecklich gewuenscht. */
const KOPFLOS = process.argv.includes("--kopflos");
/**
 * Die Fenster am Ende stehenlassen.
 *
 * Ohne das sind sie weg, sobald der letzte Auftrag durch ist - bei
 * sechs kurzen Auftraegen also nach einer Minute, und wer zuschauen
 * wollte, hat nichts gesehen.
 */
const OFFEN_LASSEN = process.argv.includes("--offenlassen");

const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Eine eigene Chrome-Instanz je Arbeiter.
 *
 * SICHTBAR, nicht kopflos - man soll zusehen koennen. Das kostet nichts:
 * Der Schnelllauf treibt die Szene selbst Schritt fuer Schritt, haengt
 * also nicht am Bildtakt. Ein verdecktes oder weggeklicktes Fenster
 * wuerde zwar langsamer MALEN, aber nicht langsamer rechnen - und die
 * drei Drosselbremsen unten schalten auch das Malen frei.
 */
async function chromeStarten(port, nr) {
  const profil = mkdtempSync(join(tmpdir(), `wolf-probe-${port}-`));
  // Nebeneinander, damit drei Fenster nicht uebereinander liegen.
  const breite = 640, hoehe = 480;
  const x = (nr % 3) * (breite + 12);
  const y = Math.floor(nr / 3) * (hoehe + 40) + 40;
  const kind = spawn(CHROME, [
    ...(KOPFLOS ? ["--headless=new"] : []),
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profil}`,
    "--no-first-run", "--no-default-browser-check",
    // Ohne diese drei rechnet ein Fenster im Hintergrund ein Bild je
    // Sekunde - und dann misst man den Bildtakt statt das Level.
    "--disable-background-timer-throttling",
    "--disable-backgrounding-occluded-windows",
    "--disable-renderer-backgrounding",
    `--window-size=${breite},${hoehe}`,
    `--window-position=${x},${y}`,
    // Gleich das Spiel laden, nicht about:blank. Sonst steht neben jeder
    // Messung ein leeres Fenster herum, und nach ein paar Laeufen weiss
    // niemand mehr, welches wozu gehoert.
    ADRESSE,
  ], { stdio: "ignore" });

  for (let i = 0; i < 60; i++) {
    await schlaf(250);
    try {
      const a = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (a.ok) return { kind, profil, port };
    } catch { /* noch nicht da */ }
  }
  throw new Error(`Chrome auf Port ${port} kam nicht hoch.`);
}

/** Eine Seite oeffnen und das DevTools-WebSocket aufmachen. */
/** Das DevTools-WebSocket zu einem Ziel aufmachen. */
async function verbinden(ziel) {
  const ws = new WebSocket(ziel.webSocketDebuggerUrl);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });

  let nr = 0;
  const offen = new Map();
  ws.onmessage = (e) => {
    const n = JSON.parse(e.data);
    if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); }
  };
  const sende = (method, params = {}) => new Promise((r) => {
    const id = ++nr;
    offen.set(id, r);
    ws.send(JSON.stringify({ id, method, params }));
  });
  return { ws, sende };
}

async function seiteOeffnen(port, url) {
  // Das Fenster, das Chrome beim Start schon geoeffnet hat, zeigt bereits
  // die richtige Seite - dann keinen zweiten Tab aufmachen. Sonst bleibt
  // neben jeder Messung ein leeres Fenster stehen.
  for (let i = 0; i < 40; i++) {
    try {
      const da = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const schon = da.find((t) => t.type === "page" && t.webSocketDebuggerUrl
                               && t.url !== "about:blank");
      if (schon) return verbinden(schon);
    } catch { /* noch nicht da */ }
    await schlaf(250);
  }
  const a = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`,
    { method: "PUT" });
  return verbinden(await a.json());
}

/**
 * Einen Ausdruck in der Seite auswerten und auf sein Versprechen warten.
 * Ein Fehler in der Seite wird hier zu einem Fehler hier - sonst kaeme
 * ein stiller `undefined` zurueck und saehe aus wie ein Ergebnis.
 */
async function werten(seite, ausdruck, fristMs = 900_000) {
  const a = await seite.sende("Runtime.evaluate", {
    expression: ausdruck, awaitPromise: true, returnByValue: true,
    timeout: fristMs,
  });
  const e = a.result?.exceptionDetails;
  if (e) throw new Error(e.exception?.description ?? e.text ?? "Fehler in der Seite");
  return a.result?.result?.value;
}

/** Warten, bis das Spiel wirklich steht - nicht nur die Seite geladen ist. */
async function spielAbwarten(seite) {
  for (let i = 0; i < 80; i++) {
    await schlaf(250);
    const da = await werten(seite,
      `(() => { const g = globalThis.messhaken;
        if (!g) return false;
        const s = g.scene.getScene("probe");
        return !!(s && s.wolf && typeof s.botKampagne === "function"); })()`);
    if (da) return;
  }
  throw new Error("Das Spiel kam nicht hoch.");
}

/** Ein Auftrag auf einer Seite. Gibt das Ergebnis als reines Objekt zurueck. */
async function auftragFahren(seite, auftrag) {
  const quelle = `(async () => {
    const s = globalThis.messhaken.scene.getScene("probe");
    s.messungAnkuendigen(7);   // fester Zufall, Schleife schlaeft ab create()
    s.scene.restart();
    await new Promise(r => setTimeout(r, 700));
    const s2 = globalThis.messhaken.scene.getScene("probe");
    const a = ${JSON.stringify(auftrag)};
    const e = await s2.botKampagne(a.kampagne, "schnelllauf");
    // Den Bericht gleich mitnehmen: wo er haengenblieb, was er gelernt hat.
    // Sonst muesste das Fenster offen bleiben, nur um ihn abzufragen - und
    // dann stehen nach ein paar Laeufen Dutzende davon herum.
    try { e.bericht = s2.botBericht(); } catch { e.bericht = null; }
    return JSON.parse(JSON.stringify(e));
  })()`;
  return werten(seite, quelle);
}

async function main() {
  const { readFileSync, existsSync } = await import("node:fs");
  if (!existsSync(AUFTRAGSDATEI)) {
    console.error(`Keine Auftragsdatei: ${AUFTRAGSDATEI}`);
    process.exit(2);
  }
  const auftraege = JSON.parse(readFileSync(AUFTRAGSDATEI, "utf8"));
  console.log(`${auftraege.length} Auftraege auf ${ARBEITER} Arbeiter.\n`);

  const instanzen = [];
  const ergebnisse = [];
  /**
   * Beim Abbruch aufraeumen.
   *
   * Mit --offenlassen wartet das Programm auf genau diesen Abbruch. Ohne
   * Aufraeumen bleiben dann Chrome-Fenster und Profilordner liegen - nach
   * ein paar Laeufen sind das Dutzende, und niemand weiss mehr, welches
   * Fenster wozu gehoert.
   */
  const aufraeumen = () => {
    for (const inst of instanzen) {
      try { inst.kind.kill(); } catch { /* egal */ }
      try { rmSync(inst.profil, { recursive: true, force: true }); } catch { /* egal */ }
    }
    instanzen.length = 0;
  };
  for (const zeichen of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) {
    process.on(zeichen, () => { aufraeumen(); process.exit(0); });
  }
  process.on("exit", aufraeumen);
  let naechster = 0;
  const sichern = () => {
    try { writeFileSync(ERGEBNISDATEI, JSON.stringify(ergebnisse, null, 2)); }
    catch (f) { console.log(`Konnte ${ERGEBNISDATEI} nicht schreiben: ${f.message}`); }
  };

  try {
    for (let i = 0; i < ARBEITER; i++) {
      const port = ERSTER_PORT + i;
      process.stdout.write(`Arbeiter ${i + 1}: Chrome auf ${port} ... `);
      const inst = await chromeStarten(port, i);
      inst.seite = await seiteOeffnen(port, ADRESSE);
      await spielAbwarten(inst.seite);
      instanzen.push(inst);
      console.log("bereit");
    }
    console.log("");

    await Promise.all(instanzen.map(async (inst, i) => {
      for (;;) {
        const j = naechster++;
        if (j >= auftraege.length) return;
        const a = auftraege[j];
        const t0 = Date.now();
        console.log(`[${i + 1}] ${a.kampagne.name} ...`);
        try {
          const e = await auftragFahren(inst.seite, a);
          e.pane = `arbeiter-${i + 1}`;
          ergebnisse.push({ auftrag: a, ergebnis: e });
          sichern();
          console.log(`[${i + 1}] ${a.kampagne.name}: ${e.urteil} `
            + `(${e.geschafftGesamt}/${e.versucheGesamt}, `
            + `${((Date.now() - t0) / 1000).toFixed(0)} s, Takt ${e.takt}x)`);
        } catch (f) {
          console.log(`[${i + 1}] ${a.kampagne.name}: FEHLER - ${f.message}`);
          ergebnisse.push({ auftrag: a, fehler: String(f.message) });
          sichern();
        }
      }
    }));
  } finally {
    if (OFFEN_LASSEN) {
      console.log(`\n${ergebnisse.length} Ergebnisse in ${ERGEBNISDATEI}.`);
      console.log("Fenster bleiben offen (--offenlassen). "
        + "Zum Schliessen dieses Programm beenden.");
      await new Promise(() => {});
    }
    aufraeumen();
  }

  console.log(`\n=== ${ergebnisse.length} Ergebnisse ===`);
  process.stdout.write(JSON.stringify(ergebnisse, null, 2));
}

main().catch((f) => { console.error(f); process.exit(1); });
