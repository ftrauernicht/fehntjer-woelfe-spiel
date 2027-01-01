/**
 * DIE LAEUFE FUER DIE BESTENLISTE AUF DEM GERAET (ADR 0060). Ohne Phaser.
 *
 * Ein geschaffter Lauf (spiel/laufbuch.ts) wird hier abgelegt - auch ohne Netz
 * und auch, solange der Schalter noch aus ist. Eingereicht wird, sobald alle
 * Riegel offen sind:
 *
 *   1. der Bau kennt einen Dienst (VITE_ABGLEICH_DIENST) und die Bestenliste
 *      (VITE_BESTENLISTE=an), und es ist kein Direktstart mit `?level=`;
 *   2. "Online" ist hinter der Elternschranke an (ADR 0066);
 *   3. der Dienst kennt das Profil schon (ein Abgleich hat geklappt).
 *
 * Je Profil, Level und Kategorie liegt hoechstens EIN noch nicht eingereichter
 * Lauf hier: der beste nach den Angaben des Geraets. Ein schlechterer als der
 * schon eingetragene wird gar nicht erst aufgehoben. Die Werte des Geraets
 * entscheiden, was aufgehoben wird, und stehen bis zur Pruefung vorlaeufig in
 * der Liste (ADR 0080) - was danach drin steht, rechnet der Dienst beim
 * Nachspielen selbst.
 *
 * Abgelegt wird in IndexedDB, nicht im localStorage: Ein Lauf ist einige
 * hundert Kilobyte gross (Tasten und Bildlaengen), und der localStorage teilt
 * sich wenige Megabyte mit Profilen und Erfolgen. Geht IndexedDB nicht
 * (privates Fenster mancher Browser), bleibt die Bestenliste eben leer - das
 * Spiel merkt davon nichts.
 */
import { besser, type LaufStatus } from "../logik/bestenliste.js";
import { kategorieVon, type Kategorie, type Lauf, type Rang } from "../logik/lauf.js";
import { abgleichBald, anfrage, dienstDa, eingeschaltet, zugang } from "./abgleich-ablage.js";
import { profile } from "./profil-ablage.js";

/** Gibt es die Bestenliste in diesem Bau und diesem Start? Sonst kein Menuepunkt, kein Mitschreiben. */
export const bestenlisteDa = (): boolean => dienstDa() && import.meta.env.VITE_BESTENLISTE === "an";
/** Und ist sie auf diesem Geraet eingeschaltet? Das macht der Schalter "Online", wie das Weiterspielen (ADR 0066). */
export const listeAn = (): boolean => bestenlisteDa() && eingeschaltet();

export interface Werte { readonly rang: Rang; readonly baelle: number; readonly zeitMs: number }

/** Was das Geraet je Profil, Level und Kategorie weiss. */
export interface LaufEintrag {
  readonly schluessel: string;
  readonly profil: string;
  readonly level: string;
  readonly kategorie: Kategorie;
  /** Der beste noch nicht eingereichte Lauf, sonst null. */
  readonly offen: Lauf | null;
  /** Nummer des zuletzt eingereichten Laufs beim Dienst. */
  readonly nr: number | null;
  /** Was mit dem eingereichten Lauf ist. "lokal": noch keiner eingereicht. */
  readonly status: LaufStatus;
  readonly grund?: string;
  /** Vom Dienst nachgespielt (eingetragen oder ueberholt). */
  readonly werte?: Werte;
  readonly platz?: number;
  /**
   * Zu zweit (ADR 0086): Welcher Wolf dieses Profil im offenen Lauf war, und ob der
   * andere ohne Profil spielte. Der Dienst fuehrt die Einreichungen beider Profile
   * zu einem Eintrag "Name & Name" zusammen.
   */
  readonly rolle?: Rolle;
  /**
   * Was der Wolf dieses Profils im offenen Lauf trug, als Kennungen der Artikel (ADR 0100).
   * Geht neben dem Lauf mit in die Bestenliste; der Lauf selbst kennt ihn nicht.
   */
  readonly look?: readonly string[];
}

/** Zu zweit: Spieler 1 oder 2, und ob der andere ein Gast ohne Profil war. */
export interface Rolle { readonly spieler: 1 | 2; readonly gast?: true }

const DB_NAME = "fehntjer-woelfe-laeufe", SPEICHER = "laeufe";
let dbVersprechen: Promise<IDBDatabase | null> | null = null;

function oeffnen(): Promise<IDBDatabase | null> {
  return dbVersprechen ??= new Promise((fertig) => {
    try {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => { r.result.createObjectStore(SPEICHER, { keyPath: "schluessel" }); };
      r.onsuccess = () => fertig(r.result);
      r.onerror = () => fertig(null);
      r.onblocked = () => fertig(null);
    } catch { fertig(null); }
  });
}

async function tun<T>(modus: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  const db = await oeffnen();
  if (!db) return null;
  return new Promise((fertig) => {
    try {
      const r = f(db.transaction(SPEICHER, modus).objectStore(SPEICHER));
      r.onsuccess = () => fertig(r.result);
      r.onerror = () => fertig(null);
    } catch { fertig(null); }
  });
}

const schluesselVon = (profil: string, level: string, kategorie: Kategorie) => `${profil}|${level}|${kategorie}`;
const alle = async (): Promise<LaufEintrag[]> => (await tun("readonly", (s) => s.getAll() as IDBRequest<LaufEintrag[]>)) ?? [];
const schreiben = (e: LaufEintrag) => tun("readwrite", (s) => s.put(e));
const holen = async (k: string): Promise<LaufEintrag | null> =>
  (await tun("readonly", (s) => s.get(k) as IDBRequest<LaufEintrag | undefined>)) ?? null;

/** Alles, was ein Profil auf diesem Geraet hat - Profile, die es nicht mehr gibt, fallen dabei weg. */
export async function eintraege(profil: string): Promise<LaufEintrag[]> {
  const bekannt = new Set(profile().liste.map((p) => p.id));
  const l = await alle();
  for (const e of l) if (!bekannt.has(e.profil)) await tun("readwrite", (s) => s.delete(e.schluessel));
  return l.filter((e) => e.profil === profil);
}

/** Ein Profil geloescht: seine Laeufe auch. */
export async function laeufeVergessen(profil: string): Promise<void> {
  for (const e of await alle()) if (e.profil === profil) await tun("readwrite", (s) => s.delete(e.schluessel));
}

const zumVergleich = (w: Werte) => ({ ...w, eingereicht: 0 });

/**
 * Ein geschaffter Lauf, vom Laufbuch. Wird aufgehoben, wenn er nach den
 * Angaben des Geraets besser ist als der noch offene und als der schon
 * eingetragene - und dann eingereicht, sobald es geht.
 */
export async function laufMerken(profil: string, lauf: Lauf, rolle?: Rolle, look: readonly string[] = []): Promise<void> {
  const g = lauf.geraet;
  if (!g) return;
  const k = schluesselVon(profil, lauf.level, kategorieVon(lauf.spieler));
  const alt = await holen(k);
  if (alt?.offen?.geraet && !besser(zumVergleich(g), zumVergleich(alt.offen.geraet))) return;
  if (alt?.werte && (alt.status === "eingetragen" || alt.status === "ueberholt")
      && !besser(zumVergleich(g), zumVergleich(alt.werte))) return;
  await schreiben({
    ...(alt ?? { schluessel: k, profil, level: lauf.level, kategorie: kategorieVon(lauf.spieler), nr: null, status: "lokal" as const }),
    offen: lauf, rolle: lauf.spieler === 2 ? rolle : undefined, look: look.length ? [...look] : undefined,
  });
  void einreichenBald();
}

let laeuft: Promise<void> | null = null;
/** Was offen ist, einreichen. Mehrfach rufen schadet nicht. */
export function einreichenBald(): Promise<void> {
  if (!listeAn()) return Promise.resolve();
  return laeuft ??= (async () => {
    try {
      const bekannt = new Set(profile().liste.map((p) => p.id));
      for (const e of await alle()) {
        if (!e.offen || !bekannt.has(e.profil)) continue;
        const z = zugang(e.profil);
        if (!z) { void abgleichBald(); continue; }
        const r = await anfrage("/bestenliste/lauf", "POST", {
          ...z, lauf: e.offen,
          ...(e.rolle ? { spielerNr: e.rolle.spieler, ...(e.rolle.gast ? { gast: true } : {}) } : {}),
          ...(e.look?.length ? { look: e.look } : {}),
        });
        const nr = r.daten.nr, status = r.daten.status;
        if (r.status === 200 && typeof nr === "number" && typeof status === "string") {
          await schreiben({ ...e, offen: null, rolle: undefined, look: undefined, nr, status: status as LaufStatus,
                            ...(typeof r.daten.grund === "string" ? { grund: r.daten.grund } : { grund: undefined }) });
        } else if (r.status === 400) {
          // Der Dienst nimmt ihn nie (Name nicht aus den Listen, Lauf kaputt): nicht ewig wieder schicken.
          await schreiben({ ...e, offen: null, status: e.nr === null ? "abgelehnt" : e.status, grund: e.nr === null ? "form" : e.grund });
        } else if (r.status === 404) {
          void abgleichBald();
        }
        // 0 (kein Netz), 429, 5xx: liegen lassen, spaeter wieder.
      }
    } finally { laeuft = null; }
  })();
}

/** Den Status der eingereichten Laeufe eines Profils beim Dienst nachfragen. */
export async function statusHolen(profil: string): Promise<LaufEintrag[]> {
  const l = await eintraege(profil);
  const z = listeAn() ? zugang(profil) : null;
  const gefragt = l.filter((e) => e.nr !== null && e.status !== "abgelehnt");
  if (!z || !gefragt.length) return l;
  const r = await anfrage("/bestenliste/stand", "POST", { ...z, nummern: gefragt.map((e) => e.nr) });
  const antwort = Array.isArray(r.daten.laeufe) ? r.daten.laeufe as Array<Record<string, unknown>> : [];
  for (const e of gefragt) {
    const a = antwort.find((x) => x.nr === e.nr);
    if (!a) continue;
    const werte = typeof a.rang === "string" ? { rang: a.rang as Rang, baelle: a.baelle as number, zeitMs: a.zeitMs as number } : e.werte;
    const neu: LaufEintrag = { ...e, status: a.status as LaufStatus, ...(werte ? { werte } : {}),
      grund: typeof a.grund === "string" ? a.grund : undefined, platz: typeof a.platz === "number" ? a.platz : undefined };
    await schreiben(neu);
  }
  return eintraege(profil);
}

/**
 * `vorlaeufig`: noch nicht geprueft, mit den Werten des Geraets (ADR 0080).
 * `name` zu zweit: "Name & Name" oder "Name & Gast" (ADR 0086); `namen` dieselben einzeln.
 * `look`, zu zweit `looks` je Name: die Kennungen der Artikel beim Lauf (ADR 0100), so wie der
 * Dienst sie schickt - erst `lookAusKennungen` macht daraus einen Look und filtert dabei noch einmal.
 */
export interface ListenZeile {
  platz: number; name: string; namen?: string[]; rang: Rang; baelle: number; zeitMs: number; eigen?: boolean; vorlaeufig?: boolean;
  look?: unknown; looks?: unknown;
}
export interface Liste {
  eintraege: ListenZeile[];
  eigen: ({ platz: number; vorlaeufig?: boolean } & Werte) | null;
  gesamt: number;
}

/** Die ersten zehn einer Liste und der eigene Platz. null: kein Netz oder aus. */
export async function listeHolen(level: string, kategorie: Kategorie, profil: string): Promise<Liste | null> {
  if (!listeAn()) return null;
  const z = zugang(profil);
  const r = await anfrage("/bestenliste/liste", "POST", { level, kategorie, ...(z ?? {}) });
  if (r.status !== 200 || !Array.isArray(r.daten.eintraege)) return null;
  return { eintraege: r.daten.eintraege as ListenZeile[], eigen: (r.daten.eigen ?? null) as Liste["eigen"],
           gesamt: Number(r.daten.gesamt ?? 0) };
}
