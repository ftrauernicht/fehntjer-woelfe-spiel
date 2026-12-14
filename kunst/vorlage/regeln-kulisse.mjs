/**
 * Was auf den Kulissenbogen steht - in LESEREIHENFOLGE.
 *
 * Die Regeln liegen bei der Vorlage, nicht im Werkzeug. Dasselbe Prinzip wie
 * bei regeln-rig.mjs: Das Werkzeug weiss, WIE geschnitten wird, die Vorlage
 * weiss, WAS darauf ist.
 *
 * Reihenfolge ist zeilenweise von oben nach unten, in jeder Zeile von links
 * nach rechts. Stimmt die Zahl nicht mit dem ueberein, was auf dem Bogen
 * gefunden wird, meldet das Werkzeug es - es raet nicht.
 */
export const TEILE = {
  boden: ["boden-links", "boden-mitte", "boden-rechts"],
  "plattform-holz": ["plattform-schmal", "plattform-mittel", "plattform-breit"],
  "bank-kiste": ["bank", "kiste", "kiste-doppel"],
  "tor-zaun": ["tor", "zaun-holz", "ballfangzaun"],
  huerden: ["huerde", "reifenstapel", "stange", "netzrolle"],
  "gras-busch": ["gras-hoch", "busch", "strauch", "schilf", "loewenzahn", "klee"],
};

/**
 * Wie hoch ein Teil im Spiel wird, in KACHELN (48 px, ADR 0013).
 *
 * Das ist die Stelle, an der aus einem Bild eine Spielgroesse wird. Ein
 * Bildmodell liefert keinen Massstab - jedes Bild hat seinen eigenen. Also
 * wird er hier gesetzt, und zwar gegen die Figur: Der Wolf ist zwei Kacheln
 * hoch. Eine Bank reicht ihm bis zur Hueffte, ein Tor ueberragt ihn deutlich.
 *
 * null heisst: noch nicht entschieden, Teil wird nur freigestellt.
 */
export const HOEHE_IN_KACHELN = {
  "boden-links": 1, "boden-mitte": 1, "boden-rechts": 1,
  // ZWEI Kacheln, nicht eine. Die Teile bringen ihre Pfosten mit, und die
  // machen mehr als die Haelfte der Hoehe aus. Bei einer Kachel blieben rund
  // 20 px Trittflaeche - der Wolf stuende nicht darauf, er balancierte.
  // Bei zweien ist das Brett eine Kachel dick und die Pfosten haengen darunter.
  "plattform-schmal": 2, "plattform-mittel": 2, "plattform-breit": 2,
  bank: 1, kiste: 1, "kiste-doppel": 2,
  tor: 4, "zaun-holz": 1.5, ballfangzaun: 4,
  huerde: 1, reifenstapel: 1.5, stange: 2.5, netzrolle: 1,
  "gras-hoch": 1, busch: 1, strauch: 1.5, schilf: 1.5, loewenzahn: 0.8, klee: 0.5,
};
