#!/usr/bin/env node
/**
 * Schreibt fort, was der Bot ueber ein Level herausgefunden hat.
 *
 * Pro Level eine Datei unter probe/. Jede Kampagne und jeder Durchlauf
 * kommt mit Datum dazu, nichts wird ueberschrieben - damit man sieht, ob
 * eine Stelle nach einer Aenderung leichter oder schwerer geworden ist.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const [, , level, was] = process.argv;
if (!level || !["stelle", "durchlauf", "lesen"].includes(was ?? "")) {
  console.error("Aufruf: bot-gedaechtnis.mjs <level> stelle|durchlauf|lesen");
  process.exit(2);
}
// Der Levelname wird zum Dateinamen unter probe/ - nur Kleinbuchstaben, Ziffern und Strich.
if (!/^[a-z0-9-]+$/.test(level)) {
  console.error(`Levelname "${level.replace(/[^\x20-\x7e]/g, "?")}": nur a-z, 0-9 und -`);
  process.exit(2);
}

const ordner = "probe";
mkdirSync(ordner, { recursive: true });
const pfad = join(ordner, `${level}.json`);
const heute = new Date().toISOString().slice(0, 10);

const leer = { level, stand: heute, stellen: {}, durchlaeufe: [] };
/** Direkt lesen statt vorher nachsehen: Nur "gibt es nicht" heisst leer anfangen. */
function gedaechtnisLesen() {
  try { return JSON.parse(readFileSync(pfad, "utf8")); }
  catch (f) { if (f.code === "ENOENT") return leer; throw f; }
}
const g = gedaechtnisLesen();

/** Aus einem Namen wird ein Schluessel, der sich tippen laesst. */
const schluessel = (n) => String(n).toLowerCase()
  .replace(/[äöüß]/g, (c) => ({ "ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss" })[c])
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

if (was === "lesen") {
  const stellen = Object.values(g.stellen ?? {});
  if (!stellen.length) { console.log("Noch nichts geprueft."); process.exit(0); }
  console.log(`\n=== ${g.level} - ${stellen.length} gepruefte Stellen ===\n`);
  for (const s of stellen.sort((a, b) => a.von - b.von)) {
    const f = s.fenster ? `${s.fenster.von}-${s.fenster.bis} s` : "keines";
    console.log(`Kachel ${s.von}-${s.bis}  ${s.name}`);
    console.log(`  Quote ${(s.quote * 100).toFixed(0)} %  ·  Fenster ${f}`);
    console.log(`  ${s.urteil}`);
    if (s.kostenBeiFehler)
      console.log(`  Ein Fehlschlag kostet ${s.kostenBeiFehler.verloreneKacheln} Kacheln.`);
    if (s.verlauf?.length > 1)
      console.log(`  Verlauf: ${s.verlauf.map((v) => `${v.stand} ${(v.quote * 100).toFixed(0)}%`).join(" -> ")}`);
    console.log("");
  }
  for (const d of (g.durchlaeufe ?? []).slice(-3)) {
    console.log(`Durchlauf ${d.stand}: bis Kachel ${d.weitestens} in ${d.dauer} s, `
      + `${d.tode?.length ?? 0} Tode, ${d.treffer?.length ?? 0} Treffer`);
  }
  process.exit(0);
}

const eingabe = JSON.parse(readFileSync(0, "utf8"));

if (was === "stelle") {
  const k = schluessel(eingabe.name);
  const alt = g.stellen[k];

  /**
   * ZUSAMMENFUEHREN, NICHT ERSETZEN.
   *
   * Messen mehrere Panes dieselbe Stelle, muessen ihre Versuche sich
   * ADDIEREN - sonst zaehlt nur, wer zuletzt geschrieben hat, und aus
   * vier mal zwoelf Versuchen werden zwoelf. Zusammengefuehrt wird nur
   * innerhalb eines Tages: Nach einer Aenderung am Level ist die alte
   * Messung kein Teil derselben Stichprobe mehr.
   */
  const selberTag = alt?.zuletzt === heute;
  const reihenZusammen = (a = [], b = []) => {
    const karte = new Map();
    for (const r of [...a, ...b]) {
      const s = `${r.haltedauer}|${r.absprungVor}`;
      const v = karte.get(s);
      if (v) { v.versuche += r.versuche; v.geschafft += r.geschafft; }
      else karte.set(s, { ...r });
    }
    return [...karte.values()].map((r) => ({ ...r,
      quote: +(r.geschafft / r.versuche).toFixed(2) }))
      .sort((x, y) => x.haltedauer - y.haltedauer);
  };
  const reihen = selberTag ? reihenZusammen(alt.reihen, eingabe.reihen)
                           : eingabe.reihen;
  const versuche = reihen.reduce((n, r) => n + r.versuche, 0);
  const geschafft = reihen.reduce((n, r) => n + r.geschafft, 0);
  const gut = reihen.filter((r) => r.quote >= 0.5).map((r) => r.haltedauer)
    .sort((x, y) => x - y);

  g.stellen[k] = {
    name: eingabe.name,
    von: eingabe.stelle?.von, bis: eingabe.stelle?.bis,
    versuche, geschafft, quote: +(geschafft / versuche).toFixed(2),
    fenster: gut.length ? { von: gut[0], bis: gut[gut.length - 1] } : null,
    urteil: eingabe.urteil, reihen,
    kostenBeiFehler: eingabe.kostenBeiFehler ?? alt?.kostenBeiFehler,
    zuletzt: heute,
    verlauf: [...(alt?.verlauf ?? []), { stand: heute, quote: eingabe.quote,
      fenster: eingabe.fenster, pane: eingabe.pane ?? null }],
  };
  console.log(`${eingabe.name}: ${eingabe.urteil}`);
} else {
  g.durchlaeufe.push({ stand: heute, ...eingabe });
  if (g.durchlaeufe.length > 30) g.durchlaeufe = g.durchlaeufe.slice(-30);
  console.log(`Durchlauf notiert: bis Kachel ${eingabe.weitestens}.`);
}

g.stand = heute;
writeFileSync(pfad, JSON.stringify(g, null, 2) + "\n");
console.log(`-> ${pfad}`);
