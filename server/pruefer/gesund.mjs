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
 * Liegt sie unter os.tmpdir() (Vorgabe; im Container /tmp, das ohnehin
 * beschreibbar sein muss, weil Chromium dort arbeitet), oder wo
 * PRUEFER_GESUND_DATEI hinzeigt.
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
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const GESUND_HOECHSTENS_MS = 15 * 60_000;

export const gesundDatei = (e = process.env) => e.PRUEFER_GESUND_DATEI || join(tmpdir(), "fehntjer-woelfe-pruefer-gesund.json");

/** Schreibt den Stand; erst in eine Nebendatei, dann umbenannt - so liest die Pruefung nie eine halbe. */
export function gesundSchreiben(datei, stand) {
  const neu = `${datei}.${process.pid}.neu`;
  writeFileSync(neu, `${JSON.stringify(stand)}\n`);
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
