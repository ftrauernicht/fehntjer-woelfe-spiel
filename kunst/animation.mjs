/**
 * Animationssystem fuer das Ausschneide-Rig.
 *
 * Laeuft unveraendert in Node (Vorschau rendern) und im Browser (Spiel). Hier
 * stehen keine Werte, nur die Mechanik - die Animationen selbst liegen in
 * animationen.mjs.
 *
 * Grundlage: wissen/2026-12-13-animations-kanon.md
 */

// ---------------------------------------------------------------- Glaettung

/**
 * Slow In / Slow Out. Linear interpoliert wirkt mechanisch, und das ist der
 * haeufigste Grund, warum Rig-Animation billig aussieht. Smoothstep kostet
 * nichts und behebt es.
 */
export const glatt = (t) => t * t * (3 - 2 * t);

/** Noch weicher - fuer Atmung und andere Dauerschleifen ohne harte Wendepunkte. */
export const sehrGlatt = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** Linear - fuer Werte, die gleichfoermig laufen sollen (z. B. ein Rad). */
export const hart = (t) => t;

/**
 * Halbe Kosinuswelle - fuer DAUERSCHLEIFEN.
 *
 * Hier steckte ein Fehler, der sich sofort sehen liess: Fuer das Atmen hatte
 * ich `sehrGlatt` genommen. Diese Kurve hat an beiden Enden null
 * Geschwindigkeit UND null Beschleunigung - richtig fuer eine einzelne
 * Bewegung von A nach B, aber in einer Schleife bleibt die Figur zweimal je
 * Zyklus stehen und schiesst dann los.
 *
 * Gemessen war es eindeutig: Der Kopf stand von t=0 bis t=0,125 bei -0,02
 * und -0,05 Grad, also still, und legte danach den ganzen Weg zurueck.
 *
 * Die Kosinuswelle hat an den Enden zwar auch null Geschwindigkeit - das ist
 * richtig, eine Lunge haelt am Ende des Einatmens kurz inne -, aber ihre
 * Beschleunigung ist dort am GROESSTEN. Kein Stillstand.
 */
export const welle = (t) => (1 - Math.cos(Math.PI * t)) / 2;

export const KURVEN = { glatt, sehrGlatt, hart, welle };

// ------------------------------------------------------------ Verzoegerung

/**
 * Follow Through: Lose Teile kommen spaeter zur Ruhe als der Koerper.
 *
 * Umgesetzt, indem das Teil die Animation zu einem FRUEHEREN Zeitpunkt
 * abtastet - es hinkt nach. Der Wert ist ein Anteil der Zyklusdauer.
 *
 * Das ist der billigste Weg zu Follow Through: keine zusaetzlichen
 * Schluesselposen, nur ein Versatz beim Ablesen.
 */
export const VERZOEGERUNG = {
  schwanz: 0.14,
  kopf: 0.05,
  "arm-vorn": 0.03,
  "arm-hinten": 0.03,
};

/**
 * ...aber NICHT bei jeder Animation gleich.
 *
 * Zweiter Fehler, auch messbar: Dieselbe Verzoegerung an einer 3,2 s langen
 * Atemschleife bedeutet 450 ms Nachlauf. Der Schwanz erreichte seine
 * Endlagen nie mehr - er pendelte zwischen -0,96 und -7,0 statt zwischen
 * 0 und -7 - und wirkte nicht wie Nachschwingen, sondern wie Haengenbleiben.
 *
 * Follow Through gehoert zu SCHNELLEN Bewegungen. Was traege ist, faellt
 * zurueck, wenn der Koerper ruckt; atmet der Koerper bloss, gibt es nichts,
 * wovon man zurueckfallen koennte.
 *
 * Eine Animation kann die Verzoegerung deshalb selbst setzen - als Faktor
 * auf die Grundwerte oder als eigener Satz.
 */
export function verzoegerungFuer(animation) {
  const v = animation.verzoegerung;
  if (v === undefined) return VERZOEGERUNG;
  if (typeof v === "number") {
    return Object.fromEntries(
      Object.entries(VERZOEGERUNG).map(([k, w]) => [k, w * v]));
  }
  return v;
}

// -------------------------------------------------------------- Abtastung

/** Alle Namen, die in irgendeinem Schluesselbild dieser Animation vorkommen. */
function felder(animation) {
  const n = new Set();
  for (const b of animation.bilder) for (const k of Object.keys(b.pose)) n.add(k);
  return [...n];
}

/**
 * Wert eines einzelnen Feldes zum Zeitpunkt t (0..1).
 *
 * Sucht die beiden umgebenden Schluesselbilder, die das Feld ueberhaupt
 * setzen - ein Schluesselbild muss also nicht alle Felder nennen. Das haelt
 * die Animationsdaten lesbar: Man schreibt nur, was sich aendert.
 */
function feldBei(animation, feld, t) {
  const mit = animation.bilder.filter((b) => feld in b.pose);
  if (!mit.length) return undefined;
  if (mit.length === 1) return mit[0].pose[feld];

  let vor = null, nach = null;
  for (const b of mit) {
    if (b.bei <= t) vor = b;
    if (b.bei >= t && nach === null) nach = b;
  }

  /**
   * EINE EINMALIGE ANIMATION HAT KEIN SCHLEIFENENDE.
   *
   * Hier stand `vor = letztes Bild, nach = erstes Bild` als Vorbelegung -
   * gedacht fuer die Schleife, wo der Uebergang vom letzten zum ersten
   * Bild wirklich stattfindet.
   *
   * Bei einer einmaligen Animation war das falsch, und zwar still: Ein
   * Feld, dessen letztes Schluesselbild VOR dem Ende liegt, fand hinter
   * sich kein `nach` mehr und bekam das erste Bild zugewiesen. Es lief
   * damit die zweite Haelfte der Animation lang zu seinem ANFANGSWERT
   * zurueck.
   *
   * Zu sehen war es am Sprung. Die Landung setzt die Ellbogen bei 0 auf
   * -30 und beim tiefsten Punkt auf -18, danach nicht mehr - also wanderte
   * der Ellbogen von -18 wieder auf -30, waehrend die Schulter auf 0 ging.
   * Schulter 0 mit Ellbogen -30 heisst: Unterarm hinter dem Ruecken. Der
   * Betreiber hat die Figur genau so stehen sehen: "bei Sprung ganz haengt
   * er am Ende der Animation fest, mit dem Arm hinter dem Ruecken".
   *
   * Richtig ist: Vor dem ersten Schluesselbild gilt dessen Wert, nach dem
   * letzten gilt dessen Wert. Gehalten, nicht zurueckgedreht.
   */
  if (animation.schleife === false) {
    if (vor === null) return mit[0].pose[feld];
    if (nach === null) return vor.pose[feld];
  } else {
    if (vor === null) vor = mit[mit.length - 1];
    if (nach === null) nach = mit[0];
  }
  if (vor === nach) return vor.pose[feld];

  // Ueber das Schleifenende hinweg rechnen, damit der Uebergang nicht ruckt.
  let a = vor.bei, b = nach.bei;
  let u = t;
  if (b < a) { b += 1; if (u < a) u += 1; }
  const roh = b === a ? 0 : (u - a) / (b - a);

  const kurve = KURVEN[nach.kurve ?? animation.kurve ?? "glatt"] ?? glatt;
  const g = kurve(Math.max(0, Math.min(1, roh)));
  return vor.pose[feld] + (nach.pose[feld] - vor.pose[feld]) * g;
}

/**
 * Vollstaendige Pose zum Zeitpunkt t (0..1 innerhalb der Animation).
 *
 * Verzoegerte Teile tasten zu einem frueheren Zeitpunkt ab.
 */
export function poseBei(animation, t, verzoegerung = VERZOEGERUNG) {
  const pose = {};
  for (const feld of felder(animation)) {
    const v = animation.schleife === false ? 0 : (verzoegerung[feld] ?? 0);
    let u = t - v;
    if (animation.schleife === false) u = Math.max(0, Math.min(1, u));
    else u = ((u % 1) + 1) % 1;
    const w = feldBei(animation, feld, u);
    if (w !== undefined) pose[feld] = w;
  }
  return pose;
}

/**
 * Pose einer Animation zu einer Spielzeit in Millisekunden.
 * Laufende Animationen schleifen, einmalige halten ihr letztes Bild.
 */
export function poseZurZeit(animation, ms) {
  const roh = ms / animation.dauer;
  const t = animation.schleife === false
    ? Math.max(0, Math.min(1, roh))
    : ((roh % 1) + 1) % 1;
  return poseBei(animation, t, verzoegerungFuer(animation));
}

/** Ist eine einmalige Animation durchgelaufen? */
export const fertig = (animation, ms) =>
  animation.schleife === false && ms >= animation.dauer;

// --------------------------------------------------------- Ueberblendung

/**
 * Zwei Posen mischen - fuer den Uebergang zwischen Zustaenden.
 *
 * Die Uebergaenge sind das, was ein Spiel gut oder hakelig wirken laesst,
 * nicht die Zustaende selbst. Ohne Ueberblendung springt die Figur beim
 * Wechsel von Idle auf Lauf in die neue Haltung.
 */
export function mischen(a, b, t) {
  const g = glatt(Math.max(0, Math.min(1, t)));
  const pose = { ...a };
  for (const [k, v] of Object.entries(b)) {
    pose[k] = k in a ? a[k] + (v - a[k]) * g : v;
  }
  return pose;
}

// ----------------------------------------------------------- Leerlaufgeste

/**
 * Waehlt nach genuegend Untaetigkeit eine Leerlaufgeste.
 *
 * Laut Kanon der staerkste Griff fuer Lebendigkeit und zugleich der
 * billigste, weil er selten laeuft. Die Pause ist absichtlich unregelmaessig
 * - ein fester Takt faellt sofort als Mechanik auf.
 */
export function leerlauf(verstrichen, gesten, { frueh = 8000, spaet = 15000 } = {}) {
  if (verstrichen < frueh) return null;
  const spanne = spaet - frueh;
  const wie = Math.floor((verstrichen - frueh) / Math.max(1, spanne));
  // Deterministisch aus dem Zaehler, damit Vorschau und Spiel gleich laufen.
  const k = Math.abs(Math.sin(wie * 12.9898) * 43758.5453) % 1;
  return gesten[Math.floor(k * gesten.length) % gesten.length];
}

// --------------------------------------------------------------- Blinzeln

/**
 * Lidschluss 0..1 zu einer Spielzeit. Unregelmaessig, alle 3-6 Sekunden,
 * ein Blinzeln dauert rund 120 ms.
 *
 * Laeuft UNABHAENGIG von der Koerperanimation, sonst blinzelt die Figur im
 * Takt ihrer Schritte - und nichts wirkt toter als ein regelmaessiges Lid.
 */
export function lidschluss(ms, { kuerzeste = 3000, laengste = 6000, dauer = 120 } = {}) {
  let t = 0, i = 0;
  for (;;) {
    const k = Math.abs(Math.sin(i * 78.233) * 43758.5453) % 1;
    const naechstes = t + kuerzeste + k * (laengste - kuerzeste);
    if (ms < naechstes) return 0;
    if (ms < naechstes + dauer) {
      const u = (ms - naechstes) / dauer;
      return u < 0.5 ? u * 2 : (1 - u) * 2;   // zu und wieder auf
    }
    t = naechstes + dauer;
    i++;
    if (i > 10000) return 0;
  }
}

// ------------------------------------------------------------ Blickrichtung

/**
 * Setzt den Blick auf die Augenteile um.
 *
 * Eine Spielfigur soll dorthin schauen, wo sie HIN will, nicht zum Spieler.
 * Im Profil ist das der staerkste Hinweis auf die Richtung, den das Gesicht
 * ueberhaupt geben kann - staerker als die Kopfneigung.
 *
 * Das ferne Auge wandert weniger weit. Es liegt flacher zur Blickachse, und
 * gleich weit verschoben sieht es aus, als schielte die Figur.
 */
export function blickAnwenden(pose, { fern = 0.6, weite = 1 } = {}) {
  const x = (pose.blickX ?? 0) * weite;
  const y = (pose.blickY ?? 0) * weite;
  if (!x && !y) return pose;
  return {
    ...pose,
    "auge-vornX": x, "auge-vornY": y,
    "auge-hintenX": x * fern, "auge-hintenY": y * fern,
  };
}

/**
 * Blick zu einem Ziel, in Bildschirmkoordinaten relativ zum Kopf.
 * Begrenzt, damit die Pupille in der Lederhaut bleibt.
 */
export function blickZu(dx, dy, grenze = 7) {
  const l = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, l / 220) * grenze;
  return { blickX: (dx / l) * k, blickY: (dy / l) * k };
}
