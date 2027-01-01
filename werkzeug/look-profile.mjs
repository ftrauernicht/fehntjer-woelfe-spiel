/**
 * PROFILE MIT EIGENEM LOOK FUER DIE PRUEFUNGEN (ADR 0100).
 *
 * Erzeugt den Inhalt des localStorage fuer erfundene Profile, die im Fanshop
 * schon etwas angelegt haben - mit denselben Funktionen, die das Spiel benutzt
 * (logik/profile.ts, logik/fanshop.ts). Wer ihn vor dem Laden in die Seite
 * schreibt, startet das Spiel mit diesen Profilen. Bezahlt ist alles mit 0
 * Punkten: Am Kontostand aendert sich nichts.
 */
import { anlegen, INDEX_SCHLUESSEL, leer as keineProfile, schluessel, vorschlag, waehlen } from "../src/logik/profile.ts";
import { alsText, leer } from "../src/logik/fanshop.ts";
import { jsWert } from "./mess-chrome.mjs";

/** Trikot Gruen und Kappe - der Look aus dem Auftrag. */
export const LOOK_GRUEN = { trikot: "trikot-gruen", kopf: "kappe" };
/** Ein ganz anderer: braunes Fell, gelbes Trikot, Muetze, gruene Augen. */
export const LOOK_BRAUN = { fellfarbe: "fell-braun", trikot: "trikot-gelb", kopf: "muetze", augen: "augen-gruen" };

/** Ein Fanshop-Stand, in dem genau diese Artikel (Platz -> Kennung) gekauft und angelegt sind. */
export const standMit = (an) => ({ ...leer(), besitz: Object.fromEntries(Object.values(an).map((id) => [id, 0])),
  angelegt: Object.fromEntries(Object.entries(an).map(([platz, id]) => [platz, { id, zeit: 1 }])) });

/**
 * `looks`: je Profil ein Look (Platz -> Kennung) oder null fuer keinen. Das erste ist das aktive.
 * Gibt { speicher: {Schluessel: Text}, profile: [{id, name, zahl}] } zurueck.
 */
export function profileMitLook(looks, zufall = Math.random) {
  let stand = keineProfile();
  const profile = [], speicher = {};
  for (const [i, l] of looks.entries()) {
    const v = vorschlag(stand, zufall);
    const id = `pruef${i}${Math.floor(zufall() * 1e9).toString(36)}`.slice(0, 20);
    stand = anlegen(stand, { id, name: v.name, zahl: v.zahl }, zufall) ?? stand;
    const p = stand.liste.at(-1);
    profile.push({ id: p.id, name: p.name, zahl: p.zahl });
    if (l) speicher[schluessel(p.id, "fanshop")] = alsText(standMit(l), Date.now());
  }
  stand = waehlen(stand, profile[0].id);
  speicher[INDEX_SCHLUESSEL] = JSON.stringify(stand);
  return { speicher, profile };
}

/** In der Seite auszufuehren: den Speicher leeren und mit diesem Inhalt fuellen. */
export const speicherSetzen = (speicher) =>
  `(() => { localStorage.clear(); for (const [k, v] of Object.entries(${jsWert(speicher)})) localStorage.setItem(k, v); return true; })()`;
