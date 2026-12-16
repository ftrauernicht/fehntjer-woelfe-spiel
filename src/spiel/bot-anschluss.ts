import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { botEntscheidet, neuerKopf, STANDARD, FESTGEFAHREN_AB,
         type BotKopf, type Lage, type Stellschrauben,
         type Tastendruck } from "../logik/bot.js";

/** Was der Anschluss aus der Szene braucht. */
export interface BotWelt {
  wolf: Phaser.Physics.Arcade.Sprite;
  statisch: Phaser.Physics.Arcade.StaticBody[];
  baelle: Phaser.Physics.Arcade.Image[];
  gegner: Phaser.Physics.Arcade.Sprite[];
  zielX: number;
  lebt: boolean;
  geschafft: boolean;
  gefuellt: number;
  treffer: number;
  stuerze: number;
  uhr: number;
}

export interface Vorfall {
  was: "tod" | "treffer" | "festgefahren" | "tritt" | "ziel";
  kachel: number;
  zeit: number;
  /** Nur bei "festgefahren": wie lange er dort nicht weiterkam. */
  dauer?: number;
}

/**
 * DER ANSCHLUSS: Er liest die Welt, fuettert die Tasten, schreibt mit.
 *
 * Die ENTSCHEIDUNG steht in logik/bot.ts und kennt kein Phaser. Hier
 * steht nur, wie man aus einer Phaser-Szene die Lage abliest - also das,
 * was ein Mensch mit einem Blick erfasst und ein Programm abtasten muss.
 */
export class BotFahrer {
  tasten: Tastendruck = { links: false, rechts: false, springen: false,
                          hocken: false, schiessen: false };
  private kopf: BotKopf = neuerKopf();
  private vorfaelle: Vorfall[] = [];
  private spur: Array<{ zeit: number; kachel: number }> = [];
  private seitProbe = 0;
  private letzteTreffer = 0;
  private letzteStuerze = 0;
  private letztesGefuellt = 0;
  private festSeit: number | null = null;
  private start = 0;
  private laeuft = false;

  starten(w: BotWelt, schrauben: Stellschrauben = STANDARD): void {
    this.kopf = neuerKopf(w.wolf.x, schrauben);
    this.vorfaelle = [];
    this.spur = [];
    this.seitProbe = 0;
    this.letzteTreffer = w.treffer;
    this.letzteStuerze = w.stuerze;
    this.letztesGefuellt = w.gefuellt;
    this.festSeit = null;
    this.start = w.uhr;
    this.laeuft = true;
  }

  anhalten(): void {
    this.laeuft = false;
    this.tasten = { links: false, rechts: false, springen: false,
                    hocken: false, schiessen: false };
  }

  get aktiv(): boolean { return this.laeuft; }

  schritt(w: BotWelt, dt: number): void {
    if (!this.laeuft) return;
    const lage = this.lageLesen(w);
    this.tasten = botEntscheidet(lage, this.kopf, dt);
    this.mitschreiben(w, dt);
  }

  // ---------------------------------------------------------------- Lesen

  /** Oberkante des hoechsten Tritts in einem Fenster - wie kanteBei. */
  private kante(w: BotWelt, x: number, vonY: number, bisY: number): number | null {
    let beste: number | null = null;
    for (const b of w.statisch) {
      if (!b.enable) continue;
      if (x < b.x || x > b.x + b.width) continue;
      if (b.y < vonY || b.y > bisY) continue;
      if (beste === null || b.y < beste) beste = b.y;
    }
    return beste;
  }

  private lageLesen(w: BotWelt): Lage {
    const k = w.wolf.body as Phaser.Physics.Arcade.Body;
    const amBoden = k.blocked.down || k.touching.down;
    const vorn = k.right + 6;

    // Eine Wand ist, was den Koerper gerade aufhaelt.
    const wandVoraus = k.blocked.right;

    // Eine Stufe ist eine Kante VOR uns, hoeher als wir stehen, aber
    // niedrig genug, um sie zu springen (gemessen steigt der Wolf 144).
    const stufe = this.kante(w, vorn, k.bottom - W.k(2.9), k.bottom - 6);
    const stufeVoraus = stufe === null ? null : k.bottom - stufe;

    /**
     * Ein Abgrund ist dort, wo in Laufrichtung KEIN Boden mehr in
     * Schritthoehe liegt. Abgetastet wird in Vierteln einer Kachel bis
     * drei Kacheln voraus - feiner lohnt nicht, groeber uebersieht
     * schmale Luecken.
     */
    let abgrundIn: number | null = null;
    if (amBoden) {
      for (let d = 0; d <= W.k(3); d += W.k(0.25)) {
        const boden = this.kante(w, vorn + d, k.bottom - 8,
                                 k.bottom + W.k(W.FUCHS_ABSATZ));
        if (boden === null) { abgrundIn = d; break; }
      }
    }

    /**
     * Eine niedrige Decke ist ein Tritt UEBER uns, der tiefer haengt als
     * wir stehen - aber hoeher als wir geduckt sind. Genau dann, und nur
     * dann, hilft Ducken.
     */
    let deckeNiedrig = false;
    for (let d = 0; d <= W.k(1.6); d += W.k(0.4)) {
      const decke = this.kante(w, vorn + d, k.bottom - W.k(2.6), k.bottom - W.k(1.1));
      if (decke !== null && k.bottom - decke < W.k(2.0)) { deckeNiedrig = true; break; }
    }

    const naechstes = <T extends { x: number; y: number }>(
      liste: T[], nurVoraus: boolean,
    ): { dx: number; dy: number } | null => {
      let beste: { dx: number; dy: number } | null = null;
      for (const o of liste) {
        const dx = o.x - w.wolf.x, dy = o.y - w.wolf.y;
        if (nurVoraus && dx < -W.k(1)) continue;
        if (Math.abs(dx) > W.k(6)) continue;
        if (!beste || Math.abs(dx) < Math.abs(beste.dx)) beste = { dx, dy };
      }
      return beste;
    };

    return {
      x: w.wolf.x, y: w.wolf.y, vx: k.velocity.x, vy: k.velocity.y,
      amBoden, lebt: w.lebt, geschafft: w.geschafft,
      wandVoraus, stufeVoraus, abgrundIn, deckeNiedrig,
      landungen: this.landungenVoraus(w, k),
      ball: naechstes(w.baelle.filter(b => b.active), true),
      gegner: naechstes(w.gegner.filter(g => g.active), true),
      zielX: w.zielX,
    };
  }

  /**
   * Die Tritte voraus, auf denen man landen kann.
   *
   * Nur solche, die nicht hoeher liegen als der Wolf springt (gemessen
   * 144 Punkte) und nicht weiter als ein voller Sprung traegt. Sortiert
   * von nah nach fern, damit der Bot den NAECHSTEN nimmt - nicht den
   * bequemsten.
   */
  private landungenVoraus(w: BotWelt, k: Phaser.Physics.Arcade.Body) {
    const treffer: Array<{ linksX: number; rechtsX: number; obenY: number }> = [];
    for (const b of w.statisch) {
      if (!b.enable) continue;
      if (b.x + b.width < k.right) continue;
      if (b.x > k.right + W.k(7)) continue;
      if (b.y < k.bottom - 140) continue;              // zu hoch zum Springen
      if (b.y > k.bottom + W.k(4)) continue;           // zu tief, das ist ein Sturz
      treffer.push({ linksX: b.x, rechtsX: b.x + b.width, obenY: b.y });
    }
    return treffer.sort((a, b2) => a.linksX - b2.linksX);
  }

  // ----------------------------------------------------------- Mitschrift

  private mitschreiben(w: BotWelt, dt: number): void {
    const t = w.uhr - this.start;
    const kachel = +(w.wolf.x / W.KACHEL).toFixed(1);
    this.seitProbe += dt;
    if (this.seitProbe >= 0.1) { this.seitProbe = 0; this.spur.push({ zeit: +t.toFixed(1), kachel }); }

    if (w.treffer > this.letzteTreffer) {
      this.vorfaelle.push({ was: "treffer", kachel, zeit: +t.toFixed(1) });
      this.letzteTreffer = w.treffer;
    }
    if (w.stuerze > this.letzteStuerze) {
      this.vorfaelle.push({ was: "tod", kachel, zeit: +t.toFixed(1) });
      this.letzteStuerze = w.stuerze;
      this.letzteTreffer = w.treffer;
    }
    if (w.gefuellt > this.letztesGefuellt) {
      this.vorfaelle.push({ was: "tritt", kachel, zeit: +t.toFixed(1) });
      this.letztesGefuellt = w.gefuellt;
    }
    if (w.geschafft && !this.vorfaelle.some(v => v.was === "ziel")) {
      this.vorfaelle.push({ was: "ziel", kachel, zeit: +t.toFixed(1) });
    }

    // Festgefahren: Er kommt nicht weiter, und das wird als EINE Stelle
    // mit Dauer notiert, nicht als sechzig Meldungen pro Sekunde.
    const fest = this.kopfOhneFortschritt() > FESTGEFAHREN_AB * 0.6;
    if (fest && this.festSeit === null) this.festSeit = t;
    if (!fest && this.festSeit !== null) {
      const dauer = +(t - this.festSeit).toFixed(1);
      if (dauer >= 1) this.vorfaelle.push({ was: "festgefahren", kachel,
                                            zeit: +this.festSeit.toFixed(1), dauer });
      this.festSeit = null;
    }
  }

  private kopfOhneFortschritt(): number { return this.kopf.ohneFortschritt; }

  /**
   * Der Bericht. Er sagt, WO es klemmte - nicht, ob es Spass machte.
   */
  bericht(): Record<string, unknown> {
    const nach = (was: Vorfall["was"]) => this.vorfaelle.filter(v => v.was === was);
    // Sekunden je zehn Kacheln: Wo das ausreisst, ist die Stelle zaeh.
    const abschnitte: Record<number, number> = {};
    for (let i = 1; i < this.spur.length; i++) {
      const a = this.spur[i - 1]!, b = this.spur[i]!;
      const feld = Math.floor(b.kachel / 10) * 10;
      abschnitte[feld] = (abschnitte[feld] ?? 0) + (b.zeit - a.zeit);
    }
    const zaeh = Object.entries(abschnitte)
      .map(([k, v]) => ({ abKachel: +k, sekunden: +v.toFixed(1) }))
      .sort((a, b) => b.sekunden - a.sekunden).slice(0, 6);
    return {
      weitestens: this.spur.length ? Math.max(...this.spur.map(s => s.kachel)) : 0,
      dauer: this.spur.length ? this.spur[this.spur.length - 1]!.zeit : 0,
      tode: nach("tod").map(v => v.kachel),
      treffer: nach("treffer").map(v => v.kachel),
      festgefahren: nach("festgefahren")
        .map(v => ({ kachel: v.kachel, sekunden: v.dauer })),
      tritte: nach("tritt").length,
      ziel: nach("ziel")[0] ?? null,
      zaehsteAbschnitte: zaeh,
    };
  }
}


// ======================================================================
//  DIE KAMPAGNE: aus Fehlschlaegen wird eine Zahl
// ======================================================================

/** Was an einer Stelle geprueft werden soll. */
export interface ProbeAuftrag {
  /** Name der Stelle, wie er im Gedaechtnis steht. */
  name: string;
  /** Von hier nimmt er Anlauf. */
  startKachel: number;
  /** Ab hier gilt die Stelle als geschafft. */
  zielKachel: number;
  /** Wie oft je Schraubenstellung. */
  versuche: number;
  /** Die Stellungen, die durchprobiert werden. */
  schrauben: Stellschrauben[];
  /** Nach so vielen Sekunden gilt ein Versuch als gescheitert. */
  frist?: number;
}

export interface Erkenntnis {
  name: string;
  stelle: { von: number; bis: number };
  versucheGesamt: number;
  geschafftGesamt: number;
  quote: number;
  /** Die Stellungen, die durchkamen - daraus liest man das Fenster. */
  reihen: Array<{ haltedauer: number; absprungVor: number;
                  versuche: number; geschafft: number; quote: number }>;
  /** Das zusammenhaengende Fenster der Haltedauer, in dem es klappt. */
  fenster: { von: number; bis: number } | null;
  urteil: string;
  /** Falsch, wenn gedrosselt gemessen wurde - dann zaehlt nichts davon. */
  gueltig: boolean;
  art: "echtzeit" | "schnelllauf";
  /** Spielzeit je Wanduhrsekunde. Unter 1 war das Fenster gedrosselt. */
  takt: number;
  spielzeit: number;
}

/**
 * EINE STELLE SO OFT ANFAHREN, BIS MAN WEISS, WIE ENG SIE IST.
 *
 * Ein einzelner Fehlschlag sagt nichts - er kann am Bot liegen. Erst
 * wenn dieselbe Stelle mit VERSCHIEDENEN Stellungen immer wieder
 * angefahren wird, trennt sich beides:
 *
 *   keine Stellung kommt durch  -> die Stelle ist unmoeglich. Ein Fehler.
 *   ein schmales Fenster        -> die Stelle ist eng. Eine Zahl, mit der
 *                                  man ein Level planen kann.
 *   ein breites Fenster         -> die Stelle ist bequem.
 *
 * Das Fenster ist das eigentliche Ergebnis. "Fuehlt sich schwer an" laesst
 * sich nicht bauen; "gelingt nur zwischen 0,18 und 0,26 Sekunden" schon.
 */
/**
 * Wie das Spiel waehrend einer Probe vorankommt.
 *
 * "echtzeit" sieht man zu - aber ein Browserfenster, das gerade nicht
 * gemalt wird, rechnet nur EIN Bild je Sekunde. Eine Messung daraus ist
 * wertlos und sieht trotzdem aus wie ein Ergebnis.
 * "schnelllauf" treibt die Szene selbst, Schritt fuer Schritt, und ist
 * weder vom Bildtakt noch vom Zuschauen abhaengig.
 *
 * Gemessen wird in beiden Faellen SPIELZEIT, nie Wanduhrzeit - und
 * nebenbei beides verglichen, damit eine gedrosselte Messung sich selbst
 * meldet statt stillschweigend falsche Zahlen zu liefern.
 */
export type Treiber = (sekunden: number) => Promise<void>;

export async function kampagne(
  a: ProbeAuftrag,
  fahrer: BotFahrer,
  welt: () => BotWelt,
  versetzen: (kachel: number) => void,
  voran: Treiber,
  art: "echtzeit" | "schnelllauf" = "schnelllauf",
): Promise<Erkenntnis> {
  const frist = a.frist ?? 9;
  const reihen: Erkenntnis["reihen"] = [];
  let spielzeit = 0, wandzeit = 0;

  for (const sch of a.schrauben) {
    let geschafft = 0;
    for (let i = 0; i < a.versuche; i++) {
      versetzen(a.startKachel);
      await voran(0.15);
      const w0 = welt();
      fahrer.starten(w0, sch);
      const stuerzeVorher = w0.stuerze, uhr0 = w0.uhr, wand0 = Date.now();
      let ergebnis: "geschafft" | "gestorben" | "haengt" = "haengt";
      while (welt().uhr - uhr0 < frist) {
        await voran(0.05);
        const w = welt();
        if (w.wolf.x / W.KACHEL >= a.zielKachel) { ergebnis = "geschafft"; break; }
        if (w.stuerze > stuerzeVorher) { ergebnis = "gestorben"; break; }
        if (Date.now() - wand0 > 25000) break;    // Notbremse
      }
      spielzeit += welt().uhr - uhr0;
      wandzeit += (Date.now() - wand0) / 1000;
      fahrer.anhalten();
      if (ergebnis === "geschafft") geschafft++;
    }
    reihen.push({ haltedauer: sch.haltedauer, absprungVor: sch.absprungVor,
                  versuche: a.versuche, geschafft,
                  quote: +(geschafft / a.versuche).toFixed(2) });
  }

  // Lief das Spiel ueberhaupt? Unter halbem Tempo misst man den Bildtakt,
  // nicht das Level - und dann darf das Ergebnis nicht ins Gedaechtnis.
  const takt = wandzeit > 0 ? spielzeit / wandzeit : 0;
  const gueltig = art === "schnelllauf" || takt >= 0.5;

  const gut = reihen.filter(r => r.quote >= 0.5).map(r => r.haltedauer).sort((x, y) => x - y);
  const fenster = gut.length ? { von: gut[0]!, bis: gut[gut.length - 1]! } : null;
  const versucheGesamt = reihen.reduce((n, r) => n + r.versuche, 0);
  const geschafftGesamt = reihen.reduce((n, r) => n + r.geschafft, 0);
  const breite = fenster ? +(fenster.bis - fenster.von).toFixed(3) : 0;
  const urteil = !gueltig
    ? `MESSUNG UNGUELTIG - das Spiel lief nur mit ${takt.toFixed(2)}-fachem Tempo. `
      + "Nicht das Level wurde gemessen, sondern der Bildtakt."
    : !fenster
      ? "UNMOEGLICH - keine Stellung kam durch. Das ist ein Fehler, keine Schwierigkeit."
      : breite <= 0.04
        ? `SEHR ENG - nur ${breite.toFixed(2)} s Spielraum bei der Haltedauer.`
        : breite <= 0.1
          ? `ENG - ${breite.toFixed(2)} s Spielraum.`
          : `BEQUEM - ${breite.toFixed(2)} s Spielraum.`;

  return { name: a.name, stelle: { von: a.startKachel, bis: a.zielKachel },
           versucheGesamt, geschafftGesamt,
           quote: +(geschafftGesamt / versucheGesamt).toFixed(2),
           reihen, fenster, urteil, gueltig, art,
           takt: +takt.toFixed(2), spielzeit: +spielzeit.toFixed(1) };
}
