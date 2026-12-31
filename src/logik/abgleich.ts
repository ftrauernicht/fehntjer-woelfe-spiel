/**
 * ZWEI STAENDE DESSELBEN PROFILS ZUSAMMENFUEHREN - reine Rechnung (ADR 0047).
 *
 * Vorgesehen, noch nicht gebaut: Ein Server merkt sich je Profil-ID den
 * Stand, damit ein Kind an einem anderen Geraet weiterspielt. Dann treffen
 * zwei Staende aufeinander, die beide weitergespielt wurden. Damit das nie
 * eine Frage "welcher gilt?" wird, ist alles, was einem Profil gehoert, so
 * angelegt, dass es sich OHNE Konflikt vereinigen laesst:
 *
 *   Fortschritt je Level   bester Rang, meiste Baelle, beste Zeit (Max/Min) -
 *                          allein ("erfolge") und zusammen ("zusammen", ADR 0078)
 *   Besitz (Fanshop ...)   Vereinigung der Mengen
 *   Name, Farbe, Bildcode  der juengere Stand (`geaendert`)
 *   unbekannter Teil       der juengere Stand (`geaendert`)
 *
 * Die Funktionen sind vertauschbar (a+b = b+a), und zweimal dasselbe aendert
 * nichts (a+a = a). So ist egal, welches Geraet zuerst abgleicht und wie oft.
 *
 * Darum gibt es kein Loeschen von Fortschritt ("Neues Spiel" ist weg): Eine
 * Loeschung liesse sich nicht vereinigen - das andere Geraet braechte alles
 * zurueck. Und darum sollen Punkte KEIN Zaehler sein, sondern sich aus dem
 * Fortschritt ergeben, minus dem Preis dessen, was man besitzt: Zwei Zaehler
 * lassen sich nicht zusammenzaehlen, ohne doppelt zu zaehlen.
 */
import { bester, lesen as erfolgeLesen, VERSION as ERFOLGE_VERSION, type Erfolg, type Erfolge } from "./erfolge.ts";
import type { Profil } from "./profile.ts";

const zeit = (v: unknown): number => {
  const g = (v as { geaendert?: unknown } | null)?.geaendert;
  return typeof g === "number" && Number.isFinite(g) ? g : 0;
};
const spaeter = (a?: number, b?: number): number | undefined =>
  a === undefined ? b : b === undefined ? a : Math.max(a, b);
const mitZeit = (g: number | undefined) => (g !== undefined ? { geaendert: g } : {});

/**
 * Der juengere von zweien. Gleich alt: der, dessen Text groesser ist - eine
 * beliebige, aber feste Wahl, damit beide Geraete dasselbe Ergebnis haben.
 */
export function juengerer<T>(a: T, b: T): T {
  const za = zeit(a), zb = zeit(b);
  if (za !== zb) return za > zb ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

export function erfolgeZusammen(a: Erfolge, b: Erfolge): Erfolge {
  const level: Record<string, Erfolg> = { ...a.level };
  for (const [name, e] of Object.entries(b.level)) level[name] = bester(level[name], e);
  // Feste Reihenfolge der Level, damit a+b und b+a auch als Text gleich sind.
  const sortiert = Object.fromEntries(Object.keys(level).sort().map((n) => [n, level[n]!]));
  return { version: ERFOLGE_VERSION, level: sortiert, ...mitZeit(spaeter(a.geaendert, b.geaendert)) };
}

/** Eine Menge, die nur waechst - etwa der Fanshop-Besitz. */
export interface Menge {
  readonly version: number;
  readonly dinge: readonly string[];
  readonly geaendert?: number;
}

export function mengeZusammen(a: Menge, b: Menge): Menge {
  return { version: Math.max(a.version, b.version), dinge: [...new Set([...a.dinge, ...b.dinge])].sort(),
           ...mitZeit(spaeter(a.geaendert, b.geaendert)) };
}

/**
 * Welche Teile wie zusammengehen. Ein Teil, der hier fehlt, geht nach
 * `juengerer` - das ist sicher, aber verliert beim aelteren Geraet etwas.
 * Wer einen Teil baut, der nur waechst, traegt ihn als "menge" ein.
 *
 * "dienst": einen Teil schreibt nur der Abgleich-Dienst (ADR 0096, Teil "betreiber",
 * logik/betreiber.ts). Das Geraet haelt eine Kopie; es gilt die mit der hoeheren `nr`.
 * Aeltere Baue kennen das nicht und nehmen den juengeren - auch das ist die Fassung des
 * Dienstes, denn `geaendert` steigt mit jeder Aenderung.
 */
export const TEIL_ART: Readonly<Record<string, "erfolge" | "menge" | "dienst">> = {
  erfolge: "erfolge",
  // Zu zweit Geschafftes (ADR 0078): dieselbe Form, dasselbe Zusammengehen.
  zusammen: "erfolge",
  fanshop: "menge",
  // Was nach einem Eingriff des Betreibers gespielt wurde (ADR 0096): je Schluessel das Beste.
  nachgespielt: "erfolge",
  betreiber: "dienst",
};

const nrVon = (v: unknown): number => {
  const n = (v as { nr?: unknown } | null)?.nr;
  return typeof n === "number" && Number.isSafeInteger(n) ? n : -1;
};

const istMenge = (v: unknown): v is Menge => !!v && typeof v === "object" && Array.isArray((v as Menge).dinge)
  && (v as Menge).dinge.every((d) => typeof d === "string") && typeof (v as Menge).version === "number";

/** Ein Teil, gelesen wie aus dem Speicher (geparstes JSON). */
export function teilZusammen(teil: string, a: unknown, b: unknown): unknown {
  if (a === undefined) return b;
  if (b === undefined) return a;
  const art = TEIL_ART[teil];
  if (art === "erfolge") {
    const ea = erfolgeLesen(JSON.stringify(a)), eb = erfolgeLesen(JSON.stringify(b));
    // Eine neuere Fassung schrieb eines davon: das nehmen, unangetastet.
    if (!ea || !eb) return ea ? b : eb ? a : juengerer(a, b);
    return erfolgeZusammen(ea, eb);
  }
  if (art === "menge" && istMenge(a) && istMenge(b)) return mengeZusammen(a, b);
  if (art === "dienst") { const na = nrVon(a), nb = nrVon(b); return na !== nb ? (na > nb ? a : b) : juengerer(a, b); }
  return juengerer(a, b);
}

/** Alles, was zu einem Profil gehoert: der Eintrag und seine Teile (Teilname -> Inhalt). */
export interface ProfilStand {
  readonly profil: Profil;
  readonly teile: Readonly<Record<string, unknown>>;
}

/**
 * Zwei Staende DESSELBEN Profils (gleiche ID). Zwei verschiedene Profile
 * fuehrt niemand zusammen: Das waere ein Fehler beim Aufrufer.
 */
export function profilZusammen(a: ProfilStand, b: ProfilStand): ProfilStand {
  if (a.profil.id !== b.profil.id) throw new Error(`Zwei verschiedene Profile: ${a.profil.id} und ${b.profil.id}`);
  const namen = [...new Set([...Object.keys(a.teile), ...Object.keys(b.teile)])].sort();
  return {
    profil: juengerer(a.profil, b.profil),
    teile: Object.fromEntries(namen.map((n) => [n, teilZusammen(n, a.teile[n], b.teile[n])])),
  };
}
