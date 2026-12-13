/**
 * Der Spieler-Wolf als Vektorfigur mit Gelenken.
 *
 * Grundsatz aus ADR 0001: Eine Pose ist ein Satz Winkel, kein Bild. Wer eine
 * neue Bewegung braucht, schreibt Zahlen - er erzeugt kein neues Bild.
 *
 * Ansicht: Koerper im Profil nach rechts, Kopf leicht zum Betrachter gedreht,
 * damit beide Augen sichtbar bleiben. Das ist Absicht - ein reines Profil ist
 * fuer Laufzyklen einfacher, aber ein Maskottchen lebt vom Gesicht.
 *
 * Alle Masse in Einheiten des viewBox-Systems, nicht in Pixeln. Die Figur
 * skaliert dadurch verlustfrei auf jede Zielgroesse.
 */

// Gemessene Markenfarben. Nicht schaetzen, nicht "anpassen" -
// Begruendung im Markenleitfaden des Website-Projekts.
export const FARBEN = {
  vereinsrot: "#BF0B02",
  rotDunkel: "#8F0801",
  wolfsgrau: "#8A9099",
  fellHell: "#A9B0B8",   // junger Wolf: helleres Silbergrau
  fellTief: "#767C85",   // Schattenpartien, Innenseiten
  creme: "#F0EDE6",      // Gesichtsmaske, Brust, Pfoten
  tiefschwarz: "#18181B",
  weiss: "#FFFFFF",
  augenblau: "#4BA3DD",  // BEIDE Woelfe haben blaue Augen
  ohrInnen: "#C98E8E",
  zunge: "#E0756B",
};

const K = FARBEN.tiefschwarz;
const STRICH = 3.2;            // Konturstaerke, bewusst kraeftig (Sticker-Stil)

// Gelenkpunkte. Von hier haengt alles ab; wer die Figur umbaut, aendert sie hier.
const G = {
  kopf:        { x: 104, y: 64 },
  halsAnsatz:  { x: 100, y: 104 },
  schulterV:   { x: 106, y: 118 },
  schulterH:   { x: 92,  y: 118 },
  huefteV:     { x: 107, y: 150 },
  huefteH:     { x: 87,  y: 150 },   // weiter hinten, damit sich die Beine trennen
  schwanz:     { x: 80,  y: 150 },   // am Huefte-Ansatz, nicht auf Schulterhoehe
};

const LAENGE = {
  oberarm: 24, unterarm: 22,
  oberschenkel: 30, unterschenkel: 27,
};

/** Dreht eine Gruppe um einen Punkt. */
const dreh = (p, winkel, inhalt) =>
  `<g transform="rotate(${winkel.toFixed(2)} ${p.x} ${p.y})">${inhalt}</g>`;

/** Verschiebt eine Gruppe. */
const schieb = (dx, dy, inhalt) =>
  `<g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)})">${inhalt}</g>`;

/** Ein Glied: abgerundete Kapsel vom Gelenk nach unten. */
function glied(x, y, laenge, dicke, farbe) {
  const r = dicke / 2;
  return `<rect x="${x - r}" y="${y - r}" width="${dicke}" height="${laenge + dicke}" `
       + `rx="${r}" fill="${farbe}" stroke="${K}" stroke-width="${STRICH}"/>`;
}

/** Pfote - vorne am Glied, leicht nach rechts zeigend. */
function pfote(x, y, breit = 17, hoch = 12) {
  return `<ellipse cx="${x + 2}" cy="${y}" rx="${breit / 2}" ry="${hoch / 2}" `
       + `fill="${FARBEN.creme}" stroke="${K}" stroke-width="${STRICH}"/>`;
}

/**
 * Ein Bein aus Ober- und Unterschenkel.
 * hueft/knie sind Winkel in Grad; 0 = senkrecht nach unten.
 */
function bein(gelenk, hueft, knie, hinten) {
  const fell = hinten ? FARBEN.fellTief : FARBEN.fellHell;
  const hose = hinten ? FARBEN.rotDunkel : FARBEN.vereinsrot;
  const knieY = gelenk.y + LAENGE.oberschenkel;
  const fussY = knieY + LAENGE.unterschenkel;

  const unten =
    glied(gelenk.x, knieY, LAENGE.unterschenkel, 15, fell) +
    pfote(gelenk.x, fussY + 4);

  const oben =
    // Hosenbein - das Trikot reicht ueber den Oberschenkel
    glied(gelenk.x, gelenk.y, LAENGE.oberschenkel - 6, 21, hose) +
    dreh({ x: gelenk.x, y: knieY }, knie, unten);

  return dreh(gelenk, hueft, oben);
}

/**
 * Ein Arm aus Ober- und Unterarm.
 * schulter/ellbogen in Grad; 0 = senkrecht nach unten.
 */
function arm(gelenk, schulter, ellbogen, hinten) {
  const fell = hinten ? FARBEN.fellTief : FARBEN.fellHell;
  const aermel = hinten ? "#E8E8E8" : FARBEN.weiss;
  const ellbY = gelenk.y + LAENGE.oberarm;
  const handY = ellbY + LAENGE.unterarm;

  const unten =
    glied(gelenk.x, ellbY, LAENGE.unterarm, 13, fell) +
    pfote(gelenk.x, handY + 3, 15, 11);

  const oben =
    // Trikotaermel
    glied(gelenk.x, gelenk.y, LAENGE.oberarm - 8, 18, aermel) +
    dreh({ x: gelenk.x, y: ellbY }, ellbogen, unten);

  return dreh(gelenk, schulter, oben);
}

/**
 * Der Schwanz, buschig, nach hinten-unten haengend.
 * Er setzt am Huefte-Ansatz an und schwingt von dort - in der ersten Fassung
 * sass er auf Schulterhoehe und las sich als abgeloester Fluegel.
 */
function schwanz(winkel) {
  const p = G.schwanz;
  const form =
    `<path d="M ${p.x + 4} ${p.y - 10} `
    + `C ${p.x - 16} ${p.y - 14}, ${p.x - 36} ${p.y - 4}, ${p.x - 44} ${p.y + 16} `
    + `C ${p.x - 50} ${p.y + 34}, ${p.x - 34} ${p.y + 46}, ${p.x - 20} ${p.y + 36} `
    + `C ${p.x - 8} ${p.y + 26}, ${p.x - 2} ${p.y + 6}, ${p.x + 4} ${p.y - 10} Z" `
    + `fill="${FARBEN.fellHell}" stroke="${K}" stroke-width="${STRICH}" stroke-linejoin="round"/>`;
  // Helle Schwanzspitze - Erkennungsmerkmal, kein Zierrat
  const spitze =
    `<path d="M ${p.x - 44} ${p.y + 16} `
    + `C ${p.x - 50} ${p.y + 34}, ${p.x - 34} ${p.y + 46}, ${p.x - 20} ${p.y + 36} `
    + `C ${p.x - 30} ${p.y + 36}, ${p.x - 40} ${p.y + 28}, ${p.x - 44} ${p.y + 16} Z" `
    + `fill="${FARBEN.creme}" stroke="${K}" stroke-width="2.2"/>`;
  return dreh(p, winkel, form + spitze);
}

/**
 * Rumpf mit Trikot. Deutlich breiter als in der ersten Fassung - dort war
 * der Koerper schmaler als der Kopf, und die Figur las sich als Lutscher.
 */
function rumpf() {
  const koerper =
    `<path d="M 74 100 C 64 118, 64 142, 74 160 `
    + `C 90 170, 114 170, 128 160 `
    + `C 138 142, 138 118, 128 100 Z" `
    + `fill="${FARBEN.vereinsrot}" stroke="${K}" stroke-width="${STRICH}"/>`;
  // Brustfleck in Creme - sitzt unter dem Trikotausschnitt
  const brust =
    `<path d="M 86 98 C 80 108, 80 118, 86 126 `
    + `C 96 132, 110 132, 118 126 `
    + `C 124 118, 124 108, 118 98 Z" `
    + `fill="${FARBEN.creme}" stroke="${K}" stroke-width="2.4"/>`;
  // Weisse Seitenbahn des Trikots
  const bahn =
    `<path d="M 126 106 C 134 124, 134 144, 126 160 `
    + `C 131 157, 134 152, 136 146 C 139 130, 138 116, 133 104 Z" `
    + `fill="${FARBEN.weiss}" opacity="0.92"/>`;
  return koerper + brust + bahn;
}

/**
 * Der Kopf. Dreiviertelansicht nach rechts.
 * Der Markenleitfaden verlangt fuer neue Motive das Duo-Sticker-Register:
 * Kopf gross und rund, Augen gross, eng beieinander.
 */
function kopf(neigung) {
  const c = G.kopf;

  const ohr = (dx, dy, kipp) =>
    schieb(dx, dy, dreh({ x: c.x, y: c.y }, kipp,
      `<path d="M ${c.x - 10} ${c.y - 26} L ${c.x - 2} ${c.y - 54} L ${c.x + 12} ${c.y - 30} Z" `
      + `fill="${FARBEN.fellHell}" stroke="${K}" stroke-width="${STRICH}" stroke-linejoin="round"/>`
      + `<path d="M ${c.x - 5} ${c.y - 30} L ${c.x - 1} ${c.y - 46} L ${c.x + 6} ${c.y - 32} Z" `
      + `fill="${FARBEN.ohrInnen}"/>`));

  const schaedel =
    `<ellipse cx="${c.x}" cy="${c.y}" rx="40" ry="37" `
    + `fill="${FARBEN.fellHell}" stroke="${K}" stroke-width="${STRICH}"/>`;

  // Gesichtsmaske: creme, laeuft nach unten in die Schnauze
  const maske =
    `<path d="M ${c.x - 24} ${c.y - 6} `
    + `C ${c.x - 28} ${c.y + 14}, ${c.x - 10} ${c.y + 32}, ${c.x + 10} ${c.y + 31} `
    + `C ${c.x + 32} ${c.y + 30}, ${c.x + 40} ${c.y + 10}, ${c.x + 34} ${c.y - 6} `
    + `C ${c.x + 24} ${c.y - 18}, ${c.x - 12} ${c.y - 20}, ${c.x - 24} ${c.y - 6} Z" `
    + `fill="${FARBEN.creme}" stroke="${K}" stroke-width="2.4"/>`;

  const auge = (ax, ay, r) =>
    `<ellipse cx="${ax}" cy="${ay}" rx="${r}" ry="${r * 1.12}" fill="${FARBEN.weiss}" `
    + `stroke="${K}" stroke-width="2.6"/>`
    + `<circle cx="${ax + r * 0.18}" cy="${ay}" r="${r * 0.62}" fill="${FARBEN.augenblau}"/>`
    + `<circle cx="${ax + r * 0.18}" cy="${ay}" r="${r * 0.3}" fill="${K}"/>`
    + `<circle cx="${ax + r * 0.5}" cy="${ay - r * 0.42}" r="${r * 0.22}" fill="${FARBEN.weiss}"/>`;

  // Dreiviertelansicht: das rechte Auge steht naeher am Rand und etwas groesser
  const augen = auge(c.x - 4, c.y - 2, 9.5) + auge(c.x + 22, c.y - 2, 10.5);

  const nase =
    `<ellipse cx="${c.x + 20}" cy="${c.y + 14}" rx="7" ry="5.4" fill="${K}"/>`;

  // Offenes Grinsen mit Zunge - junger Wolf. KEINE Reisszaehne.
  const mund =
    `<path d="M ${c.x + 6} ${c.y + 20} C ${c.x + 12} ${c.y + 30}, ${c.x + 26} ${c.y + 30}, `
    + `${c.x + 31} ${c.y + 20} C ${c.x + 26} ${c.y + 17}, ${c.x + 11} ${c.y + 17}, ${c.x + 6} ${c.y + 20} Z" `
    + `fill="${FARBEN.rotDunkel}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M ${c.x + 13} ${c.y + 25} C ${c.x + 16} ${c.y + 31}, ${c.x + 24} ${c.y + 31}, `
    + `${c.x + 26} ${c.y + 25} Z" fill="${FARBEN.zunge}"/>`;

  const inhalt = ohr(-16, 2, -12) + ohr(20, 0, 14) + schaedel + maske + augen + nase + mund;
  return dreh({ x: c.x, y: c.y + 30 }, neigung, inhalt);
}

/** Vollstaendige Grundpose - alles auf null. */
export const GRUNDPOSE = {
  hub: 0, neigung: 0, kopfNeigung: 0, schwanz: 0,
  armH: [0, 0], armV: [0, 0],
  beinH: [0, 0], beinV: [0, 0],
};

/**
 * Erzeugt das SVG zu einer Pose.
 * Die Reihenfolge der Teile ist die Zeichenreihenfolge, von hinten nach vorn.
 */
export function wolfSvg(pose = {}, { breite = 400, hoehe = 480, hintergrund = "none" } = {}) {
  const p = { ...GRUNDPOSE, ...pose };

  const koerper =
    schwanz(p.schwanz) +
    arm(G.schulterH, p.armH[0], p.armH[1], true) +
    bein(G.huefteH, p.beinH[0], p.beinH[1], true) +
    rumpf() +
    bein(G.huefteV, p.beinV[0], p.beinV[1], false) +
    arm(G.schulterV, p.armV[0], p.armV[1], false) +
    kopf(p.kopfNeigung);

  // Hub und Neigung wirken auf die ganze Figur; gedreht wird um die Huefte,
  // weil ein Laeufer sich um seine Mitte neigt, nicht um die Fuesse.
  const ganz = schieb(0, p.hub,
    dreh({ x: 100, y: 150 }, p.neigung, koerper));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}" `
       + `viewBox="0 0 200 240">`
       + (hintergrund === "none" ? "" : `<rect width="200" height="240" fill="${hintergrund}"/>`)
       + `<g stroke-linecap="round">${ganz}</g></svg>`;
}
