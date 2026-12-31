/**
 * DER FANSHOP - Punkte, Katalog, Kauf, Anlegen, "Neu". Ohne Phaser und ohne
 * Browser (ADR 0006, ADR 0048). Wo es gespeichert wird, steht in
 * spiel/fanshop-ablage.ts.
 *
 * PUNKTE GIBT ES NUR FUERS SPIELEN (ADR 0043, Plan Stufe 5): fuer Raenge, fuer
 * Meilensteine und ein wenig fuer jedes geschaffte Level. Nie fuer Geld, nie
 * fuer Warten oder taegliches Einloggen.
 *
 * DER KONTOSTAND WIRD GERECHNET, NICHT GESPEICHERT: Verdient ist, was der
 * Fortschritt hergibt (erfolge.ts, allein und zusammen) plus die gezaehlten
 * Abschluesse; ausgegeben
 * ist die Summe dessen, was fuer den Besitz bezahlt wurde. So kann kein
 * Speicherfehler Punkte erfinden oder verschlucken, und zwei Geraete
 * desselben Profils lassen sich zusammenlegen, ohne doppelt zu zaehlen
 * (logik/abgleich.ts).
 */
import { besserer, keine, type Erfolge, type Rang } from "./erfolge.ts";
import { abstufen, VORLAGE, type Verlauf } from "./umfaerben.ts";
import { istMarktId, MARKT_PUNKTE } from "./levelmarkt.ts";

// --- PUNKTE ------------------------------------------------------------------

/**
 * Einmalig je Level fuer jeden erreichten Rang. Wer Gold holt, bekommt Bronze
 * und Silber mit: Ein Level auf Gold bringt 10 + 10 + 15 = 35.
 */
export const RANGPUNKTE: Readonly<Record<Rang, number>> = { bronze: 10, silber: 10, gold: 15, platin: 25 };
const RANGFOLGE: readonly Rang[] = ["bronze", "silber", "gold", "platin"];

/** Fuer JEDES Mal, das man durchs Stadiontor kommt - auch beim Wiederholen. */
export const ABSCHLUSSPUNKTE = 2;

/** Meilensteine: aus dem Fortschritt abgelesen, darum nichts zu speichern. */
export interface Meilenstein {
  readonly id: string; readonly name: string; readonly punkte: number;
  readonly erreicht: (e: Erfolge, reihe: readonly string[]) => boolean;
}
const geschafft = (e: Erfolge, reihe: readonly string[]) => reihe.filter((n) => n in e.level);
const mitRang = (e: Erfolge, reihe: readonly string[], r: Rang) =>
  geschafft(e, reihe).filter((n) => RANGFOLGE.indexOf(e.level[n]!.rang) >= RANGFOLGE.indexOf(r));

export const MEILENSTEINE: readonly Meilenstein[] = [
  { id: "erstes-gold", name: "Erstes Gold", punkte: 10, erreicht: (e, r) => mitRang(e, r, "gold").length > 0 },
  { id: "erstes-platin", name: "Erstes Platin", punkte: 20, erreicht: (e, r) => mitRang(e, r, "platin").length > 0 },
  { id: "alle-level", name: "Alle Level geschafft", punkte: 30, erreicht: (e, r) => r.length > 0 && geschafft(e, r).length === r.length },
  { id: "alle-gold", name: "Alles in Gold", punkte: 50, erreicht: (e, r) => r.length > 0 && mitRang(e, r, "gold").length === r.length },
  { id: "alle-platin", name: "Alles in Platin", punkte: 100, erreicht: (e, r) => r.length > 0 && mitRang(e, r, "platin").length === r.length },
];

/** Was ein einzelner Rang in einem Level insgesamt bringt (Bronze bis dorthin). */
export function rangPunkte(rang: Rang): number {
  return RANGFOLGE.slice(0, RANGFOLGE.indexOf(rang) + 1).reduce((s, r) => s + RANGPUNKTE[r], 0);
}

/**
 * Alles Verdiente, aufgeschluesselt. Nur Level aus `reihe` (der Saison) und
 * `koopReihe` (nur zu zweit) zaehlen: Was eine neuere Fassung in den Speicher
 * geschrieben hat, bringt hier keine Punkte.
 *
 * ZUSAMMEN GESCHAFFT ZAEHLT AUCH (ADR 0078), aber JEDE MEDAILLE NUR EINMAL:
 * Je Saison-Level gilt der bessere Rang aus allein (`e`) und zusammen
 * (`zusammen`). Wer ein Level zu zweit auf Gold schafft, hat die 35 Punkte;
 * holt er Gold spaeter allein, kommt nichts doppelt dazu. So bringt zu zweit
 * nie mehr als allein, und die Rechnung aus ADR 0048 (was alles Platin bringt)
 * bleibt fuer die Saison wahr. In Koop-Leveln gibt es nur zusammen.
 *
 * Meilensteine bleiben beim Spiel allein: "Alles in Platin" heisst weiter,
 * dass man es selbst geschafft hat.
 */
export function verdient(e: Erfolge, reihe: readonly string[], abschluesse: Readonly<Record<string, number>>,
                         zusammen: Erfolge = keine(), koopReihe: readonly string[] = []):
    { raenge: number; meilensteine: number; abschluesse: number; summe: number } {
  const rangIn = (n: string): Rang | null => besserer(e.level[n]?.rang, zusammen.level[n]?.rang);
  const raenge = reihe.reduce((s, n) => { const r = rangIn(n); return r ? s + rangPunkte(r) : s; }, 0)
    + koopReihe.reduce((s, n) => { const r = zusammen.level[n]?.rang; return r ? s + rangPunkte(r) : s; }, 0);
  const meilensteine = MEILENSTEINE.filter((m) => m.erreicht(e, reihe)).reduce((s, m) => s + m.punkte, 0);
  const ab = [...reihe, ...koopReihe].reduce((s, n) => s + Math.max(0, Math.floor(abschluesse[n] ?? 0)), 0) * ABSCHLUSSPUNKTE;
  return { raenge, meilensteine, abschluesse: ab, summe: raenge + meilensteine + ab };
}

// --- KATALOG -----------------------------------------------------------------

/**
 * DER BAUKASTEN (ADR 0081): Was man gleichzeitig tragen kann, ist je PLATZ
 * genau eines, und jeder Platz ist von jedem anderen unabhaengig - eine Kappe
 * und gruene Augen, blaues Fell und Streifen. Im Laden stehen die Plaetze als
 * Unterreiter unter den grossen Reitern (BEREICHE in logik/fanshop-katalog.ts).
 *
 * Ein Platz aendert den Wolf mit genau einer TECHNIK. Ein neuer Platz mit
 * einer vorhandenen Technik (etwa eine Brille als zweiter Aufsatz) ist eine
 * Zeile hier und eine im Katalog; nur eine neue Technik braucht Code.
 * Die Reihenfolge ist die Reihenfolge der Aufsaetze: ein spaeterer liegt oben.
 */
export const PLAETZE = ["trikot", "schuhe", "kopf", "fellfarbe", "fellmuster", "augen"] as const;
export type Platz = (typeof PLAETZE)[number];

export type Technik = "fellfarbe" | "fellmuster" | "trikot" | "schuhe" | "aufsatz" | "augen";
export const TECHNIK: Readonly<Record<Platz, Technik>> = {
  trikot: "trikot", schuhe: "schuhe", kopf: "aufsatz", fellfarbe: "fellfarbe", fellmuster: "fellmuster", augen: "augen",
};

/** Wie ein Artikel aussieht. Mehr als diese Daten braucht ein neuer Artikel nicht. */
export type Aussehen =
  | { readonly art: "fellfarbe"; readonly verlauf: Verlauf }
  /**
   * `muster` ist der Dateiname in kunst/muster/ ohne .svg - eine Maske, die auf
   * jeder Fellfarbe sitzt. Ihr Ton ist ENTWEDER eine Stufe der Fellfarbe
   * (`ton`, -1 bis 1: unter null dunkler, ueber null heller; siehe abstufen)
   * ODER eine eigene, feste Farbe (`verlauf`), die auf jedem Fell gleich bleibt.
   */
  | { readonly art: "fellmuster"; readonly muster: string; readonly ton?: number; readonly verlauf?: Verlauf }
  /** `verlauf.akzent`: die Farbe der weissen Streifen (ADR 0095), etwa fuer ein weisses Trikot. */
  | { readonly art: "trikot"; readonly verlauf: Verlauf }
  | { readonly art: "schuhe"; readonly verlauf: Verlauf }
  /**
   * Etwas, das auf dem Kopf sitzt und ihm folgt. `bild` ist der Dateiname in
   * kunst/artikel/ ohne .svg. Mit `verlauf` dieselbe Zeichnung in anderer
   * Farbe (ADR 0095): Ihre drei Rottoene werden Schatten, Grundton und Licht
   * des Verlaufs (logik/umfaerben.ts, aufsatzFaerben); Weiss bleibt.
   */
  | { readonly art: "aufsatz"; readonly bild: string; readonly verlauf?: Verlauf }
  /** Eine Farbe fuer die Iris - sie ist flach, ohne Schatten und Licht (logik/umfaerben.ts, IRIS). */
  | { readonly art: "augen"; readonly farbe: string }
  /** So, wie der Wolf ausgeliefert wird - nichts umfaerben, nichts aufsetzen. */
  | { readonly art: "vorlage" };

export interface Artikel {
  readonly id: string;
  readonly platz: Platz;
  /** Ein Wort oder zwei, fuer Kinder. */
  readonly name: string;
  readonly preis: number;
  /** Gehoert jedem von Anfang an, kostet nichts - das Aussehen der Vorlage. */
  readonly grund?: true;
  /**
   * Nur an der Grundausstattung: Sie heisst "nichts" (nichts auf dem Kopf,
   * kein Muster). Dann laesst sich alles andere auf dem Platz ausziehen; wo
   * die Grundausstattung eine Farbe ist (Fell, Trikot), zieht man etwas
   * anderes an.
   */
  readonly leer?: true;
  /**
   * KONFLIKTE, DEKLARATIV: Kennungen von Artikeln oder Namen von Plaetzen, die
   * nicht zugleich getragen werden koennen (etwa eine Taucherbrille und den
   * Platz "brille"). Gilt in beide Richtungen; es bleibt, was zuletzt
   * angelegt wurde, der andere Platz faellt auf seine Grundausstattung
   * (`getrageneAlle`). Code braucht ein Konflikt nicht.
   */
  readonly nichtMit?: readonly string[];
  readonly aussehen: Aussehen;
}

/**
 * Ein grosser Reiter im Laden mit seinen Unterreitern. `bild` ist die
 * Kennung des Artikels, dessen Kartenbild auf dem Reiter steht - so braucht
 * ein Reiter kein eigenes Bild.
 */
export interface Unterbereich { readonly platz: Platz; readonly name: string; readonly bild: string }
export interface Bereich { readonly id: string; readonly name: string; readonly bild: string; readonly plaetze: readonly Unterbereich[] }

const KENNUNG_TEXT = /^[a-z0-9-]+$/;
const FARBE = /^#[0-9A-F]{6}$/;
const verlaufOk = (v: Verlauf | undefined): boolean => !!v && [v.dunkel, v.mittel, v.hell].every((c) => FARBE.test(c));

/** Fehler im Katalog als Liste - leer heisst gut. Fuer werkzeug/fanshop-pruefen.mjs. */
export function katalogFehler(k: readonly Artikel[]): string[] {
  const f: string[] = [];
  const ids = new Set<string>();
  for (const a of k) {
    if (ids.has(a.id)) f.push(`${a.id}: doppelt`);
    ids.add(a.id);
    if (!KENNUNG_TEXT.test(a.id)) f.push(`${a.id}: Kennung nur aus a-z, 0-9 und -`);
    if ((PLAETZE as readonly string[]).includes(a.id)) f.push(`${a.id}: Kennung darf kein Platzname sein (nichtMit kennt beides)`);
    if (!PLAETZE.includes(a.platz)) f.push(`${a.id}: unbekannter Platz ${a.platz}`);
    if (!Number.isInteger(a.preis) || a.preis < 0) f.push(`${a.id}: Preis muss eine ganze Zahl ab 0 sein`);
    if (a.grund && a.preis !== 0) f.push(`${a.id}: Grundausstattung kostet nichts`);
    if (a.leer && !a.grund) f.push(`${a.id}: nur die Grundausstattung kann "nichts" sein`);
    const au = a.aussehen;
    if (au.art !== "vorlage" && au.art !== TECHNIK[a.platz]) f.push(`${a.id}: Aussehen ${au.art} passt nicht zu Platz ${a.platz}`);
    if (!a.name.trim() || a.name.length > 14) f.push(`${a.id}: Name leer oder laenger als 14 Zeichen`);
    if (au.art === "augen" && !FARBE.test(au.farbe)) f.push(`${a.id}: Augenfarbe als #RRGGBB (grosse Buchstaben)`);
    if ((au.art === "fellfarbe" || au.art === "trikot" || au.art === "schuhe") && !verlaufOk(au.verlauf))
      f.push(`${a.id}: Verlauf mit drei Farben #RRGGBB (grosse Buchstaben)`);
    const v = "verlauf" in au ? au.verlauf : undefined;
    if (v?.akzent !== undefined && (au.art !== "trikot" || !FARBE.test(v.akzent)))
      f.push(`${a.id}: akzent nur am Trikot, als #RRGGBB (grosse Buchstaben)`);
    if (au.art === "aufsatz" && au.verlauf !== undefined && !verlaufOk(au.verlauf))
      f.push(`${a.id}: Verlauf mit drei Farben #RRGGBB (grosse Buchstaben)`);
    if (au.art === "fellmuster") {
      if ((au.ton === undefined) === (au.verlauf === undefined)) f.push(`${a.id}: Muster braucht genau eines - ton oder verlauf`);
      if (au.ton !== undefined && !(au.ton >= -1 && au.ton <= 1 && au.ton !== 0)) f.push(`${a.id}: ton zwischen -1 und 1, nicht 0`);
      if (au.verlauf !== undefined && !verlaufOk(au.verlauf)) f.push(`${a.id}: Verlauf mit drei Farben #RRGGBB (grosse Buchstaben)`);
      if (!KENNUNG_TEXT.test(au.muster)) f.push(`${a.id}: Mustername nur aus a-z, 0-9 und -`);
    }
    if (au.art === "aufsatz" && !KENNUNG_TEXT.test(au.bild)) f.push(`${a.id}: Bildname nur aus a-z, 0-9 und -`);
    for (const n of a.nichtMit ?? []) {
      const ziel = k.find((x) => x.id === n);
      if (!ziel && !(PLAETZE as readonly string[]).includes(n)) f.push(`${a.id}: nichtMit ${n} gibt es nicht`);
      if (ziel?.grund || a.grund) f.push(`${a.id}: Grundausstattung kann keinen Konflikt haben (sie ist, worauf ein Platz zurueckfaellt)`);
      if (ziel?.platz === a.platz || n === a.platz) f.push(`${a.id}: nichtMit auf dem eigenen Platz ist ueberfluessig`);
    }
  }
  for (const p of PLAETZE) {
    const g = k.filter((a) => a.platz === p && a.grund);
    if (g.length > 1) f.push(`${p}: mehr als eine Grundausstattung`);
    if (k.some((a) => a.platz === p) && g.length === 0) f.push(`${p}: keine Grundausstattung`);
  }
  return f;
}

/**
 * Fehler im Aufbau des Ladens: Jeder Platz mit Artikeln steht in genau einem
 * Bereich, jedes Bild ist ein Artikel, nichts doppelt.
 */
export function bereicheFehler(bereiche: readonly Bereich[], k: readonly Artikel[]): string[] {
  const f: string[] = [];
  const gesehen = new Map<string, string>();
  const ids = new Set<string>();
  for (const b of bereiche) {
    if (ids.has(b.id)) f.push(`Bereich ${b.id}: doppelt`);
    ids.add(b.id);
    if (!b.plaetze.length) f.push(`Bereich ${b.id}: ohne Platz`);
    if (!k.some((a) => a.id === b.bild)) f.push(`Bereich ${b.id}: Bild ${b.bild} ist kein Artikel`);
    if (!b.name.trim() || b.name.length > 8) f.push(`Bereich ${b.id}: Name leer oder laenger als 8 Zeichen`);
    for (const u of b.plaetze) {
      if (gesehen.has(u.platz)) f.push(`Platz ${u.platz}: in ${gesehen.get(u.platz)} und ${b.id}`);
      gesehen.set(u.platz, b.id);
      if (!PLAETZE.includes(u.platz)) f.push(`Bereich ${b.id}: unbekannter Platz ${u.platz}`);
      const bild = k.find((a) => a.id === u.bild);
      if (!bild || bild.platz !== u.platz) f.push(`Platz ${u.platz}: Bild ${u.bild} ist kein Artikel dieses Platzes`);
      if (!u.name.trim() || u.name.length > 8) f.push(`Platz ${u.platz}: Name leer oder laenger als 8 Zeichen`);
    }
  }
  for (const p of new Set(k.map((a) => a.platz))) if (!gesehen.has(p)) f.push(`Platz ${p}: steht in keinem Bereich`);
  return f;
}

/** Der Bereich (grosse Reiter), in dem ein Platz steht. */
export const bereichVon = (bereiche: readonly Bereich[], platz: Platz): Bereich | undefined =>
  bereiche.find((b) => b.plaetze.some((u) => u.platz === platz));

// --- STAND -------------------------------------------------------------------

/** Aendert sich das Format, steigt die Zahl, und `lesen` uebersetzt das alte. */
export const VERSION = 1;

/** Eine Wahl auf einem Platz. `id` leer heisst: Grundausstattung (beim Kopf: nichts auf). */
export interface Wahl { readonly id: string; readonly zeit: number }

export interface FanshopStand {
  readonly version: number;
  /** Gekauft: Artikel -> bezahlter Preis. Der Preis bleibt, auch wenn der Katalog ihn aendert. */
  readonly besitz: Readonly<Record<string, number>>;
  /** Angelegt: Platz -> Wahl. Fehlt ein Platz, gilt die Grundausstattung. */
  readonly angelegt: Readonly<Partial<Record<Platz, Wahl>>>;
  /** Was im Laden schon einmal zu sehen war - danach ist es nicht mehr "neu". */
  readonly gesehen: readonly string[];
  /** Wie oft jedes Level geschafft wurde, allein oder zusammen. Bringt ABSCHLUSSPUNKTE je Mal. */
  readonly abschluesse: Readonly<Record<string, number>>;
  /**
   * DAS BONUSKONTO (ADR 0087): je Bonusrunde des Quiz "<tag>:<zeit>" -> Punkte.
   * Eine Runde ohne richtige Antwort steht mit 0 da: Sie zaehlt fuer die
   * Grenze am Tag. Fehlt alles (alter Stand), ist der Bonus 0.
   */
  readonly bonus: Readonly<Record<string, number>>;
  /** Verdichtete Tage: "<tag>" -> Punkte und Runden. Siehe `bonusVerdichten`. */
  readonly bonusTage: Readonly<Record<string, { readonly punkte: number; readonly runden: number }>>;
  /**
   * Markt-Level, die dieses Profil schon einmal geschafft hat (ADR 0099): je Level einmal
   * MARKT_PUNKTE. Fehlt es (alter Stand), ist nichts geschafft.
   */
  readonly markt: readonly string[];
  /** Eintraege, die eine neuere Fassung geschrieben hat: unverstanden, aber nicht verloren. */
  readonly fremd: readonly string[];
}

export const leer = (): FanshopStand =>
  ({ version: VERSION, besitz: {}, angelegt: {}, gesehen: [], abschluesse: {}, bonus: {}, bonusTage: {}, markt: [], fremd: [] });

/**
 * GESPEICHERT WIRD EINE MENGE (logik/abgleich.ts, Teil "fanshop"), damit zwei
 * Geraete desselben Profils ohne Frage "welcher gilt?" zusammengehen: Der
 * Abgleich vereinigt die Eintraege, und das Lesen hier macht aus mehreren
 * Eintraegen fuer dieselbe Sache wieder einen.
 *
 *   hat:<artikel>:<preis>          gekauft (zweimal mit verschiedenem Preis: der kleinere)
 *   sah:<artikel>                  im Laden gesehen
 *   ziel:<level>:<anzahl>          so oft geschafft (mehrere: die groesste Zahl)
 *   trage:<platz>:<zeit>:<artikel> angelegt (mehrere: die juengste Wahl gilt)
 *   bonus:<tag>:<zeit>:<punkte>    eine Bonusrunde des Quiz (ADR 0087)
 *   bonustag:<tag>:<punkte>:<runden> ein verdichteter Tag (mehrere: je das Groessere)
 *   markt:<level>                  ein Level aus dem Markt zum ersten Mal geschafft (ADR 0099)
 *
 * Abschluesse als groesste Zahl statt als Zaehler: Spielt ein Kind an zwei
 * Geraeten, verliert der Abgleich hoechstens ein paar Abschlusspunkte - er
 * zaehlt nie doppelt (logik/abgleich.ts, Kopf).
 *
 * Bonusrunden haben ihre Zeit im Eintrag: Zwei Geraete, zwei Runden, zwei
 * Eintraege - die Vereinigung zaehlt beide und keine doppelt. Ein aelterer Bau
 * kennt "bonus" nicht, legt es unter `fremd` ab und schreibt es unveraendert
 * zurueck; er zeigt nur weniger Punkte an, bis er neu geladen ist.
 */
const KENNUNG = /^[a-z0-9-]+$/;
const ganz = (t: string | undefined): number | null => {
  if (t === undefined || !/^\d{1,15}$/.test(t)) return null;
  return Number(t);
};
const spaeterGewaehlt = (a: Wahl | undefined, b: Wahl): boolean =>
  !a || b.zeit > a.zeit || (b.zeit === a.zeit && b.id > a.id);

/**
 * Aus dem Speichertext - nachsichtig wie erfolge.ts: Kaputtes faellt weg.
 * `null` heisst: Das hat eine NEUERE Fassung geschrieben; dann nicht lesen
 * und nicht ueberschreiben. Unbekannte Artikel bleiben stehen - sie gehoeren
 * einer neueren Fassung des Katalogs.
 */
export function lesen(text: string | null): FanshopStand | null {
  if (!text) return leer();
  let roh: { version?: unknown; dinge?: unknown };
  try { roh = JSON.parse(text) as typeof roh; } catch { return leer(); }
  if (!roh || typeof roh !== "object") return leer();
  if (typeof roh.version === "number" && roh.version > VERSION) return null;
  if (!Array.isArray(roh.dinge)) return leer();
  const besitz: Record<string, number> = {}, abschluesse: Record<string, number> = {}, bonus: Record<string, number> = {};
  const bonusTage: Record<string, { punkte: number; runden: number }> = {};
  const angelegt: Partial<Record<Platz, Wahl>> = {};
  const gesehen = new Set<string>(), fremd = new Set<string>(), markt = new Set<string>();
  for (const d of roh.dinge) {
    if (typeof d !== "string") continue;
    const [art, ...teil] = d.split(":");
    if (art === "hat" && teil.length === 2 && KENNUNG.test(teil[0]!) && ganz(teil[1]) !== null) {
      const p = ganz(teil[1])!;
      besitz[teil[0]!] = Math.min(besitz[teil[0]!] ?? p, p);
    } else if (art === "sah" && teil.length === 1 && KENNUNG.test(teil[0]!)) {
      gesehen.add(teil[0]!);
    } else if (art === "ziel" && teil.length === 2 && KENNUNG.test(teil[0]!) && ganz(teil[1]) !== null) {
      abschluesse[teil[0]!] = Math.max(abschluesse[teil[0]!] ?? 0, ganz(teil[1])!);
    } else if (art === "trage" && teil.length === 3 && PLAETZE.includes(teil[0] as Platz)
               && ganz(teil[1]) !== null && (teil[2] === "" || KENNUNG.test(teil[2]!))) {
      const w = { id: teil[2]!, zeit: ganz(teil[1])! }, platz = teil[0] as Platz;
      if (spaeterGewaehlt(angelegt[platz], w)) angelegt[platz] = w;
    } else if (art === "trage" && teil.length === 3 && KENNUNG.test(teil[0]!) && ganz(teil[1]) !== null
               && (teil[2] === "" || KENNUNG.test(teil[2]!))) {
      // Ein Platz, den erst eine neuere Fassung kennt (etwa eine Brille): nicht
      // verstanden, aber beim Schreiben behalten - sonst nimmt ein altes Geraet
      // dem Wolf beim naechsten Abgleich die Brille wieder ab.
      fremd.add(d);
    } else if (art === "bonus" && teil.length === 3 && TAG.test(teil[0]!) && ganz(teil[1]) !== null && ganz(teil[2]) !== null) {
      bonus[`${teil[0]}:${ganz(teil[1])}`] = Math.min(ganz(teil[2])!, BONUS_RUNDE_HOECHSTENS);
    } else if (art === "bonustag" && teil.length === 3 && TAG.test(teil[0]!) && ganz(teil[1]) !== null && ganz(teil[2]) !== null) {
      const alt = bonusTage[teil[0]!];
      bonusTage[teil[0]!] = { punkte: Math.max(alt?.punkte ?? 0, ganz(teil[1])!), runden: Math.max(alt?.runden ?? 0, ganz(teil[2])!) };
    } else if (art === "markt" && teil.length === 1 && istMarktId(teil[0])) {
      markt.add(teil[0]!);
    } else if (!["hat", "sah", "ziel", "trage", "bonus", "bonustag", "markt"].includes(art!)) {
      fremd.add(d);
    }
  }
  return { version: VERSION, besitz, angelegt, gesehen: [...gesehen].sort(), abschluesse, bonus, bonusTage, markt: [...markt].sort(),
           fremd: [...fremd].sort() };
}

/** Zum Speichern: die Menge, wie logik/abgleich.ts sie kennt (`Menge`). */
export function alsText(s: FanshopStand, jetzt: number): string {
  const dinge = [
    ...Object.entries(s.besitz).map(([id, p]) => `hat:${id}:${p}`),
    ...s.gesehen.map((id) => `sah:${id}`),
    ...Object.entries(s.abschluesse).map(([l, n]) => `ziel:${l}:${n}`),
    ...Object.entries(s.angelegt).map(([p, w]) => `trage:${p}:${w!.zeit}:${w!.id}`),
    ...Object.entries(s.bonus).map(([k, n]) => `bonus:${k}:${n}`),
    ...Object.entries(s.bonusTage).map(([t, b]) => `bonustag:${t}:${b.punkte}:${b.runden}`),
    ...(s.markt ?? []).map((id) => `markt:${id}`),
    ...s.fremd,
  ].sort();
  return JSON.stringify({ version: VERSION, dinge, geaendert: jetzt });
}

/** Ein Level ist geschafft, allein oder zusammen - zaehlt fuer die Abschlusspunkte. */
export function abschlussZaehlen(s: FanshopStand, level: string): FanshopStand {
  if (!KENNUNG.test(level)) return s;
  return { ...s, abschluesse: { ...s.abschluesse, [level]: (s.abschluesse[level] ?? 0) + 1 } };
}

/**
 * Punkte, die man gerade ausgeben kann. Nie unter null - etwa wenn zwei
 * Geraete zugleich eingekauft haben und der Abgleich beides zusammenlegt.
 * `zusammen` und `koopReihe` wie bei `verdient`. `betreiber`: Gutschriften minus Abzuege
 * des Betreibers (ADR 0096, logik/betreiber.ts) - sie aendern nichts am Gekauften.
 */
export function kontostand(s: FanshopStand, e: Erfolge, reihe: readonly string[],
                           zusammen: Erfolge = keine(), koopReihe: readonly string[] = [], betreiber = 0): number {
  const aus = Object.values(s.besitz).reduce((a, b) => a + b, 0);
  return Math.max(0, verdient(e, reihe, s.abschluesse, zusammen, koopReihe).summe + bonusSumme(s) + marktSumme(s) + betreiber - aus);
}

// --- MARKT-LEVEL (ADR 0099) -------------------------------------------------------

/** Punkte aus dem Markt: je Level, das zum ersten Mal geschafft wurde, MARKT_PUNKTE. */
export const marktSumme = (s: FanshopStand): number => (s.markt ?? []).length * MARKT_PUNKTE;

/** Schon einmal geschafft? */
export const marktSchonGeschafft = (s: FanshopStand, id: string): boolean => (s.markt ?? []).includes(id);

/** Ein Markt-Level zum ersten Mal geschafft. Ein zweites Mal aendert nichts (Entscheidung des Betreibers). */
export function marktGeschafft(s: FanshopStand, id: string): FanshopStand {
  if (!istMarktId(id) || marktSchonGeschafft(s, id)) return s;
  return { ...s, markt: [...(s.markt ?? []), id].sort() };
}

// --- DAS BONUSKONTO (ADR 0087) ---------------------------------------------------

/** Ein Tag als JJJJMMTT, nach der Uhr des Geraets. */
const TAG = /^\d{8}$/;
/** Mehr bringt eine Runde nie - ein kaputter oder gefaelschter Eintrag macht niemanden reich. */
export const BONUS_RUNDE_HOECHSTENS = 1000;

/** Je Tag, was er gebracht hat: verdichtet oder einzeln, je das Groessere (nie doppelt). */
export function bonusJeTag(s: FanshopStand): Map<string, { punkte: number; runden: number }> {
  const tage = new Map<string, { punkte: number; runden: number }>();
  for (const [k, n] of Object.entries(s.bonus)) {
    const t = k.slice(0, 8), alt = tage.get(t) ?? { punkte: 0, runden: 0 };
    tage.set(t, { punkte: alt.punkte + n, runden: alt.runden + 1 });
  }
  for (const [t, b] of Object.entries(s.bonusTage)) {
    const einzeln = tage.get(t) ?? { punkte: 0, runden: 0 };
    tage.set(t, { punkte: Math.max(einzeln.punkte, b.punkte), runden: Math.max(einzeln.runden, b.runden) });
  }
  return tage;
}

/** Alles, was das Quiz je gebracht hat. */
export const bonusSumme = (s: FanshopStand): number => [...bonusJeTag(s).values()].reduce((a, b) => a + b.punkte, 0);

/** Wie viele Bonusrunden an diesem Tag schon gespielt sind. */
export const bonusRunden = (s: FanshopStand, tag: string): number => bonusJeTag(s).get(tag)?.runden ?? 0;

/** Eine Bonusrunde gutschreiben. `zeit` (ms) macht sie eindeutig, auch ueber Geraete hinweg. */
export function bonusGutschreiben(s: FanshopStand, tag: string, zeit: number, punkte: number): FanshopStand {
  if (!TAG.test(tag) || !Number.isInteger(zeit) || zeit < 0) return s;
  let k = `${tag}:${zeit}`;
  while (k in s.bonus) k = `${tag}:${++zeit}`;
  return { ...s, bonus: { ...s.bonus, [k]: Math.max(0, Math.min(BONUS_RUNDE_HOECHSTENS, Math.floor(punkte))) } };
}

/**
 * ALTE TAGE VERDICHTEN: Jede Runde ist ein Eintrag, zehn am Tag waeren im Jahr
 * rund 110 KB - der Abgleich nimmt hoechstens 64 KB je Profil (logik/kopplung.ts).
 * Tage vor `grenze` (JJJJMMTT) werden zu einem Eintrag je Tag. Kommen spaeter
 * noch einzelne Runden dieses Tages von einem anderen Geraet, gilt je das
 * Groessere: Dabei kann hoechstens eine Runde verloren gehen, die dort offline
 * gespielt wurde, gezaehlt wird nie doppelt - wie bei den Abschluessen.
 */
export function bonusVerdichten(s: FanshopStand, grenze: string): FanshopStand {
  const alt = Object.keys(s.bonus).filter((k) => k.slice(0, 8) < grenze);
  if (!alt.length) return s;
  const tage = bonusJeTag(s), bonus = { ...s.bonus }, bonusTage = { ...s.bonusTage };
  for (const k of alt) delete bonus[k];
  for (const t of new Set(alt.map((k) => k.slice(0, 8)))) bonusTage[t] = tage.get(t)!;
  return { ...s, bonus, bonusTage };
}

export const besitzt = (s: FanshopStand, a: Artikel): boolean => !!a.grund || a.id in s.besitz;

export type Kauf =
  | { readonly ok: true; readonly stand: FanshopStand }
  | { readonly ok: false; readonly grund: "schon-da" | "zu-teuer"; readonly fehlt: number };

/**
 * Kaufen legt den Artikel gleich an - ein Kind will ihn sofort am Wolf sehen.
 * `jetzt` (ms) ordnet die Wahl, wenn zwei Geraete abgeglichen werden.
 */
export function kaufen(s: FanshopStand, a: Artikel, punkte: number, jetzt: number): Kauf {
  if (besitzt(s, a)) return { ok: false, grund: "schon-da", fehlt: 0 };
  if (a.preis > punkte) return { ok: false, grund: "zu-teuer", fehlt: a.preis - punkte };
  return { ok: true, stand: anlegen({ ...s, besitz: { ...s.besitz, [a.id]: a.preis } }, a, jetzt) };
}

/** Eine neue Wahl ist immer juenger als die alte, auch wenn die Uhr zurueckspringt. */
function waehlen(s: FanshopStand, platz: Platz, id: string, jetzt: number): FanshopStand {
  const alt = s.angelegt[platz];
  if (alt?.id === id) return s;
  const zeit = Math.max(Math.floor(jetzt), (alt?.zeit ?? -1) + 1);
  return { ...s, angelegt: { ...s.angelegt, [platz]: { id, zeit } } };
}

/** Anlegen geht nur, was man hat. Sonst bleibt alles, wie es ist. */
export function anlegen(s: FanshopStand, a: Artikel, jetzt: number): FanshopStand {
  if (!besitzt(s, a)) return s;
  return waehlen(s, a.platz, a.grund ? "" : a.id, jetzt);
}

/** Den Platz leeren: Es gilt wieder die Grundausstattung (beim Kopf: nichts auf). */
export function ablegen(s: FanshopStand, platz: Platz, jetzt: number): FanshopStand {
  return s.angelegt[platz] ? waehlen(s, platz, "", jetzt) : s;
}

/**
 * ZUR PROBE IM LADEN: je Platz eine Wahl, auch was man noch nicht hat. Wird
 * nie gespeichert. Eine Probe ist juenger als alles Angelegte; untereinander
 * zaehlt die Reihenfolge des Antippens (`zeit` ist ein Zaehler). So zeigt die
 * Vorschau den GANZEN Wolf: Wer die Muetze antippt und dann gruene Augen,
 * sieht beides - auch bevor er etwas gekauft hat.
 */
export type Probe = Readonly<Partial<Record<Platz, Wahl>>>;

/** `a` kommt zur Probe auf seinen Platz; die anderen Plaetze bleiben, wie sie sind. */
export function probieren(p: Probe, a: Artikel): Probe {
  const zeit = Math.max(0, ...Object.values(p).map((w) => w!.zeit)) + 1;
  return { ...p, [a.platz]: { id: a.grund ? "" : a.id, zeit } };
}

/** Kann `a` nicht zugleich mit `b` getragen werden? In beide Richtungen, siehe Artikel.nichtMit. */
export const konflikt = (a: Artikel, b: Artikel): boolean =>
  a.platz !== b.platz && !a.grund && !b.grund
  && !!(a.nichtMit?.some((n) => n === b.id || n === b.platz) || b.nichtMit?.some((n) => n === a.id || n === a.platz));

/**
 * WAS DER WOLF AUF JEDEM PLATZ TRAEGT - mit Probe, wenn eine da ist.
 *
 * Angelegt zaehlt nur, was man besitzt; zur Probe zaehlt alles. Danach die
 * Konflikte aus dem Katalog: Der Reihe nach vom Juengsten zum Aeltesten
 * bleibt jeder Artikel, der sich mit keinem schon gebliebenen beisst; die
 * anderen Plaetze fallen auf ihre Grundausstattung. Das geschieht beim
 * LESEN, nicht beim Anlegen: So stimmt es auch, wenn der Abgleich die Wahl
 * zweier Geraete zusammenlegt oder der Katalog spaeter eine Regel bekommt.
 */
export function getrageneAlle(s: FanshopStand, k: readonly Artikel[], probe: Probe = {}): Map<Platz, Artikel> {
  const kandidaten: Array<{ a: Artikel; rang: [number, number, string] }> = [];
  const grund = new Map<Platz, Artikel>();
  for (const p of PLAETZE) {
    const g = k.find((x) => x.platz === p && x.grund);
    if (g) grund.set(p, g);
    const pr = probe[p], an = s.angelegt[p];
    const wahl = pr ?? an;
    if (!wahl?.id) continue;
    const a = k.find((x) => x.id === wahl.id && x.platz === p);
    if (!a || (!pr && !besitzt(s, a))) continue;
    kandidaten.push({ a, rang: [pr ? 1 : 0, wahl.zeit, a.id] });
  }
  kandidaten.sort((x, y) => y.rang[0] - x.rang[0] || y.rang[1] - x.rang[1] || (x.rang[2] < y.rang[2] ? 1 : -1));
  const aus = new Map(grund);
  const geblieben: Artikel[] = [];
  for (const { a } of kandidaten) {
    if (geblieben.some((b) => konflikt(a, b))) continue;
    geblieben.push(a);
    aus.set(a.platz, a);
  }
  return aus;
}

/** Was auf einem Platz getragen wird - ein Artikel aus dem Katalog oder keiner. */
export function getragen(s: FanshopStand, k: readonly Artikel[], platz: Platz, probe: Probe = {}): Artikel | undefined {
  return getrageneAlle(s, k, probe).get(platz);
}

// --- NEU ---------------------------------------------------------------------

/**
 * "NEU" HEISST: DAS KANNST DU DIR JETZT LEISTEN, und du hast es noch nicht
 * gesehen.
 *
 * Nicht "alles, was nicht gesehen ist": Dann stuende beim ersten Besuch an
 * jedem Artikel NEU, und das Wort hiesse nichts. So erscheint der Punkt auf
 * der Kachel genau dann, wenn das Spielen etwas Neues erreichbar gemacht hat -
 * oder ein neuer Artikel in den Katalog kam, den man sich leisten kann. Er
 * verschwindet, sobald der Reiter mit dem Artikel einmal offen war.
 */
export function istNeu(s: FanshopStand, a: Artikel, punkte: number): boolean {
  return !besitzt(s, a) && a.preis <= punkte && !s.gesehen.includes(a.id);
}

export const gibtNeues = (s: FanshopStand, k: readonly Artikel[], punkte: number): boolean =>
  k.some((a) => istNeu(s, a, punkte));

/** Ein Unterreiter war offen: Was auf seinem Platz neu war, ist jetzt gesehen. */
export function ansehen(s: FanshopStand, k: readonly Artikel[], platz: Platz, punkte: number): FanshopStand {
  const neu = k.filter((a) => a.platz === platz && istNeu(s, a, punkte)).map((a) => a.id);
  return neu.length ? { ...s, gesehen: [...s.gesehen, ...neu].sort() } : s;
}

/** Ohne Punktzahl, fuer Kinder: "noch 40 Punkte". */
export const fehltText = (fehlt: number): string => `noch ${fehlt} ${fehlt === 1 ? "Punkt" : "Punkte"}`;

// --- AUSSEHEN ----------------------------------------------------------------

/**
 * Was der Wolf traegt, so wie es das Zeichnen braucht. Fehlende Felder
 * bleiben, wie die Vorlage ist. Diese Form reicht die Szene je Wolf-Sprite
 * weiter - zwei Woelfe im Koop koennen zwei verschiedene haben.
 */
export interface Look {
  readonly fell?: Verlauf;
  /** Der Verlauf ist schon fertig gerechnet - bei `ton` aus der Fellfarbe dieses Looks. */
  readonly muster?: { readonly name: string; readonly verlauf: Verlauf };
  readonly trikot?: Verlauf;
  readonly schuhe?: Verlauf;
  /** Was auf dem Kopf sitzt, von unten nach oben (Reihenfolge der PLAETZE). */
  readonly aufsaetze?: readonly string[];
  /**
   * Aufsaetze in anderer Farbe (ADR 0095): Bild -> Verlauf. Fehlt ein Bild,
   * bleibt der Aufsatz in den Farben seiner Zeichnung.
   */
  readonly aufsatzVerlauf?: Readonly<Record<string, Verlauf>>;
  /** Die Farbe der Iris (#RRGGBB). Fehlt sie, bleiben die Augen blau. */
  readonly augen?: string;
}

/** Der Look aus dem Stand - mit `probe` so, wie die Vorschau im Laden ihn zeigt. */
export function look(s: FanshopStand, k: readonly Artikel[], probe: Probe = {}): Look {
  const l: { -readonly [K in keyof Look]: Look[K] } = {};
  const getragene = getrageneAlle(s, k, probe);
  let muster: { name: string; ton?: number; verlauf?: Verlauf } | null = null;
  const aufsaetze: string[] = [];
  const aufsatzVerlauf: Record<string, Verlauf> = {};
  for (const p of PLAETZE) {
    const a = getragene.get(p)?.aussehen;
    if (!a) continue;
    if (a.art === "fellfarbe") l.fell = a.verlauf;
    else if (a.art === "fellmuster") muster = { name: a.muster, ...(a.ton !== undefined ? { ton: a.ton } : {}), ...(a.verlauf ? { verlauf: a.verlauf } : {}) };
    else if (a.art === "trikot") l.trikot = a.verlauf;
    else if (a.art === "schuhe") l.schuhe = a.verlauf;
    else if (a.art === "aufsatz") { aufsaetze.push(a.bild); if (a.verlauf) aufsatzVerlauf[a.bild] = a.verlauf; }
    else if (a.art === "augen") l.augen = a.farbe;
  }
  // Das Muster erst nach der Fellfarbe: Sein Ton ist eine Stufe genau dieses Fells.
  if (muster) l.muster = { name: muster.name, verlauf: muster.verlauf ?? abstufen(l.fell ?? VORLAGE.fell, muster.ton ?? 0) };
  if (aufsaetze.length) l.aufsaetze = aufsaetze;
  if (Object.keys(aufsatzVerlauf).length) l.aufsatzVerlauf = aufsatzVerlauf;
  return l;
}

/**
 * Ein kurzer, fester Schluessel fuer ein Aussehen - gleiche Looks teilen sich
 * eine Textur. Die Augen haengen nur an, wenn sie anders sind, und ein
 * einzelner Aufsatz steht da, wo frueher der Kopf-Artikel stand: So behaelt
 * jeder Look ohne Augenfarbe und mit hoechstens einem Aufsatz seinen alten
 * Schluessel und Texturnamen. Ein umgefaerbter Aufsatz traegt seine drei
 * Toene am Namen (ADR 0095); einer in seinen eigenen Farben heisst wie vorher.
 */
export const lookSchluessel = (l: Look): string =>
  JSON.stringify([l.fell, l.muster, l.trikot, l.schuhe, l.aufsaetze?.length ? l.aufsaetze.map((n) => aufsatzName(l, n)).join("+") : undefined,
                  ...(l.augen ? [l.augen] : [])]);

/** Ein Aufsatz mit seiner Farbe als Name: "kappe" oder "kappe:#..#..#..". */
export function aufsatzName(l: Look, bild: string): string {
  const v = l.aufsatzVerlauf?.[bild];
  return v ? `${bild}:${v.dunkel}${v.mittel}${v.hell}` : bild;
}

/**
 * Zur Probe: der Look, wenn `a` angelegt waere - auch wenn man ihn noch nicht
 * hat. Fuer die Kartenbilder und das Vorladen; am Stand aendert sich nichts.
 */
export function anprobieren(s: FanshopStand, k: readonly Artikel[], a: Artikel, probe: Probe = {}): Look {
  return look(s, k, probieren(probe, a));
}

/** Was der grosse Knopf im Laden zu einem Artikel anbietet. */
export type Angebot =
  | { readonly art: "kaufen"; readonly preis: number }
  | { readonly art: "fehlt"; readonly fehlt: number }
  | { readonly art: "anziehen" }
  | { readonly art: "ausziehen" }
  | { readonly art: "traegt" };

/**
 * Ausziehen gibt es nur, wo "nichts" ein Aussehen ist (Grundausstattung mit
 * `leer`: Kopf, Muster) - ein Wolf ohne Trikot oder Fell gibt es nicht. Dort
 * zieht man etwas anderes an.
 */
export function angebot(s: FanshopStand, k: readonly Artikel[], a: Artikel, punkte: number): Angebot {
  if (!besitzt(s, a)) return a.preis <= punkte ? { art: "kaufen", preis: a.preis } : { art: "fehlt", fehlt: a.preis - punkte };
  if (getragen(s, k, a.platz)?.id !== a.id) return { art: "anziehen" };
  return !a.grund && k.some((x) => x.platz === a.platz && x.grund && x.leer) ? { art: "ausziehen" } : { art: "traegt" };
}
