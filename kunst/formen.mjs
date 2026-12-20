/**
 * FORMEN fuer gemalte Kulissen in Weltkoordinaten (kunst/dorf-kulisse.mjs,
 * kunst/markt-kulisse.mjs): SVG-Schnipsel, alle Masse in Spielpixeln.
 */
export const kasten = (farbe, x, y, b, h, r = 0) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${b.toFixed(1)}" height="${h.toFixed(1)}" rx="${r}" fill="${farbe}"/>`;
export const eck = (farbe, ...p) => `<polygon points="${p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${farbe}"/>`;
export const linie = (farbe, d, ...p) => `<polyline points="${p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${farbe}" stroke-width="${d}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const kreis = (farbe, x, y, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${farbe}"/>`;
/** Betretbar: Saum, Strich, Fuellung. `obenauf` liegt innen darauf. */
export const fest = (farbe, x, y, b, h, obenauf = "", r = 3) =>
  `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="#fefefe" stroke="#fefefe" stroke-width="8"/>`
  + `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${farbe}" stroke="#000" stroke-width="2.6"/>${obenauf}`;

export const MUSTER = `<defs>
 <pattern id="ziegel" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0,8 H24 M0,16 H24 M6,0 V8 M18,8 V16" stroke="#8d4f40" stroke-opacity="0.28" stroke-width="1.2" fill="none"/></pattern>
 <pattern id="pfannen" width="18" height="14" patternUnits="userSpaceOnUse"><path d="M0,0 q9,11 18,0 M-9,7 q9,11 18,0 M9,7 q9,11 18,0" stroke="#5f332b" stroke-opacity="0.3" stroke-width="1.4" fill="none"/></pattern>
 <pattern id="klinker" width="32" height="20" patternUnits="userSpaceOnUse"><rect width="32" height="20" fill="#a9503e"/><rect x="1" y="1" width="14" height="8" fill="#b85c48"/><rect x="17" y="1" width="14" height="8" fill="#a24a39"/><rect x="-7" y="11" width="14" height="8" fill="#ad5542"/><rect x="9" y="11" width="14" height="8" fill="#bd6450"/><rect x="25" y="11" width="14" height="8" fill="#ad5542"/></pattern>
 <pattern id="fliesen" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill="#d9d4c6"/><rect x="1" y="1" width="46" height="22" fill="#e9e5d9"/></pattern>
</defs>`;
