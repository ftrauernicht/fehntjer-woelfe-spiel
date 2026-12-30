/**
 * WAS NUR ZU ZWEIT GEHT - ohne Phaser (ADR 0053, Stufe 6 Teil 2).
 *
 * Drei Koop-Stellen, aus dem Plan "Menue, Profile, Koop" (Stufe 6):
 *
 *   Raeuberleiter  Ein Wolf hockt, der andere springt ihm auf den Kopf und
 *                  fliegt hoeher, als einer allein springt - ueber eine Mauer.
 *                  Dahinter ist eine Pforte, die nur von innen aufgeht.
 *   Zwei Platten   Ein Schleusentor geht auf, solange auf beiden Platten
 *                  einer steht, und bleibt kurz offen, damit beide durchkommen.
 *   Doppelpass     Der Ball muss von einem Wolf zum anderen und dann ins Tor,
 *                  jedes Stueck binnen PASS.ZEIT. Dann geht ein Tor auf.
 *   Kammer         Eine Schleuse: Zwei Platten oeffnen das obere Tor, und der
 *                  Kammerboden faehrt erst hinunter, wenn beide an Bord sind
 *                  und das Tor hinter ihnen zu ist ("Alle an Bord!"). Unten
 *                  geht das untere Tor auf. Immer ist hoechstens eins offen.
 *   Turm           Eine Plattform, auf die man nur mit Raeuberleiter kommt.
 *
 * Was nur zu zweit geht, steht nur in Koop-Leveln (ADR 0044, Punkt 2): Ein
 * Einzellevel laesst sich immer allein schaffen. `koopRegeln` prueft das fuer
 * `npm run level:pruefen`, `startbar` fuer Levelauswahl und Szene.
 *
 * Alles in Kacheln, ausser wo "px" steht. Nur + - * / und Math.min/max/abs:
 * Hier wird im Spielablauf gerechnet (ADR 0050).
 */
import { ABSPRUNG, KACHEL, SCHWERKRAFT } from "./werte.ts";

export type Leveltyp = "allein" | "zuzweit";

/**
 * Eine Mauer, `hoch` Kacheln ueber dem Boden, mit einer Pforte unten, die nur von hinten aufgeht.
 * `art` ist nur das Bild: eine Klinkermauer mit Pforte (ohne Angabe) oder eine Wallhecke mit Hecktor.
 */
export interface LeiterEintrag { readonly x: number; readonly breite: number; readonly hoch: number; readonly art?: "mauer" | "wallhecke" }
/**
 * Zwei Platten (linke Kanten) und das Tor, das sie oeffnen. `art` ist nur das Bild: ein Schleusentor
 * (ohne Angabe) oder ein Weidegatter in einer dichten Wallhecke.
 */
export interface PlattenEintrag { readonly a: number; readonly b: number; readonly sperre: number; readonly art?: "schleuse" | "gatter" }
/**
 * Wo der Ball liegt, wo das Tor steht (linke Kante, Oeffnung nach links) und welches Tor ein Treffer
 * oeffnet: ein Schleusentor, (`art: "scheune"`) das gruene Tor einer Scheune oder (`art: "hof"`) die
 * grosse Tuer eines Gulfhofs.
 */
export interface PassEintrag { readonly ball: number; readonly tor: number; readonly sperre: number; readonly art?: "schleuse" | "scheune" | "hof" }
/**
 * Eine Schleusenkammer. `platten`: linke Kanten der zwei Platten auf dem oberen Ufer (Zeile `oben`).
 * Das obere Tor steht bei `von`, das untere endet bei `bis`; dazwischen faehrt der Kammerboden von
 * Zeile `oben` nach Zeile `unten`.
 */
export interface KammerEintrag {
  readonly platten: readonly [number, number]; readonly von: number; readonly bis: number;
  readonly oben: number; readonly unten: number;
}
/**
 * Ein Turm: links bei `x`, oben eine Plattform `hoch` Kacheln ueber dem Boden, `breite` breit. `art`
 * ist nur das Bild: ein Aussichtsturm (ohne Angabe), ein Heuboden in der Scheune oder ein Baumhaus.
 */
export interface TurmEintrag { readonly x: number; readonly breite: number; readonly hoch: number; readonly art?: "aussicht" | "heuboden" | "baumhaus" | "strohmiete" }
/** Was nur zur Ansicht dasteht (Haeuser, Laternen, Tiere); `bis` fuer Gebaeude und Zaeune mit Laenge. */
export type BauEintrag = readonly [x: number,
  art: "verlaatshus" | "laterne" | "kiebitz" | "museum" | "glockenhaus" | "gulfhof" | "kuh" | "weide", bis?: number];

export interface KoopDaten {
  /** Ohne Angabe "allein". */
  readonly LEVELTYP?: Leveltyp;
  readonly LEITERN?: ReadonlyArray<LeiterEintrag>;
  readonly PLATTEN?: ReadonlyArray<PlattenEintrag>;
  readonly PAESSE?: ReadonlyArray<PassEintrag>;
  readonly KAMMERN?: ReadonlyArray<KammerEintrag>;
  readonly TUERME?: ReadonlyArray<TurmEintrag>;
  readonly BAUTEN?: ReadonlyArray<BauEintrag>;
}

export const leveltyp = (L: KoopDaten): Leveltyp => L.LEVELTYP ?? "allein";
export const hatKoopStellen = (L: KoopDaten): boolean =>
  !!(L.LEITERN?.length || L.PLATTEN?.length || L.PAESSE?.length || L.KAMMERN?.length || L.TUERME?.length);
/** Ein Koop-Level startet nur zu zweit. */
export const startbar = (L: KoopDaten, spieler: number): boolean => leveltyp(L) === "allein" || spieler >= 2;
export const NUR_ZU_ZWEIT = "Geht nur zu zweit";

// --- Raeuberleiter -------------------------------------------------------------

export const RAEUBER = {
  /** Aufwaerts in px/s, wer vom Kopf des anderen abspringt (allein: ABSPRUNG 776). */
  SCHWUNG: 900,
  /** So lange kuerzt Loslassen der Sprungtaste den Schwung nicht (s) - ein Kind haelt nicht unbedingt. */
  HALTEN: 0.45,
  /** Waagerecht so nah muessen die beiden uebereinander sein (px). */
  NAH: 30,
  /** So viel darf die Sohle beim Auftreffen neben dem Kopf liegen (px). */
  FANG: 12,
  /**
   * Kopfhoehe des Hockenden, vorsichtig gerechnet (Kacheln): Die Szene nimmt
   * die wirkliche Oberkante des Koerpers, gemessen 1,44.
   */
  KOPF: 1.35,
} as const;

/**
 * So hoch kommt die Sohle allein (Kacheln), nach oben abgeschaetzt: v^2 / 2g.
 * In 60 Schritten je Sekunde sind es v*dt/2 weniger - wer pruefen will, dass
 * man allein NICHT hinaufkommt, nimmt die obere Grenze.
 */
export const SOLO_HOEHE = ABSPRUNG * ABSPRUNG / (2 * SCHWERKRAFT) / KACHEL;
/** So hoch kommt sie mit Raeuberleiter, vom Kopf aus, nach unten abgeschaetzt (in Schritten von 1/60 s). */
export const RAEUBER_HOEHE = RAEUBER.KOPF
  + (RAEUBER.SCHWUNG * RAEUBER.SCHWUNG / (2 * SCHWERKRAFT) - RAEUBER.SCHWUNG / 120) / KACHEL;
/** So hoch ist die Pforte in der Mauer. */
export const PFORTE_HOCH = 2.4;

export interface Unten { x: number; kopf: number; hockt: boolean; amBoden: boolean }
export interface Oben { x: number; fuss: number; fussVorher: number; vy: number }

/**
 * Springt `oben` gerade auf den Kopf von `unten`? Die Woelfe gehen durch-
 * einander hindurch; gezaehlt wird, wenn die Sohle in diesem Schritt von oben
 * durch die Kopfhoehe kommt (y waechst nach unten).
 */
export function raeuberleiter(unten: Unten, oben: Oben): boolean {
  return unten.hockt && unten.amBoden && oben.vy > 0
    && Math.abs(oben.x - unten.x) <= RAEUBER.NAH
    && oben.fussVorher <= unten.kopf + RAEUBER.FANG && oben.fuss >= unten.kopf - RAEUBER.FANG;
}

/** Steht ein Wolf hinter der Mauer, gleich an der Pforte? Dann schiebt er den Riegel auf. */
export const amRiegel = (e: LeiterEintrag, x: number, amBoden: boolean): boolean =>
  amBoden && x > (e.x + e.breite) * KACHEL && x < (e.x + e.breite + 2) * KACHEL;

// --- Schleusentore -------------------------------------------------------------

export const SPERRE = {
  /** Hoeher, als man mit Raeuberleiter kommt: Wer allein hinueberspringt, kaeme nicht zurueck. */
  BREIT: 0.7, HOCH: 6.3,
  /** Sekunden fuer ganz auf und ganz zu. */
  AUF: 0.6, ZU: 1.2,
  /** So lange bleibt es offen, nachdem einer von der Platte gegangen ist (s). */
  NACHLAUF: 2.5,
  /** Ab diesem Anteil kommt ein Wolf darunter durch. */
  DURCH: 0.6,
} as const;
export const PLATTE_BREIT = 3;

/** `auf` 0 zu bis 1 offen; `offen` heisst: bleibt offen, fuer immer. */
export interface SperrenStand { auf: number; frei: number; offen: boolean }

/**
 * Ein Takt eines Tors. `gefordert`: Es soll aufgehen (beide Platten besetzt).
 * `drin`: Es steht jemand darunter - dann schliesst es nicht, nie.
 */
export function sperreSchritt(s: SperrenStand, gefordert: boolean, drin: boolean, dt: number): void {
  if (s.offen || gefordert) { s.frei = 0; s.auf = Math.min(1, s.auf + dt / SPERRE.AUF); return; }
  s.frei += dt;
  if (s.frei > SPERRE.NACHLAUF && !drin) s.auf = Math.max(0, s.auf - dt / SPERRE.ZU);
}

export const durchlaessig = (s: SperrenStand): boolean => s.auf >= SPERRE.DURCH;

/** Steht ein Wolf auf der Platte mit linker Kante `a`? */
export const aufPlatte = (a: number, x: number, amBoden: boolean, aufHoehe: boolean): boolean =>
  amBoden && aufHoehe && x >= a * KACHEL && x <= (a + PLATTE_BREIT) * KACHEL;

// --- Doppelpass ----------------------------------------------------------------

export const PASS = {
  /** Sekunden fuer jedes Stueck: vom ersten zum zweiten Tritt, vom zweiten ins Tor. */
  ZEIT: 3,
  /** Ein Zuspiel, kein Schuss: flacher und langsamer als ein Tritt (SCHUSS_WUCHT 620). */
  TEMPO: 380, HUB: 240, REIBUNG: 230, ABPRALL: 0.35,
  /** Liegt der Ball so lange abseits, kommt er an seinen Platz zurueck (s). */
  RUHE: 4,
} as const;

/** Wer zuletzt getreten hat und wann; -1, wenn noch keiner. */
export interface PassStand {
  letzter: number; tLetzter: number; vorletzter: number; tVorletzter: number; treffer: boolean;
  /** Wie lange der Ball schon abseits liegt (s); nach PASS.RUHE kommt er an seinen Platz. */
  ruhe: number;
}

export const passStart = (): PassStand => ({ letzter: -1, tLetzter: 0, vorletzter: -1, tVorletzter: 0, treffer: false, ruhe: 0 });

export function passGetreten(p: PassStand, nr: number, uhr: number): void {
  if (p.letzter === nr) { p.tLetzter = uhr; return; }   // derselbe nochmal: kein Pass, die Uhr laeuft neu
  p.vorletzter = p.letzter; p.tVorletzter = p.tLetzter;
  p.letzter = nr; p.tLetzter = uhr;
}

/** Zaehlt ein Treffer jetzt? Zwei verschiedene haben getreten, und keins der beiden Stuecke dauerte zu lang. */
export const passZaehlt = (p: PassStand, uhr: number): boolean =>
  p.vorletzter >= 0 && p.letzter !== p.vorletzter
  && p.tLetzter - p.tVorletzter <= PASS.ZEIT && uhr - p.tLetzter <= PASS.ZEIT;

/** Liegt der Ball (Mitte, px) in der Oeffnung des Tors? Das Tor ist 3,2 Kacheln breit und 4 hoch. */
export const imTor = (torX: number, boden: number, x: number, y: number): boolean =>
  x > (torX + 0.4) * KACHEL && x < (torX + 2.9) * KACHEL && y > (boden - 3.6) * KACHEL;

// --- Schleusenkammer ------------------------------------------------------------

export const KAMMER = {
  /** Sekunden fuer die ganze Fahrt hinunter. */
  SINKEN: 3,
  /** Die Krone beider Kammertore (Zeile): hoeher, als die Raeuberleiter vom oberen Ufer traegt. */
  TOR_OBEN: 3.5,
  /** So nah (Kacheln) hinter dem oberen Tor kann einer es von innen oeffnen - nur, solange der andere draussen ist. */
  INNEN: 1.5,
  /** Dicke des Kammerbodens (px), er ist ein Kahn. */
  DECK: 18,
} as const;

/** `tiefe` 0 oben bis 1 unten; `faehrt`: auf dem Weg hinunter; `unten`: angekommen, fuer immer. */
export interface KammerStand { tiefe: number; faehrt: boolean; unten: boolean }

/** Wo die Oberkante des Kammerbodens steht (Zeile). */
export const kammerBoden = (e: KammerEintrag, k: KammerStand): number => e.oben + k.tiefe * (e.unten - e.oben - KAMMER.DECK / KACHEL);

/** Steht ein Wolf (Mitte, px) in der Kammer, zwischen den Toren? */
export const inKammer = (e: KammerEintrag, x: number): boolean =>
  x > (e.von + SPERRE.BREIT + 0.3) * KACHEL && x < (e.bis - SPERRE.BREIT - 0.3) * KACHEL;

export interface KammerLage {
  /** Beide Platten besetzt? */
  platten: boolean;
  /** Steht einer drinnen am oberen Tor, waehrend der andere draussen ist? */
  innen: boolean;
  /** Sind alle Woelfe (lebend, keiner in der Blase) an Bord und stehen? */
  alleAnBord: boolean;
  /** Steht jemand unter dem oberen oder dem unteren Tor? */
  unterA: boolean; unterB: boolean;
  /** Stehen alle wieder oben vor der Kammer (nach einem Sturz an der Fahne davor eingesetzt)? */
  alleOben: boolean;
}

/**
 * Ein Takt der Schleuse. Das obere Tor folgt den Platten (oder dem, der drinnen
 * auf den anderen wartet), bleibt nie offen stehen und schliesst nie auf jemandem.
 * Ist es zu und sind alle an Bord, faehrt der Boden hinunter. Unten geht das
 * untere Tor auf und bleibt offen. Gibt true zurueck, wenn die Fahrt gerade beginnt.
 */
export function kammerSchritt(k: KammerStand, a: SperrenStand, b: SperrenStand, l: KammerLage, dt: number): boolean {
  let los = false;
  // Wer nach einem Sturz wieder oben steht, findet die Schleuse, wie sie am Anfang war: Sonst
  // stuende er vor einem Tor, das nie wieder aufgeht.
  if (k.unten && l.alleOben) { k.unten = false; k.tiefe = 0; b.offen = false; }
  if (!k.faehrt && !k.unten) {
    sperreSchritt(a, l.platten || l.innen, l.unterA, dt);
    if (l.alleAnBord && a.auf === 0) { k.faehrt = true; los = true; }
  } else sperreSchritt(a, false, l.unterA, dt);
  if (k.faehrt) {
    k.tiefe = Math.min(1, k.tiefe + dt / KAMMER.SINKEN);
    if (k.tiefe >= 1) { k.faehrt = false; k.unten = true; }
  }
  if (k.unten) b.offen = true;
  sperreSchritt(b, false, l.unterB, dt);
  return los;
}

// --- Der Stand aller Stellen ---------------------------------------------------

export interface KoopStand {
  /** Je Stelle ein Tor, in der Folge LEITERN (Pforte), PLATTEN, PAESSE, KAMMERN (oberes und unteres Tor). */
  sperren: SperrenStand[];
  paesse: PassStand[];
  kammern: KammerStand[];
  /** Je Wolf: wie lange der Raeuberleiter-Schwung noch nicht gekuerzt wird (s). */
  schwung: number[];
}

export function koopStart(L: KoopDaten, woelfe: number): KoopStand {
  const n = (L.LEITERN?.length ?? 0) + (L.PLATTEN?.length ?? 0) + (L.PAESSE?.length ?? 0) + 2 * (L.KAMMERN?.length ?? 0);
  return {
    sperren: Array.from({ length: n }, () => ({ auf: 0, frei: 0, offen: false })),
    paesse: (L.PAESSE ?? []).map(passStart),
    kammern: (L.KAMMERN ?? []).map(() => ({ tiefe: 0, faehrt: false, unten: false })),
    schwung: Array.from({ length: woelfe }, () => 0),
  };
}

/**
 * Wo jedes Tor steht, in derselben Folge wie `KoopStand.sperren`: von bis, in Kacheln. `links` und
 * `rechts`: auf welcher Zeile man davor und dahinter steht, wo es nicht BODEN_ZEILE ist (Schleuse).
 */
export function sperrenLage(L: KoopDaten): Array<{ von: number; bis: number; links?: number; rechts?: number }> {
  return [
    ...(L.LEITERN ?? []).map((e) => ({ von: e.x, bis: e.x + e.breite })),
    ...(L.PLATTEN ?? []).map((e) => ({ von: e.sperre, bis: e.sperre + SPERRE.BREIT })),
    ...(L.PAESSE ?? []).map((e) => ({ von: e.sperre, bis: e.sperre + SPERRE.BREIT })),
    ...(L.KAMMERN ?? []).flatMap((e) => [{ von: e.von, bis: e.von + SPERRE.BREIT, links: e.oben, rechts: e.oben },
      { von: e.bis - SPERRE.BREIT, bis: e.bis, links: e.oben, rechts: e.unten }]),
  ];
}

/**
 * Trennt Tor `i` gerade? Ein offenes nicht - und das obere Tor einer Schleuse nicht mehr, sobald
 * die Kammer faehrt: Dann sind alle drin, und das Tor liegt hinter ihnen.
 */
export function sperreTrennt(L: KoopDaten, s: KoopStand, i: number): boolean {
  if (durchlaessig(s.sperren[i]!)) return false;
  const k = i - ((L.LEITERN?.length ?? 0) + (L.PLATTEN?.length ?? 0) + (L.PAESSE?.length ?? 0));
  if (k >= 0 && k % 2 === 0) { const ks = s.kammern[k / 2]!; if (ks.faehrt || ks.unten) return false; }
  return true;
}

/** Die linke Kante des ersten geschlossenen Tors zwischen zwei Stellen (px), sonst null. */
export function getrennt(L: KoopDaten, s: KoopStand, xa: number, xb: number): number | null {
  const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
  let erste: number | null = null;
  for (const [i, g] of sperrenLage(L).entries()) {
    if (!sperreTrennt(L, s, i)) continue;
    const von = g.von * KACHEL, bis = g.bis * KACHEL;
    if (lo < von && hi > bis && (erste === null || von < erste)) erste = von;
  }
  return erste;
}

/**
 * Bis wohin zaehlt "vorn" fuer die Eckfahnen? Nicht ueber ein geschlossenes Tor
 * hinaus: Sonst holte, wer allein drueben ist, eine Fahne, an der beide
 * wieder einsetzen - auf der falschen Seite.
 */
export function grenze(L: KoopDaten, s: KoopStand, x: number): number {
  let g = x;
  for (const [i, t] of sperrenLage(L).entries())
    if (sperreTrennt(L, s, i) && t.von * KACHEL < g) g = Math.min(g, t.von * KACHEL);
  return g;
}

// --- Was level:pruefen dazu sagt -------------------------------------------------

export interface Befund { ok: boolean; text: string }

/**
 * DIE REGELN FUER KOOP-STELLEN. `kanal`: wo Wasser ist. Was nur zu zweit geht,
 * steht nur in Koop-Leveln; jede Stelle ist allein zu, zu zweit sicher offen.
 */
export function koopRegeln(L: KoopDaten, kanal: ReadonlyArray<readonly [number, number]>): Befund[] {
  const b: Befund[] = [];
  const typ = leveltyp(L);
  if (!hatKoopStellen(L)) return b;
  b.push({ ok: typ === "zuzweit", text: `Koop-Stellen nur im Koop-Level (LEVELTYP "${typ}")` });
  const nass = (von: number, bis: number) => kanal.some(([v, w]) => bis > v && von < w);
  for (const e of L.LEITERN ?? []) {
    b.push({ ok: e.hoch >= SOLO_HOEHE + 0.4 && e.hoch <= RAEUBER_HOEHE - 0.6,
      text: `Raeuberleiter bei ${e.x}: Mauer ${e.hoch} hoch - allein zu hoch (${SOLO_HOEHE.toFixed(2)} + 0,4), zu zweit sicher (${RAEUBER_HOEHE.toFixed(2)} - 0,6)` });
    b.push({ ok: !nass(e.x - 3, e.x + e.breite + 3), text: `Raeuberleiter bei ${e.x}: Mauer, Anlauf und Pforte an Land` });
  }
  for (const e of L.PLATTEN ?? []) {
    const vorn = Math.min(e.a, e.b), hinten = Math.max(e.a, e.b);
    b.push({ ok: hinten + PLATTE_BREIT <= e.sperre && vorn + PLATTE_BREIT <= hinten && e.sperre - vorn <= 12,
      text: `Zwei Platten bei ${e.a} und ${e.b}: beide vor dem Tor bei ${e.sperre}, getrennt, nah genug fuer den Nachlauf` });
    b.push({ ok: !nass(vorn - 1, e.sperre + SPERRE.BREIT + 1), text: `Zwei Platten bei ${e.a}: Platten und Tor an Land` });
  }
  for (const e of L.PAESSE ?? []) {
    b.push({ ok: e.ball + 6 <= e.tor && e.ball + 2 <= e.sperre,
      text: `Doppelpass bei ${e.ball}: Platz zum Zuspielen vor dem Tor bei ${e.tor}, Schleusentor bei ${e.sperre}` });
    b.push({ ok: !nass(e.ball - 6, e.tor + 3.2), text: `Doppelpass bei ${e.ball}: Spielfeld und Tor an Land` });
  }
  for (const e of L.KAMMERN ?? []) {
    const [p, q] = [Math.min(...e.platten), Math.max(...e.platten)];
    b.push({ ok: p + PLATTE_BREIT <= q && q + PLATTE_BREIT <= e.von && e.von - p <= 12,
      text: `Schleuse bei ${e.von}: beide Platten vor dem oberen Tor, getrennt, nah genug fuer den Nachlauf` });
    b.push({ ok: e.bis - e.von >= 8, text: `Schleuse bei ${e.von}: in die Kammer (${e.bis - e.von} Kacheln) passen beide mit Abstand` });
    b.push({ ok: e.oben - KAMMER.TOR_OBEN >= RAEUBER_HOEHE + 0.5,
      text: `Schleuse bei ${e.von}: Die Tore (Krone ${KAMMER.TOR_OBEN}) sind auch mit Raeuberleiter vom Ufer (${e.oben}) nicht zu ueberspringen` });
    b.push({ ok: e.unten - e.oben >= 2 && e.unten - e.oben <= 4,
      text: `Schleuse bei ${e.von}: ${e.unten - e.oben} Kacheln hinunter - eine Fahrt, die man sieht, und kein Abgrund` });
  }
  for (const e of L.TUERME ?? []) {
    b.push({ ok: e.hoch >= SOLO_HOEHE + 0.4 && e.hoch <= RAEUBER_HOEHE - 0.6,
      text: `Turm bei ${e.x}: Plattform ${e.hoch} hoch - allein zu hoch, mit Raeuberleiter sicher` });
    b.push({ ok: !nass(e.x - 2, e.x + e.breite + 2), text: `Turm bei ${e.x}: an Land` });
  }
  return b;
}
