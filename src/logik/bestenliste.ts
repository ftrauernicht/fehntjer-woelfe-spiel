/**
 * DIE WELTWEITE BESTENLISTE - Rangfolge, Namen, Anzeige (ADR 0060).
 *
 * Eine Liste je Level, Leveldaten und Kategorie ("allein", "zuzweit"). Allein
 * steht ein Profil darin hoechstens einmal, mit seinem besten Lauf; zu zweit
 * steht jedes Paar einmal, mit seinem besten Lauf und beiden Namen (ADR 0086). Die Werte
 * eines Eintrags kommen aus dem Nachspielen auf dem Dienst (logik/lauf.ts).
 * Bis dahin darf ein Lauf mit den Werten des Geraets VORLAEUFIG darin stehen,
 * wenn sie moeglich sind (`vorabWerte`, ADR 0080); eingetragen wird davon nie
 * etwas.
 *
 * Reine Rechnung ohne Phaser, Browser oder Node: Spiel, Dienst und Pruefungen
 * benutzen dieselben Funktionen.
 */
import { alleNamen, GESPERRTE_ZAHLEN, ZAHL_BIS } from "./namen.ts";
import { LISTEN_LEVEL, RAENGE, type Kategorie, type LaufDaten, type Rang } from "./lauf.ts";
import { levelEintrag } from "./level-liste.ts";
import { startbar } from "./koop-stellen.ts";
import { KACHEL, RENN_TEMPO } from "./werte.ts";

export const LISTE_LAENGE = 10;
export const KATEGORIEN: readonly Kategorie[] = ["allein", "zuzweit"];

/** Was die Liste ueber einen Eintrag weiss. */
export interface Eintrag {
  readonly rang: Rang;
  readonly baelle: number;
  readonly zeitMs: number;
  /** Wann eingereicht (ms) - bei Gleichstand gewinnt, wer frueher da war. */
  readonly eingereicht: number;
}

/**
 * Welche Listen es gibt: je Level, das eine Liste hat, die Kategorien, in
 * denen man es spielen kann. Ein Level nur fuer zwei hat keine Liste "allein".
 */
export function listen(): Array<{ level: string; titel: string; kategorien: Kategorie[] }> {
  return LISTEN_LEVEL.map((level) => {
    const e = levelEintrag(level)!;
    return { level, titel: e.titel,
             kategorien: KATEGORIEN.filter((k) => startbar(e.daten, k === "zuzweit" ? 2 : 1)) };
  });
}

export const rangWert = (r: Rang): number => RAENGE.indexOf(r) + 1;
export const rangAusWert = (w: number): Rang | null => RAENGE[w - 1] ?? null;

/**
 * Wer steht weiter oben? Negativ: `a` vor `b`.
 *
 * Erst der Pokal (Platin vor Gold vor Silber vor Bronze), dann die Baelle,
 * dann die Zeit, zuletzt wer frueher eingereicht hat. So zaehlt zuerst, was
 * das Spiel als Ziel setzt - Platin ist Vollstaendigkeit (ADR 0026) -, und
 * unter gleich Vollstaendigen die Schnelligkeit.
 */
export function vergleichen(a: Eintrag, b: Eintrag): number {
  return rangWert(b.rang) - rangWert(a.rang) || b.baelle - a.baelle || a.zeitMs - b.zeitMs
    || a.eingereicht - b.eingereicht;
}

export const besser = (a: Eintrag, b: Eintrag): boolean => vergleichen(a, b) < 0;

// --- VORLAEUFIG: DIE WERTE DES GERAETS, NUR WENN SIE MOEGLICH SIND (ADR 0080) --------------

/**
 * Anteil der reinen Laufzeit bis zum Tor, unter dem keine Zeit vorlaeufig in
 * die Liste kommt. Die besten gelernten Wege brauchen das 1,2- bis 1,4-fache
 * von "Stadion-x durch Hoechsttempo"; Rueckenwind und Rueckstoss schieben
 * kurz schneller. 0,7 laesst dafuer reichlich Luft und haelt trotzdem jede
 * erfundene Zeit von ein paar Sekunden heraus.
 */
export const UNTERGRENZE_ANTEIL = 0.7;

/** So schnell geht dieses Level hoechstens (ms) - grob, fuer die Plausibilitaet, nicht fuer die Liste. */
export function untergrenzeMs(level: string): number {
  const e = levelEintrag(level);
  return e ? Math.floor(UNTERGRENZE_ANTEIL * (e.daten.STADION.x * KACHEL / RENN_TEMPO) * 1000) : Infinity;
}

/**
 * Was vorlaeufig in der Liste stehen darf, bis das Nachspielen entscheidet -
 * oder null, wenn das Geraet nichts mitschickt oder etwas Unmoegliches:
 * mehr Baelle, als das Level hat; Platin ohne alle Baelle; eine Zeit unter
 * der Untergrenze des Levels. Pokal und Baelle kommen vom Geraet, die Zeit
 * aus den Bildlaengen des Laufs selbst - genau die Zahl, die nach der
 * Pruefung in der Liste steht. Ein Lauf ohne Vorab-Werte wird trotzdem
 * geprueft; er steht dann eben erst danach drin.
 */
export function vorabWerte(d: Pick<LaufDaten, "lauf" | "zeitMs">): { rang: Rang; baelle: number; zeitMs: number } | null {
  const g = d.lauf.geraet, e = levelEintrag(d.lauf.level);
  if (!g || !e || !RAENGE.includes(g.rang)) return null;
  const gesamt = e.daten.BAELLE.length;
  if (!Number.isInteger(g.baelle) || g.baelle < 0 || g.baelle > gesamt) return null;
  if (g.rang === "platin" && g.baelle !== gesamt) return null;
  if (!(d.zeitMs >= untergrenzeMs(d.lauf.level))) return null;
  return { rang: g.rang, baelle: g.baelle, zeitMs: d.zeitMs };
}

let namen: ReadonlySet<string> | null = null;

/**
 * Der Name eines Profils, wie er in der Liste steht - nur wenn er aus den
 * Wortlisten kommt (ADR 0047) und seine Zahl erlaubt ist. Sonst null: Ein
 * Name, den kein Spiel wuerfeln kann, kommt nicht in eine oeffentliche Liste.
 */
export function listenName(profil: { name?: unknown; zahl?: unknown } | null | undefined): string | null {
  namen ??= new Set(alleNamen());
  const name = profil?.name, zahl = profil?.zahl;
  if (typeof name !== "string" || !namen.has(name)) return null;
  if (!Number.isInteger(zahl) || (zahl as number) < 1 || (zahl as number) > ZAHL_BIS
      || GESPERRTE_ZAHLEN.includes(zahl as number)) return null;
  return `${name} ${zahl as number}`;
}

/**
 * DIE UNTERSCHEIDUNGSNUMMER: vier Ziffern aus der Profil-ID.
 *
 * "Flinker Wolf 7" gibt es auf vielen Geraeten. In der Liste soll man sich
 * trotzdem wiederfinden und zwei gleiche Namen auseinanderhalten. Die ID
 * selbst wird nie gezeigt; aus ihr gerechnet (FNV-1a) ist die Nummer auf
 * jedem gekoppelten Geraet dieselbe. Gleiche Nummern bei gleichem Namen sind
 * moeglich, aber selten (1 zu 9000) - verwechselt werden kann nur der Name,
 * nicht der Eintrag.
 */
export function unterscheidung(id: string): string {
  let h = 0x811c9dc5;
  const t = `fehntjer-woelfe:liste:${id}`;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return String(1000 + (h % 9000));
}

/**
 * "Flinker Wolf 7 · 4821" - oder der Ersatz, wenn der Name nicht aus den Listen kommt.
 * `betreiber`: ein Name, den der Betreiber vergeben hat (ADR 0096, Stufe 2, im Leitstand
 * geprueft); er steht dann statt des Namens aus den Listen da, mit derselben Nummer.
 */
export function anzeigeName(profil: { name?: unknown; zahl?: unknown } | null | undefined, id: string, betreiber: string | null = null): string {
  return `${betreiber ?? listenName(profil) ?? "Treuer Wolf"} · ${unterscheidung(id)}`;
}

/** So heisst in der Liste, wer zu zweit ohne Profil mitgespielt hat (ADR 0086). */
export const GAST_NAME = "Gast";

/**
 * DER NAME EINES EINTRAGS ZU ZWEIT (ADR 0086): die Namen der Profile, die den
 * Lauf eingereicht haben, Spieler 1 zuerst, mit "&" verbunden - "Flinker
 * Wolf 7 · 4821 & Kluge Möwe 3 · 1234". Spielte der andere ohne Profil, steht
 * "& Gast" dabei. Fehlt die zweite Einreichung noch (oder ist ihr Profil
 * geloescht), steht nur der eine Name da: Einen Namen, den sein Profil nicht
 * selbst eingereicht hat, schreibt der Dienst nie in die Liste.
 */
export function paarName(namen: readonly string[], gast: boolean): string {
  return [...namen, ...(gast && namen.length === 1 ? [GAST_NAME] : [])].join(" & ");
}

/** 1:23,45 - Minuten, Sekunden, Hundertstel; unter einer Minute 23,45 s. */
export function listenZeit(ms: number): string {
  const h = Math.round(ms / 10), s = Math.floor(h / 100), rest = String(h % 100).padStart(2, "0");
  return s < 60 ? `${s},${rest} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")},${rest}`;
}

/** Was ein Lauf gerade ist - so, wie es ein Kind liest: als ganzer Satz, mit "Zeit" statt "Lauf". */
export type LaufStatus = "lokal" | "wartet" | "pruefen" | "eingetragen" | "ueberholt" | "abgelehnt";

/** `drin`: Der Lauf steht schon vorlaeufig in der Liste (ADR 0080). */
export function statusText(s: LaufStatus, drin = false): string {
  switch (s) {
    case "lokal": return "Deine Zeit ist noch nicht geschickt.";
    case "wartet": case "pruefen": return drin ? "Deine Zeit steht schon drin und wird noch geprüft." : "Deine Zeit wird geprüft.";
    case "eingetragen": return "Deine Zeit steht in der Liste.";
    case "ueberholt": return "Deine bessere Zeit steht in der Liste.";
    case "abgelehnt": return "Diese Zeit zählt leider nicht.";
  }
}

/** Warum ein Lauf nicht anerkannt wurde - fuer Erwachsene, nicht fuer die Liste. */
export function grundText(grund: string | null | undefined): string {
  switch (grund) {
    case "leveldaten": return "Das Level hat sich seitdem geändert.";
    case "nicht-geschafft": return "Beim Prüfen kam der Wolf nicht ins Ziel.";
    case "laenge": return "Der Lauf ging über das Ziel hinaus.";
    case "zeit": return "Das Prüfen hat zu lange gedauert.";
    case "nicht-mehr-nachspielbar": return "Seit dem letzten Update lässt sich der Lauf nicht mehr prüfen.";
    case "absturz": return "Beim Prüfen ist das Spiel mehrmals stehen geblieben.";
    // Gibt es seit ADR 0080 nicht mehr neu (technische Fehler verwerfen keinen Lauf), aeltere Zeilen tragen ihn noch.
    case "pruefung-gescheitert": return "Die Prüfung hat mehrmals nicht geklappt.";
    default: return "Der Lauf ließ sich nicht prüfen.";
  }
}
