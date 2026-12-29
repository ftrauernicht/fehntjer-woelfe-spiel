#!/usr/bin/env node
/**
 * DIE GESUNDHEITSAUSKUNFT DES PRUEF-ARBEITERS (ADR 0080).
 *
 * Der Arbeiter nimmt keine Verbindungen an; von aussen sieht man ihm nicht
 * an, ob er Laeufe pruefen kann. Darum schreibt er nach jedem Selbsttest und
 * jedem gelungenen Nachspielen eine kleine Datei:
 *
 *   { "gesund": true, "zeit": <ms, letzter Erfolg>, "geprueft": <ms, letzter Versuch>,
 *     "fehler": "<warum nicht, wenn nicht>" }
 *
 * Sie liegt, wo PRUEFER_GESUND_DATEI hinzeigt, sonst in einem eigenen Ordner
 * unter os.tmpdir() (im Container /tmp, das ohnehin beschreibbar sein muss,
 * weil Chromium dort arbeitet): fehntjer-woelfe-pruefer/gesund.json. Der Ordner
 * wird mit Modus 0700 angelegt; gehoert er einem anderen Nutzer oder duerfen
 * andere hineinschreiben, verweigert der Arbeiter das Schreiben, statt einer
 * fremden Datei oder einem untergeschobenen Verweis zu folgen. Die Datei selbst
 * entsteht mit 0600 und exklusiv (nie ueber eine schon liegende Datei).
 *
 * Als Programm ist das hier die Pruefung fuer Docker (HEALTHCHECK im
 * deploy/pruefer.Dockerfile) oder eine Ueberwachung:
 *
 *   node server/pruefer/gesund.mjs     Exitcode 0: gesund, 1: nicht; eine Zeile, warum
 *
 * Gesund heisst: der letzte Versuch hat geklappt UND der letzte Erfolg ist
 * juenger als PRUEFER_GESUND_HOECHSTENS_MS (Vorgabe 15 Minuten). Der Arbeiter
 * prueft sich auch ohne Laeufe alle paar Minuten selbst; eine alte Datei
 * heisst also, dass er haengt oder nicht mehr laeuft.
 */
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const GESUND_HOECHSTENS_MS = 15 * 60_000;

export const gesundDatei = (e = process.env) => e.PRUEFER_GESUND_DATEI || join(tmpdir(), "fehntjer-woelfe-pruefer", "gesund.json");

/**
 * Legt den Ordner an (0700) und prueft, dass nur dieser Nutzer hineinschreiben
 * kann. Unter Windows liegt der Temp-Ordner ohnehin im eigenen Profil; dort
 * sagen uid und Modus nichts.
 */
function ordnerSichern(ordner) {
  mkdirSync(ordner, { recursive: true, mode: 0o700 });
  if (process.platform === "win32") return;
  const s = statSync(ordner);
  if (!s.isDirectory()) throw new Error(`${ordner} ist kein Ordner`);
  if (s.uid !== process.getuid()) throw new Error(`${ordner} gehoert einem anderen Nutzer (uid ${s.uid})`);
  if (s.mode & 0o022) throw new Error(`in ${ordner} duerfen auch andere schreiben (Modus ${(s.mode & 0o777).toString(8)})`);
}

/** Schreibt den Stand; erst in eine Nebendatei, dann umbenannt - so liest die Pruefung nie eine halbe. */
export function gesundSchreiben(datei, stand) {
  ordnerSichern(dirname(datei));
  const neu = `${datei}.${process.pid}.neu`;
  rmSync(neu, { force: true }); // Rest eines abgebrochenen Schreibens; "wx" wuerde sonst scheitern
  writeFileSync(neu, `${JSON.stringify(stand)}\n`, { flag: "wx", mode: 0o600 });
  renameSync(neu, datei);
}

/** { ok, text, stand }: `text` ist die Zeile fuer die Pruefung. */
export function gesundLesen(datei, { jetzt = Date.now(), hoechstensMs = GESUND_HOECHSTENS_MS } = {}) {
  let stand;
  try { stand = JSON.parse(readFileSync(datei, "utf8")); }
  catch { return { ok: false, text: `keine Auskunft (${datei} fehlt oder ist unlesbar) - der Arbeiter laeuft noch nicht oder kann nicht schreiben`, stand: null }; }
  const alter = Math.round((jetzt - Number(stand?.zeit ?? 0)) / 1000);
  if (stand?.gesund !== true) return { ok: false, text: `ungesund: ${stand?.fehler ?? "unbekannt"} (letzter Erfolg vor ${alter} s)`, stand };
  if (jetzt - stand.zeit > hoechstensMs) return { ok: false, text: `zu still: letzter Erfolg vor ${alter} s`, stand };
  return { ok: true, text: `gesund (letzter Erfolg vor ${alter} s)`, stand };
}

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) {
  const r = gesundLesen(gesundDatei(), { hoechstensMs: Number(process.env.PRUEFER_GESUND_HOECHSTENS_MS || GESUND_HOECHSTENS_MS) });
  console.log(`Pruef-Arbeiter ${r.text}`);
  process.exit(r.ok ? 0 : 1);
}
