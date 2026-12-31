import Phaser from "phaser";
import { dateiAdresse, dateiDa } from "./dateien.js";
import { bauplanPakete, levelEintrag, levelGemalt } from "../logik/level-liste.js";

/**
 * WAS JEDE SZENE LAEDT - und nicht mehr (ADR 0056).
 *
 * Bis zum 24.12.2026 lud jede Szene alles: den ganzen Wolf (4,6 MB) und den
 * ganzen Kulissen-Atlas (12 MB), auch das Hauptmenue, das davon drei
 * Wolfsbilder und fuenfzehn Kulissenteile zeigt. Jetzt:
 *
 *   Menue, Auswahl   wolf-titel (die drei Standbilder) und das Kulissenpaket "menue"
 *   Ersteinrichtung  dazu wolf-winken (das Winken, ADR 0092), nachgeladen, waehrend die Seite steht
 *   Fanshop          dazu den ganzen Wolf - er laeuft und wird umgefaerbt
 *   Level            dazu die Pakete "gemein" und das des Levels
 *
 * Die Kulissenpakete heissen in Phaser alle "kulisse": Jedes kommt als eigene
 * Textur "kulisse~<paket>" an und wird sofort als weitere Seite in "kulisse"
 * eingehaengt (`kulisseZusammenfuehren`). So bleibt jede Zeile, die
 * `"kulisse", "ball"` schreibt, wie sie ist - egal, aus welchem Paket der Ball kommt.
 *
 * Zweimal laden schadet nicht: Phaser ueberspringt Bekanntes, und ein Paket,
 * das schon in "kulisse" steckt, wird nicht noch einmal angefordert.
 */
const KULISSE = "kulisse";
const VORSILBE = "kulisse~";

/** Pakete, die schon Seiten von "kulisse" sind. */
const eingehaengt = new Set<string>();

/**
 * Die Pakete, die ein Level braucht; ein Level ohne eigenes Paket hat alles in "gemein". Ein Level aus
 * dem Levelmaker hat kein eigenes Paket: Es laedt die seiner Kulisse und die seiner Mechaniken (level-liste.ts).
 */
export function levelPakete(level: string): string[] {
  const e = levelEintrag(level);
  const eigene = e && !levelGemalt(level) ? bauplanPakete(e.kulisse, e.daten as unknown as Record<string, unknown>) : [level];
  return ["menue", "gemein", ...eigene.filter((p) => dateiDa(`kulisse-${p}.json`))];
}

/** Steckt dieses Paket schon in "kulisse"? (Der Levelmaker laedt nach, was eine Kulisse oder Mechanik braucht.) */
export const paketDa = (paket: string): boolean => eingehaengt.has(paket);

export function paketeLaden(szene: Phaser.Scene, pakete: readonly string[]): void {
  for (const p of pakete) if (!eingehaengt.has(p))
    szene.load.atlas(VORSILBE + p, `kulisse-${p}.webp`, `kulisse-${p}.json`);
}

/** Menue, Levelauswahl: der kleine Wolf und das Menuepaket. */
export function menueLaden(szene: Phaser.Scene): void {
  szene.load.atlas("wolf-titel", "wolf-titel.webp", "wolf-titel.json");
  szene.load.json("wolf-info", "wolf-animationen.json");
  szene.load.json("kulisse-info", "kulisse-teile.json");
  paketeLaden(szene, ["menue"]);
}

/** Das Winken der Ersteinrichtung (ADR 0092): ein eigenes Blatt, das nur ein neues Geraet braucht. */
export function winkenLaden(szene: Phaser.Scene): void {
  szene.load.atlas("wolf-winken", "wolf-winken.webp", "wolf-winken.json");
}

/** Der ganze Wolf, alle Animationen (Fanshop, Level). */
export function wolfLaden(szene: Phaser.Scene): void {
  menueLaden(szene);
  szene.load.atlas("wolf", "wolf.webp", "wolf.json");
}

/** Alles, was ein Level aus Wolf und Kulisse braucht (Hintergrund und Zier laedt die Levelszene). */
export function allesLaden(szene: Phaser.Scene, level: string): void {
  wolfLaden(szene);
  paketeLaden(szene, levelPakete(level));
}

/**
 * Haengt jedes ankommende Paket als Seite in die Textur "kulisse" - einmal
 * beim Start, fuer das ganze Spiel. Das erste Paket WIRD "kulisse", jedes
 * weitere gibt seine Bildquelle samt GPU-Textur an sie ab: Nichts wird
 * doppelt hochgeladen, und "kulisse~<paket>" verschwindet wieder.
 */
export function kulisseZusammenfuehren(spiel: Phaser.Game): void {
  const t = spiel.textures;
  t.on(Phaser.Textures.Events.ADD, (key: string) => {
    if (!key.startsWith(VORSILBE)) return;
    const paket = key.slice(VORSILBE.length);
    // Kam ein Paket doppelt (ein abgebrochener Lader lieferte nach): weg damit.
    if (eingehaengt.has(paket)) { t.remove(key); return; }
    eingehaengt.add(paket);
    if (!t.exists(KULISSE)) {
      t.renameTexture(key, KULISSE);
      if (import.meta.env.DEV) fehlendesMelden(t.get(KULISSE));
      return;
    }
    const ziel = t.get(KULISSE), teil = t.get(key);
    const quelle = teil.source[0]!;
    const seite = ziel.source.length;
    quelle.texture = ziel;
    ziel.source.push(quelle);
    for (const name of teil.getFrameNames()) {
      const f = teil.get(name);
      ziel.add(name, seite, f.cutX, f.cutY, f.cutWidth, f.cutHeight);
    }
    // Ohne Quelle gibt remove() keine GPU-Textur frei - die gehoert jetzt "kulisse".
    teil.source = [];
    t.remove(key);
  });
}

/**
 * Nur im Entwicklungsbau: Fragt jemand nach einem Teil, das in keinem
 * geladenen Paket steckt, sagt es das laut - Phaser zeichnete sonst das ganze
 * Blatt an seiner Stelle. Die Ursache steht dann in kunst/kulisse-pakete.mjs.
 * `kulisseFehlt` und `kulisseBenutzt` liest werkzeug/pakete-pruefen.mjs.
 */
function fehlendesMelden(kulisse: Phaser.Textures.Texture): void {
  const g = globalThis as unknown as { kulisseFehlt: string[]; kulisseBenutzt: Set<string> };
  g.kulisseFehlt = []; g.kulisseBenutzt = new Set();
  const holen = kulisse.get.bind(kulisse);
  kulisse.get = (name?: string | number) => {
    if (typeof name === "string" && name !== "__BASE") {
      g.kulisseBenutzt.add(name);
      if (!kulisse.has(name) && !g.kulisseFehlt.includes(name)) {
        g.kulisseFehlt.push(name);
        console.error(`Kulissenteil "${name}" steckt in keinem geladenen Paket - kunst/kulisse-pakete.mjs`);
      }
    }
    return holen(name);
  };
}

/**
 * IM HINTERGRUND VORAUSHOLEN, was als Naechstes kommt - in den
 * Zwischenspeicher des Browsers, nicht in Phaser. Die Dateien tragen einen
 * Fingerabdruck und sind `immutable`: Der Lader der naechsten Szene bekommt
 * sie dann ohne Anfrage aus dem Speicher. `bedarf` ist die preload-Arbeit der
 * naechsten Szene, gegen einen Lader, der nur mitschreibt.
 *
 * Holen nicht im Entwicklungsserver (dort gibt es keinen Fingerabdruck) und
 * nicht, wenn das Geraet Datensparen verlangt. Eins nach dem anderen und mit
 * niedriger Prioritaet, damit es nichts verdraengt, was gerade gebraucht wird.
 *
 * DER MITSCHREIBER kennt jede Lade-Methode (atlas, image, json, aber auch
 * spritesheet, audio ...) und merkt sich alle Adressen darin; was keine Datei
 * des Spiels ist (der Schluessel), faellt beim Abgleich mit dem Verzeichnis
 * heraus. Nur `addFile` fehlt mit Absicht: Eine eigene Dateiart braucht einen
 * echten Lader, wolf-look.ts nimmt dann load.image. Am 30.12.2026 kannte der
 * Mitschreiber nur drei Methoden, und das Menue warf im gebauten Spiel bei
 * jedem Profil mit eigenem Fell (karteLaden rief addFile) - der
 * Entwicklungsserver rief `bedarf` gar nicht auf, keine Pruefung sah es.
 * Darum laeuft `bedarf` jetzt auch dort, und ein Fehler wirft dort laut;
 * im gebauten Spiel wird nur das Vorausholen uebersprungen.
 */
export function vorholen(spiel: Phaser.Game, bedarf: (s: Phaser.Scene) => void): void {
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
  const namen: string[] = [];
  const merken = (...n: unknown[]): void => {
    for (const x of n) {
      if (typeof x === "string") namen.push(x);
      else if (Array.isArray(x)) merken(...x);
      else if (x && typeof x === "object") merken(...Object.values(x));
    }
  };
  const load = new Proxy({}, {
    get: (_z, name) => (typeof name !== "string" || name === "addFile" ? undefined : (...a: unknown[]) => merken(...a)),
  });
  const mitschreiber = { load, textures: spiel.textures, cache: spiel.cache } as unknown as Phaser.Scene;
  // Vorausholen ist Kuer: Was dabei schiefgeht, darf die Szene, die gerade startet, nie mitreissen.
  try { bedarf(mitschreiber); } catch (f) {
    if (import.meta.env.DEV) throw f;
    console.warn("Vorausholen uebersprungen:", f);
    return;
  }
  if (import.meta.env.DEV) return;
  const adressen = [...new Set(namen.filter(dateiDa).map(dateiAdresse))];
  void (async () => {
    for (const a of adressen) {
      try { await (await fetch(a, { priority: "low" } as RequestInit)).arrayBuffer(); } catch { return; }
    }
  })();
}
