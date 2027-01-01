/**
 * DIE WELTWEITE BESTENLISTE (ADR 0060) - eine Ebene unter dem Hauptmenue.
 *
 * Oben das Level (blaettern mit den Pfeilknoepfen), darunter die Kategorie
 * ("Allein", "Zu zweit"), dann die ersten zehn und der eigene Platz. Zu zweit
 * steht ein Lauf mit beiden Namen in einer Zeile, und er ist fuer beide Profile
 * der eigene (ADR 0086). Unten,
 * was aus den eigenen Laeufen geworden ist: noch nicht eingereicht, wird
 * geprueft, eingetragen, nicht anerkannt.
 *
 * Vor jedem Namen steht der Wolf in dem Look, den er bei diesem Lauf trug, zu zweit
 * beide (ADR 0100): Kopf und Trikot aus dem kleinen Atlas, umgefaerbt wie im Menue.
 * Auch der eigene Eintrag zeigt den Look des Laufs, nicht den von heute - die Zeile
 * erzaehlt, wie dieser Lauf war.
 *
 * Ein Lauf, den der Dienst noch nicht nachgespielt hat, steht schon mit den
 * Werten des Geraets in der Liste, mit einer kleinen Sanduhr davor und etwas
 * blasser (ADR 0080). Unter der Tafel erklaert die Sanduhr sich selbst
 * ("wird noch geprüft"), sobald eine zu sehen ist.
 *
 * Die Szene gibt es nur im Bau mit Bestenliste (spiel/lauf-ablage.ts,
 * `bestenlisteDa`); solange "Online" hinter der Elternschranke aus ist, sagt
 * sie dem Kind, dass die Liste mit Online kommt, und fragt kein Netz (ADR 0066).
 *
 * Bedienung wie im Hauptmenue: Pfeile oder WASD waehlen einen Knopf, Enter
 * oder Leertaste drueckt ihn, Esc geht zurueck; Maus und Finger tippen. Dazu
 * das Gamepad: Steuerkreuz oder linker Stick waehlen, A drueckt, B geht zurueck.
 */
import Phaser from "phaser";
import { tastenHinweise } from "./eingabeart.js";
import * as W from "../logik/werte.js";
import { grundText, listen, listenZeit, statusText, type LaufStatus } from "../logik/bestenliste.js";
import type { Kategorie, Rang } from "../logik/lauf.js";
import { naechster, type Richtung } from "../logik/menue.js";
import { aktiv, gespeichert } from "./profil-ablage.js";
import { einreichenBald, eintraege, listeAn, listeHolen, statusHolen, type LaufEintrag, type Liste } from "./lauf-ablage.js";
import { flaecheKacheln } from "./kulisse-bauen.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { menueLaden } from "./laden.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { mittigHalten, RAND } from "./buehne.js";
import { KATALOG } from "../logik/fanshop-katalog.js";
import { lookAusKennungen } from "../logik/look-teilen.js";
import type { Look } from "../logik/fanshop.js";
import { ProfilWoelfe, TITEL } from "./profil-wolf.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, WEISS = 0xffffff;
/** Vorlaeufige Zeilen: blasser, aber gut lesbar auf Weiss. */
const BLASS = "#6b7079";
const SAND = 0xe0a020;
const BODEN_Y = 640;
const RING = { abstand: 6, dicke: 6 };
const TAFEL = { x: 640, y: 432, breite: 1000, hoehe: 356 };
/** Wo der Name anfaengt und wie weit er bis vor Sanduhr und Pokal reichen darf. */
const NAME_LINKS = 214, NAME_ENDE = 709;
/**
 * Der Wolf vor dem Namen: nur Kopf und Trikot (Ausschnitt aus "idle-00"), so hoch wie
 * eine Zeile. Ganz waere sein Kopf kaum vier Bildpunkte gross.
 */
const BUESTE = { x: 8, y: 4, breite: 164, hoehe: 182, hoch: 30, abstand: 4 };
/** Hoechstens so viele verschiedene Looks rechnet die Liste: zwei je Zeile (ADR 0100). */
const LOOKS_HOECHSTENS = 20;
const POKAL: Record<Rang, string> = { bronze: "pokal-bronze", silber: "pokal-silber", gold: "pokal-gold", platin: "pokal-gold" };
const RANG_WORT: Record<Rang, string> = { bronze: "Bronze", silber: "Silber", gold: "Gold", platin: "Platin" };

interface Knopf {
  name: string; x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle; ring: Phaser.GameObjects.Rectangle; tun: () => void;
}
interface SchriftWahl { farbe?: string; fett?: boolean; ursprung?: [number, number]; breite?: number }

export class SzeneBestenliste extends Phaser.Scene {
  /** Fuer Pruefwerkzeuge lesbar. */
  knoepfe: Knopf[] = [];
  wahl = 0;
  level = 0;
  /** Die Liste, die gerade zu sehen ist. */
  kategorie: Kategorie = "allein";
  /**
   * Was der Spieler gewaehlt hat. Getrennt von `kategorie`, weil manche Level
   * nur eine Kategorie haben (die Schleuse gibt es nur zu zweit): Wer dort
   * durchblaettert, soll danach wieder in seiner eigenen Liste stehen.
   */
  wunsch: Kategorie = "allein";
  /** "aus" | "laden" | "netz" (keine Verbindung) | "da" */
  zustand: "aus" | "laden" | "netz" | "da" = "laden";
  liste: Liste | null = null;
  eigene: LaufEintrag[] = [];

  private ebene!: Phaser.GameObjects.Container;
  private landschaft!: Hintergrund;
  private gedrueckt = new Map<number, Knopf>();
  /** Antworten, die zu einer frueheren Wahl gehoeren, werden verworfen. */
  private anfrageNr = 0;
  private pad = { richtung: null as Richtung | null, seit: 0, a: false, b: false };
  /** Die Woelfe vor den Namen (ADR 0100). */
  woelfe!: ProfilWoelfe;

  constructor() { super("bestenliste"); }

  preload(): void { ladeanzeigeAnhaengen(this, "bestenliste"); menueLaden(this); hintergrundLaden(this, "spetzerfehn"); }

  create(daten: { level?: string; kategorie?: Kategorie }): void {
    const l = listen();
    this.level = Math.max(0, l.findIndex((x) => x.level === daten.level));
    this.wunsch = daten.kategorie ?? "allein";
    this.kategorieStellen();
    this.gedrueckt.clear();
    this.pad = { richtung: null, seit: 0, a: true, b: true };   // gedrueckt gehaltene Knoepfe vom Menue nicht gleich werten
    const { zoom, teile } = this.cache.json.get("kulisse-info") as { zoom: number; teile: Record<string, { oberkante: number }> };
    this.cameras.main.setBackgroundColor("#8fc5e8");
    mittigHalten(this);
    this.landschaft = new Hintergrund(this, "spetzerfehn", 8000);
    flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" },
      -40 - RAND, W.BILD.breite + 40 + RAND, BODEN_Y - teile["moor-links"]!.oberkante, 1 / zoom);
    this.add.text(W.BILD.breite / 2, 52, "Bestenliste", {
      fontFamily: SCHRIFT, fontSize: "50px", fontStyle: "bold", color: "#ffffff", stroke: "#18181b", strokeThickness: 10,
    }).setOrigin(0.5);
    this.ebene = this.add.container(0, 0).setDepth(10);
    this.woelfe = new ProfilWoelfe(this, ["idle-00"], "bestenliste-look", LOOKS_HOECHSTENS);
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    this.zeigen("level-vor");
    this.laden();
  }

  update(zeit: number): void {
    this.landschaft.stellen(zeit / 1000);
    this.gamepad(zeit);
  }

  // --- DATEN ---------------------------------------------------------------------

  private laden(): void {
    const nr = ++this.anfrageNr;
    const profil = gespeichert() ? aktiv().id : null;
    if (!listeAn() || !profil) {
      this.zustand = "aus"; this.liste = null;
      void (profil ? eintraege(profil) : Promise.resolve([])).then((e) => { if (nr === this.anfrageNr) { this.eigene = e; this.zeigen(); } });
      return;
    }
    this.zustand = "laden";
    const { level } = listen()[this.level]!;
    void (async () => {
      await einreichenBald();
      const [eigene, liste] = await Promise.all([statusHolen(profil), listeHolen(level, this.kategorie, profil)]);
      if (nr !== this.anfrageNr || !this.sys.isActive()) return;
      this.eigene = eigene;
      this.liste = liste;
      this.zustand = liste ? "da" : "netz";
      this.zeigen();
    })();
  }

  // --- ZEICHNEN ------------------------------------------------------------------

  /** Alles neu; `auf`: der Knopf, der gewaehlt sein soll (sonst bleibt die Wahl, wo sie war). */
  private zeigen(auf?: string): void {
    const vorher = auf ?? this.knoepfe[this.wahl]?.name;
    this.ebene.removeAll(true);
    this.knoepfe = [];
    const l = listen(), eintrag = l[this.level]!;

    // Level: zurueck, Titel, vor.
    this.knopf("level-zurueck", 230, 128, 96, 72, "◀", () => this.levelWechseln(-1));
    this.neu(this.add.rectangle(640, 128, 620, 72, WEISS, 0.97).setRounded(18).setStrokeStyle(3, SCHWARZ));
    this.schrift(640, 128, `${this.level + 1}. ${eintrag.titel}`, 32, { fett: true });
    this.knopf("level-vor", 1050, 128, 96, 72, "▶", () => this.levelWechseln(1));

    // Kategorie.
    const ks = eintrag.kategorien;
    // Gibt es nur eine, sagt der Knopf das ("Nur zu zweit"), sonst fragt man sich, wo "Allein" hin ist.
    // Ihn zu druecken ist keine Wahl und aendert den Wunsch nicht.
    for (const [i, k] of ks.entries()) {
      const x = 640 + (i - (ks.length - 1) / 2) * 260;
      const wort = ks.length > 1 ? (k === "allein" ? "Allein" : "Zu zweit") : (k === "allein" ? "Nur allein" : "Nur zu zweit");
      this.knopf(`kategorie-${k}`, x, 208, 240, 64, wort,
        () => { if (ks.length > 1) this.wunsch = k; this.kategorie = k; this.laden(); this.zeigen(); }, k === this.kategorie);
    }

    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, TAFEL.breite, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    if (this.zustand === "aus") this.ausZeigen();
    else if (this.zustand === "laden") this.schrift(640, TAFEL.y, "Einen Moment …", 30, { farbe: "#5b616a" });
    else if (this.zustand === "netz") this.schrift(640, TAFEL.y - 20,
      "Gerade keine Verbindung.\nDeine Zeiten schickt das Spiel später.", 26, { farbe: "#3a3f46" });
    else this.listeZeigen();
    this.eigenZeigen(eintrag.level);

    const z = this.knopf("zurueck", 150, 654, 220, 64, "", () => this.zurueck());
    this.schrift(z.x, z.y, "‹ Zurück", 28, { fett: true });
    this.schrift(W.BILD.breite / 2 + 80, 700, "Pfeile: wählen   ·   Enter: los   ·   Esc: zurück", 20, { fett: true, farbe: "#ffffff" })
      .setStroke("#18181b", 5).setVisible(tastenHinweise());
    const i = this.knoepfe.findIndex((k) => k.name === vorher);
    this.fokus(i >= 0 ? i : 0);
    this.woelfe.aufraeumen();
  }

  /**
   * Online ist aus. "Die Bestenliste ist aus" las ein Kind als "kaputt" - darum
   * steht hier, dass sie noch nicht eingeschaltet ist und wer das kann (ADR 0066).
   */
  private ausZeigen(): void {
    const p = this.neu(this.add.image(640, TAFEL.y - 108, "kulisse", "pokal-gold"));
    p.setScale(64 / p.height);
    this.schrift(640, TAFEL.y - 40, "Die Bestenliste ist noch nicht eingeschaltet.", 34, { fett: true });
    this.schrift(640, TAFEL.y + 24, gespeichert()
      ? "Dafür muss ein Erwachsener „Online“ einschalten.\nDann kommt deine Zeit in die Liste für alle Fehntjer Wölfe."
      : "Erst brauchst du einen Namen im Spiel.", 24, { farbe: "#3a3f46" });
    if (gespeichert()) this.knopf("erwachsene", 640, TAFEL.y + 106, 320, 76, "Für Erwachsene",
      () => this.scene.start("menue", { eltern: "bestenliste" }));
  }

  private listeZeigen(): void {
    const li = this.liste!;
    const oben = TAFEL.y - TAFEL.hoehe / 2 + 30, zeile = 29;
    if (!li.eintraege.length) {
      this.schrift(640, TAFEL.y - 30, "Hier steht noch niemand.\nSchaff das Level und werde Nummer 1!", 26, { farbe: "#3a3f46" });
    }
    for (const [i, e] of li.eintraege.entries()) {
      const y = oben + i * zeile;
      const v = !!e.vorlaeufig, stark = v ? BLASS : "#18181b", leise = v ? BLASS : "#3a3f46";
      if (e.eigen) this.neu(this.add.rectangle(640, y, TAFEL.breite - 40, zeile - 2, 0xfde8e7).setRounded(8));
      this.schrift(190, y, `${e.platz}.`, 22, { fett: true, ursprung: [1, 0.5], farbe: stark });
      // Vor dem Namen die Woelfe im Look ihres Laufs; zu zweit einer je Name, der Gast im ausgelieferten.
      const looks: unknown[] = this.kategorie === "zuzweit" ? (Array.isArray(e.looks) ? e.looks : []) : [e.look];
      const zahl = this.kategorie === "zuzweit" ? Math.max(2, e.namen?.length ?? 2) : 1;
      let links = NAME_LINKS;
      for (let w = 0; w < zahl; w++) links = this.buestePlatz(links, y, lookAusKennungen(looks[w] ?? [], KATALOG), v, `zeile-${i}-wolf-${w}`);
      // Zu zweit stehen zwei Namen in der Zeile (ADR 0086): Passt es nicht, wird die Schrift kleiner.
      const name = this.schrift(links + 4, y, e.name, 22, { fett: !!e.eigen, ursprung: [0, 0.5], farbe: stark });
      for (let g = 21; name.width > NAME_ENDE - links - 4 && g >= 15; g--) name.setFontSize(g);
      if (v) this.sanduhr(728, y, 24);
      this.pokal(e.rang, 760, y, 24);
      this.schrift(784, y, RANG_WORT[e.rang], 20, { ursprung: [0, 0.5], farbe: leise });
      this.schrift(960, y, `${e.baelle} Bälle`, 20, { ursprung: [1, 0.5], farbe: leise });
      this.schrift(1110, y, listenZeit(e.zeitMs), 22, { fett: true, ursprung: [1, 0.5], farbe: stark });
    }
    const unten = TAFEL.y + TAFEL.hoehe / 2 - 24;
    const g = li.eigen;
    const text = g
      ? `Dein Platz: ${g.platz} von ${li.gesamt}  ·  ${RANG_WORT[g.rang]}, ${g.baelle} Bälle, ${listenZeit(g.zeitMs)}`
      : li.gesamt ? `${li.gesamt} in dieser Liste, du noch nicht.` : "";
    // Die Erklaerung der Sanduhr, sobald eine zu sehen ist: Bild vor Wort, hinten an derselben Zeile.
    const legende = li.eintraege.some((e) => e.vorlaeufig) || !!g?.vorlaeufig;
    const haupt = this.schrift(640, unten, text, 22, { fett: true });
    if (!legende) return;
    const erklaerung = this.schrift(0, unten, "wird noch geprüft", 20, { ursprung: [0, 0.5], farbe: "#3a3f46" });
    const luecke = text ? 36 : 0, uhrBreite = 26;
    const breite = haupt.width + luecke + uhrBreite + erklaerung.width;
    const links = 640 - breite / 2;
    haupt.setOrigin(0, 0.5).setX(links);
    this.sanduhr(links + haupt.width + luecke + 10, unten, 22);
    erklaerung.setX(links + haupt.width + luecke + uhrBreite);
  }

  /** Unter der Tafel: was aus dem eigenen Lauf in genau dieser Liste geworden ist. */
  private eigenZeigen(level: string): void {
    const e = this.eigene.find((x) => x.level === level && x.kategorie === this.kategorie);
    if (!e) return;
    const teile: string[] = [];
    if (e.nr !== null) {
      const s: LaufStatus = e.status;
      // Steht er schon vorlaeufig in der Liste? Dann ist es sein Eintrag (allein steht ein Profil einmal
      // darin, zu zweit gilt sein bester Eintrag, ADR 0086).
      const drin = (s === "wartet" || s === "pruefen") && this.zustand === "da" && !!this.liste?.eigen?.vorlaeufig;
      teile.push(statusText(s, drin));
      if (s === "abgelehnt") teile.push(grundText(e.grund));
    }
    if (e.offen) teile.push(this.zustand === "aus" ? "Deine Zeit wartet, bis die Liste an ist." : "Deine neue Zeit wird gleich geschickt.");
    if (!teile.length) return;
    this.schrift(300, 654, teile.join("  ·  "), 22, { fett: true, farbe: "#ffffff", ursprung: [0, 0.5] }).setStroke("#18181b", 5);
  }

  private levelWechseln(um: number): void {
    const l = listen();
    this.level = (this.level + um + l.length) % l.length;
    this.kategorieStellen();
    this.laden();
    this.zeigen();
  }

  /** Die gewuenschte Liste, wenn das Level sie hat, sonst die erste, die es gibt. */
  private kategorieStellen(): void {
    const ks = listen()[this.level]!.kategorien;
    this.kategorie = ks.includes(this.wunsch) ? this.wunsch : ks[0]!;
  }

  private zurueck(): void { this.scene.start("menue", { auf: "bestenliste" }); }

  // --- BEDIENUNG -----------------------------------------------------------------

  private taste(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    const r: Richtung | null = k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (r) { this.fokus(naechster(this.knoepfe, this.wahl, r)); return; }
    if (k === "Escape") { this.zurueck(); return; }
    if ((k === "Enter" || k === " ") && !ev.repeat) this.knoepfe[this.wahl]?.tun();
  }

  /** Standardbelegung: Steuerkreuz 12-15, linker Stick, A = 0, B = 1. Halten wiederholt nach 400 ms alle 180 ms. */
  private gamepad(zeit: number): void {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads
      ? [...navigator.getGamepads()].find((p) => p && p.connected && p.mapping === "standard") : null;
    if (!pad) return;
    const knopf = (i: number) => !!pad.buttons[i]?.pressed;
    const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const r: Richtung | null = knopf(14) || x < -0.6 ? "links" : knopf(15) || x > 0.6 ? "rechts"
      : knopf(12) || y < -0.6 ? "hoch" : knopf(13) || y > 0.6 ? "runter" : null;
    if (r !== this.pad.richtung) { this.pad.richtung = r; this.pad.seit = zeit + 400; if (r) this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    else if (r && zeit >= this.pad.seit) { this.pad.seit = zeit + 180; this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    const a = knopf(0), b = knopf(1);
    if (a && !this.pad.a) this.knoepfe[this.wahl]?.tun();
    if (b && !this.pad.b) this.zurueck();
    this.pad.a = a; this.pad.b = b;
  }

  private fokus(i: number): void {
    this.wahl = i;
    for (const [n, k] of this.knoepfe.entries()) k.ring.setVisible(n === i);
  }

  // --- BAUSTEINE -----------------------------------------------------------------

  private neu<T extends Phaser.GameObjects.GameObject>(ding: T): T { this.ebene.add(ding); return ding; }

  private schrift(x: number, y: number, text: string, groesse: number, wahl: SchriftWahl = {}): Phaser.GameObjects.Text {
    return this.neu(this.add.text(x, y, text, {
      fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: wahl.farbe ?? "#18181b",
      fontStyle: wahl.fett ? "bold" : "normal", align: "center", lineSpacing: Math.round(groesse * 0.2),
      ...(wahl.breite ? { wordWrap: { width: wahl.breite } } : {}),
    }).setOrigin(...(wahl.ursprung ?? [0.5, 0.5])));
  }

  /**
   * Die Sanduhr fuer "wird noch geprueft" - gezeichnet statt als Zeichen
   * aus der Schrift, damit sie auf jedem Geraet gleich aussieht (ein Emoji
   * hat nicht jede Schrift).
   */
  private sanduhr(x: number, y: number, hoehe: number): void {
    const g = this.neu(this.add.graphics());
    const h = hoehe / 2, b = hoehe * 0.32, kappe = Math.max(2, hoehe * 0.12);
    // Oben ein Rest Sand, unten ein Haeufchen.
    g.fillStyle(SAND);
    g.fillTriangle(x - b * 0.45, -h * 0.35 + y, x + b * 0.45, -h * 0.35 + y, x, y - 1);
    g.fillTriangle(x - b * 0.85, y + h - kappe, x + b * 0.85, y + h - kappe, x, y + h * 0.3);
    // Das Glas: zwei Dreiecke, die sich in der Mitte beruehren.
    g.lineStyle(Math.max(1.5, hoehe / 14), SCHWARZ);
    g.strokeTriangle(x - b, y - h + kappe, x + b, y - h + kappe, x, y);
    g.strokeTriangle(x - b, y + h - kappe, x + b, y + h - kappe, x, y);
    // Oben und unten die Kappen.
    g.fillStyle(SCHWARZ);
    g.fillRoundedRect(x - b - 3, y - h, 2 * b + 6, kappe, 1);
    g.fillRoundedRect(x - b - 3, y + h - kappe, 2 * b + 6, kappe, 1);
  }

  /** Ein Wolf als Bueste, links bei `links`, mittig in der Zeile `y`. Gibt zurueck, wo es danach weitergeht. */
  private buestePlatz(links: number, y: number, look: Look, blass: boolean, name: string): number {
    const k = BUESTE.hoch / BUESTE.hoehe;
    const b = this.neu(this.add.image(links - BUESTE.x * k, y - BUESTE.hoch / 2 - BUESTE.y * k, TITEL, "idle-00"))
      .setOrigin(0, 0).setScale(k).setCrop(BUESTE.x, BUESTE.y, BUESTE.breite, BUESTE.hoehe).setName(name);
    if (blass) b.setAlpha(0.6);
    this.woelfe.bild(b, look);
    return links + BUESTE.breite * k + BUESTE.abstand;
  }

  private pokal(rang: Rang, x: number, y: number, hoehe: number): void {
    const b = this.neu(this.add.image(x, y, "kulisse", POKAL[rang]));
    b.setScale(hoehe / b.height);
    if (rang === "platin") b.setTint(0xe8f4ff);
  }

  private knopf(name: string, x: number, y: number, b: number, h: number, wort: string, tun: () => void, an = false): Knopf {
    const rund = Math.min(18, h / 4);
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(rund).setStrokeStyle(3, SCHWARZ));
    if (wort) this.schrift(x, y, wort, h >= 72 ? 32 : 28, { fett: true, farbe: an ? "#ffffff" : "#18181b" });
    const ring = this.neu(this.add.rectangle(x, y, b + 2 * RING.abstand, h + 2 * RING.abstand).setRounded(rund + RING.abstand)
      .setStrokeStyle(RING.dicke, ROT).setVisible(false));
    const i = this.knoepfe.length;
    const k: Knopf = { name, x, y, rahmen, ring, tun };
    this.knoepfe.push(k);
    rahmen.setInteractive({ useHandCursor: true });
    rahmen.on("pointerover", () => this.fokus(i));
    rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); this.fokus(i); });
    rahmen.on("pointerup", (p: Phaser.Input.Pointer) => { if (this.gedrueckt.get(p.id) === k) { this.gedrueckt.delete(p.id); k.tun(); } });
    return k;
  }
}
