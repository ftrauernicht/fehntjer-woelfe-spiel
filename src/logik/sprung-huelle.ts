/**
 * DIE SPRUNG-HUELLE - wie weit und wie hoch ein Wolf springen kann (ADR 0094).
 *
 * Der Levelmaker soll zeigen "Sprung passt", "zu weit" oder "zu hoch", bevor
 * jemand spielt. Dafuer reicht die Formel aus werte.ts (Weite = Tempo mal
 * Flugzeit) nicht: Das Spiel rechnet in festen Schritten von 1/60 s, mit
 * Kojotenzeit, schwererem Fall und einem Koerper, der an der Kante noch steht,
 * solange ein Stueck von ihm aufliegt. Darum rechnet diese Datei den Sprung
 * Schritt fuer Schritt so nach, wie Szene (bewegen) und Arcade ihn rechnen:
 *
 *   je Bild   1. Arcade: v += g*dt, dann x += vx*dt, y += vy*dt; landen, wenn
 *                die Sohle hoechstens (Schritt + 4 px) in eine Oberkante
 *                eintaucht, sonst an der Wand stehen bleiben (OVERLAP_BIAS 4).
 *             2. Szene: Kojotenzeit, Sprung (ABSPRUNG), Schwerkraft fuer den
 *                naechsten Schritt (FALL_FAKTOR, wenn er faellt), Anlauf mit
 *                BESCHLEUNIGUNG, in der Luft mal LUFT_ANTEIL, hoechstens RENN_TEMPO.
 *
 * DIE PHASE. Im vollen Lauf kommt der Wolf je Bild 7,17 px weiter. Wo er im
 * letzten Bild auf der Kante steht, haengt davon ab, wo er losgelaufen ist -
 * irgendwo zwischen 0 und 7,17 px vor ihr. Davon haengt die Weite um bis zu
 * einen Schritt ab: Im Spiel gemessen 376 px bei der einen, 382 px bei der
 * anderen Phase. Ein Kind waehlt seine Phase nicht. Darum ist `sprungWeite` die
 * Weite, die in JEDER Phase mit dem besten Absprungbild gelingt; was nur bei
 * guenstiger Phase geht, ist Glueck und zaehlt als zu weit.
 *
 * Ob das stimmt, behauptet diese Datei nicht nur: werkzeug/sprung-huelle-pruefen.mjs
 * baut Bauplaene mit Luecken und Stufen knapp innerhalb und einen Spielpixel
 * ausserhalb der Huelle und spielt sie im echten Spiel, Phase fuer Phase -
 * innerhalb muss es gelingen, ausserhalb scheitern.
 *
 * Alle Masse in Kacheln, `dy` nach oben positiv: +2 heisst, die Landeflaeche
 * liegt zwei Kacheln hoeher als die Absprungflaeche, -3 drei tiefer. Die Weite
 * ist die LUECKE von der Kante der Absprungflaeche bis zur Kante der
 * Landeflaeche, so wie sie im Level steht (GELAENDE bis ... GELAENDE von).
 *
 * Gerechnet wird nur mit + - * / (ADR 0050): Browser und Node kommen auf dieselbe Zahl.
 */
import { ABSPRUNG, BESCHLEUNIGUNG, FALL_FAKTOR, FALL_HOECHST, KACHEL, KOJOTE, KOERPER_BREIT, LUFT_ANTEIL, RENN_TEMPO,
  SCHWERKRAFT } from "./werte.ts";
import { RAEUBER } from "./koop-stellen.ts";

const DT = 1 / 60;
/** So tief darf die Sohle in einem Schritt in eine Oberkante tauchen und landet doch (Phaser, OVERLAP_BIAS). */
const BIAS = 4;
/** Laenger fliegt kein Sprung, den die Huelle braucht (Bilder). */
const HOECHSTENS_BILDER = 240;
const B = KOERPER_BREIT * KACHEL;
/** So weit kommt der Wolf im vollen Lauf je Bild (px). */
export const LAUF_SCHRITT = RENN_TEMPO * DT;
/** So viele Bilder vor der Kante beginnt der Anlauf (in vollem Lauf). */
const VORLAUF = 12;
/** In so vielen Bildern zaehlt ein Druck auf Springen: auf der Kante und waehrend der Kojotenzeit danach. */
const ABSPRUNG_BILDER = VORLAUF + 1 + Math.ceil(KOJOTE / DT) + 1;
/** So fein werden die Phasen abgetastet (px). */
const PHASE_SCHRITT = 0.25;

/**
 * Aus dem Stand steht die Mitte des Wolfs so weit vor der Kante (Kacheln): Er steht an der Kante,
 * halb darueber, wie ein Kind, das hinunterschaut. Die Pruefung im Spiel setzt ihn genau so ein.
 */
export const STAND_VOR = 0.01;

interface Sprung {
  /** Luecke in Spielpixeln von der Kante der Absprung- bis zur Kante der Landeflaeche. */
  readonly luecke: number;
  /** Hoehe der Landeflaeche ueber der Absprungflaeche, Spielpixel (nach oben positiv). */
  readonly hoch: number;
  /**
   * Mit Anlauf: die Phase, linke Koerperkante im letzten Bild auf der Kante (px, von -LAUF_SCHRITT
   * ausschliesslich bis 0 ausschliesslich). null: aus dem Stand.
   */
  readonly phase: number | null;
  /** In diesem Bild wird Springen gedrueckt (neu). */
  readonly bild: number;
}

/** Ein Bild der Flugbahn: rechte Koerperkante, Sohle, wie weit sie in diesem Schritt fiel (px). */
interface Punkt { readonly rechts: number; readonly y: number; readonly schritt: number }

/**
 * Spielt einen Sprung nach. Absprungflaeche: Oberkante y = 0, rechte Kante x = 0.
 * Landeflaeche: Oberkante y = -hoch, linke Kante x = luecke, nach rechts und nach
 * unten unbegrenzt (ein Block). Gibt zurueck, ob der Wolf darauf landet.
 */
function springt(s: Sprung, bahn?: Punkt[]): boolean {
  const ziel = s.luecke, oben = -s.hoch;
  // Mit Anlauf: in vollem Lauf, so dass er in Bild VORLAUF zuletzt auf der Kante steht. Aus dem Stand: stehend.
  let x = s.phase !== null ? s.phase - (VORLAUF + 1) * LAUF_SCHRITT : -B / 2 - STAND_VOR * KACHEL;
  let vx = s.phase !== null ? RENN_TEMPO : 0;
  let y = 0, vy = 0, g = SCHWERKRAFT, seitBoden = 0;
  for (let bild = 0; bild < HOECHSTENS_BILDER; bild++) {
    // --- 1. Arcade: erst die Geschwindigkeit, dann der Ort, dann die Koerper.
    vy += g * DT;
    const altY = y;
    x += vx * DT; y += vy * DT;
    const schritt = y - altY;
    bahn?.push({ rechts: x + B, y, schritt });
    let amBoden = false;
    // Absprungflaeche: traegt, solange ein Stueck des Koerpers ueber ihr ist (x < 0).
    if (x < 0 && y > 0 && schritt > 0 && y <= schritt + BIAS) { y = 0; vy = 0; amBoden = true; }
    // Landeflaeche: von oben landen, sonst an ihrer Wand stehen bleiben.
    if (x + B > ziel && y > oben) {
      if (schritt > 0 && y - oben <= schritt + BIAS) return true;
      x = ziel - B; vx = 0;
    }
    // Tiefer als beide Flaechen und nicht gelandet: verloren.
    if (y > Math.max(0, oben) + KACHEL * 3) return false;
    // --- 2. Szene (bewegen): Kojotenzeit, Sprung, Schwerkraft fuer den naechsten Schritt, Anlauf.
    seitBoden = amBoden ? 0 : seitBoden + DT;
    if (bild === s.bild && seitBoden <= KOJOTE) { vy = -ABSPRUNG; seitBoden = 99; }
    g = SCHWERKRAFT * (vy > 0 ? FALL_FAKTOR : 1);
    if (vy > FALL_HOECHST) vy = FALL_HOECHST;
    vx += BESCHLEUNIGUNG * (amBoden ? 1 : LUFT_ANTEIL) * DT;
    if (vx > RENN_TEMPO) vx = RENN_TEMPO;
  }
  return false;
}

/** Die abgetasteten Phasen mit Anlauf (siehe oben); aus dem Stand gibt es nur eine. */
function phasen(anlauf: boolean): ReadonlyArray<number | null> {
  if (!anlauf) return [null];
  const aus: number[] = [];
  for (let p = -PHASE_SCHRITT; p > -LAUF_SCHRITT; p -= PHASE_SCHRITT) aus.push(p);
  return aus;
}

/** Gelingt der Sprung in dieser Phase mit irgendeinem Absprungbild? */
function gelingtBei(luecke: number, hoch: number, phase: number | null): boolean {
  if (phase === null) return springt({ luecke, hoch, phase, bild: 0 });
  for (let bild = 0; bild <= ABSPRUNG_BILDER; bild++) if (springt({ luecke, hoch, phase, bild })) return true;
  return false;
}

const bahnen = new Map<number | null, Punkt[][]>();
/** Jede Flugbahn ohne Landeflaeche, je Absprungbild - einmal gerechnet. */
function flugbahnen(phase: number | null): Punkt[][] {
  let b = bahnen.get(phase);
  if (!b) {
    b = [];
    for (let bild = 0; bild <= (phase === null ? 0 : ABSPRUNG_BILDER); bild++) {
      const bahn: Punkt[] = [];
      springt({ luecke: Infinity, hoch: -KACHEL * 12, phase, bild }, bahn);
      b.push(bahn);
    }
    bahnen.set(phase, b);
  }
  return b;
}

/**
 * Die groesste Luecke ohne Wand (px) in einer Phase: In Bild i landet, wer dort von oben in
 * die Oberkante kommt (hoechstens Schritt + BIAS tief), und die Landeflaeche darf dann bis
 * kurz vor die rechte Koerperkante reichen - frueher beruehrt er sie nicht, er fliegt ja nach
 * rechts. Dasselbe Ergebnis wie `springt` fuer jede Luecke, an deren Wand er nicht
 * hochrutscht; `sprungWeiteEinzeln` rechnet zum Vergleich jede Luecke einzeln.
 */
function weiteOhneWand(hoch: number, phase: number | null): number {
  const oben = -hoch;
  let w = -1;
  for (const bahn of flugbahnen(phase))
    for (const p of bahn) {
      if (p.schritt > 0 && p.y > oben && p.y - oben <= p.schritt + BIAS) w = Math.max(w, Math.ceil(p.rechts) - 1);
      if (p.y > Math.max(0, oben) + KACHEL * 3) break;
    }
  return w;
}

/** Die groesste Luecke (px) in einer Phase, -1 wenn er gar nicht hinaufkommt. */
function weiteBei(hoch: number, phase: number | null): number {
  let w = weiteOhneWand(hoch, phase);
  // Kleine Luecken Pixel fuer Pixel und mit Wand: Wer an der Kante hochrutscht, kommt manchmal
  // noch hinauf, wo der freie Flug es nicht schafft - so entsteht die Sprunghoehe.
  if (w < KACHEL * 2) for (let px = Math.max(0, w + 1); px <= KACHEL * 2; px++) if (gelingtBei(px, hoch, phase)) w = px;
  return w;
}

const merker = new Map<string, number>();

/**
 * DIE GROESSTE LUECKE (Kacheln), ueber die ein Wolf allein auf eine Flaeche `dy`
 * Kacheln hoeher (negativ: tiefer) kommt - mit vollem Anlauf in jeder Phase oder aus
 * dem Stand an der Kante (Mitte an der Kante, STAND_VOR). -1, wenn er gar nicht
 * hinaufkommt. Auf einen Spielpixel genau, `dy` auf einen Spielpixel gerundet.
 */
export function sprungWeite(dy: number, anlauf = true): number {
  const hoch = Math.round(dy * KACHEL);
  const schluessel = `${hoch}|${anlauf}`;
  const da = merker.get(schluessel);
  if (da !== undefined) return da;
  let w = Infinity;
  for (const p of phasen(anlauf)) w = Math.min(w, weiteBei(hoch, p));
  const aus = w < 0 ? -1 : w / KACHEL;
  merker.set(schluessel, aus);
  return aus;
}

/**
 * Wie `sprungWeite`, aber fuer EINE Phase (Anlauf; linke Koerperkante im letzten Bild auf
 * der Kante, px, zwischen -LAUF_SCHRITT und 0). Fuer die Pruefung im Spiel, die ihre Phase misst.
 */
export function sprungWeiteBei(dy: number, phase: number): number {
  const w = weiteBei(Math.round(dy * KACHEL), phase);
  return w < 0 ? -1 : w / KACHEL;
}

/** Wie `sprungWeiteBei`, aber jede Luecke einzeln nachgespielt - langsam, zur Pruefung der schnellen Rechnung. */
export function sprungWeiteEinzeln(dy: number, phase: number | null): number {
  const hoch = Math.round(dy * KACHEL);
  let w = -1;
  for (let px = 0; px <= KACHEL * 12; px++) if (gelingtBei(px, hoch, phase)) w = px;
  return w < 0 ? -1 : w / KACHEL;
}

/**
 * WIE HOCH (Kacheln) kommt ein Wolf allein auf eine Flaeche direkt vor ihm (Luecke 0),
 * in jeder Phase? Auf einen Spielpixel genau.
 */
export function sprungHoehe(anlauf = true): number {
  const schluessel = `hoehe|${anlauf}`;
  const da = merker.get(schluessel);
  if (da !== undefined) return da;
  let h = Infinity;
  for (const p of phasen(anlauf)) {
    let hp = -1;
    for (let px = 0; px <= KACHEL * 6; px++) if (gelingtBei(0, px, p)) hp = px;
    h = Math.min(h, hp);
  }
  merker.set(schluessel, h / KACHEL);
  return h / KACHEL;
}

/**
 * RAEUBERLEITER (zu zweit): so hoch kommt die Sohle (Kacheln ueber dem Boden), wer vom
 * Kopf des Hockenden mit RAEUBER.SCHWUNG abspringt. `kopf` ist die Kopfhoehe des
 * Hockenden; vorgegeben die vorsichtige aus koop-stellen.ts (gemessen sind 1,44).
 * Schritt fuer Schritt wie oben, ohne Waagerechtes.
 */
export function raeuberHoehe(kopf: number = RAEUBER.KOPF): number {
  let y = 0, vy = -RAEUBER.SCHWUNG, hoechst = 0;
  for (let bild = 0; bild < HOECHSTENS_BILDER && vy < 0; bild++) {
    vy += SCHWERKRAFT * DT;
    y += vy * DT;
    if (-y > hoechst) hoechst = -y;
  }
  return kopf + hoechst / KACHEL;
}

/** Fuer die Anzeige im Levelmaker: passt ein Sprung ueber `luecke` Kacheln auf `dy` Kacheln Hoehe? */
export type SprungUrteil = "passt" | "knapp" | "zu-weit" | "zu-hoch";
/** So nah an der Grenze ist ein Sprung "knapp": nur mit gutem Zeitpunkt zu schaffen (Kacheln). */
export const KNAPP = 0.75;

export function sprungUrteil(luecke: number, dy: number, anlauf = true): SprungUrteil {
  const w = sprungWeite(dy, anlauf);
  if (w < 0) return "zu-hoch";
  if (luecke > w) return "zu-weit";
  return luecke > w - KNAPP ? "knapp" : "passt";
}
