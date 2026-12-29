/**
 * DER WOLF ZUR PROBE IM LADEN - so gebaut, dass das Tablet dabei antwortet.
 *
 * Bis 12/2026 rechnete der Laden bei jedem Antippen die Vorschau in einem
 * Stueck: erst 54, kurz danach noch einmal 90 Bilder, je Bild vier Zugriffe
 * auf Atlas und Karten (drawImage + getImageData), dann eine Textur von
 * 2048 x 4096 auf die Grafikkarte. Am Rechner eine gute Drittelsekunde je
 * Durchgang, auf einem Tablet mehrere Sekunden - und so lange reagierte kein
 * Knopf. Fast die ganze Zeit ging in die Zugriffe, nicht ins Umfaerben.
 *
 * Jetzt:
 *   - VORRAT: Die Bildpunkte der Vorschau-Bilder (Ruhe und Jubel) werden je
 *     Ladenbesuch EINMAL gelesen, in Streifen von bis zu acht Bildern, und
 *     gehalten: der Atlas als RGBA, die Karten in Kurzform (ein Byte je
 *     Bildpunkt, logik/umfaerben.ts). Das geschieht im Hintergrund, sobald
 *     der Laden steht, in kleinen Scheiben.
 *   - BAU: Ein Look wird Bild fuer Bild gebaut, jedes auf eine eigene kleine
 *     Leinwand, jede Leinwand eine eigene Quelle derselben Textur. Gebaut wird
 *     in `arbeiten`, das die Szene in jedem Bild mit einer Frist aufruft: Nach
 *     ein paar Millisekunden ist Schluss bis zum naechsten Bild. Das erste
 *     gebaute Bild ist die Stelle, an der der Wolf gerade steht - es kommt als
 *     Standbild sofort, die Ruhe laeuft, sobald alle Bilder da sind.
 *   - Erst nachdem das Bild mit der neuen Markierung gezeichnet ist, beginnt
 *     der Bau: Das Kind sieht zuerst, dass sein Tipp angekommen ist.
 *   - Wer weitertippt, bevor ein Look fertig ist, bricht ihn ab.
 *   - Fertige Looks bleiben liegen (die letzten BEHALTEN): Wer zurueckgeht,
 *     sieht sie sofort.
 *
 * Gerechnet wird dasselbe wie fuer den Wolf im Level (spiel/wolf-look.ts):
 * faerbenKompakt liefert Bildpunkt fuer Bildpunkt, was faerben liefert, und
 * die Aufsaetze kommen mit derselben Kopfmatrix und in derselben Reihenfolge. Der Wolf im Level wird
 * hier nicht gebaut und bleibt, wie er ist.
 */
import Phaser from "phaser";
import { lookSchluessel, type Look } from "../logik/fanshop.js";
import { artikelLage, bereicheKurz, faerbenKompakt, rotKurz, type Faerbung } from "../logik/umfaerben.js";
import {
  artikelBild, AUGEN, AUSSTATTUNG, BEREICHE, faerbung, istVorlage, karteBild, karteDa, kurz, musterBild,
  type Ausstattung,
} from "./wolf-look.js";

/**
 * So viele fertige Looks bleiben liegen, der gezeigte mitgezaehlt. Jeder kostet
 * gut 15 MB Bildpunkte, einmal als Leinwand und einmal als Textur. Auf Geraeten
 * mit hoechstens 2 GB (navigator.deviceMemory, etwa ein Tablet von 2016) nur der
 * gezeigte und der davor: Speicherdruck bremst dort mehr als ein Neubau.
 * Wer deviceMemory nicht kennt (Safari, Firefox), behaelt vier.
 */
const BEHALTEN = ((globalThis.navigator as { deviceMemory?: number } | undefined)?.deviceMemory ?? 8) <= 2 ? 2 : 4;
/** Hoechstens so viele Bilder je Lesezugriff: Ein Streifen soll auch auf einem Tablet in ein Bild passen. */
const JE_STREIFEN = 8;

/** Bis zu JE_STREIFEN Bilder aus derselben Atlaszeile: ein Lesezugriff je Karte. */
interface Streifen { x: number; y: number; breite: number; bilder: string[] }

interface Auftrag {
  schluessel: string;
  textur: string;
  f: Faerbung;
  /** Welche Ebenen dieser Look braucht ("wolf" ist der Atlas). */
  ebenen: string[];
  bereiche: boolean; augen: boolean; muster: string | null;
  /** Die Aufsaetze am Kopf, der spaetere oben (ADR 0081). */
  aufsaetze: { bild: CanvasImageSource; ecke: { x: number; y: number }; massstab: number }[];
  /** Die Bilder in Bau-Reihenfolge: zuerst das Standbild, dann der Rest der Ruhe, dann der Jubel. */
  reihe: string[];
  gebaut: number;
  /** Erst nach dem naechsten gezeichneten Bild bauen (die Markierung zuerst). */
  bereit: boolean;
  b: Bestellung;
}

/** Was die Szene beim Bestellen erfaehrt. */
export interface Bestellung {
  /** Das Standbild ist da: Der Wolf kann es zeigen. */
  erstesBild: (textur: string, bild: string) => void;
  /** Die Ruhe ist ganz da (Animation `<textur>:idle`): Der Wolf kann laufen. */
  ruhe: (textur: string) => void;
  /** Alle Bilder und Animationen sind da, auch der Jubel. */
  fertig: (textur: string) => void;
}

export class LookProbe {
  private readonly B: number;
  private readonly H: number;
  private readonly streifen: Streifen[] = [];
  private readonly streifenVon = new Map<string, Streifen>();
  /** Ebene -> Bild -> Bildpunkte (Atlas RGBA, Karten ein Byte je Bildpunkt). */
  private readonly vorrat = new Map<string, Map<string, Uint8ClampedArray | Uint8Array>>();
  private readonly gelesen = new Set<string>();
  private leser: CanvasRenderingContext2D | null = null;
  /** Ein Bild zum Umfaerben, fuer jedes Bild wiederverwendet (sonst 165 KB Abfall je Bild). */
  private puffer: ImageData | null = null;
  /** Ist der Vorrat komplett? Dann sucht arbeiten nicht mehr nach offenen Streifen. */
  private vorratVoll = false;
  private auftrag: Auftrag | null = null;
  /** Fertige Looks, das zuletzt benutzte zuletzt: Schluessel -> Textur. */
  private readonly fertige = new Map<string, string>();
  /** Abgebrochene Texturen, die der Wolf vielleicht noch zeigt: weg, sobald er etwas anderes zeigt. */
  private verworfen: string[] = [];
  /** Jeder Bau bekommt eine eigene Textur: Ein abgebrochener desselben Looks kann noch zu sehen sein. */
  private nr = 0;

  /** Alle Bilder, die gebaut werden: erst die der Ruhe, dann die uebrigen. */
  private readonly bilder: string[];

  /**
   * `animationen`: was gebaut wird, "idle" (die Ruhe) und was sonst noch
   * gezeigt wird (der Jubel); `zeigtGerade`: die Textur, aus der der Wolf
   * gerade zeichnet - die wird nie weggeraeumt.
   */
  constructor(private readonly szene: Phaser.Scene,
              private readonly animationen: Record<string, { bilder: string[]; bildrate: number }>,
              private readonly zeigtGerade: () => string) {
    const ruhe = animationen.idle!.bilder;
    const bilder = [...ruhe, ...Object.values(animationen).flatMap((a) => a.bilder).filter((n) => !ruhe.includes(n))];
    this.bilder = bilder;
    const atlas = szene.textures.get("wolf");
    const erstes = atlas.get(bilder[0]);
    this.B = erstes.cutWidth; this.H = erstes.cutHeight;
    // Die Bilder nach Atlaszeile, darin von links nach rechts, in Streifen.
    const zeilen = new Map<number, Phaser.Textures.Frame[]>();
    for (const n of bilder) {
      const f = atlas.get(n);
      zeilen.set(f.cutY, [...(zeilen.get(f.cutY) ?? []), f]);
    }
    for (const [y, fs] of zeilen) {
      fs.sort((a, b) => a.cutX - b.cutX);
      for (let i = 0; i < fs.length; i += JE_STREIFEN) {
        const teil = fs.slice(i, i + JE_STREIFEN);
        const x = teil[0]!.cutX, breite = teil.at(-1)!.cutX + this.B - x;
        const s: Streifen = { x, y, breite, bilder: teil.map((f) => f.name) };
        this.streifen.push(s);
        for (const n of s.bilder) this.streifenVon.set(n, s);
      }
    }
  }

  /** Ist ein Look bestellt und noch nicht fertig? */
  get beschaeftigt(): boolean { return !!this.auftrag; }

  /** Die Textur, die zu diesem Look gehoert, wenn er fertig ist - sonst null. */
  fertigeTextur(l: Look): string | null {
    if (istVorlage(l)) return "wolf";
    return this.fertige.get(lookSchluessel(l)) ?? null;
  }

  /**
   * Der Wolf soll diesen Look zeigen. Ist er fertig (oder die Vorlage), kommt
   * `fertig` sofort; sonst beginnt der Bau, und ein unfertiger anderer bricht ab.
   * `erstes`: das Bild, das als Standbild zuerst kommt. `sofort`: Das Bild mit
   * der Markierung ist schon gezeichnet, der Bau darf im naechsten Schritt
   * beginnen (sonst erst nach dem naechsten gezeichneten Bild).
   */
  bestellen(l: Look, erstes: string, b: Bestellung, sofort = false): void {
    const schluessel = lookSchluessel(l);
    const da = this.fertigeTextur(l);
    if (da) {
      this.abbrechen();
      if (da !== "wolf") { this.fertige.delete(schluessel); this.fertige.set(schluessel, da); }
      b.ruhe(da);
      b.fertig(da);
      return;
    }
    if (this.auftrag?.schluessel === schluessel) {
      const a = this.auftrag;
      a.b = b;
      if (a.gebaut > 0) b.erstesBild(a.textur, a.reihe[0]!);
      if (this.szene.anims.exists(`${a.textur}:idle`)) b.ruhe(a.textur);
      return;
    }
    this.abbrechen();
    const f = faerbung(l);
    const bereiche = !!(f.fell || f.trikot || f.schuh || f.muster) && karteDa(this.szene, BEREICHE);
    const augen = !!f.augen && karteDa(this.szene, AUGEN);
    const muster = bereiche && l.muster && karteDa(this.szene, musterBild(l.muster.name)) ? musterBild(l.muster.name) : null;
    const aus = this.szene.cache.json.get(AUSSTATTUNG) as Ausstattung | undefined;
    const aufsaetze = (l.aufsaetze ?? []).flatMap((name) => {
      const art = aus?.artikel[name];
      return art && this.szene.textures.exists(artikelBild(name))
        ? [{ bild: this.szene.textures.get(artikelBild(name)).getSourceImage() as CanvasImageSource, ecke: art.ecke, massstab: art.massstab }]
        : [];
    });
    // Die Ruhe ab der Stelle, an der der Wolf gerade steht, dann der Rest.
    const ruhe = this.animationen.idle!.bilder, start = Math.max(0, ruhe.indexOf(erstes));
    const a: Auftrag = {
      schluessel, textur: `wolf~${kurz(schluessel)}~probe${++this.nr}`, f,
      ebenen: ["wolf", ...(bereiche ? [BEREICHE] : []), ...(augen ? [AUGEN] : []), ...(muster ? [muster] : [])],
      bereiche, augen, muster, aufsaetze,
      reihe: [...ruhe.slice(start), ...ruhe.slice(0, start), ...this.bilder.slice(ruhe.length)],
      gebaut: 0, bereit: false, b,
    };
    this.auftrag = a;
    if (sofort) a.bereit = true;
    else this.szene.game.events.once(Phaser.Core.Events.POST_RENDER, () => { a.bereit = true; });
  }

  /** Der Wolf zeigt jetzt `textur`: Was abgebrochen wurde und er nicht mehr zeigt, darf weg. */
  zeigt(textur: string): void {
    const t = this.szene.textures;
    this.verworfen = this.verworfen.filter((k) => {
      if (k === textur) return true;
      for (const name of Object.keys(this.animationen)) this.szene.anims.remove(`${k}:${name}`);
      if (t.exists(k)) t.remove(k);
      return false;
    });
  }

  /** Arbeitet bis `frist` (performance.now()): zuerst am bestellten Look, sonst am Vorrat. */
  arbeiten(frist: number): void {
    while (performance.now() < frist) {
      const a = this.auftrag;
      // Bestellt, aber die Markierung ist noch nicht gezeichnet: Dieses Bild gehoert ihr.
      if (a && !a.bereit) return;
      if (a) { this.bauen(a); continue; }
      const offen = this.vorratVoll ? null : this.offenerStreifen();
      if (!offen) { this.vorratVoll = true; return; }
      this.lesen(offen[0], offen[1]);
    }
  }

  /** Alles los: Texturen der Probe und Vorrat (der Laden geht zu). */
  aufgeben(): void {
    this.auftrag = null;
    this.vorrat.clear();
    this.gelesen.clear();
    this.puffer = null;
  }

  // --- INTERN ------------------------------------------------------------------

  private abbrechen(): void {
    const a = this.auftrag;
    this.auftrag = null;
    if (a && this.szene.textures.exists(a.textur)) this.verworfen.push(a.textur);
  }

  /** Was als Naechstes in den Vorrat kommt: erst der Atlas, dann die Karten, die geladen sind. */
  private offenerStreifen(): [string, Streifen] | null {
    const ebenen = ["wolf", BEREICHE, AUGEN, ...this.musterEbenen()].filter((e) => e === "wolf" || karteDa(this.szene, e));
    for (const e of ebenen) for (const s of this.streifen) if (!this.gelesen.has(`${e}|${s.x},${s.y}`)) return [e, s];
    return null;
  }

  private musterEbenen(): string[] {
    const aus = this.szene.cache.json.get(AUSSTATTUNG) as Ausstattung | undefined;
    return Object.keys(aus?.muster ?? {}).map(musterBild);
  }

  /** Einen Streifen einer Ebene lesen und je Bild ablegen. */
  private lesen(ebene: string, s: Streifen): void {
    const id = `${ebene}|${s.x},${s.y}`;
    if (this.gelesen.has(id)) return;
    const { B, H } = this;
    if (!this.leser) {
      const c = document.createElement("canvas");
      c.width = JE_STREIFEN * B; c.height = H;
      // willReadFrequently: Der Streifen wird nur gelesen. Aeltere Browser
      // kennen die Angabe nicht und uebergehen sie, das Lesen geht trotzdem.
      this.leser = c.getContext("2d", { willReadFrequently: true })!;
    }
    const ctx = this.leser;
    const quelle = (ebene === "wolf" ? this.szene.textures.get("wolf").getSourceImage() : karteBild(this.szene, ebene)) as CanvasImageSource;
    ctx.clearRect(0, 0, s.breite, H);
    ctx.drawImage(quelle, s.x, s.y, s.breite, H, 0, 0, s.breite, H);
    const d = ctx.getImageData(0, 0, s.breite, H).data;
    let ablage = this.vorrat.get(ebene);
    if (!ablage) { ablage = new Map(); this.vorrat.set(ebene, ablage); }
    const atlas = this.szene.textures.get("wolf");
    for (const n of s.bilder) {
      const x0 = atlas.get(n).cutX - s.x;
      // Der Atlas als RGBA, die Karten in Kurzform: ein Byte je Bildpunkt.
      const ziel = ebene === "wolf" ? new Uint8ClampedArray(B * H * 4) : new Uint8Array(B * H);
      for (let y = 0; y < H; y++) {
        const ab = (y * s.breite + x0) * 4, zeile = d.subarray(ab, ab + B * 4);
        if (ebene === "wolf") ziel.set(zeile, y * B * 4);
        else if (ebene === BEREICHE) bereicheKurz(zeile, (ziel as Uint8Array).subarray(y * B, (y + 1) * B));
        else rotKurz(zeile, (ziel as Uint8Array).subarray(y * B, (y + 1) * B));
      }
      ablage.set(n, ziel);
    }
    this.gelesen.add(id);
  }

  private aus(ebene: string, n: string): Uint8Array | null {
    return (this.vorrat.get(ebene)?.get(n) as Uint8Array | undefined) ?? null;
  }

  /**
   * Ein Schritt am Auftrag: Fehlt fuer das naechste Bild noch ein Streifen im
   * Vorrat, wird erst der gelesen (und sonst nichts - ein Schritt soll klein
   * bleiben); sonst wird das Bild gebaut, nach dem letzten die Animationen.
   */
  private bauen(a: Auftrag): void {
    const n = a.reihe[a.gebaut]!;
    const s = this.streifenVon.get(n)!;
    const fehlt = a.ebenen.find((e) => !this.gelesen.has(`${e}|${s.x},${s.y}`));
    if (fehlt) { this.lesen(fehlt, s); return; }
    const { B, H } = this;
    const leinwand = document.createElement("canvas");
    leinwand.width = B; leinwand.height = H;
    // Ohne willReadFrequently: Mit liegt die Leinwand im Hauptspeicher, und
    // texImage2D muss sie dann selbst hochladen - gemessen deutlich teurer.
    const ctx = leinwand.getContext("2d")!;
    const bild = this.puffer ??= ctx.createImageData(B, H);
    bild.data.set(this.vorrat.get("wolf")!.get(n)!);
    if (a.bereiche || a.augen)
      faerbenKompakt(bild.data, a.bereiche ? this.aus(BEREICHE, n) : null, a.muster ? this.aus(a.muster, n) : null, a.f,
                     a.augen ? this.aus(AUGEN, n) : null);
    ctx.putImageData(bild, 0, 0);
    // Die Aufsaetze mit derselben Kopfmatrix wie in wolf-look.ts.
    const km = a.aufsaetze.length ? (this.szene.cache.json.get(AUSSTATTUNG) as Ausstattung).kopf[n] : undefined;
    if (km) for (const auf of a.aufsaetze) {
      const m = artikelLage(km, auf.ecke, auf.massstab);
      ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
      ctx.drawImage(auf.bild, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    const t = this.szene.textures;
    if (a.gebaut === 0) {
      const tex = t.create(a.textur, leinwand, B, H)!;
      tex.add(n, 0, 0, 0, B, H);
    } else {
      const tex = t.get(a.textur);
      tex.source.push(new Phaser.Textures.TextureSource(tex, leinwand, B, H));
      tex.add(n, tex.source.length - 1, 0, 0, B, H);
    }
    a.gebaut++;
    if (a.gebaut === 1) a.b.erstesBild(a.textur, n);
    // Die Animationen in der Reihenfolge der Daten, nicht des Baus: die Ruhe,
    // sobald ihre Bilder da sind - der Jubel braucht man erst nach einem Kauf.
    const ruhe = this.animationen.idle!.bilder.length;
    if (a.gebaut === ruhe) { this.animationAnlegen(a.textur, "idle"); a.b.ruhe(a.textur); }
    if (a.gebaut < a.reihe.length) return;
    for (const name of Object.keys(this.animationen)) this.animationAnlegen(a.textur, name);
    this.auftrag = null;
    this.fertige.set(a.schluessel, a.textur);
    // Das Aelteste geht, wenn es zu viele sind - nie das, was gerade fertig
    // wurde, und nie das, was der Wolf noch zeigt (etwa den Jubel davor).
    while (this.fertige.size > BEHALTEN) {
      const [k, alt] = [...this.fertige].find(([, tx]) => tx !== a.textur && tx !== this.zeigtGerade()) ?? [];
      if (!k || !alt) break;
      this.fertige.delete(k);
      for (const name of Object.keys(this.animationen)) this.szene.anims.remove(`${alt}:${name}`);
      if (t.exists(alt)) t.remove(alt);
    }
    a.b.fertig(a.textur);
  }

  private animationAnlegen(textur: string, name: string): void {
    const key = `${textur}:${name}`, an = this.animationen[name]!;
    if (this.szene.anims.exists(key)) return;
    this.szene.anims.create({ key, frames: an.bilder.map((b) => ({ key: textur, frame: b })),
                              frameRate: an.bildrate, repeat: name === "idle" ? -1 : 0 });
  }
}
