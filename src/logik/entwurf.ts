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
import { bauplanLesen, BAUPLAN_LEVEL, bauplanPruefsumme, type Bauplan } from "./bauplan.ts";
import { laufPruefen, type Lauf } from "./lauf.ts";
import { istMarktId } from "./levelmarkt.ts";
import { bauAusBauplan, ROH_ART, type Bau, type Teil } from "./levelmaker.ts";

export const ENTWURF_ART = "fehntjer-woelfe-entwurf";
export const ENTWURF_VERSION = 1;
/** So viele Entwuerfe hat ein Profil hoechstens auf dem Geraet: elf Karten und "Neues Level" fuellen die Liste. */
export const ENTWUERFE_HOECHSTENS = 11;
/**
 * So lang darf der mitgemerkte Lauf sein (ADR 0098). Eine Tastenmaske je Bild: Zehn Minuten zu zweit
 * sind keine 100 KB. Ein laengerer Lauf wird nicht gemerkt, dann geht Einreichen nicht.
 */
export const LAUF_IM_ENTWURF_HOECHSTENS = 400 * 1024;
/** Laenger darf der Text eines Entwurfs nicht sein (ein Bauplan hat hoechstens 512 KB, ein Levelmaker-Level weit weniger; dazu der Lauf). */
const HOECHSTE_ZEICHEN = 600 * 1024 + LAUF_IM_ENTWURF_HOECHSTENS;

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
  /**
   * DURCHGESPIELT (ADR 0098): der Lauf, mit dem der Erbauer dieses Level von vorn bis ins Ziel
   * geschafft hat, und die Pruefsumme, zu der er gehoert. Aendert sich das Level, passt die
   * Summe nicht mehr, und Einreichen geht erst nach dem naechsten Durchspielen.
   */
  readonly durchgespielt?: { readonly pruefsumme: string; readonly lauf: Lauf };
  /** Eingereicht als dieses Markt-Level, mit dieser Pruefsumme. */
  readonly eingereicht?: { readonly id: string; readonly pruefsumme: string };
}

export type EntwurfGelesen =
  | { readonly ok: true; readonly entwurf: Entwurf; readonly bau: Bau }
  | { readonly ok: false; readonly grund: string; readonly id?: string; readonly profil?: string };

const ID = /^[a-z0-9]{4,24}$/;

export function entwurfMachen(id: string, profil: string, geaendert: number, ziel: boolean, bauplan: Bauplan, teile?: readonly Teil[],
                              markt: Pick<Entwurf, "durchgespielt" | "eingereicht"> = {}): Entwurf {
  // Teile aus einem fremden Eintrag (ROH) kann niemand wieder lesen: dann lieber keine, der Bauplan reicht.
  const mit = teile?.length && !teile.some((t) => t.art === ROH_ART) ? { teile: teile.map(({ art, x, stufe, bis, name }) =>
    ({ art, x, stufe, ...(bis !== undefined ? { bis } : {}), ...(name !== undefined ? { name } : {}) })) } : {};
  return { art: ENTWURF_ART, version: ENTWURF_VERSION, id, profil, geaendert, ziel, bauplan, ...mit,
           ...(markt.durchgespielt ? { durchgespielt: markt.durchgespielt } : {}), ...(markt.eingereicht ? { eingereicht: markt.eingereicht } : {}) };
}

/** Gehoert der gemerkte Lauf noch zu diesem Bauplan? Dann darf eingereicht werden (sonst erst wieder durchspielen). */
export const durchgespieltPasst = (e: Pick<Entwurf, "durchgespielt" | "bauplan">): boolean =>
  !!e.durchgespielt && e.durchgespielt.pruefsumme === bauplanPruefsumme(e.bauplan);

/** Ist genau dieser Stand schon eingereicht? */
export const schonEingereicht = (e: Pick<Entwurf, "eingereicht" | "bauplan">): boolean =>
  !!e.eingereicht && e.eingereicht.pruefsumme === bauplanPruefsumme(e.bauplan);

/** Was vom Markt am Entwurf haengt, nachsichtig gelesen: Kaputtes faellt weg, der Entwurf bleibt. */
function marktTeileLesen(o: Record<string, unknown>, b: Bauplan): Pick<Entwurf, "durchgespielt" | "eingereicht"> {
  const aus: { durchgespielt?: Entwurf["durchgespielt"]; eingereicht?: Entwurf["eingereicht"] } = {};
  const d = o["durchgespielt"] as { pruefsumme?: unknown; lauf?: unknown } | undefined;
  if (d && typeof d === "object" && typeof d.pruefsumme === "string") {
    const l = laufPruefen(d.lauf, { name: BAUPLAN_LEVEL, daten: b.level });
    if (l.ok && l.daten.lauf.levelPruefsumme === d.pruefsumme) aus.durchgespielt = { pruefsumme: d.pruefsumme, lauf: l.daten.lauf };
  }
  const e = o["eingereicht"] as { id?: unknown; pruefsumme?: unknown } | undefined;
  if (e && typeof e === "object" && istMarktId(e.id) && typeof e.pruefsumme === "string") aus.eingereicht = { id: e.id, pruefsumme: e.pruefsumme };
  return aus;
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
  return { ok: true, entwurf: entwurfMachen(id, profil, geaendert, o["ziel"], r.bauplan, bau.teile, marktTeileLesen(o, r.bauplan)), bau };
}
