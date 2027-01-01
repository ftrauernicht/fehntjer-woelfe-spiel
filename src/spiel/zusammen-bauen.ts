/**
 * ZU ZWEIT BAUEN UEBER DEN TREFF (ADR 0102) - was zwischen dem Levelmaker und der Online-Sitzung liegt.
 *
 * Ein Raum, zwei Geraete, ein Level. Das Geraet, das den Raum oeffnet, haelt den Entwurf (HALTER):
 * Nur dort liegt er gespeichert, nur dort wird er eingereicht. Das andere (GAST) baut mit, sieht
 * den Bau des Halters und legt seine eigenen Tipps darueber, bis der Halter sie eingerechnet hat
 * (logik/zusammen-bauen.ts: BauRunde, BauSpiegel). Beide sehen, wo der andere gerade zeigt.
 *
 * Dieses Modul lebt laenger als die Szene: Waehrend einer probiert, baut der andere weiter, und
 * beim Halter landet jede Aenderung trotzdem im Entwurf. Die Online-Sitzung (spiel/fern-spiel.ts)
 * kennt nur die Tuer `BauAnschluss`; der Levelmaker ist ein eigener Chunk.
 *
 * Probieren: Ein Level allein probiert jedes Geraet fuer sich, der Raum bleibt. Ein Level zu zweit
 * probieren beide zusammen, wie online zu zweit (ADR 0058); einer fragt, der andere sagt Ja. Der
 * Halter startet den Lauf, und die Aufzeichnung des Gleichlaufs ist der Lauf, der am Entwurf als
 * "durchgespielt" liegt (ADR 0099) - der Pruefer spielt ihn spaeter Bild fuer Bild nach.
 *
 * Der zweite Name im Markt: Hat der Halter das Level geschafft, fragt sein Geraet das andere nach
 * einer Zusage fuer genau diese Pruefsumme. Das andere Geraet holt sie beim Dienst nur, wenn dort
 * die Eltern das Teilen im Markt erlauben (levelmarkt-ablage.ts, zusageHolen). Sonst steht nur der
 * Name des Halters dabei, und das andere Kind erfaehrt es mit einem Satz - gefragt wird es nicht.
 */
import type Phaser from "phaser";
import { BAUPLAN_LEVEL, bauplanEintrag, bauplanLesen, bauplanPruefsumme } from "../logik/bauplan.js";
import type { Teile } from "../logik/auflage.js";
import { durchgespieltPasst, mitPasst } from "../logik/entwurf.js";
import { baustandKodieren, baustandLesen, type Raumzeichen } from "../logik/fern-protokoll.js";
import type { BauNachricht, SitzungsEnde } from "../logik/fern-sitzung.js";
import type { FernLauf } from "../logik/fern.js";
import { laufAusFern } from "../logik/lauf.js";
import { laufzeitLevelSetzen, levelEintrag } from "../logik/level-liste.js";
import { levelPruefsumme } from "../logik/level-pruefsumme.js";
import * as LM from "../logik/levelmaker.js";
import { levelName } from "../logik/levelnamen.js";
import { bauAusText, bauText, BauRunde, BauSpiegel, befehlLesen, RUECK, VOR, type Befehl, type Ergebnis } from "../logik/zusammen-bauen.js";
import { fernSitzung, fernStarten, type BauAnschluss, type FernSpiel } from "./fern-spiel.js";
import { entwurfMachen } from "../logik/entwurf.js";
import { durchgespieltMerken, entwurfHolen, entwurfSpeichern, mitMerken } from "./levelmaker-entwuerfe.js";
import { levelmakerOeffnen } from "./levelmaker-tuer.js";
import { teilenErlaubt, zusageHolen } from "./levelmarkt-ablage.js";
import { aktiv } from "./profil-ablage.js";

/** Die Farbe je Platz: Der Halter (Platz 0) ist rot, der Gast blau - fuer Zeiger, Ansicht und Namen. */
export const PLATZ_FARBE: readonly [number, number] = [0xbf0b02, 0x1864ab];
export const PLATZ_FARBE_TEXT: readonly [string, string] = ["#bf0b02", "#1864ab"];

/** So oft geht der Zeiger hoechstens ueber die Leitung (ms). */
const ZEIGER_MS = 100;
/** So lange wartet eine Frage zum Probieren auf Antwort. */
export const FRAGE_MS = 15_000;

/** Was die Szene vom gemeinsamen Bau erfaehrt. */
export interface ZusammenSzene {
  /** Der Bau oder die Verbindung hat sich geaendert: neu zeigen (gesammelt, nicht mitten in einem Finger). */
  vonAussen(): void;
  /** Ein kurzer Satz fuer das Kind. */
  hinweis(text: string): void;
}

export interface Zeiger { x: number; z: number; w: string; s: number; zeit: number }
/** Eine Frage zum Probieren; `ab` ist die Rettungsfahne, an der der Lauf beginnt (0: von vorn). */
export interface BauFrage { von: "ich" | "er"; nr: number; seit: number; ab: number }

export class Zusammen implements BauAnschluss {
  readonly rolle: "halter" | "gast";
  readonly fern: FernSpiel;
  /** Nur beim Halter: der Entwurf und die Reihenfolge. */
  entwurfId: string | null;
  runde: BauRunde | null = null;
  /** Nur beim Gast. */
  spiegel: BauSpiegel | null = null;
  /** Wo der andere zeigt; null: nirgends (oder noch nicht). */
  zeiger: Zeiger | null = null;
  frage: BauFrage | null = null;
  szene: ZusammenSzene | null = null;
  /** Ein Satz, der kam, waehrend keine Szene da war (die Zusage kommt meist im Lauf zu zweit): beim Zurueckkommen. */
  private spaeterSagen: string | null = null;
  /** Vorbei: Die Sitzung ist zu Ende. Der Halter hat seinen Entwurf, der Gast geht zur Liste. */
  vorbei: SitzungsEnde | null = null;
  /** Halter: Bis zu diesem Befehl des Gasts ist alles eingerechnet. */
  private gastBis = 0;
  /** Halter: Waehrend ein Lauf zu zweit laeuft, warten Befehle des Gasts hier. */
  private laeuft = false;
  private wartend: Array<{ nr: number; b: Befehl | null }> = [];
  /** Ob in dieser Verbindung schon begruesst (Halter: Stand geschickt; Gast: offene Befehle nachgeschickt). */
  private begruesst = false;
  private zeigerZuletzt = 0;
  private zeigerOffen: Omit<Zeiger, "zeit"> | null = null;
  private zeigerUhr: ReturnType<typeof setTimeout> | null = null;
  private frageNr = 0;
  private frageUhr: ReturnType<typeof setTimeout> | null = null;
  /** Halter: Fuer diese Pruefsumme ist die Zusage schon erbeten. */
  private erbetenFuer: string | null = null;
  private teile: Teile;

  constructor(rolle: "halter" | "gast", fern: FernSpiel, teile: Teile, entwurfId: string | null, bau: LM.Bau | null) {
    this.rolle = rolle; this.fern = fern; this.teile = teile; this.entwurfId = entwurfId;
    if (rolle === "halter" && bau) this.runde = new BauRunde(bau, teile);
    else this.spiegel = new BauSpiegel(teile);
  }

  /** Der Bau, wie dieses Geraet ihn zeigt (beim Gast null, bis der erste Stand kam). */
  get bau(): LM.Bau | null { return this.runde?.bau ?? this.spiegel?.bau ?? null; }

  get verbunden(): boolean { return this.fern.sitzung?.verbindung === "verbunden"; }
  get partnerName(): string { return this.fern.zustand.partner ?? "der andere Wolf"; }
  get meinPlatz(): 0 | 1 { return this.rolle === "halter" ? 0 : 1; }
  get raumCode(): readonly Raumzeichen[] | null { return this.fern.zustand.code; }
  /** Ist der andere schon (oder noch) im Raum? */
  get partnerDa(): boolean { return !!this.fern.sitzung?.partner && this.fern.zustand.phase !== "raum" && !this.vorbei; }

  // --- EIGENE AENDERUNGEN -------------------------------------------------------------------

  /** Ein eigener Befehl. Beim Halter gleich eingerechnet, beim Gast ueber den Spiegel und die Leitung. */
  befehl(b: Befehl): Ergebnis {
    if (this.runde) {
      const r = this.runde.ausfuehren(0, b);
      if (!("hinweis" in r)) this.halterGeaendert();
      return r;
    }
    const s = this.spiegel!.befehl(b);
    if ("hinweis" in s) return s;
    this.fern.sitzung?.bauSenden({ art: "befehl", nr: s.nr, b });
    return s.ergebnis;
  }

  /** Wo dieses Kind gerade zeigt (Kacheln) und wohin es schaut; hoechstens zehnmal je Sekunde. */
  zeigen(x: number, z: number, w: string, s: number): void {
    const r = (v: number) => Math.round(v * 10) / 10;
    this.zeigerOffen = { x: r(x), z: r(z), w, s: r(s) };
    const jetzt = performance.now(), warten = this.zeigerZuletzt + ZEIGER_MS - jetzt;
    if (warten > 0) { this.zeigerUhr ??= setTimeout(() => { this.zeigerUhr = null; this.zeigerSenden(); }, warten); return; }
    this.zeigerSenden();
  }

  private zeigerSenden(): void {
    const z = this.zeigerOffen;
    if (!z) return;
    this.zeigerOffen = null;
    this.zeigerZuletzt = performance.now();
    this.fern.sitzung?.bauSenden({ art: "zeiger", ...z });
  }

  // --- PROBIEREN ----------------------------------------------------------------------------

  /**
   * Ein Level zu zweit probieren: fragen, oder - wenn der andere schon gefragt hat - zusagen.
   * `ab`: "Von vorn" (0) oder die Fahne zu "Ab hier". Wer fragt, bestimmt sie; fragen beide
   * zugleich, gilt die des Halters. Gibt zurueck, was die Szene dem Kind sagt.
   */
  probierenFragen(ab = 0): string {
    if (!this.verbunden || !this.partnerDa) return "Probieren zu zweit geht nur, wenn ihr beide da seid.";
    if (this.frage?.von === "er") { this.antworten(true); return "Los geht's!"; }
    if (this.frage?.von === "ich") return `Warte auf ${this.partnerName} …`;
    this.frage = { von: "ich", nr: this.frageNr = (this.frageNr + 1) & 0xffff, seit: Date.now(), ab };
    // Von vorn wie bisher ohne `ab`: Die Nachricht bleibt dann genau die der FASSUNG 4.
    this.fern.sitzung?.bauSenden({ art: "bau-frage", nr: this.frage.nr, ...(ab ? { ab } : {}) });
    this.frageUhrStellen();
    return `Warte auf ${this.partnerName} …`;
  }

  /** Die Antwort auf die Frage des anderen. Ja beim Halter: Es geht gleich los. */
  antworten(ja: boolean): void {
    const f = this.frage;
    if (!f || f.von !== "er") return;
    this.frage = null;
    this.frageUhrWeg();
    this.fern.sitzung?.bauSenden({ art: "bau-antwort", nr: f.nr, ja });
    if (ja && this.rolle === "halter") this.losProbieren(f.ab);
    this.szene?.vonAussen();
  }

  private frageUhrStellen(): void {
    this.frageUhrWeg();
    this.frageUhr = setTimeout(() => {
      this.frageUhr = null;
      const f = this.frage;
      if (!f) return;
      this.frage = null;
      if (f.von === "ich") this.szene?.hinweis(`${groß(this.partnerName)} hat nicht geantwortet.`);
      this.szene?.vonAussen();
    }, FRAGE_MS);
  }

  private frageUhrWeg(): void { if (this.frageUhr) clearTimeout(this.frageUhr); this.frageUhr = null; }

  /** Halter: den Lauf zu zweit starten, an Fahne `ab`. Die Sitzung fragt dafuer levelVorbereiten. */
  private losProbieren(ab: number): void {
    this.speichern();
    this.fern.sitzung?.levelWaehlen(BAUPLAN_LEVEL, ab);
  }

  // --- BAUANSCHLUSS (von fern-spiel.ts) -----------------------------------------------------

  nachricht(n: BauNachricht): void {
    if (this.vorbei) return;
    switch (n.art) {
      case "bauen": return;
      case "baustand": {
        if (this.rolle !== "gast") return;
        const s = baustandLesen(n.daten), bau = s ? bauAusText(s.text) : null;
        if (!s || !bau) return;
        if (this.spiegel!.annehmen(s.stand, s.gastBis, bau)) this.szene?.vonAussen();
        return;
      }
      case "befehl": {
        if (this.rolle !== "halter") return;
        if (n.nr <= this.gastBis) return;   // schon da (nach einem Abriss noch einmal geschickt)
        const b = befehlLesen(n.b);
        if (this.laeuft) { this.wartend.push({ nr: n.nr, b }); return; }
        this.gastBis = n.nr;
        if (b) this.runde!.ausfuehren(1, b);
        // Auch wenn es nicht ging: Der Stand sagt dem Gast, dass sein Befehl erledigt ist.
        this.halterGeaendert();
        return;
      }
      case "zeiger": this.zeiger = { x: n.x, z: n.z, w: n.w, s: n.s, zeit: Date.now() }; this.szene?.vonAussen(); return;
      case "zeiger-weg": this.zeiger = null; this.szene?.vonAussen(); return;
      case "bau-frage": {
        // Beide wollen: Das ist ein Ja.
        if (this.frage?.von === "ich") {
          const meins = this.frage.ab;
          this.frage = null; this.frageUhrWeg();
          if (this.rolle === "halter") this.losProbieren(meins);
          else this.fern.sitzung?.bauSenden({ art: "bau-antwort", nr: n.nr, ja: true });
          return;
        }
        this.frage = { von: "er", nr: n.nr, seit: Date.now(), ab: n.ab ?? 0 };
        this.frageUhrStellen();
        this.szene?.vonAussen();
        return;
      }
      case "bau-antwort": {
        const f = this.frage;
        if (!f || f.von !== "ich" || f.nr !== n.nr) return;
        this.frage = null; this.frageUhrWeg();
        if (!n.ja) this.szene?.hinweis(`${groß(this.partnerName)} will gerade nicht.`);
        else if (this.rolle === "halter") this.losProbieren(f.ab);
        else this.szene?.hinweis("Gleich geht es los …");
        this.szene?.vonAussen();
        return;
      }
      case "zusage-bitte": if (this.rolle === "gast") void this.zusageGeben(n.summe); return;
      case "zusage": if (this.rolle === "halter") this.zusageNehmen(n.summe, n.zusage); return;
    }
  }

  levelVorbereiten(): string | null {
    const bau = this.runde?.bau ?? this.spiegel?.basis ?? null;
    if (!bau || bau.typ !== "zuzweit" || bau.ziel === null) return null;
    const r = bauplanLesen(JSON.stringify(LM.bauZuBauplan(bau, this.teile)), { herkunft: "netz" });
    if (!r.ok) return null;
    laufzeitLevelSetzen(bauplanEintrag(r.bauplan, undefined, levelName(bau.name[0], bau.name[1])));
    const l = levelEintrag(BAUPLAN_LEVEL);
    if (!l) return null;
    if (this.rolle === "halter") this.laeuft = true;
    return levelPruefsumme(l.daten as unknown as Record<string, unknown>);
  }

  geschafft(f: FernLauf): void {
    if (this.rolle !== "halter" || !this.entwurfId) return;
    // Nur ein Lauf von vorn ist ein Beweis fuer den Markt; "Ab hier" zaehlt nicht (Nachtrag zu ADR 0094).
    if (this.fern.sitzung?.start?.ab) return;
    const lauf = laufAusFern(f);
    // Nur wenn es genau der Bau ist, der im Entwurf liegt (durchgespieltMerken prueft die Pruefsumme).
    if (lauf && durchgespieltMerken(this.entwurfId, lauf)) this.zusagePruefen();
  }

  geaendert(): void {
    const s = this.fern.sitzung;
    if (!s || this.vorbei) return;
    if (s.verbindung !== "verbunden") { this.begruesst = false; this.szene?.vonAussen(); return; }
    if (!this.begruesst && s.partner) {
      this.begruesst = true;
      if (this.rolle === "halter") {
        s.bauSenden({ art: "bauen" });
        this.standSenden();
        this.zusagePruefen(true);
      } else {
        // Was der Halter noch nicht hat, noch einmal - er nimmt keinen Befehl zweimal (`nr`).
        for (const o of this.spiegel!.offen) s.bauSenden({ art: "befehl", nr: o.nr, b: o.befehl });
      }
    }
    this.szene?.vonAussen();
  }

  ende(grund: SitzungsEnde): void {
    this.vorbei = grund;
    this.frage = null; this.frageUhrWeg();
    if (this.zeigerUhr) clearTimeout(this.zeigerUhr);
    this.laeuft = false;
    this.wartendEinrechnen();
    if (this.rolle === "halter") this.speichern();
    const wer = groß(this.partnerName);
    const text = this.rolle === "halter"
      ? (grund === "partner-verlassen" ? `${wer} ist gegangen. Du baust allein weiter.` : "Die Verbindung ist weg. Du baust allein weiter.")
      : (grund === "partner-verlassen" ? `${wer} hat den Raum zugemacht. Das Level bleibt bei ${wer}.`
        : "Die Verbindung ist weg. Das Level ist beim anderen Kind sicher.");
    if (aktuell === this) aktuell = null;
    // Mitten im Lauf zu zweit: zurueck in den Levelmaker - der Halter in seinen Entwurf, der Gast in die Liste.
    const s = this.szene;
    if (s) { s.hinweis(text); s.vonAussen(); return; }
    const aktivSzene = this.fern.aktiveSzene();
    if (!aktivSzene) return;
    void levelmakerOeffnen(aktivSzene, this.rolle === "halter" && this.entwurfId
      ? { zurueck: { entwurf: this.entwurfId, sicht: 0 }, hinweis: text } : { hinweis: text });
  }

  // --- SZENE --------------------------------------------------------------------------------

  /** Die Szene ist (wieder) da: Ein Lauf zu zweit ist vorbei, was der Gast inzwischen getippt hat, kommt jetzt. */
  szeneDa(s: ZusammenSzene | null): void {
    this.szene = s;
    if (!s) return;
    this.laeuft = false;
    this.wartendEinrechnen();
    this.geaendert();
    this.zusagePruefen();
    // Erst nachdem die Szene ihre Seite aufgebaut hat (gleich nach szeneDa), sonst raeumt sie den Satz gleich wieder ab.
    const t = this.spaeterSagen;
    this.spaeterSagen = null;
    if (t) queueMicrotask(() => { if (this.szene === s) s.hinweis(t); });
  }

  /** "← Fertig": Der Raum geht zu. Der Halter behaelt seinen Entwurf. */
  verlassen(): void {
    if (this.rolle === "halter") this.speichern();
    this.vorbei = "verlassen";
    if (aktuell === this) aktuell = null;
    this.fern.bauAnschliessen(null);
    this.fern.verlassen();
  }

  // --- HALTER -------------------------------------------------------------------------------

  private wartendEinrechnen(): void {
    const w = this.wartend;
    this.wartend = [];
    let neu = false;
    for (const { nr, b } of w) {
      if (nr <= this.gastBis) continue;
      this.gastBis = nr;
      if (b) this.runde?.ausfuehren(1, b);
      neu = true;
    }
    if (neu) this.halterGeaendert();
  }

  /** Nach jeder Aenderung beim Halter: speichern, schicken, zeigen. */
  private halterGeaendert(): void {
    this.speichern();
    this.standSenden();
    this.szene?.vonAussen();
  }

  private standSenden(): void {
    const r = this.runde;
    if (!r || !this.verbunden) return;
    const b = baustandKodieren(r.stand, this.gastBis, bauText(r.bau, this.teile));
    if (b) this.fern.sitzung?.bauSenden(b);
    else this.szene?.hinweis("Das Level ist zu groß, um es zu zweit zu bauen.");
  }

  /** Legt den Entwurf ab - wie der Levelmaker allein (szene-levelmaker.ts, speichern). */
  speichern(): boolean {
    const bau = this.runde?.bau, id = this.entwurfId;
    if (!bau || !id) return true;
    return entwurfSpeichern(entwurfMachen(id, aktiv().id, Date.now(), bau.ziel !== null, LM.bauZuBauplan(bau, this.teile), bau.teile));
  }

  /**
   * Ist der Entwurf geschafft, aber ohne Zusage fuer genau diesen Stand? Dann das andere Geraet bitten.
   * `neu`: nach einem Wiederverbinden noch einmal, auch wenn schon gebeten.
   */
  private zusagePruefen(neu = false): void {
    if (this.rolle !== "halter" || !this.entwurfId || !this.verbunden || !this.partnerDa) return;
    const e = entwurfHolen(this.entwurfId);
    if (!e || !durchgespieltPasst(e) || mitPasst(e)) return;
    const summe = bauplanPruefsumme(e.bauplan);
    if (!neu && this.erbetenFuer === summe) return;
    this.erbetenFuer = summe;
    this.fern.sitzung?.bauSenden({ art: "zusage-bitte", summe });
  }

  private zusageNehmen(summe: string, zusage: string | null): void {
    const p = this.fern.sitzung?.partner;
    if (!this.entwurfId || !p) return;
    const e = entwurfHolen(this.entwurfId);
    if (!e || bauplanPruefsumme(e.bauplan) !== summe) return;
    if (zusage) {
      // Der Name vom Betreiber reist mit Signatur: Gezeigt wird er spaeter nur, wenn sie stimmt (ADR 0099, Nachtrag).
      mitMerken(this.entwurfId, { pruefsumme: summe, zusage, name: p.name, zahl: p.zahl, ...(p.bname ? { bname: p.bname } : {}) });
      this.sagen(`Im Markt stehen dann beide Namen: deiner und ${this.partnerName}.`);
    } else {
      mitMerken(this.entwurfId, null);
      this.sagen("Im Markt steht dann nur dein Name.");
    }
  }

  private sagen(text: string): void {
    if (this.szene) this.szene.hinweis(text);
    else this.spaeterSagen = text;
  }

  // --- GAST ---------------------------------------------------------------------------------

  private async zusageGeben(summe: string): Promise<void> {
    const zusage = await zusageHolen(summe).catch(() => null);
    if (this.vorbei) return;
    this.fern.sitzung?.bauSenden({ art: "zusage", summe, zusage });
    if (zusage) this.szene?.hinweis("Geschafft! Im Markt steht dann auch dein Name.");
    else this.szene?.hinweis(teilenErlaubt() ? "Geschafft! Dein Name steht im Markt nicht dabei."
      : "Geschafft! Dein Name steht nicht dabei. Das können deine Eltern einschalten.");
  }
}

const groß = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

let aktuell: Zusammen | null = null;

/** Der gemeinsame Bau, solange die Sitzung dazu laeuft; sonst null. */
export function zusammen(): Zusammen | null {
  if (aktuell && (aktuell.vorbei || fernSitzung() !== aktuell.fern)) aktuell = null;
  return aktuell;
}

/** Halter: einen Raum oeffnen und diesen Entwurf darin bauen. */
export function zusammenOeffnen(game: Phaser.Game, entwurfId: string, bau: LM.Bau, teile: Teile): Zusammen | null {
  const f = fernStarten(game, { art: "oeffnen", bauen: true });
  if (!f) return null;
  aktuell = new Zusammen("halter", f, teile, entwurfId, bau);
  f.bauAnschliessen(aktuell);
  return aktuell;
}

/** Gast: mit den drei Bildern in den Raum und mitbauen. */
export function zusammenBeitreten(game: Phaser.Game, code: readonly Raumzeichen[], teile: Teile): Zusammen | null {
  const f = fernStarten(game, { art: "beitreten", code, bauen: true });
  if (!f) return null;
  aktuell = new Zusammen("gast", f, teile, null, null);
  f.bauAnschliessen(aktuell);
  return aktuell;
}

/**
 * Gast, der ueber "Online zu zweit" kam und in einen Raum geriet, in dem gebaut wird: Der Levelmaker
 * schliesst sich an die laufende Sitzung an.
 */
export function zusammenAnschliessen(teile: Teile): Zusammen | null {
  const f = fernSitzung();
  if (!f || f.modus !== "bauen" || !f.sitzung || f.sitzung.gastgeber || f.zustand.phase === "ende") return null;
  if (aktuell?.fern === f && !aktuell.vorbei) return aktuell;
  aktuell = new Zusammen("gast", f, teile, null, null);
  f.bauAnschliessen(aktuell);
  return aktuell;
}

export { VOR, RUECK };
