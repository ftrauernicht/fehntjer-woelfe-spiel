/**
 * EIN ENTWURF AUS DEM LEVELMAKER, wie er auf dem Geraet liegt (ADR 0094, Stufe 2).
 *
 * Ein Umschlag um den Bauplan: wem er gehoert, wann er zuletzt geaendert wurde
 * und ob das Ziel schon steht (ein Bauplan hat immer ein STADION; im Entwurf darf
 * es noch fehlen). Der Bauplan selbst geht beim Lesen durch den strengen Leser
 * (logik/bauplan.ts) - ein Entwurf ist nichts anderes als ein Level, das noch
 * nicht fertig ist, und soll spaeter ohne Umweg in den Markt.
 *
 * Jeder Entwurf liegt unter einem eigenen Schluessel (spiel/levelmaker-entwuerfe.ts).
 * Ist einer kaputt, meldet `entwurfLesen` das, und die anderen bleiben, wie sie sind.
 */
import { bauplanLesen, type Bauplan } from "./bauplan.ts";
import { bauAusBauplan, ROH_ART, type Bau, type Teil } from "./levelmaker.ts";

export const ENTWURF_ART = "fehntjer-woelfe-entwurf";
export const ENTWURF_VERSION = 1;
/** So viele Entwuerfe hat ein Profil hoechstens auf dem Geraet: elf Karten und "Neues Level" fuellen die Liste. */
export const ENTWUERFE_HOECHSTENS = 11;
/** Laenger darf der Text eines Entwurfs nicht sein (ein Bauplan hat hoechstens 512 KB, ein Levelmaker-Level weit weniger). */
const HOECHSTE_ZEICHEN = 600 * 1024;

export interface Entwurf {
  readonly art: typeof ENTWURF_ART;
  readonly version: typeof ENTWURF_VERSION;
  readonly id: string;
  readonly profil: string;
  /** Millisekunden seit 1970, nur zum Sortieren. */
  readonly geaendert: number;
  readonly ziel: boolean;
  readonly bauplan: Bauplan;
  /**
   * Welche Eintraege zusammen EIN Baustein sind (Kahn samt Graben, Dosen samt Pokal; logik/levelmaker-teile.ts).
   * Nur eine Erinnerung des Levelmakers fuer Radierer und erneutes Antippen: Gilt nur, wenn die Teile genau
   * den Bauplan ergeben, sonst wird jeder Eintrag ein Teil fuer sich. Das Level selbst ist immer der Bauplan.
   */
  readonly teile?: readonly Teil[];
}

export type EntwurfGelesen =
  | { readonly ok: true; readonly entwurf: Entwurf; readonly bau: Bau }
  | { readonly ok: false; readonly grund: string; readonly id?: string; readonly profil?: string };

const ID = /^[a-z0-9]{4,24}$/;

export function entwurfMachen(id: string, profil: string, geaendert: number, ziel: boolean, bauplan: Bauplan, teile?: readonly Teil[]): Entwurf {
  // Teile aus einem fremden Eintrag (ROH) kann niemand wieder lesen: dann lieber keine, der Bauplan reicht.
  const mit = teile?.length && !teile.some((t) => t.art === ROH_ART) ? { teile: teile.map(({ art, x, stufe, bis, name }) =>
    ({ art, x, stufe, ...(bis !== undefined ? { bis } : {}), ...(name !== undefined ? { name } : {}) })) } : {};
  return { art: ENTWURF_ART, version: ENTWURF_VERSION, id, profil, geaendert, ziel, bauplan, ...mit };
}

export const entwurfText = (e: Entwurf): string => JSON.stringify(e);

/** Liest einen Entwurf. Wirft nie; was nicht passt, ist kaputt - mit Grund fuer Entwickler. */
export function entwurfLesen(text: string | null): EntwurfGelesen {
  if (typeof text !== "string" || text.length > HOECHSTE_ZEICHEN) return { ok: false, grund: "kein Text oder zu lang" };
  let roh: unknown;
  try { roh = JSON.parse(text); } catch { return { ok: false, grund: "kein JSON" }; }
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return { ok: false, grund: "kein Objekt" };
  const o = roh as Record<string, unknown>;
  const id = typeof o["id"] === "string" && ID.test(o["id"]) ? o["id"] : undefined;
  const profil = typeof o["profil"] === "string" && o["profil"].length <= 64 ? o["profil"] : undefined;
  const nein = (grund: string): EntwurfGelesen => ({ ok: false, grund, ...(id ? { id } : {}), ...(profil !== undefined ? { profil } : {}) });
  if (o["art"] !== ENTWURF_ART) return nein("art passt nicht");
  if (o["version"] !== ENTWURF_VERSION) return nein(`version ${String(o["version"]).slice(0, 12)}`);
  if (!id) return nein("id fehlt");
  if (profil === undefined) return nein("profil fehlt");
  const geaendert = o["geaendert"];
  if (typeof geaendert !== "number" || !Number.isFinite(geaendert)) return nein("geaendert fehlt");
  if (typeof o["ziel"] !== "boolean") return nein("ziel fehlt");
  const r = bauplanLesen(o["bauplan"], { herkunft: "netz" });
  if (!r.ok) return nein(`bauplan: ${r.fehler.map((f) => f.wo).join("; ")}`);
  const bau = bauAusBauplan(r.bauplan, o["ziel"], o["teile"]);
  if (!bau) return nein("bauplan ist kein Levelmaker-Level");
  return { ok: true, entwurf: entwurfMachen(id, profil, geaendert, o["ziel"], r.bauplan, bau.teile), bau };
}
