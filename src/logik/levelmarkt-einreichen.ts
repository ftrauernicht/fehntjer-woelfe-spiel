/**
 * WAS BEIM EINREICHEN IN DEN MARKT GEPRUEFT WIRD (ADR 0099) - ohne Phaser, fuer Dienst,
 * Pruefseite und Levelmaker gleich.
 *
 * Drei Stufen, und jede kennt nur, was sie wissen kann:
 *
 *   1. einreichungPruefen (Dienst, sofort): Der Bauplan besteht den strengen Leser
 *      (Herkunft "netz": Groesse 250/350/450, Name aus den Wortlisten), hat mindestens
 *      drei Baelle; der Lauf hat die Form, gehoert zu genau diesem Bauplan (Pruefsumme)
 *      und hat die richtige Spielerzahl (allein 1, zu zweit 2); die Merkmale kommen aus
 *      der Wortliste. Die Masse der Kulissenteile kennt der Dienst nicht.
 *   2. marktRegelGruende (Pruefseite, mit den Teilen aus dem Atlas): die Regeln des
 *      Levelmakers (bauregeln.ts, `marktRegeln`). Rot ist nur, was die Regel als "regel"
 *      fuehrt; Hinweise halten nichts an.
 *   3. marktUrteil (Pruefseite): Der Lauf des Erbauers, Bild fuer Bild nachgespielt,
 *      geht genau im letzten Bild durchs Tor (`urteilen` wie in der Bestenliste).
 *
 * Kein Bot (Entscheidung des Betreibers): Dass ein Level schaffbar ist, beweist der
 * Erbauer selbst, und der Pruefer beweist, dass der Lauf echt ist.
 */
import type { Teile } from "./auflage.ts";
import { BAUPLAN_LEVEL, bauplanLesen, type Bauplan, type BauplanFehler } from "./bauplan.ts";
import { marktRegeln, MINDEST_BAELLE } from "./bauregeln.ts";
import { laufPruefen, urteilen, type LaufDaten, type Nachgespielt, type Rang } from "./lauf.ts";
import { merkmalErlaubt, MERKMALE_HOECHSTENS } from "./levelnamen.ts";

export type EinreichFehler =
  | "bauplan"      // liest sich nicht (Gruende dabei)
  | "baelle"       // weniger als drei Baelle
  | "lauf"         // keine Form, falsches Level oder falsche Pruefsumme
  | "spieler"      // allein mit zwei Spielern, zu zweit mit einem
  | "merkmale";    // nicht aus der Liste, doppelt oder zu viele

export type Einreichung =
  | { readonly ok: true; readonly bauplan: Bauplan; readonly pruefsumme: string; readonly lauf: LaufDaten; readonly merkmale: readonly number[] }
  | { readonly ok: false; readonly fehler: EinreichFehler; readonly gruende?: readonly BauplanFehler[] };

/** Die Merkmale: bis zu drei verschiedene Nummern aus der Wortliste, aufsteigend. null, wenn nicht. */
export function merkmaleLesen(roh: unknown): number[] | null {
  if (roh === undefined) return [];
  if (!Array.isArray(roh) || roh.length > MERKMALE_HOECHSTENS) return null;
  if (!roh.every((n) => typeof n === "number" && merkmalErlaubt(n))) return null;
  const aus = [...new Set(roh as number[])].sort((a, b) => a - b);
  return aus.length === roh.length ? aus : null;
}

/** Stufe 1: was der Dienst sofort pruefen kann. Wirft nie. */
export function einreichungPruefen(roh: { bauplan?: unknown; lauf?: unknown; merkmale?: unknown }): Einreichung {
  const b = bauplanLesen(roh.bauplan, { herkunft: "netz" });
  if (!b.ok) return { ok: false, fehler: "bauplan", gruende: b.fehler };
  if (b.bauplan.level.BAELLE.length < MINDEST_BAELLE) return { ok: false, fehler: "baelle" };
  const l = laufPruefen(roh.lauf, { name: BAUPLAN_LEVEL, daten: b.bauplan.level });
  if (!l.ok) return { ok: false, fehler: l.fehler === "spieler" ? "spieler" : "lauf" };
  if (l.daten.lauf.levelPruefsumme !== b.pruefsumme) return { ok: false, fehler: "lauf" };
  if (l.daten.lauf.spieler !== (b.bauplan.kopf.typ === "zuzweit" ? 2 : 1)) return { ok: false, fehler: "spieler" };
  const merkmale = merkmaleLesen(roh.merkmale);
  if (!merkmale) return { ok: false, fehler: "merkmale" };
  return { ok: true, bauplan: b.bauplan, pruefsumme: b.pruefsumme, lauf: l.daten, merkmale };
}

/** Stufe 2: die roten Regeln des Levelmakers, als Texte fuer Entwickler. Leer heisst: alles gut. */
export function marktRegelGruende(b: Bauplan, teile: Teile): string[] {
  return marktRegeln(b, teile).filter((r) => !r.ok && r.stufe === "regel").map((r) => r.text);
}

export type MarktUrteil =
  | { readonly ok: true; readonly rang: Rang; readonly baelle: number; readonly zeitMs: number }
  | { readonly ok: false; readonly grund: "leveldaten" | "nicht-geschafft" | "laenge" | "regeln" | "bauplan" };

/** Stufe 3: Gilt der Lauf in diesem Level, und halten die Regeln? Dieselbe Rechnung wie die Bestenliste. */
export function marktUrteil(d: LaufDaten, n: Nachgespielt, regelGruende: readonly string[]): MarktUrteil {
  const u = urteilen(d, n);
  if (!u.eingetragen) return { ok: false, grund: u.grund };
  if (regelGruende.length) return { ok: false, grund: "regeln" };
  return { ok: true, rang: u.rang, baelle: u.baelle, zeitMs: u.zeitMs };
}
