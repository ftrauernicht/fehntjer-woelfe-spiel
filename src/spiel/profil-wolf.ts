/**
 * DIE PROFIL-WOELFE AUSSERHALB DER LEVEL (ADR 0100).
 *
 * Jeder Wolf, der fuer ein Profil steht, traegt dessen Look aus dem Fanshop:
 * im Menue, in der Levelauswahl und in der Bestenliste. Gezeichnet wird er aus
 * dem kleinen Atlas "wolf-titel" (drei Standbilder, ADR 0056) und umgefaerbt
 * mit dessen eigenen kleinen Karten (werkzeug/titel-karten.mjs) - der grosse
 * Atlas und die grossen Karten bleiben dort ungeladen.
 *
 * Damit der Start nicht wartet, gilt:
 *   - Ohne Look (oder ohne Profil) ist es der Atlas selbst: nichts zu laden,
 *     nichts zu rechnen.
 *   - Liegt alles da (zweiter Besuch im Menue, die Karten bleiben im Spiel),
 *     wird gleich im Look gezeichnet, gerechnet in hoechstens JE_BILD_MS je Bild.
 *   - Sonst steht zuerst der Standard-Wolf. Nach dem ersten gezeichneten Bild
 *     laedt die Szene, was fehlt; dann blendet jeder Wolf in seinen Look ueber.
 *     Nie umgekehrt und nie hin und her: Ein falscher Look wird nie gezeigt.
 *
 * Gleiche Looks teilen sich eine Textur (`lookSchluessel`). Gerechnet wird
 * nur, was auf der Seite zu sehen ist; `aufraeumen` gibt den Rest frei.
 */
import Phaser from "phaser";
import type { Look } from "../logik/fanshop.js";
import { istVorlage, lookFertig, lookLaden, lookTextur, lookTexturName, lookTexturenAufraeumen } from "./wolf-look.js";

export const TITEL = "wolf-titel";
/** Die Bilder in wolf-titel (werkzeug/atlas.mjs, TITEL). */
export const TITEL_BILDER: readonly string[] = ["idle-00", "jubel-06", "rennen-03"];

/** So viel Zeit je Bild darf das Umfaerben kosten - dieselbe Grenze wie die Vorschau im Laden (ADR 0085). */
const JE_BILD_MS = 6;
/** So lange blendet der Standard-Wolf in den eigenen Look ueber. */
export const UEBERBLENDEN_MS = 220;

interface Eintrag { bild: Phaser.GameObjects.Image; look: Look; name: string }

export class ProfilWoelfe {
  private eintraege: Eintrag[] = [];
  /** Looks, die geladen werden sollen, auch wenn sie noch nicht zu sehen sind (Profilkarten auf der naechsten Seite). */
  private vorgemerkt: Look[] = [];
  private gezeichnet = false;
  private laedt = false;
  /** Was in diesem Bild schon fuers Umfaerben verbraucht ist (ms). */
  private verbraucht = 0;
  private markiert = false;

  /**
   * `bilder`: welche Standbilder je Look gerechnet werden (das Menue braucht alle drei, die
   * Bestenliste nur "idle-00"). `marke`: Leistungsmarke, sobald zum ersten Mal alle Woelfe
   * ihren Look tragen (werkzeug/menue-start-messen.mjs). `hoechstens`: so viele verschiedene
   * Looks werden gerechnet; wer danach kommt, bleibt im ausgelieferten Look.
   */
  constructor(private readonly szene: Phaser.Scene, private readonly bilder: readonly string[] = TITEL_BILDER,
              private readonly marke: string | null = null, private readonly hoechstens = Infinity) {
    szene.events.on(Phaser.Scenes.Events.UPDATE, this.schritt, this);
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      szene.events.off(Phaser.Scenes.Events.UPDATE, this.schritt, this);
      this.eintraege = [];
    });
    szene.game.events.once(Phaser.Core.Events.POST_RENDER, () => { this.gezeichnet = true; });
  }

  /** Diese Looks gleich mitladen, sobald geladen wird. */
  vormerken(looks: readonly Look[]): void {
    for (const l of looks) if (!istVorlage(l)) this.vorgemerkt.push(l);
  }

  /**
   * Die Textur fuer diesen Look, so weit sie jetzt zu haben ist: die eigene, wenn sie
   * schon gerechnet ist oder noch in die Zeit dieses Bildes passt, sonst der Standard.
   */
  textur(l: Look): string {
    if (istVorlage(l)) return TITEL;
    const name = lookTexturName(l, this.bilder, TITEL);
    if (this.szene.textures.exists(name)) return name;
    if (!lookFertig(this.szene, l, TITEL) || this.verbraucht >= JE_BILD_MS || !this.platzFuer(name)) return TITEL;
    const t0 = performance.now();
    lookTextur(this.szene, l, this.bilder, TITEL);
    this.verbraucht += performance.now() - t0;
    return name;
  }

  /**
   * Ein Bild eines Profil-Wolfs: mit dem Bild `frame` aus wolf-titel angelegt.
   * Es traegt den Look sofort, wenn er zu haben ist, sonst blendet es spaeter hinueber.
   */
  bild<T extends Phaser.GameObjects.Image>(bild: T, l: Look): T {
    const t = this.textur(l);
    if (bild.texture.key !== t) bild.setTexture(t, bild.frame.name);
    // Ein Bild hat einen Look: der neue ersetzt den alten (der stehende Wolf nach einem Profilwechsel).
    this.eintraege = this.eintraege.filter((e) => e.bild !== bild);
    if (!istVorlage(l)) this.eintraege.push({ bild, look: l, name: lookTexturName(l, this.bilder, TITEL) });
    return bild;
  }

  /** Sind alle Woelfe in ihrem Look? (Fuer die Pruefungen.) */
  fertig(): boolean {
    return this.eintraege.every((e) => !e.bild.active || e.bild.texture.key === e.name || !this.platzFuer(e.name));
  }

  /** Welche Texturen die Woelfe gerade brauchen. */
  inGebrauch(): string[] {
    return [...new Set(this.eintraege.filter((e) => e.bild.active).map((e) => e.bild.texture.key))];
  }

  /** Look-Texturen freigeben, die kein Wolf mehr traegt; `auch` bleibt (etwa der Kappen-Wolf). */
  aufraeumen(auch: readonly string[] = []): void {
    this.eintraege = this.eintraege.filter((e) => e.bild.active);
    lookTexturenAufraeumen(this.szene, [...this.inGebrauch(), ...this.eintraege.map((e) => e.name), ...auch], TITEL);
  }

  /** Ist fuer diesen Look noch Platz unter `hoechstens`? (Gezaehlt die Looks auf der Seite, in Reihenfolge.) */
  private platzFuer(name: string): boolean {
    if (this.hoechstens === Infinity) return true;
    const namen = [...new Set(this.eintraege.filter((e) => e.bild.active).map((e) => e.name))];
    const i = namen.indexOf(name);
    return i >= 0 ? i < this.hoechstens : namen.length < this.hoechstens;
  }

  private schritt(): void {
    this.verbraucht = 0;
    this.eintraege = this.eintraege.filter((e) => e.bild.active);
    const offen = this.eintraege.filter((e) => e.bild.texture.key !== e.name && this.platzFuer(e.name));
    if (!offen.length) {
      if (this.marke && !this.markiert && this.eintraege.length) { this.markiert = true; performance.mark(this.marke); }
      return;
    }
    const fehlt = [...offen.map((e) => e.look), ...this.vorgemerkt].filter((l) => !lookFertig(this.szene, l, TITEL));
    if (fehlt.length) { this.nachladen(fehlt); if (offen.every((e) => !lookFertig(this.szene, e.look, TITEL))) return; }
    for (const e of offen) {
      if (this.verbraucht >= JE_BILD_MS) return;
      if (!lookFertig(this.szene, e.look, TITEL)) continue;
      const t0 = performance.now();
      const key = lookTextur(this.szene, e.look, this.bilder, TITEL);
      this.verbraucht += performance.now() - t0;
      // Derselbe Look kann mehrmals auf der Seite stehen: alle auf einmal.
      for (const x of offen) if (x.name === key) this.tauschen(x.bild, key);
    }
  }

  /** Erst nach dem ersten gezeichneten Bild, und nicht, solange der Lader anderes holt. */
  private nachladen(looks: readonly Look[]): void {
    const load = this.szene.load;
    if (!this.gezeichnet || this.laedt || load.isLoading() || load.list.size) return;
    this.laedt = true;
    lookLaden(this.szene, looks, TITEL);
    load.once(Phaser.Loader.Events.COMPLETE, () => { this.laedt = false; this.vorgemerkt = []; });
    load.start();
  }

  /** Den neuen Look sofort, darueber der alte, der ausblendet: kein Sprung, kein Zwischenbild. */
  private tauschen(bild: Phaser.GameObjects.Image, key: string): void {
    const frame = bild.frame.name;
    if (bild.visible && bild.alpha > 0) {
      const geist = this.szene.add.image(bild.x, bild.y, bild.texture.key, frame)
        .setOrigin(bild.originX, bild.originY).setScale(bild.scaleX, bild.scaleY).setFlip(bild.flipX, bild.flipY)
        .setAlpha(bild.alpha).setDepth(bild.depth).setRotation(bild.rotation).setScrollFactor(bild.scrollFactorX, bild.scrollFactorY);
      if (bild.isCropped) {
        // Ein Ausschnitt (die Bestenliste zeigt nur Kopf und Trikot): derselbe auch am Geist.
        const c = (bild as unknown as { _crop: { x: number; y: number; width: number; height: number } })._crop;
        geist.setCrop(c.x, c.y, c.width, c.height);
      }
      const behaelter = bild.parentContainer;
      if (behaelter) { behaelter.add(geist); behaelter.moveAbove(geist, bild); }
      else this.szene.children.moveAbove(geist, bild);
      // Wird das Bild vorher abgeraeumt (neue Seite), geht der Geist mit.
      bild.once(Phaser.GameObjects.Events.DESTROY, () => geist.destroy());
      this.szene.tweens.add({ targets: geist, alpha: 0, duration: UEBERBLENDEN_MS, onComplete: () => geist.destroy() });
    }
    bild.setTexture(key, frame);
  }
}
