/**
 * WAS DER SCHIRI ZEIGT - reine Anzeige (ADR 0069).
 *
 * Testspieler verstanden nicht, warum sie ploetzlich wieder an der Eckfahne
 * standen und warum der Pokal leerer wurde. Die Regeln waren immer dieselben
 * (ADR 0016, 0019, 0020): Ein Treffer gibt eine Karte und kostet Punkte, die
 * dritte Karte ist rot, rot und Wasser schicken zurueck an die letzte geholte
 * Eckfahne. Zu SEHEN war davon nur das Ergebnis. Hier wird der Weg dahin
 * gezeigt, kurz und ohne Text:
 *
 *   - Die Karte erscheint gross ueber dem Wolf, wie ein Schiri sie zeigt, und
 *     fliegt dann in ihr Feld oben links.
 *   - Die verlorenen Punkte fallen als Tropfen aus dem Pokal, mit "-5" daneben.
 *   - Zurueck an die Fahne: Die Kamera faehrt den Weg zurueck, eine Spur aus
 *     Punkten zeigt ihn, an der Fahne gehen Ringe auf.
 *
 * NICHTS HIERVON WIRKT AUFS SPIEL. Alles laeuft nach der Spieluhr (`uhr`) und
 * wird je Rechenschritt gestellt, nicht mit Phasers Tweens oder Zeitgebern:
 * Tweens rechnen mit der Wanduhr (bot-folge.ts warnt davor), und Zeitgeber
 * stehen im Spielstand (spielstand.ts kennt genau einen). Kein Zufall - der
 * eine Zufall des Spiels gehoert der Welt. In der Pause steht die Uhr und
 * damit auch alles hier. Springt die Uhr (ein geladener Stand), endet, was
 * nicht mehr passt, sofort.
 */
import Phaser from "phaser";

const SCHRIFT = "system-ui, sans-serif";
/** Ueber Pokal und Karten (102), unter den Touch-Knoepfen (120). */
const TIEFE = 106;
/** Die Farben der Karten wie oben links (szene-probe.ts, `karteZeigen`). */
const GELB = 0xf2c200, ROT = 0xd6202a, SCHWARZ = 0x18181b;
const KARTE = { breite: 92, hoehe: 128 };
/** Wie lange eine Karte steht und wann sie losfliegt (Sekunden Spielzeit). */
const KARTE_AUF = 0.14, KARTE_FLIEGT = 0.6, KARTE_DA = 1.0;
const TROPFEN_DAUER = 1.0;
/** Spur zurueck: so schnell faehrt die Kamera (Spielpixel je Sekunde), hoechstens so lange. */
const SPUR_TEMPO = 2600, SPUR_KUERZESTENS = 0.35, SPUR_LAENGSTENS = 1.0, SPUR_VERBLASST = 0.5;
const SPUR_ABSTAND = 34;
const RING_DAUER = 0.7, RINGE = 2;

type Punkt = { x: number; y: number };

interface Wirkung {
  /** Die Uhr, als sie angelegt wurde - geht die Uhr dahinter zurueck, ist sie vorbei. */
  angelegt?: number;
  /** Ab wann sie zu sehen ist; davor wartet sie. */
  start: number;
  dauer: number;
  /** `s`: Sekunden seit dem Start, 0 bis dauer. */
  stellen(s: number): void;
  ende(): void;
}

const glatt = (t: number): number => { const u = Phaser.Math.Clamp(t, 0, 1); return u * u * (3 - 2 * u); };

export class Schiri {
  private laufend: Wirkung[] = [];

  /**
   * `kamera`: Allein faehrt die Kamera den Weg zurueck mit - sie folgt dafuer
   * kurz einem Punkt statt dem Wolf (`null`: wieder dem Wolf). Zu zweit fehlt
   * sie; dort fuehrt die Kamera fuer zwei (koop-kamera.ts).
   */
  constructor(private szene: Phaser.Scene, private kamera: ((ziel: Punkt | null) => void) | null) {}

  /** Je Rechenschritt, mit der Spieluhr. */
  stellen(uhr: number): void {
    if (!this.laufend.length) return;
    const weiter: Wirkung[] = [];
    for (const w of this.laufend) {
      const s = uhr - w.start;
      if (uhr < w.angelegt! || s >= w.dauer) { w.ende(); continue; }
      if (s >= 0) w.stellen(s);
      weiter.push(w);
    }
    this.laufend = weiter;
  }

  private dazu(w: Wirkung, uhr: number): void {
    w.angelegt = uhr;
    if (w.start <= uhr) w.stellen(uhr - w.start);
    this.laufend.push(w);
  }

  /**
   * DIE KARTE: gross ueber dem Wolf (`von`, Bildschirmpunkte), dann in ihr
   * Feld oben links (`feld`). Das Feld ist schon eingefaerbt; bis die Karte
   * ankommt, ist es verdeckt, damit man sieht, wohin sie gehoert.
   */
  karte(rot: boolean, von: Punkt, feld: Phaser.GameObjects.Rectangle | undefined, uhr: number): void {
    const b = this.szene.scale.width, h = this.szene.scale.height;
    const start = { x: Phaser.Math.Clamp(von.x, KARTE.breite, b - KARTE.breite),
                    y: Phaser.Math.Clamp(von.y, KARTE.hoehe * 0.7, h - KARTE.hoehe) };
    const karte = this.szene.add.container(start.x, start.y).setScrollFactor(0).setDepth(TIEFE);
    karte.add([
      // Ein Schatten, damit sie vor jedem Hintergrund steht.
      this.szene.add.rectangle(5, 6, KARTE.breite, KARTE.hoehe, SCHWARZ, 0.35).setRounded(10),
      this.szene.add.rectangle(0, 0, KARTE.breite, KARTE.hoehe, rot ? ROT : GELB).setRounded(10).setStrokeStyle(4, SCHWARZ),
      this.szene.add.rectangle(-KARTE.breite * 0.22, -KARTE.hoehe * 0.2, KARTE.breite * 0.22, KARTE.hoehe * 0.42, 0xffffff, 0.35)
        .setRounded(6),
    ]);
    const zielX = feld ? feld.x + feld.width / 2 : 40, zielY = feld ? feld.y + feld.height / 2 : 40;
    const zielMasz = feld ? feld.width / KARTE.breite : 0.15;
    feld?.setVisible(false);
    this.dazu({
      start: uhr, dauer: KARTE_DA,
      stellen: (s) => {
        if (s < KARTE_AUF) {
          // Hoch mit einem kleinen Ueberschwung, wie aus der Brusttasche gezogen.
          const t = s / KARTE_AUF;
          karte.setPosition(start.x, start.y + (1 - t) * 40).setScale(0.4 + 0.75 * t).setAngle(-14 * t);
        } else if (s < KARTE_FLIEGT) {
          const t = (s - KARTE_AUF) / (KARTE_FLIEGT - KARTE_AUF);
          karte.setPosition(start.x, start.y).setScale(1.15 - 0.15 * Math.min(1, t * 3)).setAngle(-14 + 6 * Math.sin(t * Math.PI * 3));
        } else {
          const t = glatt((s - KARTE_FLIEGT) / (KARTE_DA - KARTE_FLIEGT));
          karte.setPosition(Phaser.Math.Linear(start.x, zielX, t), Phaser.Math.Linear(start.y, zielY, t) - Math.sin(t * Math.PI) * 60)
            .setScale(Phaser.Math.Linear(1, zielMasz, t)).setAngle(Phaser.Math.Linear(-14, 0, t));
        }
      },
      ende: () => { karte.destroy(); feld?.setVisible(true); },
    }, uhr);
  }

  /**
   * DIE PUNKTE FALLEN AUS DEM POKAL: je verlorenem Punkt ein Tropfen im Metall der Fuellung,
   * dazu "-5". Der Pokal selbst wird im selben Bild leerer - das zeichnet die
   * Szene wie immer aus `gefuellt`.
   */
  punkteWeg(anzahl: number, pokal: Phaser.GameObjects.Image, uhr: number,
            farbe: { flaeche: number; rand: number } = { flaeche: 0xf0c419, rand: 0x8a5a00 }): void {
    const r = pokal.getBounds();
    const mitteX = r.centerX, obenY = r.y + r.height * 0.3;
    const n = Math.min(anzahl, 8);
    const tropfen = Array.from({ length: n }, (_, i) => {
      const anteil = n > 1 ? i / (n - 1) - 0.5 : 0;
      // In der Farbe der Fuellung (ADR 0067): bronzen, silbern oder golden.
      const t = this.szene.add.circle(mitteX, obenY, 6, farbe.flaeche).setStrokeStyle(2, farbe.rand)
        .setScrollFactor(0).setDepth(TIEFE);
      return { t, vx: anteil * 220, vy: -160 - (i % 2) * 60 };
    });
    const zahl = this.szene.add.text(r.right + 8, obenY, `−${anzahl}`, {
      fontFamily: SCHRIFT, fontSize: "30px", fontStyle: "bold", color: "#ffffff", stroke: "#bf0b02", strokeThickness: 7,
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(TIEFE);
    this.dazu({
      start: uhr, dauer: TROPFEN_DAUER,
      stellen: (s) => {
        const blass = 1 - glatt((s - TROPFEN_DAUER * 0.55) / (TROPFEN_DAUER * 0.45));
        for (const { t, vx, vy } of tropfen)
          t.setPosition(mitteX + vx * s, obenY + vy * s + 0.5 * 900 * s * s).setAlpha(blass);
        zahl.setY(obenY + 30 * s).setAlpha(blass);
      },
      ende: () => { for (const { t } of tropfen) t.destroy(); zahl.destroy(); },
    }, uhr);
  }

  /**
   * ZURUECK AN DIE FAHNE: von `von` (wo er ausschied) nach `nach` (wo er jetzt
   * steht), beides in Weltpunkten. Eine Spur in einem flachen Bogen waechst
   * vom Ort des Ausscheidens zur Fahne, die Kamera faehrt mit; an der Fahne
   * (`fahne`) gehen Ringe auf.
   */
  zurueck(von: Punkt, nach: Punkt, fahne: Phaser.GameObjects.Image | undefined, uhr: number): void {
    const weit = Math.hypot(nach.x - von.x, nach.y - von.y);
    const fahrt = Phaser.Math.Clamp(weit / SPUR_TEMPO, SPUR_KUERZESTENS, SPUR_LAENGSTENS);
    const bogen = Math.min(220, weit * 0.25);
    const ort = (t: number): Punkt => ({
      x: Phaser.Math.Linear(von.x, nach.x, t),
      y: Phaser.Math.Linear(von.y, nach.y, t) - Math.sin(t * Math.PI) * bogen,
    });
    // Die Spur liegt vor dem Gelaende und hinter dem Wolf (TIEFE_WOLF = 4 in szene-probe.ts).
    const zahl = Math.max(2, Math.floor(weit / SPUR_ABSTAND));
    const punkte = Array.from({ length: zahl }, (_, i) => {
      const p = ort((i + 1) / (zahl + 1));
      return this.szene.add.circle(p.x, p.y - 40, i % 3 === 2 ? 8 : 5, 0xffffff).setStrokeStyle(2, SCHWARZ)
        .setDepth(3).setVisible(false);
    });
    const ziel = { ...von };
    this.kamera?.(ziel);
    let kameraZurueck = false;
    this.dazu({
      start: uhr, dauer: fahrt + SPUR_VERBLASST,
      stellen: (s) => {
        const t = glatt(s / fahrt), p = ort(t);
        ziel.x = p.x; ziel.y = p.y;
        if (t >= 1 && !kameraZurueck) { kameraZurueck = true; this.kamera?.(null); }
        const blass = 1 - glatt((s - fahrt) / SPUR_VERBLASST);
        for (const [i, d] of punkte.entries()) d.setVisible((i + 1) / (zahl + 1) <= t).setAlpha(blass);
      },
      ende: () => { for (const d of punkte) d.destroy(); if (!kameraZurueck) this.kamera?.(null); },
    }, uhr);
    if (!fahne) return;
    const r = fahne.getBounds();
    const ringe = Array.from({ length: RINGE }, () =>
      this.szene.add.circle(r.centerX, r.bottom - r.height * 0.45, 30).setStrokeStyle(6, 0xffffff).setDepth(3).setVisible(false));
    this.dazu({
      start: uhr + fahrt * 0.7, dauer: RING_DAUER * (1 + (RINGE - 1) * 0.4),
      stellen: (s) => {
        for (const [i, ring] of ringe.entries()) {
          const t = (s - i * RING_DAUER * 0.4) / RING_DAUER;
          ring.setVisible(t >= 0 && t < 1).setRadius(30 + 70 * glatt(t)).setAlpha(1 - t);
        }
      },
      ende: () => { for (const ring of ringe) ring.destroy(); },
    }, uhr);
  }
}
