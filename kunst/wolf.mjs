/**
 * Der Spieler-Wolf als Vektorfigur mit Gelenken.
 *
 * Grundsatz aus ADR 0001: Eine Pose ist ein Satz Winkel, kein Bild.
 *
 * Gebaut gegen kunst/vorlage/spieler-wolf.png - nicht aus dem Gedaechtnis.
 * Die erste Fassung war ein generischer Kapsel-Aufbau in Vereinsfarben und
 * sah dem Maskottchen nicht aehnlich. Die Merkmale, die ein naiver Aufbau
 * wegwirft, sind genau die, die diese Figur ausmachen:
 *
 *   - Der Kopf ist rund 45 % der Figur und breiter als der Koerper
 *   - Grosse, gespreizte Ohren mit Fellzacken
 *   - Vorstehende Schnauze mit grosser runder Nase obendrauf
 *   - Zackige Fellsilhouette: Wangenbueschel, Brustkrause, Flammenschwanz
 *   - Helle Pfoten (kein Handschuh!), Turnschuhe mit Sohle
 *   - Dicker weisser Sticker-Rand um die ganze Silhouette
 *
 * Ansicht: Koerper nach rechts, Kopf zum Betrachter gedreht, Schnauze nach
 * rechts vorn. Beide Augen bleiben sichtbar - ein Maskottchen lebt vom
 * Gesicht, auch wenn ein reines Profil fuer Laufzyklen einfacher waere.
 */

// Gemessene Markenfarben. Nicht schaetzen, nicht "anpassen" -
// Begruendung im Markenleitfaden des Website-Projekts.
export const FARBEN = {
  vereinsrot: "#BF0B02",
  rotDunkel: "#8F0801",
  fellHell: "#B9BFC7",   // junger Wolf: helleres Silbergrau
  fellMittel: "#9AA1AA",
  fellTief: "#7C838C",   // abgewandte Seite, Ohrenaussen
  creme: "#EFEDE8",      // Gesichtsmaske, Brustkrause, Schwanzspitze
  tiefschwarz: "#18181B",
  weiss: "#FFFFFF",
  augenblau: "#3C97D4",  // BEIDE Woelfe haben blaue Augen
  ohrInnen: "#C08A8A",
  zunge: "#E4675C",
  maulTief: "#8E2A28",
};

const K = FARBEN.tiefschwarz;
const STRICH = 3.4;          // Konturstaerke, bewusst kraeftig (Sticker-Stil)
const RAND_BREITE = 13;      // Dicke des weissen Sticker-Randes

/**
 * Wenn RAND aktiv ist, wird dieselbe Figur in Weiss und mit stark
 * verbreiterter Kontur gezeichnet. Darueber kommt die normale Fassung -
 * so entsteht der weisse Rand um die gesamte Silhouette, ohne dass die
 * Umrisslinie von Hand nachgebaut werden muss.
 */
let RAND = false;
const f = (farbe) => (RAND ? FARBEN.weiss : farbe);
const s = () => (RAND ? FARBEN.weiss : K);
const b = (breite = STRICH) => (RAND ? breite + RAND_BREITE : breite);

// Gelenkpunkte. Von hier haengt alles ab; wer die Figur umbaut, aendert sie hier.
// Die Werte folgen den Proportionen der Vorlage: grosser Kopf, kleiner Rumpf,
// kurze Beine.
const G = {
  kopf:      { x: 100, y: 79 },
  schulterV: { x: 119, y: 143 },
  schulterH: { x: 81,  y: 143 },
  huefteV:   { x: 110, y: 178 },
  huefteH:   { x: 90,  y: 178 },
  schwanz:   { x: 78,  y: 162 },
};

const LAENGE = {
  oberarm: 23, unterarm: 20,
  oberschenkel: 21, unterschenkel: 19,
};

const dreh = (p, winkel, inhalt) =>
  `<g transform="rotate(${winkel.toFixed(2)} ${p.x} ${p.y})">${inhalt}</g>`;

const schieb = (dx, dy, inhalt) =>
  `<g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)})">${inhalt}</g>`;

const pfad = (d, fuell, breite = STRICH) =>
  `<path d="${d}" fill="${f(fuell)}" stroke="${s()}" stroke-width="${b(breite)}" `
  + `stroke-linejoin="round" stroke-linecap="round"/>`;

/** Ein Glied: abgerundete Kapsel vom Gelenk nach unten. */
function glied(x, y, laenge, dicke, farbe) {
  const r = dicke / 2;
  return `<rect x="${x - r}" y="${y - r}" width="${dicke}" height="${laenge + dicke}" `
       + `rx="${r}" fill="${f(farbe)}" stroke="${s()}" stroke-width="${b()}"/>`;
}

/**
 * Pfote mit drei Zehenballen.
 * KEIN Handschuh - die hellen Haende in der Vorlage sind helleres
 * Pfotenfell, dieselbe Creme-Partie wie Schnauze und Brust.
 */
function hand(x, y, seite) {
  const r = 9;
  const finger = [-0.55, 0, 0.55].map((n) =>
    `<circle cx="${x + seite * (r * 0.75) + n * 2}" cy="${y + n * 6.5}" r="${r * 0.46}" `
    + `fill="${f(FARBEN.creme)}" stroke="${s()}" stroke-width="${b(2.4)}"/>`).join("");
  return finger
    + `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.95}" fill="${f(FARBEN.creme)}" `
    + `stroke="${s()}" stroke-width="${b(2.6)}"/>`;
}

/** Turnschuh: roter Schaft, weisse Sohle, nach rechts zeigend. */
function schuh(x, y) {
  const schaft = pfad(
    `M ${x - 7} ${y - 9} C ${x - 9} ${y - 2}, ${x - 8} ${y + 2}, ${x - 6} ${y + 4} `
    + `L ${x + 15} ${y + 4} C ${x + 17} ${y - 1}, ${x + 12} ${y - 6}, ${x + 5} ${y - 8} `
    + `C ${x} ${y - 10}, ${x - 4} ${y - 11}, ${x - 7} ${y - 9} Z`,
    FARBEN.vereinsrot, 2.8);
  const sohle = pfad(
    `M ${x - 7} ${y + 3} L ${x + 16} ${y + 3} C ${x + 17} ${y + 8}, ${x + 14} ${y + 10}, `
    + `${x + 8} ${y + 10} L ${x - 4} ${y + 10} C ${x - 8} ${y + 10}, ${x - 9} ${y + 6}, ${x - 7} ${y + 3} Z`,
    FARBEN.weiss, 2.6);
  return schaft + sohle;
}

/** Stulpensocke ueber dem Schuh. */
function socke(x, y) {
  return `<rect x="${x - 8}" y="${y - 10}" width="16" height="14" rx="4" `
       + `fill="${f(FARBEN.weiss)}" stroke="${s()}" stroke-width="${b(2.6)}"/>`;
}

/**
 * Ein Bein: Hose (rot), Unterschenkel (Fell), Socke, Schuh.
 * hueft/knie in Grad, 0 = senkrecht nach unten.
 */
function bein(gelenk, hueft, knie, hinten) {
  const fell = hinten ? FARBEN.fellTief : FARBEN.fellHell;
  const hose = hinten ? FARBEN.rotDunkel : FARBEN.vereinsrot;
  const knieY = gelenk.y + LAENGE.oberschenkel;
  const fussY = knieY + LAENGE.unterschenkel;

  const unten =
    glied(gelenk.x, knieY, LAENGE.unterschenkel - 6, 13, fell)
    + socke(gelenk.x, fussY)
    + schuh(gelenk.x, fussY + 6);

  const oben =
    glied(gelenk.x, gelenk.y, LAENGE.oberschenkel - 7, 19, hose)
    + dreh({ x: gelenk.x, y: knieY }, knie, unten);

  return dreh(gelenk, hueft, oben);
}

/** Ein Arm: Trikotaermel, Unterarm (Fell), Handschuh. */
function arm(gelenk, schulter, ellbogen, hinten) {
  const fell = hinten ? FARBEN.fellTief : FARBEN.fellHell;
  const aermel = hinten ? "#E2E2E2" : FARBEN.weiss;
  const ellbY = gelenk.y + LAENGE.oberarm;
  const handY = ellbY + LAENGE.unterarm;

  const unten =
    glied(gelenk.x, ellbY, LAENGE.unterarm - 5, 11, fell)
    + hand(gelenk.x, handY + 2, hinten ? -1 : 1);

  const oben =
    glied(gelenk.x, gelenk.y, LAENGE.oberarm - 9, 16, aermel)
    + dreh({ x: gelenk.x, y: ellbY }, ellbogen, unten);

  return dreh(gelenk, schulter, oben);
}

/**
 * Schwanz: flammenfoermig und gezackt, mit heller Spitze.
 * In der Vorlage ist er fast so lang wie der Koerper und zeigt nach
 * hinten-oben - nicht herunterhaengend.
 */
function schwanz(winkel) {
  const p = G.schwanz;
  const form = pfad(
    `M ${p.x + 6} ${p.y - 14} `
    + `C ${p.x - 12} ${p.y - 14}, ${p.x - 30} ${p.y - 4}, ${p.x - 38} ${p.y + 12} `
    + `L ${p.x - 48} ${p.y + 12} `
    + `C ${p.x - 48} ${p.y + 26}, ${p.x - 38} ${p.y + 36}, ${p.x - 24} ${p.y + 36} `
    + `L ${p.x - 22} ${p.y + 47} `
    + `C ${p.x - 6} ${p.y + 38}, ${p.x + 2} ${p.y + 16}, ${p.x + 6} ${p.y - 14} Z`,
    FARBEN.fellHell);
  const spitze = pfad(
    `M ${p.x - 48} ${p.y + 12} `
    + `C ${p.x - 48} ${p.y + 26}, ${p.x - 38} ${p.y + 36}, ${p.x - 24} ${p.y + 36} `
    + `L ${p.x - 22} ${p.y + 47} `
    + `C ${p.x - 34} ${p.y + 44}, ${p.x - 44} ${p.y + 30}, ${p.x - 48} ${p.y + 12} Z`,
    FARBEN.creme, 2.4);
  return dreh(p, winkel, form + spitze);
}

/** Rumpf: klein und schmal, Trikot mit weissem V-Kragen und Seitenstreifen. */
function rumpf() {
  const koerper = pfad(
    `M 73 134 C 66 149, 66 168, 72 184 `
    + `C 86 192, 114 192, 128 184 `
    + `C 134 168, 134 149, 127 134 Z`,
    FARBEN.vereinsrot);
  const kragen = pfad(
    `M 82 133 L 100 152 L 118 133 C 110 129, 90 129, 82 133 Z`,
    FARBEN.weiss, 2.6);
  const streifen = `<path d="M 122 138 C 127 152, 127 168, 122 180 `
    + `C 126 178, 128 174, 129 170 C 131 158, 130 146, 127 136 Z" `
    + `fill="${f(FARBEN.weiss)}" opacity="${RAND ? 1 : 0.95}"/>`;
  // Brustkrause - zackiges Fell, das aus dem Kragen quillt
  const krause = pfad(
    `M 78 128 C 82 140, 84 149, 88 138 C 90 149, 94 153, 97 140 `
    + `C 100 151, 104 151, 106 139 C 109 149, 113 147, 115 136 `
    + `C 118 144, 121 139, 122 128 C 112 123, 88 123, 78 128 Z`,
    FARBEN.fellHell, 2.8);
  return koerper + kragen + streifen + krause;
}

/**
 * Der Kopf. Dreiviertelansicht nach rechts, Duo-Sticker-Register:
 * gross und rund, Augen gross und weit auseinander.
 */
function kopf(neigung) {
  // Ohren: gross, spitz, gespreizt. Aussen dunkles Fell, innen rosa.
  const ohr = (spitzeX, spitzeY, basisA, basisB, innen) =>
    pfad(`M ${basisA[0]} ${basisA[1]} L ${spitzeX} ${spitzeY} L ${basisB[0]} ${basisB[1]} Z`,
      FARBEN.fellMittel)
    + pfad(`M ${innen[0]} ${innen[1]} L ${innen[2]} ${innen[3]} L ${innen[4]} ${innen[5]} Z`,
      FARBEN.ohrInnen, 2.2);

  const ohrLinks = ohr(52, 12, [68, 54], [92, 38], [66, 50, 58, 22, 84, 42]);
  const ohrRechts = ohr(146, 10, [112, 36], [136, 56], [116, 42, 141, 20, 132, 50]);

  // Schaedel mit Wangenbuescheln - die Zacken sind das Stilmerkmal
  const schaedel = pfad(
    `M 100 28 C 124 28, 145 41, 151 62 `
    + `L 161 68 L 150 78 L 160 90 L 147 96 `
    + `C 144 112, 130 123, 114 127 `
    + `C 105 129, 95 129, 86 126 `
    + `C 70 121, 57 108, 53 93 `
    + `L 40 88 L 51 77 L 39 66 L 50 61 `
    + `C 57 41, 76 28, 100 28 Z`,
    FARBEN.fellHell);

  // Dunkle Partie auf Stirn und Hinterkopf
  const stirn = `<path d="M 100 32 C 78 32, 62 43, 56 60 `
    + `C 70 50, 86 46, 100 47 C 114 46, 130 50, 142 60 `
    + `C 136 43, 120 32, 100 32 Z" fill="${f(FARBEN.fellMittel)}"/>`;

  // Gesichtsmaske: helle Partie um Augen, Wangen und Schnauze
  const maske = pfad(
    `M 100 50 C 110 62, 116 70, 124 74 `
    + `C 138 80, 146 90, 143 101 `
    + `C 139 113, 122 120, 106 119 `
    + `C 90 118, 78 109, 76 96 `
    + `C 74 82, 88 62, 100 50 Z`,
    FARBEN.creme, 2.6);

  // Schnauze als eigene Woelbung auf der Maske - in der ersten Fassung war
  // die Nase ein schwarzer Klecks am Kopfrand, weil es keine Schnauze gab.
  const schnauze = pfad(
    `M 112 79 C 125 74, 141 79, 144 89 `
    + `C 146 100, 137 109, 125 110 `
    + `C 115 110, 109 103, 109 94 `
    + `C 109 87, 109 81, 112 79 Z`,
    "#FBFAF7", 2.4);

  const nase = `<ellipse cx="133" cy="86" rx="10" ry="7.8" fill="${f(K)}"/>`
    + `<ellipse cx="130" cy="83.5" rx="3" ry="2.1" fill="${f(FARBEN.weiss)}" `
    + `opacity="${RAND ? 1 : 0.5}"/>`;

  const auge = (ax, ay, r) =>
    `<ellipse cx="${ax}" cy="${ay}" rx="${r}" ry="${r * 1.06}" fill="${f(FARBEN.weiss)}" `
    + `stroke="${s()}" stroke-width="${b(2.8)}"/>`
    + `<circle cx="${ax + r * 0.2}" cy="${ay + 1}" r="${r * 0.6}" fill="${f(FARBEN.augenblau)}"/>`
    + `<circle cx="${ax + r * 0.2}" cy="${ay + 1}" r="${r * 0.29}" fill="${f(K)}"/>`
    + `<circle cx="${ax + r * 0.55}" cy="${ay - r * 0.45}" r="${r * 0.21}" fill="${f(FARBEN.weiss)}"/>`;

  // Lidstrich darueber - gibt dem Blick Form, ohne Brauen zu setzen.
  // Brauen hat nur der Trainer-Wolf; das ist das Unterscheidungsmerkmal.
  const lid = (ax, ay, r) =>
    `<path d="M ${ax - r} ${ay - r * 0.75} C ${ax - r * 0.4} ${ay - r * 1.5}, `
    + `${ax + r * 0.5} ${ay - r * 1.45}, ${ax + r} ${ay - r * 0.7}" `
    + `fill="none" stroke="${f(FARBEN.fellTief)}" stroke-width="${b(3)}" stroke-linecap="round"/>`;

  const augen =
    lid(91, 70, 12.5) + lid(119, 67, 13.5)
    + auge(91, 70, 12.5) + auge(119, 67, 13.5);

  // Offenes Grinsen. Die Vorlage zeigt zwei kleine Eckzaehne - das ist
  // der etablierte Charakter, kein Raubtier-Gebiss.
  const mund = pfad(
    `M 112 102 C 116 118, 136 119, 142 106 `
    + `C 144 102, 142 99, 138 99 `
    + `C 128 98, 117 99, 112 102 Z`,
    FARBEN.maulTief, 2.8)
    + pfad(`M 120 110 C 124 118, 134 118, 137 110 Z`, FARBEN.zunge, 2.2)
    + `<path d="M 117 100 L 120 107 L 123 100 Z" fill="${f(FARBEN.weiss)}"/>`
    + `<path d="M 133 100 L 136 106 L 139 100 Z" fill="${f(FARBEN.weiss)}"/>`;

  const inhalt = ohrLinks + ohrRechts + schaedel + stirn + maske + schnauze + nase + augen + mund;
  // Gedreht wird am Halsansatz, nicht in der Kopfmitte
  return dreh({ x: 100, y: 126 }, neigung, inhalt);
}

/** Vollstaendige Grundpose - alles auf null. */
export const GRUNDPOSE = {
  hub: 0, neigung: 0, kopfNeigung: 0, schwanz: 0,
  armH: [0, 0], armV: [0, 0],
  beinH: [0, 0], beinV: [0, 0],
};

/** Baut die Figur in der aktuellen Stil-Einstellung (normal oder Rand). */
function figur(p) {
  const koerper =
    schwanz(p.schwanz)
    + arm(G.schulterH, p.armH[0], p.armH[1], true)
    + bein(G.huefteH, p.beinH[0], p.beinH[1], true)
    + rumpf()
    + bein(G.huefteV, p.beinV[0], p.beinV[1], false)
    + arm(G.schulterV, p.armV[0], p.armV[1], false)
    + kopf(p.kopfNeigung);

  // Hub und Neigung wirken auf die ganze Figur; gedreht wird um die Huefte,
  // weil ein Laeufer sich um seine Mitte neigt, nicht um die Fuesse.
  return schieb(0, p.hub, dreh({ x: 100, y: 176 }, p.neigung, koerper));
}

/** Erzeugt das SVG zu einer Pose. */
export function wolfSvg(pose = {}, { breite = 400, hoehe = 480, hintergrund = "none" } = {}) {
  const p = { ...GRUNDPOSE, ...pose };

  // Zweimal zeichnen: erst die weisse, stark verbreiterte Fassung als
  // Sticker-Rand, dann die normale darueber.
  RAND = true;
  const randfassung = figur(p);
  RAND = false;
  const normal = figur(p);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}" `
       + `viewBox="0 0 200 240">`
       + (hintergrund === "none" ? "" : `<rect width="200" height="240" fill="${hintergrund}"/>`)
       + `<g>${randfassung}</g><g>${normal}</g></svg>`;
}
