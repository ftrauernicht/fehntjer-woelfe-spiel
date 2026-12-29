/**
 * WOHER DIE EINGABE EINES SPIELERS KOMMT (logik/eingabe.ts).
 *
 * Jede Quelle beantwortet nur `lesen()`: was gerade gedrueckt ist. Gelesen
 * wird live, nicht einmal je Takt zwischengespeichert - der Mitschnitt fragt
 * vor dem Bild, das Spiel im Bild, und beide muessen dasselbe hoeren.
 *
 * Allein spielt man mit allem zugleich: Tastatur, erstes Gamepad und Touch
 * steuern denselben Wolf (`Buendel`). Fuer zwei Spieler an einem Geraet
 * liegen die Belegungen SPIELER_1 und SPIELER_2 bereit.
 */
import Phaser from "phaser";
import { type Eingabe, KEINE_EINGABE, SCHALTER, type Schalter, oder } from "../logik/eingabe.js";
import { eingabeGemeldet } from "./eingabeart.js";

export interface EingabeQuelle { lesen(): Eingabe }

/** Tastennamen, wie Phaser sie kennt (KeyCodes). */
export type Belegung = Readonly<Record<Schalter, readonly string[]>>;

/** Allein: Pfeile und WASD, Sprung auch auf Leertaste, Tritt auf X und K. */
export const BELEGUNG_ALLEIN: Belegung = {
  links: ["LEFT", "A"], rechts: ["RIGHT", "D"], springen: ["SPACE", "UP", "W"],
  hocken: ["DOWN", "S"],
  // Eine eigene Taste fuer den Tritt, nicht auf den Sprung gelegt:
  // Schiessen und Springen muessen gleichzeitig gehen.
  schiessen: ["X", "K"],
};
/**
 * Zu zweit an einer Tastatur: links WASD und F, rechts die Pfeile und L.
 * Keine Strg-, Alt- oder Umschalttaste - die loesen Browser- und
 * Windows-Kuerzel aus (fuenfmal Umschalt: Einrastfunktion).
 */
export const BELEGUNG_SPIELER_1: Belegung = {
  links: ["A"], rechts: ["D"], springen: ["W"], hocken: ["S"], schiessen: ["F"],
};
export const BELEGUNG_SPIELER_2: Belegung = {
  links: ["LEFT"], rechts: ["RIGHT"], springen: ["UP"], hocken: ["DOWN"], schiessen: ["L"],
};

export class TastaturQuelle implements EingabeQuelle {
  private tasten: Record<Schalter, Phaser.Input.Keyboard.Key[]>;
  constructor(tastatur: Phaser.Input.Keyboard.KeyboardPlugin, belegung: Belegung) {
    this.tasten = Object.fromEntries(SCHALTER.map((s) =>
      [s, belegung[s].map((n) => tastatur.addKey(n))])) as Record<Schalter, Phaser.Input.Keyboard.Key[]>;
  }
  lesen(): Eingabe {
    const raus = { ...KEINE_EINGABE };
    for (const s of SCHALTER) raus[s] = this.tasten[s].some((t) => t.isDown);
    return raus;
  }
}

/**
 * Ein Gamepad mit Standardbelegung (`mapping === "standard"`), direkt ueber
 * die Gamepad-API: Sie wird je Abfrage gelesen, Phasers Plugin braucht es
 * dafuer nicht. Steuerkreuz oder linker Stick; A springt, X und B treten.
 * Ein Pad, das schon beim Laden steckt, meldet sich im Browser erst nach dem
 * ersten Tastendruck - bis dahin liefert es nichts.
 */
export class GamepadQuelle implements EingabeQuelle {
  constructor(private nr: number) {}
  lesen(): Eingabe {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads()[this.nr] : null;
    if (!pad) return { ...KEINE_EINGABE };
    const k = (i: number) => !!pad.buttons[i]?.pressed, x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const raus = {
      links: k(14) || x < -TOTZONE, rechts: k(15) || x > TOTZONE,
      springen: k(0) || k(12), hocken: k(13) || y > TOTZONE, schiessen: k(2) || k(1),
    };
    // Wer am Pad etwas drueckt, spielt mit dem Pad: Die Hinweise sollen keine Tasten mehr nennen.
    if (SCHALTER.some((s) => raus[s])) eingabeGemeldet("pad");
    return raus;
  }
}
const TOTZONE = 0.5;

/**
 * Was die Touch-Knoepfe gerade druecken. Die Knoepfe selbst setzen die
 * Schalter (Stufe 2 des Plans); bis dahin bleibt alles aus.
 */
export class TouchQuelle implements EingabeQuelle {
  private stand: Eingabe = { ...KEINE_EINGABE };
  setzen(s: Schalter, an: boolean): void { this.stand[s] = an; }
  loslassen(): void { this.stand = { ...KEINE_EINGABE }; }
  lesen(): Eingabe { return { ...this.stand }; }
}

/**
 * KEINE EINGABE OHNE FINGER ODER TASTE (Testrunde 29.12.2026: Sprungknopf gehalten, Tablet kurz
 * aus und an - danach sprang der Wolf ohne Ende).
 *
 * Phaser haelt einen Finger fuer gedrueckt, bis touchend oder touchcancel kommt. Geht der
 * Bildschirm aus, waehrend ein Finger liegt, kommt oft keins von beiden: Der Zeiger bleibt
 * unten, die Touch-Knoepfe lesen ihn jedes Bild neu, und nach "Weiter" in der Pause drueckt er
 * wieder. Darum zaehlt ein Finger nur, solange der Browser ihn in `TouchEvent.touches` fuehrt.
 *
 * - Bei jedem Touch-Ereignis: `finger` = die Liste des Browsers. Ein Zeiger, den die Liste nicht
 *   mehr kennt, ist tot und wird freigegeben (sonst belegt er einen der vier Plaetze, und ein
 *   spaeteres touchend mit derselben Nummer trifft ihn statt des echten Fingers - Android
 *   vergibt die Nummern neu).
 * - pointercancel und lostpointercapture vor dem Loslassen: Die Knoepfe gelten als los, bis der
 *   Browser den Finger wieder meldet (das naechste touchmove).
 * - Der Vollbildwechsel bleibt draussen: Er kommt beim ersten Loslassen eines Fingers
 *   (spiel/vollbild.ts) und liess sonst einen zweiten, ruhig liegenden Finger mit los.
 * - Seite verborgen, pagehide, freeze, Fenster verliert den Fokus: alles los, auch die Tasten -
 *   ein keyup, das in dieser Zeit fiel, kommt nie an.
 *
 * Gamepads brauchen das nicht: Sie werden je Abfrage gelesen, ein getrenntes Pad liefert nichts.
 */
const finger = new Set<number>();
/** pointerId der Finger, fuer die noch kein pointerup kam. */
const zeigerUnten = new Set<number>();
let bewacht = false;

/** Liegt der Finger mit dieser Touch-Nummer gerade wirklich auf? */
export const fingerLiegt = (nummer: number): boolean => finger.has(nummer);

/** Zeiger 0 ist die Maus; alle anderen sind Finger. */
const fingerZeiger = (spiel: Phaser.Game): Phaser.Input.Pointer[] => spiel.input.pointers.filter((p) => p.id > 0);

function allesLoslassen(spiel: Phaser.Game): void {
  finger.clear();
  zeigerUnten.clear();
  for (const p of fingerZeiger(spiel)) if (p.active) p.reset();
  for (const s of spiel.scene.getScenes(false)) s.input?.keyboard?.resetKeys();
}

/** Einmal je Seite; jeder weitere Aufruf tut nichts. */
export function eingabeBewachen(spiel: Phaser.Game): void {
  if (bewacht || typeof window === "undefined") return;
  bewacht = true;
  const leise = { capture: true, passive: true } as const;
  // Im Einfangen am Fenster, also vor Phasers eigenem Hoerer am Canvas.
  const beruehrt = (e: TouchEvent): void => {
    finger.clear();
    for (const t of Array.from(e.touches)) finger.add(t.identifier);
    // Was gerade endet, steht nur in changedTouches - das soll Phaser noch selbst loslassen.
    // Ein neuer Finger dagegen bekommt hier erst seinen Zeiger: Haelt schon einer dieselbe
    // Nummer, ist das ein toter von vorhin.
    const bekannt = new Set(finger);
    for (const t of Array.from(e.changedTouches)) {
      if (e.type === "touchstart") bekannt.delete(t.identifier);
      else bekannt.add(t.identifier);
    }
    for (const p of fingerZeiger(spiel)) if (p.active && !bekannt.has(p.identifier)) p.reset();
  };
  for (const art of ["touchstart", "touchmove", "touchend", "touchcancel"] as const) addEventListener(art, beruehrt, leise);
  const nurFinger = (f: (e: PointerEvent) => void) => (e: PointerEvent): void => { if (e.pointerType === "touch") f(e); };
  addEventListener("pointerdown", nurFinger((e) => zeigerUnten.add(e.pointerId)), leise);
  addEventListener("pointerup", nurFinger((e) => zeigerUnten.delete(e.pointerId)), leise);
  addEventListener("pointercancel", nurFinger((e) => { zeigerUnten.delete(e.pointerId); finger.clear(); }), leise);
  // Nach jedem pointerup kommt lostpointercapture ohnehin; nur davor heisst es "weggenommen".
  addEventListener("lostpointercapture", nurFinger((e) => { if (zeigerUnten.delete(e.pointerId)) finger.clear(); }), leise);
  const alles = (): void => allesLoslassen(spiel);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") alles(); });
  addEventListener("pagehide", alles);
  document.addEventListener("freeze", alles);
  addEventListener("blur", alles);
}

/** Mehrere Geraete fuer einen Spieler. */
export class Buendel implements EingabeQuelle {
  constructor(private quellen: readonly EingabeQuelle[]) {}
  lesen(): Eingabe { return oder(...this.quellen.map((q) => q.lesen())); }
}
