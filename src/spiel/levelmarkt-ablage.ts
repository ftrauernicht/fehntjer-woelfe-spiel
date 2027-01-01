/**
 * DER MARKT AUF DEM GERAET (ADR 0094 Stufe 3, ADR 0099) - ob es ihn gibt, die Fragen an den
 * Dienst und die Favoriten, die offline spielbar bleiben.
 *
 *   marktDa      Der Bau hat ihn: Abgleich-Dienst und VITE_MARKT=an (wie die Bestenliste).
 *   marktAn      ... und Online ist eingeschaltet (ADR 0066). Nur dann fragt das Spiel das Netz.
 *   teilenErlaubt  Die Eltern lassen Einreichen zu ("Level im Markt teilen", zuerst an).
 *
 * FAVORITEN liegen je Profil und Level unter einem eigenen Schluessel, mit dem ganzen Bauplan:
 * So stehen sie ohne Netz unter "Spielen" und lassen sich spielen. Sie gehen nicht in den
 * Abgleich (zu gross); auf einem anderen Geraet holt der Markt sie beim naechsten Oeffnen vom
 * Dienst. Mit dem Profil gehen sie (spiel/profil-ablage.ts, profilLoeschen).
 *
 * Klein und ohne Phaser: Das Hauptmenue, die Levelauswahl und die Levelszene lesen hier mit;
 * die Szene des Markts selbst wird erst beim Oeffnen geladen.
 */
import { bauplanLesen, bauplanEintrag, BAUPLAN_LEVEL, type Bauplan } from "../logik/bauplan.js";
import type { Lauf } from "../logik/lauf.js";
import { laufzeitLevelSetzen, type LevelEintrag } from "../logik/level-liste.js";
import { levelName } from "../logik/levelnamen.js";
import { istMarktId, MARKT, type MarktKarte, type Meldegrund, type Reiter, type TypFilter } from "../logik/levelmarkt.js";
import { abgleichBald, anfrage, dienstDa, eingeschaltet, zugang, type Antwort } from "./abgleich-ablage.js";
import { einstellungen } from "./einstellungen.js";
import { aktiv, gespeichert } from "./profil-ablage.js";

export const marktDa = (): boolean => dienstDa() && import.meta.env.VITE_MARKT === "an";
export const marktAn = (): boolean => marktDa() && eingeschaltet();
export const teilenErlaubt = (): boolean => einstellungen().marktTeilen;

/** Wo die Favoriten liegen: dieser Schluessel, dann Profil, ":", Level. Steht gleich in profil-ablage.ts (Loeschen). */
export const FAVORIT_SCHLUESSEL = "fehntjer-woelfe:marktfavorit:";

const holen = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
const setzen = (k: string, v: string): boolean => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
const weg = (k: string): void => { try { localStorage.removeItem(k); } catch { /* gesperrt */ } };
function schluessel(): string[] {
  try { return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i) ?? "").filter((k) => k.startsWith(FAVORIT_SCHLUESSEL)); }
  catch { return []; }
}

// --- FAVORITEN AUF DEM GERAET -----------------------------------------------------------

export interface Favorit {
  readonly karte: MarktKarte;
  readonly bauplan: Bauplan;
  readonly zeit: number;
}

/** Ein gespeicherter Favorit, streng gelesen: Der Bauplan kam aus dem Netz. */
function favoritLesen(text: string | null): Favorit | null {
  if (!text) return null;
  try {
    const o = JSON.parse(text) as { karte?: MarktKarte; bauplan?: unknown; zeit?: unknown };
    if (!o.karte || !istMarktId(o.karte.id) || typeof o.zeit !== "number") return null;
    const b = bauplanLesen(o.bauplan, { herkunft: "netz" });
    return b.ok ? { karte: o.karte, bauplan: b.bauplan, zeit: o.zeit } : null;
  } catch { return null; }
}

/** Die Favoriten des aktiven Profils, der zuletzt markierte zuerst. Ohne gespeichertes Profil keine. */
export function favoriten(): Favorit[] {
  if (!gespeichert()) return [];
  const vorn = `${FAVORIT_SCHLUESSEL}${aktiv().id}:`;
  return schluessel().filter((k) => k.startsWith(vorn)).map((k) => favoritLesen(holen(k)))
    .filter((f): f is Favorit => f !== null).sort((a, b) => b.zeit - a.zeit || a.karte.id.localeCompare(b.karte.id));
}

export const istFavorit = (level: string): boolean => gespeichert() && holen(`${FAVORIT_SCHLUESSEL}${aktiv().id}:${level}`) !== null;

/** false: kein Platz auf dem Geraet. */
function favoritAblegen(karte: MarktKarte, bauplan: Bauplan, zeit = Date.now()): boolean {
  if (!gespeichert()) return false;
  return setzen(`${FAVORIT_SCHLUESSEL}${aktiv().id}:${karte.id}`, JSON.stringify({ karte: { ...karte, favorit: true }, bauplan, zeit }));
}
function favoritWeg(level: string): void { if (gespeichert()) weg(`${FAVORIT_SCHLUESSEL}${aktiv().id}:${level}`); }

/**
 * Der Favorit als Level fuer Auswahl und Levelszene: Er steht unter BAUPLAN_LEVEL, solange er
 * gespielt wird (wie das Probieren im Levelmaker), mit seinem Namen aus den Wortlisten.
 */
export function marktLevelSetzen(bauplan: Bauplan): LevelEintrag {
  const n = bauplan.kopf.name;
  const e = bauplanEintrag(bauplan, undefined, n ? levelName(n[0], n[1]) : "Level aus dem Markt");
  laufzeitLevelSetzen(e);
  return e;
}
export { BAUPLAN_LEVEL };

// --- FRAGEN AN DEN DIENST -----------------------------------------------------------------

/**
 * Eine Frage im Namen des aktiven Profils. Kennt der Dienst das Profil noch nicht (es war noch
 * nie im Abgleich), gleicht es erst ab und fragt dann noch einmal.
 */
async function fragen(weg: string, koerper: Record<string, unknown>, mitProfil: boolean): Promise<Antwort> {
  if (!marktAn()) return { status: 0, daten: {} };
  if (!mitProfil || !gespeichert()) return anfrage(weg, "POST", koerper);
  const id = aktiv().id;
  let z = zugang(id);
  if (!z) { await abgleichBald(id); z = zugang(id); }
  if (!z) return { status: 0, daten: {} };
  let r = await anfrage(weg, "POST", { ...koerper, ...z });
  if (r.status === 404 && r.daten.fehler === "Profil unbekannt") {
    await abgleichBald(id);
    r = await anfrage(weg, "POST", { ...koerper, ...z });
  }
  return r;
}

export interface Seite { readonly karten: MarktKarte[]; readonly mehr: boolean }

/** Eine Seite der Liste. null: kein Netz, Online aus oder der Dienst sagt nein. */
export async function listeHolen(reiter: Reiter, typ: TypFilter, seite: number): Promise<Seite | null> {
  const r = await fragen("/markt/liste", { reiter, typ, seite }, gespeichert());
  if (r.status !== 200 || !Array.isArray(r.daten.karten)) return null;
  return { karten: r.daten.karten as MarktKarte[], mehr: r.daten.mehr === true };
}

/** Ein Level mit Bauplan. Ein Favorit wird dabei aufgefrischt (Name und Stimmen). */
export async function levelHolen(level: string): Promise<{ karte: MarktKarte; bauplan: Bauplan } | null> {
  const r = await fragen("/markt/level", { level }, gespeichert());
  if (r.status !== 200 || !r.daten.karte) return null;
  const b = bauplanLesen(r.daten.bauplan, { herkunft: "netz" });
  if (!b.ok) return null;
  const karte = r.daten.karte as MarktKarte;
  const alt = istFavorit(level) ? favoriten().find((f) => f.karte.id === level) : undefined;
  if (alt) favoritAblegen(karte, b.bauplan, alt.zeit);
  return { karte, bauplan: b.bauplan };
}

export type EinreichAntwort = { ok: true; level: string; miterbauer: boolean } | { ok: false; grund: "netz" | "heute" | "voll" | "nein" | "aus" | "ruht" };

/**
 * Ein durchgespieltes Level einreichen. Der Lauf beweist, dass es zu schaffen ist. `zusage`: Zu zweit
 * gebaut (ADR 0102), der andere hat fuer genau diesen Bauplan zugesagt; dann stehen beide Namen dran.
 */
export async function einreichen(bauplan: Bauplan, lauf: Lauf, merkmale: readonly number[], zusage?: string): Promise<EinreichAntwort> {
  if (!teilenErlaubt()) return { ok: false, grund: "aus" };
  const r = await fragen("/markt/einreichen", { bauplan, lauf, merkmale, ...(zusage ? { zusage } : {}) }, true);
  if (r.status === 200 && typeof r.daten.level === "string") return { ok: true, level: r.daten.level, miterbauer: r.daten.miterbauer === true };
  if (r.status === 429) return { ok: false, grund: "heute" };
  if (r.status === 409) return { ok: false, grund: "voll" };
  if (r.status === 400) return { ok: false, grund: "nein" };
  // Der Betreiber hat das Profil im Markt gesperrt (ADR 0101): ohne Grund, ohne Hinweis darauf.
  if (r.status === 403 && r.daten.fehler === "Einreichen ruht") return { ok: false, grund: "ruht" };
  return { ok: false, grund: "netz" };
}

/**
 * ZU ZWEIT GEBAUT (ADR 0102): Darf mein Name mit an dieses Level? Fragt nur, wenn die Eltern hier
 * das Teilen im Markt erlauben und Online an ist. Der Dienst gibt eine Kennung (32 Hex-Zeichen), die
 * nur fuer diese Pruefsumme und dieses Profil gilt; sie reist ueber den Treff zum Halter. null: nein.
 */
export async function zusageHolen(pruefsumme: string): Promise<string | null> {
  if (!teilenErlaubt() || !marktAn() || !gespeichert()) return null;
  const r = await fragen("/markt/zusage", { pruefsumme }, true);
  return r.status === 200 && typeof r.daten.zusage === "string" && /^[0-9a-f]{32}$/.test(r.daten.zusage) ? r.daten.zusage : null;
}

/** 1 bis 5 Fussbaelle. null: hat nicht geklappt. */
export async function bewerten(level: string, fussbaelle: number): Promise<{ summe: number; stimmen: number } | null> {
  const r = await fragen("/markt/bewerten", { level, fussbaelle }, true);
  return r.status === 200 ? { summe: Number(r.daten.summe), stimmen: Number(r.daten.stimmen) } : null;
}

export async function melden(level: string, grund: Meldegrund): Promise<boolean> {
  return (await fragen("/markt/melden", { level, grund }, true)).status === 200;
}

/**
 * Herz an oder aus. Ein Favorit kommt mit Bauplan aufs Geraet (offline spielbar), auch wenn der
 * Dienst gerade nicht antwortet; der naechste Abgleich der Favoriten traegt ihn dort nach.
 */
export async function favoritSetzen(karte: MarktKarte, bauplan: Bauplan, an: boolean): Promise<"ok" | "voll" | "platz"> {
  if (an) {
    if (favoriten().length >= MARKT.favoritenHoechstens) return "voll";
    if (!favoritAblegen(karte, bauplan)) return "platz";
  } else favoritWeg(karte.id);
  const r = await fragen("/markt/favorit", { level: karte.id, an }, true);
  if (an && r.status === 409) { favoritWeg(karte.id); return "voll"; }
  return "ok";
}

/**
 * Die Favoriten mit dem Dienst abgleichen: Was dort markiert ist und hier fehlt, kommt mit
 * Bauplan aufs Geraet; was hier liegt und im Markt nicht mehr offen ist, bleibt spielbar,
 * bis das Kind das Herz abnimmt (es hat es sich ausgesucht). Hier markierte, die der Dienst
 * nicht kennt, meldet es nach.
 */
export async function favoritenAbgleichen(): Promise<void> {
  if (!marktAn() || !gespeichert()) return;
  const r = await fragen("/markt/favoriten", {}, true);
  if (r.status !== 200 || !Array.isArray(r.daten.karten)) return;
  const dort = new Set((r.daten.karten as MarktKarte[]).map((k) => k.id));
  const hier = favoriten();
  for (const k of r.daten.karten as MarktKarte[]) {
    if (hier.some((f) => f.karte.id === k.id) || hier.length >= MARKT.favoritenHoechstens) continue;
    const l = await fragen("/markt/level", { level: k.id }, true);
    const b = l.status === 200 ? bauplanLesen(l.daten.bauplan, { herkunft: "netz" }) : null;
    if (b?.ok) favoritAblegen(k, b.bauplan);
  }
  for (const f of hier) if (!dort.has(f.karte.id)) void fragen("/markt/favorit", { level: f.karte.id, an: true }, true);
}

export async function zurueckziehen(level: string): Promise<boolean> {
  const r = await fragen("/markt/zurueckziehen", { level }, true);
  if (r.status === 200) favoritWeg(level);
  return r.status === 200;
}
