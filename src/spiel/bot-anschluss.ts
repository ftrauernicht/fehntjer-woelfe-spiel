import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { botEntscheidet, neuerKopf, STANDARD, FESTGEFAHREN_AB, VARIANTEN,
         type BotKopf, type Lage, type Richtungsblick, type Stellenbuch,
         type Stellschrauben, type Tastendruck } from "../logik/bot.js";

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
  /** Fuer die Platin-Probe. */
  baelleGesamt: number;
  getreten: number;
  platinMoeglich: boolean;
  /** Die Zufallsquelle der Szene. */
  zufall?: () => number;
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
  private verloren: Array<{ kachel: number; zeit: number }> = [];
  private platinWarMoeglich = true;
  private kopfZugriff(): BotKopf { return this.kopf; }
  private start = 0;
  private laeuft = false;
  /** Wird gesetzt, wenn der Wolf versetzt wurde - siehe Lage.neuGesetzt. */
  private neuGesetzt = false;

  /** Die Szene meldet hiermit, dass der Wolf eben versetzt wurde. */
  versetzt(): void { this.neuGesetzt = true; }

  /**
   * Das Stellenbuch ueberlebt Tod und Neustart.
   *
   * Sonst lernt er je Leben neu - und stirbt an derselben Kante wieder
   * mit derselben Variante. Gelernt wird ueber den Lauf hinweg, nicht
   * innerhalb eines Lebens.
   */
  private buch: Stellenbuch = {};

  /** Das Gelernte herausgeben, um es in probe/ abzulegen. */
  buchAusgeben(): Stellenbuch { return this.buch; }

  /** Gelerntes von einem frueheren Lauf uebernehmen. */
  buchEinlesen(b: Stellenbuch): void { this.buch = b; }

  /**
   * Alles Gelernte vergessen.
   *
   * Noetig beim MESSEN: wer waehrend einer Messreihe weiterlernt, misst den
   * Lernenden und nicht die Stelle. Dann faellt Reihe 5 besser aus als Reihe
   * 1, weil sie spaeter kam - und nicht, weil ihre Stellung besser war.
   */
  buchLeeren(): void { this.buch = {}; }

  starten(w: BotWelt, schrauben: Stellschrauben = STANDARD): void {
    this.kopf = neuerKopf(w.wolf.x, schrauben, this.buch, w.zufall);
    this.vorfaelle = [];
    this.spur = [];
    this.seitProbe = 0;
    this.letzteTreffer = w.treffer;
    this.letzteStuerze = w.stuerze;
    this.letztesGefuellt = w.gefuellt;
    this.festSeit = null;
    this.verloren = [];
    this.verzoegerung = [];
    this.platinWarMoeglich = w.platinMoeglich;
    this.start = w.uhr;
    this.laeuft = true;
  }

  anhalten(): void {
    this.laeuft = false;
    this.tasten = { links: false, rechts: false, springen: false,
                    hocken: false, schiessen: false };
    this.tastenZwei = { ...this.tasten };
  }

  get aktiv(): boolean { return this.laeuft; }

  /** Lagen der letzten Augenblicke - fuer die Reaktionszeit. */
  private verzoegerung: Array<{ zeit: number; lage: Lage }> = [];

  /**
   * EIN DREHBUCH STATT EINER ENTSCHEIDUNG.
   *
   * Ist eines gesetzt, denkt der Fahrer nicht - er spielt eine feste Folge
   * von Tastendruecken ab. Damit laesst sich pruefen, ob eine Stelle
   * UEBERHAUPT zu schaffen ist, ohne dass die Klugheit des Bots mitredet.
   * Genau das braucht man, wenn ein Mensch durchgekommen ist und der Bot
   * nicht: Scheitert auch das Drehbuch, liegt es am Level. Schafft es das
   * Drehbuch, liegt es am Bot.
   */
  private drehbuch: Array<{ ab: number; tasten: string[] }> | null = null;
  private drehzeit = 0;

  drehbuchSetzen(d: Array<{ ab: number; tasten: string[] }> | null): void {
    this.drehbuch = d ? [...d].sort((a, b) => a.ab - b.ab) : null;
    this.drehzeit = 0;
  }

  /**
   * TASTEN VON AUSSEN - fuer Ausloeser, die an der STELLE haengen statt an
   * der Zeit.
   *
   * Ein Drehbuch sagt "nach 0,5 Sekunden springen". In einem
   * Gesamtdurchlauf taugt das nicht: Der Wolf kommt nach einem Sturz, einem
   * Prellbock oder einem Ball Zehntelsekunden spaeter an derselben Kachel
   * an, und jeder weitere Sprung verschiebt sich mit. Ein Ausloeser bei
   * "Kachel 16,1" bleibt dagegen richtig, egal wann er dort ankommt. Die
   * Entscheidung faellt dann draussen, Takt fuer Takt, und wird hier nur
   * noch eingelegt.
   */
  private fremd = false;
  tastenSetzen(t: { rechts?: boolean; links?: boolean; springen?: boolean;
                    hocken?: boolean; schiessen?: boolean;
                    zwei?: { rechts?: boolean; links?: boolean; springen?: boolean;
                             hocken?: boolean; schiessen?: boolean } } | null): void {
    if (!t) { this.fremd = false; return; }
    this.fremd = true;
    this.tasten = { links: !!t.links, rechts: !!t.rechts,
                    springen: !!t.springen, hocken: !!t.hocken,
                    schiessen: !!t.schiessen };
    const z = t.zwei;
    this.tastenZwei = { links: !!z?.links, rechts: !!z?.rechts, springen: !!z?.springen,
                        hocken: !!z?.hocken, schiessen: !!z?.schiessen };
  }
  /**
   * Was Spieler 2 drueckt, solange der Fahrer laeuft (eine Folge zu zweit,
   * ADR 0053). Ohne Folge zu zweit: nichts - waehrend einer Messung spielt
   * niemand an der Tastatur mit.
   */
  tastenZwei = { links: false, rechts: false, springen: false, hocken: false, schiessen: false };

  schritt(w: BotWelt, dt: number): void {
    if (!this.laeuft) return;
    if (this.fremd) return;   // die Tasten kommen von aussen
    if (this.drehbuch) {
      this.drehzeit += dt;
      let gilt: string[] = [];
      for (const s of this.drehbuch) if (s.ab <= this.drehzeit) gilt = s.tasten;
      this.tasten = { links: gilt.includes("links"), rechts: gilt.includes("rechts"),
                      springen: gilt.includes("springen"), hocken: gilt.includes("hocken"),
                      schiessen: gilt.includes("schiessen") };
      return;
    }
    const jetzt = this.lageLesen(w);

    /**
     * REAKTIONSZEIT: Er entscheidet auf eine Lage, die schon ein paar
     * Hundertstel alt ist - so wie ein Mensch, der erst sieht, dann
     * drueckt.
     *
     * Das "neuGesetzt"-Zeichen darf dabei NICHT verzoegert werden: Wer
     * nach einem Sturz erst eine Sechzehntelsekunde spaeter merkt, dass
     * er woanders steht, lernt die falsche Stelle.
     */
    let lage = jetzt;
    const r = this.kopf.schrauben.reaktion;
    if (r > 0) {
      this.verzoegerung.push({ zeit: w.uhr, lage: jetzt });
      while (this.verzoegerung.length > 2
             && this.verzoegerung[1]!.zeit <= w.uhr - r) this.verzoegerung.shift();
      const alt = this.verzoegerung[0]!.lage;
      /**
       * EINE WAND SPUERT MAN, MAN SIEHT SIE NICHT.
       *
       * Bodenkontakt und Anstossen duerfen nicht durch die Reaktionszeit
       * laufen - niemand merkt erst eine Dreizehntelsekunde spaeter, dass
       * er aufgesetzt hat oder gegen etwas gelaufen ist. Verzoegert wird
       * nur, was man erkennen MUSS: Entfernungen, Kanten, Tritte.
       */
      lage = { ...alt, lebt: jetzt.lebt, geschafft: jetzt.geschafft,
               neuGesetzt: jetzt.neuGesetzt, amBoden: jetzt.amBoden,
               rechts: { ...alt.rechts, wand: jetzt.rechts.wand },
               links: { ...alt.links, wand: jetzt.links.wand } };
      if (jetzt.neuGesetzt) this.verzoegerung = [{ zeit: w.uhr, lage: jetzt }];
    }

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

  /** Was in EINE Richtung zu sehen ist. Beide Seiten, weil er beide geht. */
  private blickIn(w: BotWelt, k: Phaser.Physics.Arcade.Body,
                  richtung: 1 | -1): Richtungsblick {
    const vorn = richtung > 0 ? k.right + 6 : k.left - 6;
    const wand = richtung > 0 ? k.blocked.right : k.blocked.left;

    // Eine Stufe ist eine Kante VOR uns, hoeher als wir stehen, aber
    // niedrig genug, um sie zu springen (gemessen steigt der Wolf 144).
    const stufeOben = this.kante(w, vorn, k.bottom - W.k(2.9), k.bottom - 6);
    const stufe = stufeOben === null ? null : k.bottom - stufeOben;

    /**
     * Ein Abgrund ist dort, wo in Laufrichtung KEIN Boden mehr in
     * Schritthoehe liegt. Abgetastet wird in Vierteln einer Kachel bis
     * drei Kacheln weit - feiner lohnt nicht, groeber uebersieht schmale
     * Luecken.
     */
    let abgrundIn: number | null = null;
    if (k.blocked.down || k.touching.down) {
      for (let d = 0; d <= W.k(3); d += W.k(0.25)) {
        const boden = this.kante(w, vorn + richtung * d, k.bottom - 8,
                                 k.bottom + W.k(W.FUCHS_ABSATZ));
        if (boden === null) { abgrundIn = d; break; }
      }
    }

    return { wand, stufe, abgrundIn,
             landungen: this.landungenVoraus(w, k, richtung) };
  }

  private lageLesen(w: BotWelt): Lage {
    const k = w.wolf.body as Phaser.Physics.Arcade.Body;
    const amBoden = k.blocked.down || k.touching.down;

    /**
     * Eine niedrige Decke ist ein Tritt UEBER uns, der tiefer haengt als
     * wir stehen - aber hoeher als wir geduckt sind. Genau dann, und nur
     * dann, hilft Ducken.
     */
    let deckeNiedrig = false;
    for (let d = 0; d <= W.k(1.6); d += W.k(0.4)) {
      const decke = this.kante(w, k.right + 6 + d, k.bottom - W.k(2.6),
                               k.bottom - W.k(1.1));
      if (decke !== null && k.bottom - decke < W.k(2.0)) { deckeNiedrig = true; break; }
    }

    let gegner: { dx: number; dy: number } | null = null;
    for (const g of w.gegner) {
      if (!g.active) continue;
      const dx = g.x - w.wolf.x, dy = g.y - w.wolf.y;
      if (dx < -W.k(1) || Math.abs(dx) > W.k(6)) continue;
      if (!gegner || Math.abs(dx) < Math.abs(gegner.dx)) gegner = { dx, dy };
    }

    const neuGesetzt = this.neuGesetzt;
    this.neuGesetzt = false;

    return {
      x: w.wolf.x, y: w.wolf.y, vx: k.velocity.x, vy: k.velocity.y,
      amBoden, lebt: w.lebt, geschafft: w.geschafft, deckeNiedrig,
      rechts: this.blickIn(w, k, 1),
      links: this.blickIn(w, k, -1),
      offeneBaelle: w.baelle.filter(b => b.active).map(b => ({
        dx: b.x - w.wolf.x, dy: b.y - w.wolf.y,
        nr: (b.getData("nr") as number) ?? -1 })),
      gegner, torX: w.zielX, neuGesetzt,
    };
  }

  /**
   * Die Tritte in Laufrichtung, auf denen man landen kann.
   *
   * Nur solche, die nicht hoeher liegen als der Wolf springt (gemessen
   * 144 Punkte) und nicht weiter als ein voller Sprung traegt. Sortiert
   * von NAH nach fern aus Sicht der Laufrichtung - der Bot nimmt den
   * naechsten, nicht den bequemsten.
   */
  private landungenVoraus(w: BotWelt, k: Phaser.Physics.Arcade.Body,
                          richtung: 1 | -1) {
    const treffer: Array<{ linksX: number; rechtsX: number; obenY: number }> = [];
    for (const b of w.statisch) {
      if (!b.enable) continue;
      if (richtung > 0) {
        if (b.x + b.width < k.right) continue;
        if (b.x > k.right + W.k(7)) continue;
      } else {
        if (b.x > k.left) continue;
        if (b.x + b.width < k.left - W.k(7)) continue;
      }
      if (b.y < k.bottom - 140) continue;              // zu hoch zum Springen
      if (b.y > k.bottom + W.k(4)) continue;           // zu tief, das ist ein Sturz
      treffer.push({ linksX: b.x, rechtsX: b.x + b.width, obenY: b.y });
    }
    // Von NAH nach fern, aus Sicht der Laufrichtung.
    return treffer.sort((a, b2) => richtung > 0 ? a.linksX - b2.linksX
                                               : b2.rechtsX - a.rechtsX);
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
    // WO Platin verloren geht, ist die Zahl, auf die es ankommt. "Platin
    // nicht erreicht" sagt nichts; "bei Kachel 29 angerempelt statt
    // getreten" sagt, welche Stelle die Regel unfair macht.
    if (this.platinWarMoeglich && !w.platinMoeglich) {
      this.verloren.push({ kachel, zeit: +t.toFixed(1) });
      this.platinWarMoeglich = false;
    }
    this.platinStand = { gesamt: w.baelleGesamt, getreten: w.getreten,
                         moeglich: w.platinMoeglich };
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

  /** Letzter gesehener Platin-Stand, fuer den Bericht. */
  private platinStand = { gesamt: 0, getreten: 0, moeglich: true };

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
    const k = this.kopfZugriff();
    return {
      modus: k.schrauben.modus,
      koennen: { reaktion: k.schrauben.reaktion, zittern: k.schrauben.zittern },
      weitestens: this.spur.length ? Math.max(...this.spur.map(s => s.kachel)) : 0,
      dauer: this.spur.length ? this.spur[this.spur.length - 1]!.zeit : 0,
      tode: nach("tod").map(v => v.kachel),
      treffer: nach("treffer").map(v => v.kachel),
      festgefahren: nach("festgefahren")
        .map(v => ({ kachel: v.kachel, sekunden: v.dauer })),
      tritte: nach("tritt").length,
      ziel: nach("ziel")[0] ?? null,
      zaehsteAbschnitte: zaeh,
      /**
       * WAS ER GELERNT HAT. Nur die Stellen, an denen ueberhaupt etwas
       * schiefging - eine Kante, die beim ersten Mal klappt, braucht
       * keinen Eintrag.
       */
      gelernt: Object.values(this.buch)
        .map(st => {
          const gesamt = st.versuche.reduce((a, b) => a + b, 0);
          const hin = st.geschafft.reduce((a, b) => a + b, 0);
          return { kachel: st.kachel, versuche: gesamt, geschafft: hin,
            varianten: st.versuche.map((n, i) => n === 0 ? null : ({
              was: VARIANTEN[i]!.name, versuche: n,
              geschafft: st.geschafft[i]! })).filter(Boolean) };
        })
        .filter(e => e.versuche > e.geschafft)
        .sort((a, b) => (b.versuche - b.geschafft) - (a.versuche - a.geschafft))
        .slice(0, 8),
      /**
       * DER PLATIN-BEFUND. Nicht "Platin nicht erreicht" - sondern
       * welcher Ball daran schuld war. Ein Ball, den der Bot nach
       * vierzehn Sekunden Nachgehen nicht erreicht hat, ist entweder
       * nicht zu holen oder nur unter Lebensgefahr.
       */
      platin: {
        gesamt: this.platinStand.gesamt,
        getreten: this.platinStand.getreten,
        nochMoeglich: this.platinStand.moeglich,
        aufgegeben: k.aufgegeben,
        verlorenBei: this.verloren,
      },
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
  /**
   * Wann das Stellenbuch geleert wird.
   *
   * "je-versuch" - vor JEDEM Versuch leer. So misst man die Stelle: jeder
   *   Versuch beginnt gleich, die Reihenfolge der Stellungen wirkt nicht mit.
   *   Das ist der Standard beim Messen.
   * "je-stellung" - leer vor jeder Schraubenstellung, aber die acht Versuche
   *   einer Stellung lernen voneinander. So misst man, wie schnell er lernt.
   * "durchgehend" - nie geleert. So spielt er im Betrieb, aber so darf man
   *   keine Achse vermessen.
   */
  lernen?: "je-versuch" | "je-stellung" | "durchgehend";
}

export interface Erkenntnis {
  name: string;
  stelle: { von: number; bis: number };
  versucheGesamt: number;
  geschafftGesamt: number;
  quote: number;
  /** Die Stellungen, die durchkamen - daraus liest man das Fenster. */
  reihen: Array<{ haltedauer: number; absprungVor: number;
                  reaktion: number; zittern: number;
                  versuche: number; geschafft: number; quote: number }>;
  /** Das zusammenhaengende Fenster der Haltedauer, in dem es klappt. */
  fenster: { von: number; bis: number } | null;
  urteil: string;
  /** Falsch, wenn gedrosselt gemessen wurde - dann zaehlt nichts davon. */
  gueltig: boolean;
  art: "echtzeit" | "schnelllauf";
  /** Unter welcher Lernregel gemessen wurde. Ohne das ist die Zahl stumm. */
  lernen: "je-versuch" | "je-stellung" | "durchgehend";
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

  const lernen = a.lernen ?? "je-versuch";
  // Eine Kampagne faengt IMMER bei leerem Buch an, auch bei "durchgehend".
  // Sonst erbt sie, was der vorige Auftrag auf derselben Seite gelernt hat,
  // und die Reihenfolge der Auftraege faerbt das Ergebnis.
  fahrer.buchLeeren();
  for (const sch of a.schrauben) {
    if (lernen === "je-stellung") fahrer.buchLeeren();
    let geschafft = 0;
    for (let i = 0; i < a.versuche; i++) {
      if (lernen === "je-versuch") fahrer.buchLeeren();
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
                  reaktion: sch.reaktion, zittern: sch.zittern,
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
           reihen, fenster, urteil, gueltig, art, lernen,
           takt: +takt.toFixed(2), spielzeit: +spielzeit.toFixed(1) };
}
