/**
 * DIE PRUEFSEITE DER BESTENLISTE - spielt eingereichte Laeufe nach (ADR 0060).
 *
 * Dasselbe Spiel wie im Browser des Kindes, nur ohne Menue, ohne Profil, ohne
 * Speicher und ohne Bild: eine Levelszene, die einen Lauf (logik/lauf.ts)
 * vom ersten Bild bis zum Tor nachrechnet und sagt, was dabei herauskommt.
 * Der Pruef-Arbeiter (server/pruefer/) oeffnet sie in einem kopflosen
 * Chromium und ruft `__pruefseite.nachspielen(lauf)`.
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

let geladen: { level: string; spieler: number } | null = null;

/** Die Levelszene fuer dieses Level und diese Spielerzahl - neu gestartet, wenn noetig. */
async function szeneFuer(level: string, spieler: number): Promise<SzeneProbe> {
  let s = spiel.scene.getScene("probe") as SzeneProbe | null;
  if (s && geladen?.level === level && geladen.spieler === spieler) return s;
  const fertig = new Promise<void>((r) => {
    const warten = () => { const x = spiel.scene.getScene("probe") as SzeneProbe | null; x?.events.once(Phaser.Scenes.Events.CREATE, () => r()); };
    if (s) { s.events.once(Phaser.Scenes.Events.CREATE, () => r()); spiel.scene.start("probe", { level, spieler }); }
    else { spiel.scene.add("probe", new SzeneProbe(level, spieler), false); warten(); spiel.scene.start("probe", { level, spieler }); }
  });
  await fertig;
  geladen = { level, spieler };
  s = spiel.scene.getScene("probe") as SzeneProbe;
  return s;
}

/** Ein Lauf hin, das Ergebnis des Nachspielens zurueck (oder `fehler`, wenn er schon in der Form nicht taugt). */
async function nachspielen(roh: unknown) {
  const p = laufPruefen(roh);
  if (!p.ok) return { fehler: p.fehler };
  const t0 = performance.now();
  const s = await szeneFuer(p.daten.lauf.level, p.daten.lauf.spieler);
  const e = await s.laufAbspielen(p.daten.lauf);
  return { ...e, ms: Math.round(performance.now() - t0) };
}

(globalThis as unknown as { __pruefseite: unknown }).__pruefseite = {
  nachspielen,
  bereit: () => spiel.isBooted,
  ...(import.meta.env.DEV ? { spiel } : {}),
};
