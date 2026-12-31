/**
 * DIE PRUEFSEITE DER BESTENLISTE - spielt eingereichte Laeufe nach (ADR 0060).
 *
 * Dasselbe Spiel wie im Browser des Kindes, nur ohne Menue, ohne Profil, ohne
 * Speicher und ohne Bild: eine Levelszene, die einen Lauf (logik/lauf.ts)
 * vom ersten Bild bis zum Tor nachrechnet und sagt, was dabei herauskommt.
 * Der Pruef-Arbeiter (server/pruefer/) oeffnet sie in einem kopflosen
 * Chromium und ruft `__pruefseite.nachspielen(lauf)` - fuer ein Level aus dem
 * Levelmaker `__pruefseite.nachspielen(lauf, bauplan)` (ADR 0094). Fuer den Markt
 * (ADR 0098) `__pruefseite.marktPruefen(lauf, bauplan)`: nachspielen und dazu die
 * Regeln des Levelmakers, mit den Massen der Teile aus dem Atlas.
 *
 * Gebaut wird sie getrennt vom Spiel (`vite build --mode pruefen`, nach
 * ausgabe/pruefen/), damit die ausgelieferte Seite sich nicht aendert. Im
 * Entwicklungsserver liegt sie unter /pruefen.html.
 *
 * `?kopflos` startet Phaser ohne Zeichner (HEADLESS) - fuer den Versuch, ohne
 * Browser in Node nachzuspielen (wissen/2026-12-25-bestenliste-nachspielen.md).
 */
import Phaser from "phaser";
import * as W from "./logik/werte.js";
import { SzeneProbe } from "./spiel/szene-probe.js";
import { adressenEinsetzen } from "./spiel/dateien.js";
import { kulisseZusammenfuehren } from "./spiel/laden.js";
import { laufPruefen } from "./logik/lauf.js";
import { laufzeitLevelLoeschen, levelEintrag } from "./logik/level-liste.js";
import { bauplanEintragen } from "./spiel/bauplan-laden.js";
import { bauplanLesen } from "./logik/bauplan.js";
import type { Teile } from "./logik/auflage.js";
import { marktRegelGruende } from "./logik/levelmarkt-einreichen.js";

adressenEinsetzen();

const kopflos = new URLSearchParams(location.search).has("kopflos");
if (kopflos) {
  // Phaser 4.3 fragt in TextureSource.update nach `renderer.gl`, auch wenn es ohne Zeichner keinen gibt.
  const q = Phaser.Textures.TextureSource.prototype as unknown as { update: () => void; renderer: unknown };
  const alt = q.update;
  q.update = function (this: typeof q) { if (this.renderer) alt.call(this); };
}
const spiel = new Phaser.Game({
  type: kopflos ? Phaser.HEADLESS : Phaser.AUTO,
  parent: "spiel",
  width: W.BILD.breite,
  height: W.BILD.hoehe,
  backgroundColor: "#8fc5e8",
  physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 }, debug: false } },
  audio: { noAudio: true },
  // Ohne Browser gibt es kein Blob-Bild: dann Bilder direkt ueber <img> (nur die Masse zaehlen).
  ...(kopflos ? { loader: { imageLoadType: "HTMLImageElement" } } : {}),
  scene: [],
});
kulisseZusammenfuehren(spiel);

/*
 * Nichts zeichnen: Das Spiel rechnet weiter, wie beim Lerner (OHNE_BILD,
 * werkzeug/mess-chrome.mjs). Nur `isProcessing` muss zurueck, das sonst erst
 * `SceneManager.render` loescht - sonst landet jedes scene.add in der
 * Warteschlange und kommt nie heraus.
 */
spiel.events.once(Phaser.Core.Events.READY, () => {
  const nichts = () => {};
  const szenen = spiel.scene as unknown as { render: () => void; isProcessing: boolean };
  szenen.render = () => { szenen.isProcessing = false; };
  const r = spiel.renderer as unknown as { preRender: () => void; postRender: () => void } | null;
  if (r) { r.preRender = nichts; r.postRender = nichts; }
});

let geladen: { level: string; spieler: number; daten: unknown } | null = null;

/** Die Levelszene fuer dieses Level und diese Spielerzahl - neu gestartet, wenn noetig. */
async function szeneFuer(level: string, spieler: number): Promise<SzeneProbe> {
  let s = spiel.scene.getScene("probe") as SzeneProbe | null;
  // Auch neu, wenn unter demselben Namen jetzt andere Daten stehen (ein Bauplan kam oder ging).
  const daten = levelEintrag(level)?.daten;
  if (s && geladen?.level === level && geladen.spieler === spieler && geladen.daten === daten) return s;
  const fertig = new Promise<void>((r) => {
    const warten = () => { const x = spiel.scene.getScene("probe") as SzeneProbe | null; x?.events.once(Phaser.Scenes.Events.CREATE, () => r()); };
    if (s) { s.events.once(Phaser.Scenes.Events.CREATE, () => r()); spiel.scene.start("probe", { level, spieler }); }
    else { spiel.scene.add("probe", new SzeneProbe(level, spieler), false); warten(); spiel.scene.start("probe", { level, spieler }); }
  });
  await fertig;
  geladen = { level, spieler, daten };
  s = spiel.scene.getScene("probe") as SzeneProbe;
  return s;
}

/**
 * Ein Lauf hin, das Ergebnis des Nachspielens zurueck (oder `fehler`, wenn er schon in der Form nicht taugt).
 *
 * MIT BAUPLAN (ADR 0094, vorbereitet fuer den Markt in Stufe 3): Lauf und Bauplan hin, der Lauf wird im
 * Level des Bauplans nachgespielt. Der Bauplan ist so wenig vertrauenswuerdig wie der Lauf und wird streng
 * gelesen (logik/bauplan.ts); taugt er nicht, kommt `fehler: "bauplan"` mit den Gruenden zurueck. Er gilt
 * nur fuer diesen einen Lauf und ist danach wieder ausgetragen. Ein umgewandeltes eingebautes Level (Kopf
 * mit `eingebaut`) nimmt die Pruefseite nur im Entwicklungsserver an - fuer den Gleichheitsbeweis
 * (werkzeug/bauplan-pruefen.mjs --browser); gebaut liest sie Bauplaene wie aus dem Netz.
 */
async function nachspielen(roh: unknown, bauplanRoh?: unknown) {
  if (bauplanRoh === undefined) {
    const p = laufPruefen(roh);
    if (!p.ok) return { fehler: p.fehler };
    const t0 = performance.now();
    const s = await szeneFuer(p.daten.lauf.level, p.daten.lauf.spieler);
    const e = await s.laufAbspielen(p.daten.lauf);
    return { ...e, ms: Math.round(performance.now() - t0) };
  }
  const herkunft = import.meta.env.DEV && (bauplanRoh as { kopf?: { eingebaut?: unknown } } | null)?.kopf?.eingebaut !== undefined
    ? "eingebaut" : "netz";
  const b = bauplanEintragen(bauplanRoh, herkunft);
  if (!b.ok) return { fehler: "bauplan", gruende: b.fehler };
  try {
    const p = laufPruefen(roh, levelEintrag(b.name));
    if (!p.ok) return { fehler: p.fehler };
    const t0 = performance.now();
    const s = await szeneFuer(p.daten.lauf.level, p.daten.lauf.spieler);
    if (s.levelHerkunft !== "bauplan") throw new Error("Die Szene spielt nicht den Bauplan.");
    const e = await s.laufAbspielen(p.daten.lauf);
    return { ...e, ms: Math.round(performance.now() - t0), herkunft: s.levelHerkunft, bauplanPruefsumme: b.pruefsumme };
  } finally {
    laufzeitLevelLoeschen(b.name);
  }
}

/**
 * FUER DEN MARKT (ADR 0098): erst nachspielen wie oben (das laedt auch den Atlas), dann die roten
 * Regeln des Levelmakers (logik/bauregeln.ts, `marktRegeln`) mit den Massen der Teile, wie der
 * Levelmaker sie beim Bauen zeigt. `regeln`: Texte fuer Entwickler, leer heisst alles gut.
 */
async function marktPruefen(roh: unknown, bauplanRoh: unknown) {
  const n = await nachspielen(roh, bauplanRoh);
  if ("fehler" in n) return n;
  const b = bauplanLesen(bauplanRoh, { herkunft: "netz" });
  if (!b.ok) return { fehler: "bauplan", gruende: b.fehler };
  const teile = (spiel.cache.json.get("kulisse-info") as { teile?: Teile } | undefined)?.teile;
  if (!teile) throw new Error("Die Masse der Kulissenteile fehlen.");
  return { ...n, regeln: marktRegelGruende(b.bauplan, teile) };
}

(globalThis as unknown as { __pruefseite: unknown }).__pruefseite = {
  nachspielen,
  marktPruefen,
  bereit: () => spiel.isBooted,
  ...(import.meta.env.DEV ? { spiel } : {}),
};
