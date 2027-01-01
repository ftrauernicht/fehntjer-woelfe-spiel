/**
 * STIMMT EIN LEVEL IN SICH? - die Regeln, ohne Phaser und ohne Dateisystem (ADR 0033, 0094).
 *
 * Bisher standen diese Regeln in werkzeug/level-pruefen.mjs und galten nur fuer
 * die eingebauten Level. Der Levelmaker braucht sie im Browser, waehrend gebaut
 * wird. Darum stehen sie hier, und level-pruefen.mjs ruft sie auf:
 *
 *   levelRegeln     was fuer jedes Level gilt - Pokal und Tor, Boden, Figuren,
 *                   Strasse, Koop-Stellen.
 *   eingebautRegeln was nur fuer die eingebauten Level gilt - Saison allein,
 *                   Koop zu zweit, Laenge 90 bis 120 s (ADR 0036). Die Messungen
 *                   (Archiv des Sammlers, feste Folge zu zweit) liest das Werkzeug
 *                   und gibt sie herein.
 *   marktRegeln     was ein Level aus dem Levelmaker zusaetzlich einhalten muss -
 *                   erlaubte Groesse und Bausteine, Teile im Atlas, Start auf
 *                   festem Boden, alles liegt auf (auflage.ts), und das Ziel ist
 *                   ueberhaupt zu erreichen (Sprung-Tabelle).
 *
 * Die Masse der Kulissenteile (kulisse-teile.json) kommen als Eingabe: Node
 * liest sie aus der Datei, der Browser aus dem Atlas.
 *
 * Jeder Befund hat einen Text fuer Entwickler und, wenn er rot ist, einen fuer
 * Kinder (`kind`) und die Stelle im Level (`x`), an die der Levelmaker springt.
 */
import { befundeAus, freieTeile, HOECHSTE_LUFT, levelPlatzieren, sperrend, STEG_ART, type Befund, type Flaeche, type Teile } from "./auflage.ts";
import { GROESSEN } from "./bauplan.ts";
import type { Level } from "./level.ts";
import { STRASSE_BREIT } from "./dorf.ts";
import { eigeneTuer, koopRegeln, leveltyp } from "./koop-stellen.ts";
import { tabellenHoehe, tabellenWeite } from "./sprung-tabelle.ts";
import { werkzeugTabellen } from "./levelmaker-teile.ts";
import { kranLage, kurreLage } from "./hafen.ts";
import { WAAGE_RUHE } from "./markt.ts";
import { FUCHS_WERT, FUND_WERT, k, KACHEL, KEILER_ANSTOSS, KEILER_WERT } from "./werte.ts";

/**
 * WIE LANG EIN EINGEBAUTES LEVEL IST, in Sekunden Spielzeit auf dem Platin-Weg:
 * alle Baelle, durchs Tor, kein Sturz. Das schafft ein Mensch erst nach einigen
 * Anlaeufen; beim ersten Mal braucht er zwei- bis dreimal so lang. Fuer Level
 * aus dem Levelmaker gilt das nicht: Die Groesse begrenzt sie.
 */
export const LAENGE = [90, 120] as const;

/**
 * regel: rot haelt den Bau (und das Einreichen) an. hinweis: wird immer gezeigt,
 * haelt nicht an. nebenbei: nur in der ausfuehrlichen Ausgabe.
 */
export type Stufe = "regel" | "hinweis" | "nebenbei";

export interface Regelbefund {
  readonly ok: boolean;
  readonly text: string;
  readonly stufe: Stufe;
  /** Wo im Level (Kacheln), wenn es eine Stelle gibt. */
  readonly x?: number;
  /** Was ein Kind im Levelmaker liest - bei Befunden, die nicht ok sind. */
  readonly kind?: string;
}

type Sammler = (ok: boolean, text: string, mehr?: { x?: number | undefined; kind?: string; stufe?: Stufe }) => void;

function sammler(): { aus: Regelbefund[]; pruefe: Sammler } {
  const aus: Regelbefund[] = [];
  const pruefe: Sammler = (ok, text, mehr = {}) => {
    aus.push({ ok, text, stufe: mehr.stufe ?? "regel",
      ...(mehr.x !== undefined ? { x: mehr.x } : {}), ...(!ok && mehr.kind ? { kind: mehr.kind } : {}) });
  };
  return { aus, pruefe };
}

/** Breite eines Kulissenteils in Kacheln. Ein Teil, das die Szene immer braucht, muss es geben. */
function breiteVon(teile: Teile, name: string): number {
  const t = teile[name];
  if (!t) throw new Error(`${name} fehlt in kulisse-teile.json - erst \`npm run kulisse\``);
  return t.breite / KACHEL;
}

// --- Fuer jedes Level ---------------------------------------------------

/** WAS FUER JEDES LEVEL GILT - eingebaut oder aus dem Levelmaker. */
export function levelRegeln(L: Level, teile: Teile): Regelbefund[] {
  const { aus, pruefe } = sammler();
  const breit = (name: string) => breiteVon(teile, name);

  // --- Pokal und Tor
  const g = L.GRENZEN;
  const baelle = L.BAELLE.length;
  const fuechse = L.FUECHSE.length * FUCHS_WERT, keiler = L.KEILER.length * (KEILER_WERT + KEILER_ANSTOSS);
  const funde = L.POKALE.reduce((n, p) => n + (FUND_WERT[p[2] as keyof typeof FUND_WERT] ?? 0), 0);
  const ohne = fuechse + keiler + funde, alles = ohne + baelle;
  pruefe(g.bronze < g.silber && g.silber < g.gold, `Schwellen steigen: ${g.bronze} < ${g.silber} < ${g.gold}`,
    { kind: "Für Silber braucht man mehr Punkte als für Bronze, für Gold noch mehr." });
  pruefe(ohne < g.gold, `Gold geht nicht ohne Baelle: ${ohne} ohne (Fuechse ${fuechse}, Keiler ${keiler}, Funde ${funde}) < ${g.gold}`,
    { kind: "Gold muss man sich mit Bällen verdienen. Leg mehr Bälle hin." });
  pruefe(g.gold <= alles, `Gold ist erreichbar: ${g.gold} <= ${alles} (dazu ${baelle} Baelle)`,
    { kind: "So viele Punkte gibt es im Level gar nicht. Leg mehr Bälle hin." });
  const zettel = L.ZETTEL ?? [];
  if (zettel.length) pruefe(g.torBaelle === 0 && new Set(zettel.map((z) => z[1])).size === zettel.length,
    `Das Tor verlangt den Einkaufszettel (${zettel.map((z) => z[1]).join(", ")}) statt einer Ballzahl`);
  else pruefe(g.torBaelle > 0 && g.torBaelle <= baelle / 2,
    `Das Tor verlangt ${g.torBaelle} von ${baelle} Baellen - hoechstens die Haelfte, Verpassen ist erlaubt`,
    { kind: baelle < 2 ? "Leg mindestens zwei Bälle hin. Das Tor will welche sehen." : "Das Tor will höchstens die Hälfte der Bälle." });
  const hinten = [...L.BAELLE, ...zettel, ...L.POKALE, ...L.FUECHSE, ...L.KEILER].filter((e) => e[0] >= L.STADION.x);
  pruefe(!hinten.length, `Nichts zu holen liegt hinter dem Tor bei ${L.STADION.x}${hinten.length ? `: ${JSON.stringify(hinten)}` : ""}`,
    { x: hinten[0]?.[0], kind: "Hinter dem Tor holt das keiner mehr ab. Leg es davor." });

  // --- Boden: auf der Bodenzeile wechseln sich Land und Kanal lueckenlos ab
  const land = L.GELAENDE.filter(([, , z]) => z === L.BODEN_ZEILE).map(([v, b]) => [v, b, "Land"] as const);
  const spannen = [...land, ...L.KANAL.map(([v, b]) => [v, b, "Kanal"] as const)].sort((a, b) => a[0] - b[0]);
  let x = 0; const bruch: string[] = []; let bruchX: number | undefined;
  for (const [v, b, art] of spannen) { if (Math.abs(v - x) > 1e-6) { bruch.push(`${x}->${v} (${art})`); bruchX ??= x; } x = b; }
  if (Math.abs(x - L.LEVEL_BREITE) > 1e-6) { bruch.push(`endet bei ${x}, Level bei ${L.LEVEL_BREITE}`); bruchX ??= x; }
  pruefe(!bruch.length, `Land und Kanal decken 0 bis ${L.LEVEL_BREITE} ohne Luecke und Ueberlappung${bruch.length ? `: ${bruch.join(", ")}` : ""}`,
    { x: bruchX, kind: "Hier fehlt unten Boden oder Wasser." });
  const enden = breit("moor-links") + breit("moor-rechts");
  // Der erste und der letzte Lauf reichen ueber den Bildrand - ihnen fehlt ein Ende, nicht Platz.
  const kurz = land.filter(([v, b]) => b - v < enden - 1e-6);
  if (kurz.length) pruefe(true, `HINWEIS Laeufe unter ${enden.toFixed(1)} Kacheln (ihre Enden ueberlappen): ${kurz.map(([v, b]) => `${v}-${b}`).join(", ")}`,
    { stufe: "nebenbei" });
  pruefe(L.STADION.x + breit("stadiontor") + 2 <= L.LEVEL_BREITE, `Das Stadion (${L.STADION.x}) passt vor das Levelende ${L.LEVEL_BREITE}`,
    { x: L.STADION.x, kind: "Das Stadion passt nicht mehr ins Level. Schieb es nach links." });

  // --- Figuren
  const raus = [...L.FUECHSE, ...L.KEILER].filter(([gx, , v, b]) => !(v <= gx && gx <= b));
  pruefe(!raus.length, `Jeder Gegner beginnt in seinem Revier${raus.length ? `: ${JSON.stringify(raus)}` : ""}`,
    { x: raus[0]?.[0], kind: "Hier steht ein Gegner außerhalb seines Weges." });
  const rettung = L.RETTUNG.map((r) => Array.isArray(r) ? (r as number[])[0]! : r);
  const nass = rettung.filter((r) => L.KANAL.some(([v, b]) => r > v && r < b));
  pruefe(rettung.length > 0 && !nass.length && rettung.every((r, i) => !i || r > rettung[i - 1]!),
    `Rettungspunkte an Land und in Reihenfolge: ${rettung.join(", ")}${nass.length ? ` - im Wasser: ${nass.join(", ")}` : ""}`,
    { x: nass[0], kind: rettung.length ? "Eine Fahne steht im Wasser." : "Stell mindestens eine Fahne auf." });

  // --- Strasse: Wo Autos fahren und Kugeln rollen, liegt nichts, was man holen soll, und niemand laeuft dort.
  const fahrbahn = [...(L.QUERUNGEN ?? []).map((q) => [q.x, q.x + STRASSE_BREIT] as const),
    ...(L.KUGELN ?? []).map((e) => [Math.min(e.von, e.bis), Math.max(e.von, e.bis)] as const),
    ...(L.SCOOTER ?? []).map((e) => [e.von, e.bis + breit("autoscooter")] as const)];
  if (fahrbahn.length) {
    const drauf = (v: number, b: number) => fahrbahn.some(([a, c]) => b > a && v < c);
    const teilBreit = (e: readonly unknown[]) => breit(typeof e[1] === "string" && teile[e[1]] ? e[1] : "ball");
    const falsch = [
      ...[...L.BAELLE, ...zettel, ...L.DINGE, ...L.SCHMUCK].filter((e) => e.at(-1) !== "oben" && e.at(-1) !== "mitte"
        && drauf(e[0], e[0] + teilBreit(e))),
      ...[...L.FUECHSE, ...L.KEILER].filter((f) => drauf(f[2], f[3])),
      ...rettung.filter((r) => drauf(r, r + 0.5)).map((r) => [r, "rettung"])];
    pruefe(!falsch.length, `Auf der Fahrbahn liegt, steht und laeuft nichts${falsch.length ? `: ${JSON.stringify(falsch)}` : ""}`);
  }

  // --- Koop: was nur zu zweit geht, und was dazu passt.
  for (const b of koopRegeln(L, L.KANAL)) pruefe(b.ok, b.text, { kind: "An einer Zu-zweit-Stelle passt etwas nicht." });
  // Vom Schild (3,5 Kacheln vor der Stelle) bis hinter das Tor laeuft kein Fuchs: Wer dort zu zweit
  // knobelt, soll nicht nebenbei ausweichen muessen.
  const stellen: Array<readonly [number, number]> = [
    ...(L.LEITERN ?? []).map((e) => [e.x - 4, e.x + e.breite + 2] as const),
    ...(L.PLATTEN ?? []).map((e) => [Math.min(e.a, e.b) - 4, e.sperre + 2] as const),
    ...(L.PAESSE ?? []).map((e) => [e.ball - 6, Math.max(e.tor + 4, e.sperre + 2)] as const),
    ...(L.KAMMERN ?? []).map((e) => [Math.min(...e.platten) - 4, e.bis + 2] as const),
    ...(L.TUERME ?? []).map((e) => [e.x - 4, e.x + e.breite + 2] as const),
    ...(L.TUEREN ?? []).filter((e) => eigeneTuer(L, e)).map((e) => [e.x - 4, e.riegel + 2] as const),
    // Sackaufzug: vom Schild ueber beide Koerbe; Fluegelbremse: von der Platte bis hinter die Galerie.
    ...(L.AUFZUEGE ?? []).map((e) => [Math.min(e.a, e.b, e.schild ?? e.b - 3.5) - 1, Math.max(e.a, e.b) + 4] as const),
    ...(L.BREMSEN ?? []).map((e) => {
      const m = L.MUEHLEN?.[e.muehle];
      if (!m) throw new Error(`BREMSEN: Muehle ${e.muehle} fehlt`);
      return [Math.min(e.platte, m.galerie[0]) - 4, Math.max(e.ast[1], m.galerie[1]) + 2] as const;
    }),
  ];
  if (stellen.length) {
    const dort = [...L.FUECHSE, ...L.KEILER].filter((f) => stellen.some(([a, b]) => f[3] > a && f[2] < b));
    pruefe(!dort.length, `Kein Gegner an einer Koop-Stelle${dort.length ? `: ${JSON.stringify(dort)}` : ""}`,
      { x: dort[0]?.[0], kind: "An einer Zu-zweit-Stelle läuft ein Gegner. Dort soll man in Ruhe knobeln." });
  }
  return aus;
}

// --- Nur fuer eingebaute Level ------------------------------------------

/** Wie ein eingebautes Level in der Liste steht. */
export interface EingebautesLevel {
  readonly name: string;
  readonly daten: Level;
  /** In LEVEL_LISTE (Saison), KOOP_LEVEL oder BUEHNEN. */
  readonly liste: "saison" | "koop" | "buehne";
  readonly laengstens?: number;
}

/** Was das Werkzeug ueber die Laenge gemessen hat - nur, wenn es zu genau diesen Leveldaten gehoert. */
export interface Laengenmessung {
  /** Platin-Weg des Sammlers in Sekunden, null: keiner fuer diese Daten. */
  readonly platin: number | null;
  /** Feste Folge zu zweit, null: keine fuer diese Daten. */
  readonly zuzweit: { readonly ende: string; readonly sekunden: number; readonly getreten?: number } | null;
}

/** WAS NUR FUER DIE EINGEBAUTEN LEVEL GILT - Saison allein, Koop zu zweit, die Laenge (ADR 0036). */
export function eingebautRegeln(e: EingebautesLevel, m: Laengenmessung): Regelbefund[] {
  const { aus, pruefe } = sammler();
  const { name, daten: L } = e;
  const laengstens = e.laengstens ?? LAENGE[1];
  if (e.liste === "saison") pruefe(leveltyp(L) === "allein", `Saison-Level ist allein zu schaffen (LEVELTYP "${leveltyp(L)}")`);
  if (e.liste === "koop") pruefe(leveltyp(L) === "zuzweit", `Koop-Level hat LEVELTYP "zuzweit"`);
  if (e.liste === "buehne") return aus; // Testbuehne: keine Laenge, kein Lerner
  if (e.liste === "koop") {
    // Zu zweit: Die feste Folge muss zu genau diesen Daten gehoeren und das Ziel erreichen.
    if (!m.zuzweit)
      pruefe(true, `HINWEIS Zu zweit nicht nachgewiesen: keine Folge fuer diese Leveldaten (folge-zuzweit.mjs --regie werkzeug/regie/${name}.mjs)`,
        { stufe: "hinweis" });
    else {
      const s = m.zuzweit.sekunden;
      pruefe(m.zuzweit.ende === "geschafft", `Zu zweit geschafft mit fester Folge: ${s.toFixed(0)} s, ${m.zuzweit.getreten ?? "?"} Baelle im Tor`);
      pruefe(s >= LAENGE[0] && s <= laengstens, `Laenge zu zweit: ${s.toFixed(0)} s, soll ${LAENGE[0]} bis ${laengstens} s`);
    }
  }
  else if (m.platin === null)
    pruefe(true, `HINWEIS Laenge nicht gemessen: kein Platin-Weg fuer diese Leveldaten (lerner.mjs ${name} sammler)`, { stufe: "hinweis" });
  else pruefe(m.platin >= LAENGE[0] && m.platin <= laengstens, `Laenge: Platin-Weg ${m.platin.toFixed(0)} s, soll ${LAENGE[0]} bis ${laengstens} s`);
  return aus;
}

// --- Nur fuer Level aus dem Levelmaker ------------------------------------

/**
 * DIE BAUSTEINE: Nur diese Tabellen darf ein Level aus dem Levelmaker fuellen. Seit ADR 0097
 * (Betreiber 31.12.2026) sind das alle, fuer die der Levelmaker ein Werkzeug hat
 * (logik/levelmaker-teile.ts) - also alle Tabellen der eingebauten Level ausser AUSNAHMEN.
 * Zu zweit kommen die Stellen dazu, die nur zu zweit gehen; in einem Allein-Level sind sie verboten.
 */
const ALLEIN_GRUND = ["LEVEL_BREITE", "BODEN_ZEILE", "OBEN", "LEVELTYP", "GRENZEN", "GELAENDE", "KANAL", "NIEDRIG", "DINGE",
  "SCHMUCK", "POKALE", "BAELLE", "KLAPPEN", "KAEHNE", "STADION", "RETTUNG", "FUECHSE", "KEILER", "EINWEG"];
const ALLEIN = [...new Set([...ALLEIN_GRUND, ...werkzeugTabellen(false)])];
export const GRUNDBAUSTEINE: { readonly allein: readonly string[]; readonly zuzweit: readonly string[] } = {
  // EINWEG nur mit der Art STEG_ART: der Steg aus dem Levelmaker (Stufe 2, Betreiber 31.12.2026).
  allein: ALLEIN,
  zuzweit: werkzeugTabellen(true).filter((t) => !ALLEIN.includes(t)),
};
/**
 * Was als DING oder SCHMUCK im Levelmaker stehen darf (Rolle in kulisse-teile.json): jedes Teil mit einer
 * dieser Rollen, in beiden Tabellen. In den eingebauten Leveln steht Wollgras als Ding und ein Baumstumpf
 * als Schmuck, und was dort steht, darf im Levelmaker nicht rot werden.
 */
const DING_ROLLEN = new Set(["plattform", "hindernis", "schmuck"]);

/**
 * So hoch ueber der Sohle erreicht der Wolf einen Ball - grosszuegig gerechnet (Kacheln).
 * Der Koerper ist je nach Aussehen 1,3 bis 1,6 Kacheln hoch; mit 2 sagt die Regel eher
 * "erreichbar" als zu Unrecht "unerreichbar".
 */
const GREIFT_HOCH = 2;

export interface MarktLevel {
  readonly kopf: { readonly typ: "allein" | "zuzweit"; readonly groesse: number };
  readonly level: Level;
}

/** WAS EIN LEVEL AUS DEM LEVELMAKER EINHALTEN MUSS - dazu alles aus levelRegeln. */
/** So viele Baelle braucht ein Level aus dem Levelmaker mindestens. */
export const MINDEST_BAELLE = 3;

export function marktRegeln(b: MarktLevel, teile: Teile): Regelbefund[] {
  const { aus, pruefe } = sammler();
  const L = b.level, typ = b.kopf.typ;

  pruefe((GROESSEN as readonly number[]).includes(L.LEVEL_BREITE) && L.LEVEL_BREITE === b.kopf.groesse,
    `Groesse ${L.LEVEL_BREITE} ist eine der Groessen ${GROESSEN.join(", ")} und passt zum Kopf (${b.kopf.groesse})`,
    { kind: "Das Level hat keine erlaubte Größe." });
  pruefe(leveltyp(L) === typ, `LEVELTYP "${leveltyp(L)}" passt zum Kopf ("${typ}")`, { kind: "Allein oder zu zweit passt nicht zum Level." });

  // --- Nur Grundbausteine
  const erlaubt = new Set<string>([...GRUNDBAUSTEINE.allein, ...(typ === "zuzweit" ? GRUNDBAUSTEINE.zuzweit : [])]);
  const gefuellt = (wert: unknown) => Array.isArray(wert) ? wert.length > 0 : wert !== undefined;
  const fremd = Object.keys(L).filter((t) => !erlaubt.has(t) && gefuellt((L as unknown as Record<string, unknown>)[t]));
  const zuZweitAllein = typ === "allein" ? GRUNDBAUSTEINE.zuzweit.filter((t) => gefuellt((L as unknown as Record<string, unknown>)[t])) : [];
  pruefe(!fremd.length, `Nur Grundbausteine${fremd.length ? `, dazu: ${fremd.join(", ")}` : ""}`, {
    kind: zuZweitAllein.length ? "Zu-zweit-Stellen gibt es nur in Zu-zweit-Leveln." : "Diesen Baustein gibt es im Levelmaker noch nicht." });

  // --- Mindestens drei Baelle (Entscheidung des Betreibers, ADR 0094 Nachtrag): sonst gaebe es
  // Level, deren Tor mit einem einzigen Ball aufgeht und deren Bronze null ist. Nur fuer den Levelmaker;
  // levelRegeln und eingebautRegeln bleiben, wie sie sind.
  pruefe(L.BAELLE.length >= MINDEST_BAELLE, `Mindestens ${MINDEST_BAELLE} Baelle (${L.BAELLE.length})`,
    { kind: `Leg noch mehr Bälle hin. Mindestens ${MINDEST_BAELLE}.` });

  // --- Einwegboeden nur als Steg: Galerie, Dach und Rah gehoeren zu Bildern, die der Levelmaker nicht hat.
  const fremdeEinweg = (L.EINWEG ?? []).filter((e) => e[3] !== STEG_ART);
  pruefe(!fremdeEinweg.length, `EINWEG nur als ${STEG_ART}${fremdeEinweg.length ? `: ${JSON.stringify(fremdeEinweg)}` : ""}`,
    { x: fremdeEinweg[0]?.[0], kind: "Diesen Baustein gibt es im Levelmaker noch nicht." });

  // --- Teile, die es im Atlas gibt und die dorthin passen
  const unbekannt = [...L.DINGE.filter(([, n]) => !DING_ROLLEN.has(teile[n]?.rolle ?? "")),
    ...L.SCHMUCK.filter(([, n]) => !DING_ROLLEN.has(teile[n]?.rolle ?? ""))];
  pruefe(!unbekannt.length, `Dinge und Schmuck gibt es im Atlas, mit passender Rolle${unbekannt.length ? `: ${JSON.stringify(unbekannt)}` : ""}`,
    { x: unbekannt[0]?.[0], kind: "Dieses Teil kennt das Spiel nicht." });

  // --- Wer Hunger hat, gibt seinen Pokal erst fuer ein Broetchen her, und das gibt es nur an einer
  // Fischbude (spiel/hafen.ts). Ohne Bude bleibt der Pokal zu, und "Kommt man hin?" sieht das nicht.
  const hungrigOhneBude = (L.HUNGRIGE ?? []).length > 0 && !(L.BUDEN ?? []).length;
  pruefe(!hungrigOhneBude, "Wer Hunger hat, findet eine Fischbude",
    { x: L.HUNGRIGE?.[0]?.x, kind: "Wer Hunger hat, braucht eine Fischbude." });

  // --- Start: Der Wolf beginnt bei x = 3 auf der Bodenzeile (szene-probe.ts) - dort muss Land sein.
  const START = 3, halb = 0.5;
  const startLand = L.GELAENDE.some(([v, bis, z]) => z === L.BODEN_ZEILE && v <= START - halb && bis >= START + halb)
    && !L.KANAL.some(([v, bis]) => bis > START - halb && v < START + halb)
    && !L.GELAENDE.some(([v, bis, z]) => z < L.BODEN_ZEILE && bis > START - halb && v < START + halb);
  pruefe(startLand, `Start bei x ${START} auf Land der Bodenzeile ${L.BODEN_ZEILE}`,
    { x: 0, kind: "Am Anfang braucht der Wolf festen Boden unter den Pfoten." });

  // --- Alles liegt auf (ADR 0030): dieselbe Rechnung wie schweben-pruefen.mjs.
  const platz = levelPlatzieren(L, teile);
  const befunde = befundeAus(platz);
  for (const v of sperrend(befunde))
    pruefe(false, `Auflage: ${v.verstoss}`, { x: v.xLinks, kind: "Das hier schwebt oder steckt fest. Stell es auf etwas." });

  // --- Erreichbarkeit
  for (const r of erreichbarkeit(L, teile, platz.flaechen, befunde, typ)) aus.push(r);

  return [...levelRegeln(L, teile), ...aus];
}

/** Eine Flaeche, auf der der Wolf stehen kann - in Spielpixeln, wie auflage.ts rechnet. */
export interface Stand {
  readonly art: Flaeche["art"]; readonly von: number; readonly bis: number; readonly oben: number;
  /** Faehrt (Kahn, Wagen, Kran ...): zaehlt als Absprung, bekommt aber selbst keine Sprungmarke. */
  readonly faehrt?: true;
  /** Ein Weg, wie ihn das Kind baut (Boden, Plattform, Steg, Ding) - nicht Dach, Galerie oder Deck eines Bausteins. */
  readonly weg?: true;
}

/** Flaechen aus GELAENDE, EINWEG und DINGE (ids aus auflage.ts). */
const WEG_ID = /^(gelaende|einweg|ding):/;

/**
 * DIE STANDFLAECHEN: die FREIEN Teile aller festen, ruhenden Flaechen (auflage.ts). Wo eine
 * Kiste oder eine Stufe auf dem Boden steht, laeuft der Wolf nicht hindurch, sondern muss hinauf.
 * Die Sprunganzeige des Levelmakers rechnet mit denselben Flaechen wie die Regel.
 *
 * Mit dem Level (`L`) zaehlt auch, was faehrt: Kahn, Wagen, Lore, Tretboot und Klappe ueber ihren
 * ganzen Fahrbereich (so stehen sie schon in auflage.ts), Jolle und Kutter ebenso, Kran und Netzbaum
 * am Anfang und am Ende ihres Weges. Begruendung: Wer draufsteht, faehrt mit - und die Regel soll eher
 * "erreichbar" sagen als zu Unrecht "unerreichbar" (ADR 0097). Die Schranke am
 * Tor zaehlt nie: Sie faellt erst, wenn das Tor offen ist.
 */
export function standflaechen(alle: readonly Flaeche[], L?: Level, teile?: Teile): Stand[] {
  const fest = alle.filter((f) => !f.wasser && !f.beweglich)
    .flatMap((f) => freieTeile(f, alle).map(([von, bis]) => ({ art: f.art, von, bis, oben: f.oben, ...(WEG_ID.test(f.id) ? { weg: true as const } : {}) })))
    .filter((f) => f.bis - f.von >= 4);
  if (!L || !teile) return fest;
  const breit = (n: string) => teile[n]?.breite ?? KACHEL;
  const faehrt: Array<Omit<Stand, "faehrt">> = alle.filter((f) => f.beweglich && !f.wasser && f.art !== "schranke")
    .map((f) => ({ art: f.art, von: f.von, bis: f.bis, oben: f.oben }));
  for (const e of L.JOLLEN ?? []) faehrt.push({ art: "jolle", von: k(e.von), bis: k(e.bis + e.breit), oben: k(e.zeile) });
  for (const e of L.SCHIFFE ?? []) for (const [dx, zeile, n] of e.boeden)
    faehrt.push({ art: "schiff", von: k(e.von + dx), bis: k(e.bis + dx) + breit(n), oben: k(zeile) });
  for (const e of L.KRAENE ?? []) {
    const o = kranLage(e, 0), [x, z] = e.weg.at(-1)!;
    faehrt.push({ art: "kran", von: o.x, bis: o.x + breit("krankiste"), oben: o.y }, { art: "kran", von: k(x), bis: k(x) + breit("krankiste"), oben: k(z) });
  }
  // Die Platte der Waage hebt sich, wenn genug Baelle in der Schale liegen (Gallimarkt: aufs Dach der Waage).
  for (const e of L.WAAGEN ?? []) faehrt.push({ art: "platte", von: k(e.platte[0]), bis: k(e.platte[1]), oben: k(L.BODEN_ZEILE - WAAGE_RUHE - e.hub) });
  for (const e of L.KURREN ?? []) {
    const o = kurreLage(e, 0);
    faehrt.push({ art: "kurre", von: o.x, bis: o.x + breit("kurre"), oben: k(e.hoch) });
  }
  return [...fest, ...faehrt.map((f) => ({ ...f, faehrt: true as const }))];
}

/**
 * KOMMT DER WOLF VON a NACH b? Mit vollem Anlauf, nach der Sprung-Tabelle. Liegen sie
 * uebereinander: hinauf bis zur Sprunghoehe, hinunter, wenn die untere seitlich vorsteht.
 */
export function sprungMoeglich(a: Stand, b: Stand): boolean {
  const gleich = HOECHSTE_LUFT / KACHEL;
  const dy = (a.oben - b.oben) / KACHEL;
  const luecke = Math.max(b.von - a.bis, a.von - b.bis) / KACHEL;
  if (luecke >= 0) { const w = tabellenWeite(dy, true); return w >= 0 && luecke <= w; }
  if (dy > gleich) return dy <= tabellenHoehe(true);
  if (dy >= -gleich) return true;
  return b.bis > a.bis + 1 || b.von < a.von - 1;
}

/**
 * KOMMT MAN HIN? - ein Graph der Standflaechen (alle Flaechen nach dem Platzieren, auflage.ts) mit
 * Kanten, wo die Sprung-Tabelle den Sprung erlaubt.
 *
 * Grosszuegig gerechnet: immer mit vollem Anlauf, ohne Decken, die den Kopf stossen,
 * ohne Teile, die im Weg stehen. Was diese Rechnung fuer unerreichbar haelt, ist es
 * also wirklich; was sie fuer erreichbar haelt, beweist erst das Durchspielen.
 * Zu zweit ist sie nur ein Hinweis: Raeuberleiter und Platten oeffnen Wege, die hier
 * nicht gerechnet werden.
 */
function erreichbarkeit(L: Level, teile: Teile, alle: readonly Flaeche[], befunde: readonly Befund[],
                        typ: "allein" | "zuzweit"): Regelbefund[] {
  const { aus, pruefe } = sammler();
  const stufe: Stufe = typ === "allein" ? "regel" : "hinweis";
  const flaechen = standflaechen(alle, L, teile);
  const hoehe = tabellenHoehe(true);

  const startX = k(3), bodenY = k(L.BODEN_ZEILE);
  const start = flaechen
    .filter((f) => f.von <= startX && startX <= f.bis && f.oben >= bodenY - HOECHSTE_LUFT)
    .sort((a, b) => a.oben - b.oben)[0];
  if (!start) return aus; // Den fehlenden Start meldet marktRegeln schon.

  const erreicht = new Set<Stand>([start]);
  const offen = [start];
  while (offen.length) {
    const a = offen.pop()!;
    for (const b of flaechen) if (!erreicht.has(b) && sprungMoeglich(a, b)) { erreicht.add(b); offen.push(b); }
  }

  // Das Ziel: der Boden unter dem Stadiontor.
  const torX = k(L.STADION.x);
  const ziel = [...erreicht].some((f) => f.art === "gelaende" && f.von <= torX && torX <= f.bis);
  // Die erste Stelle, an der es nicht weitergeht: das rechte Ende der am weitesten rechts erreichten Flaeche.
  const weitest = Math.max(...[...erreicht].map((f) => f.bis)) / KACHEL;
  pruefe(ziel, `Das Stadiontor bei ${L.STADION.x} ist zu erreichen${ziel ? "" : ` - es geht nur bis ${weitest.toFixed(1)}`}`,
    { stufe, x: ziel ? undefined : weitest, kind: "Bis zum Tor kommt man nicht. Hier ist ein Sprung zu weit oder zu hoch." });

  // Baelle: von einer erreichten Flaeche mit einem Sprung zu greifen.
  const greifbar = (links: number, rechts: number, unten: number): boolean => [...erreicht].some((f) => {
    const noetig = (f.oben - unten) / KACHEL - GREIFT_HOCH;
    if (noetig > hoehe) return false;
    const w = Math.max(0, tabellenWeite(Math.max(noetig, -20), true));
    return rechts >= f.von - w * KACHEL && links <= f.bis + w * KACHEL;
  });
  const baelle = befunde.filter((p) => p.tabelle === "BAELLE" && p.y !== null);
  const weg = baelle.filter((p) => !greifbar(k(p.xLinks), k(p.xLinks) + (teile["ball"]?.breite ?? KACHEL), p.y!));
  const genug = baelle.length - weg.length >= L.GRENZEN.torBaelle;
  pruefe(genug, `Genug Baelle fuers Tor erreichbar: ${baelle.length - weg.length} von ${baelle.length}, Tor will ${L.GRENZEN.torBaelle}`,
    { stufe, x: weg[0]?.xLinks, kind: "An zu viele Bälle kommt man nicht heran. Das Tor bleibt dann zu." });
  if (genug) for (const p of weg)
    pruefe(false, `HINWEIS Ball bei ${p.x} ist wohl nicht zu erreichen`,
      { stufe: "hinweis", x: p.xLinks, kind: "An diesen Ball kommt man wohl nicht heran." });
  return aus;
}
