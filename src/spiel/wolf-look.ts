/**
 * DER WOLF IN SEINEM LOOK - eine eigene Textur je Aussehen (ADR 0048).
 *
 * Gerechnet wird in logik/umfaerben.ts; hier kommen die Bilder dazu: Atlas,
 * Bereichskarte, Musterkarte, Augenkarte und Kopf-Artikel, alle aus
 * werkzeug/fanshop-atlas.mjs. Das Ergebnis ist eine Textur mit DENSELBEN
 * Bildnamen und Bildgroessen wie der ausgelieferte Atlas "wolf" - ein Sprite
 * tauscht nur die Textur, Hitbox und Anker bleiben, wie sie sind.
 *
 * Gleiche Looks teilen sich eine Textur (`lookSchluessel`). Der Look ohne
 * Aenderung ist der Atlas "wolf" selbst: Dann wird nichts geladen und nichts
 * gerechnet - wer im Fanshop nichts angelegt hat, merkt von all dem nichts.
 *
 * Die Animationen haengen in Phaser an einer Textur. Fuer jede Look-Textur
 * gibt es darum eigene Animationen mit vorangestelltem Texturnamen
 * (`animName`); die des Atlas "wolf" heissen wie immer.
 */
import Phaser from "phaser";
import { aufsatzName, lookSchluessel, type Look } from "../logik/fanshop.js";
import { artikelLage, aufsatzFaerben, faerben, rgb, tafel, VORLAGE, type Faerbung, type Matrix } from "../logik/umfaerben.js";

/** Was werkzeug/fanshop-atlas.mjs in wolf-ausstattung.json schreibt. */
export interface Ausstattung {
  karte: string;
  muster: Record<string, string>;
  artikel: Record<string, { bild: string; breite: number; hoehe: number; ecke: { x: number; y: number }; massstab: number }>;
  kopf: Record<string, Matrix>;
}

/** Die Animationsdaten aus wolf-animationen.json, soweit hier gebraucht. */
interface WolfInfo { animationen: Record<string, { bilder: string[]; bildrate: number; schleife?: boolean }> }

export const AUSSTATTUNG = "wolf-ausstattung";
export const BEREICHE = "wolf-bereiche";
/** Die Iris, eigene Karte (ADR 0071): Wer nur andere Augen traegt, laedt die grosse Bereichskarte nicht. */
export const AUGEN = "wolf-augen";
export const musterBild = (n: string, atlas = "wolf"): string => `${atlas}-muster-${n}`;
export const artikelBild = (n: string): string => `artikel-${n}`;
/**
 * Die Karten liegen auf den Bildpunkten EINES Atlas. "wolf" hat die grossen,
 * "wolf-titel" (die drei Standbilder fuer Menue, Auswahl und Bestenliste)
 * eigene kleine mit denselben Werten (werkzeug/titel-karten.mjs, ADR 0100).
 */
export const bereicheKarte = (atlas = "wolf"): string => (atlas === "wolf" ? BEREICHE : `${atlas}-bereiche`);
export const augenKarte = (atlas = "wolf"): string => (atlas === "wolf" ? AUGEN : `${atlas}-augen`);

/**
 * DIE KARTEN LIEGEN ALS BILD IM SPEICHER, NICHT AUF DER GRAFIKKARTE.
 *
 * Bereichs-, Augen- und Musterkarten sind so gross wie der Atlas (gut
 * 4000 x 1900), werden aber nie gezeichnet - nur ihre Bildpunkte gelesen.
 * Als Phaser-Textur wurde jede beim Laden entpackt und hochgeladen, alles in
 * einem Rutsch im Hauptthread: Beim Oeffnen des Ladens stand das Spiel so
 * gut eine halbe Sekunde (am Rechner gemessen, auf dem Tablet ein Mehrfaches).
 * Jetzt landet das Bild in einem eigenen Phaser-Cache ("wolf-karten"), und
 * entpackt wird es mit `decode()` neben dem Spiel. Die Bildpunkte sind
 * dieselben; die Tests lesen die Karten ueber `messhaken.cache.custom`.
 */
export const KARTEN = "wolf-karten";
const kartenCache = (szene: Phaser.Scene): Phaser.Cache.BaseCache =>
  szene.cache.custom[KARTEN] ?? szene.cache.addCustom(KARTEN);
export const karteDa = (szene: Phaser.Scene, key: string): boolean => kartenCache(szene).exists(key);
export const karteBild = (szene: Phaser.Scene, key: string): HTMLImageElement =>
  kartenCache(szene).get(key) as HTMLImageElement;

/** Ein Bild ueber den Phaser-Lader, aber in den Karten-Cache statt als Textur. */
class KartenDatei extends Phaser.Loader.FileTypes.ImageFile {
  constructor(loader: Phaser.Loader.LoaderPlugin, key: string, url: string, private readonly karten: Phaser.Cache.BaseCache) {
    super(loader, key, url);
    // Dass der Schluessel schon da ist, prueft der Lader an `cache` (hasCacheConflict).
    this.cache = karten;
  }
  override addToCache(): void {
    const bild = this.data as HTMLImageElement;
    this.karten.add(this.key, bild);
    // Schon jetzt entpacken, neben dem Spiel: Sonst entpackt der erste
    // Lesezugriff das ganze Bild im Hauptthread.
    bild.decode?.().catch(() => { /* dann eben beim ersten Lesen */ });
  }
}

function karteLaden(szene: Phaser.Scene, key: string, datei: string): void {
  const cache = kartenCache(szene);
  if (cache.exists(key)) return;
  // Der Mitschreiber von `vorholen` (laden.ts) ist kein echter Lader: Er kennt
  // nur atlas/image/json und will die Adresse, keine Datei. Ohne diese Weiche
  // warf das Menue im gebauten Spiel bei jedem Profil mit eigenem Fell.
  if (typeof szene.load.addFile !== "function") { szene.load.image(key, datei); return; }
  szene.load.addFile(new KartenDatei(szene.load, key, datei, cache));
}

export const istVorlage = (l: Look): boolean => lookSchluessel(l) === lookSchluessel({});

/**
 * Was ein Look zum Zeichnen braucht, in den Lader. Ohne Look: alles, was der
 * Katalog kennt (der Laden zeigt jeden Artikel zur Probe). Zweimal laden
 * schadet nicht - Phaser ueberspringt Bekanntes.
 */
export function lookLaden(szene: Phaser.Scene, looks: readonly Look[], atlas = "wolf"): void {
  const noetig = looks.filter((l) => !istVorlage(l));
  if (!noetig.length) return;
  if (!szene.cache.json.exists(AUSSTATTUNG)) szene.load.json(AUSSTATTUNG, "wolf-ausstattung.json");
  if (noetig.some(mitBereichen)) karteLaden(szene, bereicheKarte(atlas), `${bereicheKarte(atlas)}.png`);
  if (noetig.some((l) => l.augen)) karteLaden(szene, augenKarte(atlas), `${augenKarte(atlas)}.png`);
  for (const l of noetig) {
    if (l.muster) karteLaden(szene, musterBild(l.muster.name, atlas), `${musterBild(l.muster.name, atlas)}.png`);
    for (const a of l.aufsaetze ?? []) if (!szene.textures.exists(artikelBild(a))) szene.load.image(artikelBild(a), `artikel-${a}.png`);
  }
}

const mitBereichen = (l: Look): boolean => !!(l.fell || l.trikot || l.schuhe || l.muster);

/**
 * Liegt alles da, was dieser Look zum Zeichnen braucht? `lookTextur` zeichnet
 * sonst ohne das Fehlende und merkt sich das Ergebnis unter dem Namen des
 * ganzen Looks. Wer erst nach dem ersten Bild laedt (Menue, Bestenliste),
 * fragt darum vorher hier (ADR 0100).
 */
export function lookFertig(szene: Phaser.Scene, l: Look, atlas = "wolf"): boolean {
  if (istVorlage(l)) return true;
  if (mitBereichen(l) && !karteDa(szene, bereicheKarte(atlas))) return false;
  if (l.augen && !karteDa(szene, augenKarte(atlas))) return false;
  if (l.muster && !karteDa(szene, musterBild(l.muster.name, atlas))) return false;
  if (l.aufsaetze?.length && !szene.cache.json.exists(AUSSTATTUNG)) return false;
  return (l.aufsaetze ?? []).every((a) => szene.textures.exists(artikelBild(a)));
}

const zweierPotenz = (n: number): number => 2 ** Math.ceil(Math.log2(Math.max(1, n)));

/** Kurzer, fester Name aus dem Look-Schluessel (FNV-1a), damit Texturnamen lesbar bleiben. */
export function kurz(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}

/** Die Animation `name` fuer einen Wolf, der aus `textur` gezeichnet wird. */
export const animName = (textur: string, name: string): string => (textur === "wolf" ? name : `${textur}:${name}`);

/** Die Animationen fuer eine Textur, aus denselben Daten wie die des Atlas "wolf". */
export function animationenAnlegen(szene: Phaser.Scene, textur: string, info: WolfInfo, nur?: readonly string[]): void {
  const tex = szene.textures.get(textur);
  for (const [name, a] of Object.entries(info.animationen)) {
    if (nur && !nur.includes(name)) continue;
    const key = animName(textur, name);
    if (szene.anims.exists(key)) continue;
    const bilder = a.bilder.filter((b) => tex.has(b));
    if (!bilder.length) continue;
    szene.anims.create({ key, frames: bilder.map((b) => ({ key: textur, frame: b })),
                         frameRate: a.bildrate, repeat: a.schleife ? -1 : 0 });
  }
}

export function faerbung(l: Look): Faerbung {
  return {
    ...(l.fell ? { fell: tafel(VORLAGE.fell, l.fell) } : {}),
    ...(l.muster ? { muster: tafel(VORLAGE.fell, l.muster.verlauf) } : {}),
    ...(l.trikot ? { trikot: tafel(VORLAGE.trikot, l.trikot) } : {}),
    // Schuh und Stutzenring tragen dieselben Rottoene wie das Trikot.
    ...(l.schuhe ? { schuh: tafel(VORLAGE.trikot, l.schuhe) } : {}),
    ...(l.augen ? { augen: rgb(l.augen) } : {}),
  };
}

const quelle = (szene: Phaser.Scene, key: string): CanvasImageSource =>
  szene.textures.get(key).getSourceImage() as CanvasImageSource;

/** Umgefaerbte Artikelbilder je Quellbild, nach Namen (aufsatzName). Klein: je gut 200 x 160. */
const gefaerbteAufsaetze = new WeakMap<object, Map<string, HTMLCanvasElement>>();

/**
 * DAS BILD EINES AUFSATZES IN DER FARBE DES LOOKS (ADR 0095) - oder null, wenn
 * es noch nicht geladen ist. Ohne eigene Farbe das geladene Bild selbst; sonst
 * einmal umgefaerbt (aufsatzFaerben) und gemerkt. Eine Zeichnung reicht so fuer
 * jede Farbe: Geladen wird nichts mehr als vorher. Auch fuer look-probe.ts.
 */
export function aufsatzQuelle(szene: Phaser.Scene, l: Look, bild: string): CanvasImageSource | null {
  if (!szene.textures.exists(artikelBild(bild))) return null;
  const q = quelle(szene, artikelBild(bild)) as HTMLImageElement | HTMLCanvasElement;
  const v = l.aufsatzVerlauf?.[bild];
  if (!v) return q;
  const name = aufsatzName(l, bild);
  const je = gefaerbteAufsaetze.get(q) ?? new Map<string, HTMLCanvasElement>();
  gefaerbteAufsaetze.set(q, je);
  const da = je.get(name);
  if (da) return da;
  const c = document.createElement("canvas");
  c.width = q.width; c.height = q.height;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(q, 0, 0);
  const d = ctx.getImageData(0, 0, c.width, c.height);
  aufsatzFaerben(d.data, tafel(VORLAGE.trikot, v));
  ctx.putImageData(d, 0, 0);
  je.set(name, c);
  return c;
}

/**
 * DIE TEXTUR FUER EINEN LOOK. Ohne `bilder` der ganze Atlas (fuers Spiel),
 * mit `bilder` nur diese, dicht gepackt (das Menue: ein Standbild). Die
 * Vorschau im Laden baut look-probe.ts, in Scheiben und mit denselben
 * Bildpunkten (ADR 0085).
 * `atlas`: aus welchem Atlas - das Menue hat nur "wolf-titel" (ADR 0056), mit
 * eigenen kleinen Karten (ADR 0100).
 *
 * Gefaerbt wird in Streifen: Nur die fertige Leinwand liegt ganz im
 * Speicher, nicht Atlas und Karten noch einmal (Safari begrenzt den
 * Canvas-Speicher). Die Zeiten misst werkzeug/fanshop-messen.mjs ("wie im
 * Spiel"). Einmal gerechnet, bleibt die Textur bis zum naechsten Look-Wechsel.
 */
/** Wie die Textur fuer diesen Look heisst - ohne sie zu rechnen. */
export function lookTexturName(l: Look, bilder?: readonly string[], atlas = "wolf"): string {
  if (istVorlage(l) && !bilder) return atlas;
  return `wolf~${kurz(lookSchluessel(l))}${bilder ? `~${kurz(bilder.join(","))}` : ""}${atlas === "wolf" ? "" : `~${atlas}`}`;
}

export function lookTextur(szene: Phaser.Scene, l: Look, bilder?: readonly string[], atlas = "wolf"): string {
  const key = lookTexturName(l, bilder, atlas);
  if (key === atlas || szene.textures.exists(key)) return key;

  const vorlage = szene.textures.get(atlas);
  const namen = (bilder ?? vorlage.getFrameNames()).filter((n) => vorlage.has(n));
  const erstes = vorlage.get(namen[0]);
  const B = erstes.cutWidth, H = erstes.cutHeight;
  const spalten = bilder ? Math.min(namen.length, 8) : 0;
  const lage = new Map<string, { x: number; y: number }>(namen.map((n, i) => {
    const f = vorlage.get(n);
    return [n, bilder ? { x: (i % spalten) * B, y: Math.floor(i / spalten) * H } : { x: f.cutX, y: f.cutY }];
  }));
  const quellBild = quelle(szene, atlas) as HTMLImageElement;
  const breite = bilder ? spalten * B : quellBild.width;
  const hoehe = bilder ? Math.ceil(namen.length / spalten) * H : quellBild.height;

  const ziel = document.createElement("canvas");
  // Die kleine Fassung mit Zweierpotenz-Kanten: Dann bekommt sie Mipmaps und
  // bleibt auch stark verkleinert (Menuekachel) sauber (ADR 0057).
  ziel.width = bilder ? zweierPotenz(breite) : breite; ziel.height = bilder ? zweierPotenz(hoehe) : hoehe;
  const zctx = ziel.getContext("2d")!;

  const aus = szene.cache.json.get(AUSSTATTUNG) as Ausstattung | undefined;
  const f = faerbung(l);
  const mitKarte = !!(f.fell || f.trikot || f.schuh || f.muster) && karteDa(szene, bereicheKarte(atlas));
  const mitAugen = !!f.augen && karteDa(szene, augenKarte(atlas));
  const zuFaerben = mitKarte || mitAugen;
  const muster = mitKarte && l.muster && karteDa(szene, musterBild(l.muster.name, atlas)) ? karteBild(szene, musterBild(l.muster.name, atlas)) : null;
  const neueLeinwand = (b: number, h: number): CanvasRenderingContext2D => {
    const c = document.createElement("canvas");
    c.width = b; c.height = h;
    return c.getContext("2d", { willReadFrequently: true })!;
  };
  const karte = mitKarte ? karteBild(szene, bereicheKarte(atlas)) : null;
  const augen = mitAugen ? karteBild(szene, augenKarte(atlas)) : null;
  /** Zwischenspeicher fuer eine Karte nur, wenn der Look sie braucht: Ein Streifen kostet knapp 4 MB. */
  const noetig = (k: CanvasImageSource | null, b: number, h: number): CanvasRenderingContext2D =>
    (k ? neueLeinwand(b, h) : neueLeinwand(1, 1));
  /** Die Bildpunkte einer Karte an dieser Stelle - oder null, wenn der Look sie nicht braucht. */
  const punkte = (c: CanvasRenderingContext2D, k: CanvasImageSource | null,
                  sx: number, sy: number, b: number, h: number): Uint8ClampedArray | null => {
    if (!k) return null;
    c.drawImage(k, sx, sy, b, h, 0, 0, b, h);
    return c.getImageData(0, 0, b, h).data;
  };
  /** Ein Rechteck der Quelle (sx, sy) umfaerben und im Ziel bei (zx, zy) ablegen. */
  const faerbeStueck = (ba: CanvasRenderingContext2D, bk: CanvasRenderingContext2D, bm: CanvasRenderingContext2D,
                        bau: CanvasRenderingContext2D, sx: number, sy: number, b: number, h: number, zx: number, zy: number): void => {
    ba.clearRect(0, 0, b, h);
    ba.drawImage(quellBild, sx, sy, b, h, 0, 0, b, h);
    const bild = ba.getImageData(0, 0, b, h);
    faerben(bild.data, punkte(bk, karte, sx, sy, b, h), punkte(bm, muster, sx, sy, b, h), f,
            punkte(bau, augen, sx, sy, b, h));
    zctx.putImageData(bild, zx, zy);
  };

  if (!zuFaerben && !bilder) {
    zctx.drawImage(quellBild, 0, 0);
  } else if (!zuFaerben) {
    for (const n of namen) {
      const fr = vorlage.get(n), z = lage.get(n)!;
      zctx.drawImage(quellBild, fr.cutX, fr.cutY, B, H, z.x, z.y, B, H);
    }
  } else if (!bilder) {
    // Der ganze Atlas in Streifen von einer Bildzeile: wenige grosse Zugriffe
    // statt einem je Bild - gemessen gut doppelt so schnell.
    const [ba, bk, bm, bau] = [neueLeinwand(breite, H), noetig(karte, breite, H), noetig(muster, breite, H), noetig(augen, breite, H)];
    for (let y = 0; y < hoehe; y += H) faerbeStueck(ba, bk, bm, bau, 0, y, breite, Math.min(H, hoehe - y), 0, y);
  } else {
    const [ba, bk, bm, bau] = [neueLeinwand(B, H), noetig(karte, B, H), noetig(muster, B, H), noetig(augen, B, H)];
    for (const n of namen) {
      const fr = vorlage.get(n), z = lage.get(n)!;
      faerbeStueck(ba, bk, bm, bau, fr.cutX, fr.cutY, B, H, z.x, z.y);
    }
  }

  // Die Aufsaetze, Bild fuer Bild an die Stelle des Kopfes (Kopfmatrix), der spaetere oben.
  for (const name of l.aufsaetze ?? []) {
    const art = aus?.artikel[name], ab = aufsatzQuelle(szene, l, name);
    if (!art || !ab) continue;
    for (const n of namen) {
      const kopf = aus.kopf[n];
      if (!kopf) continue;
      const m = artikelLage(kopf, art.ecke, art.massstab), z = lage.get(n)!;
      zctx.save();
      zctx.beginPath(); zctx.rect(z.x, z.y, B, H); zctx.clip();
      zctx.setTransform(m[0], m[1], m[2], m[3], m[4] + z.x, m[5] + z.y);
      zctx.drawImage(ab, 0, 0);
      zctx.restore();
    }
  }

  const tex = szene.textures.addCanvas(key, ziel)!;
  for (const n of namen) { const z = lage.get(n)!; tex.add(n, 0, z.x, z.y, B, H); }
  return key;
}

/**
 * Look-Texturen, die keiner mehr braucht, wieder frei geben: Jede kostet so
 * viel Speicher wie der Atlas (30 MB). Ihre Animationen gehen mit.
 * `nurAtlas`: nur die aus diesem Atlas - das Menue raeumt seine kleinen weg und
 * laesst die grossen eines Levels stehen, das vielleicht noch laeuft (ADR 0100).
 */
export function lookTexturenAufraeumen(szene: Phaser.Scene, behalten: readonly string[], nurAtlas?: string): void {
  for (const key of szene.textures.getTextureKeys()) {
    if (!key.startsWith("wolf~") || behalten.includes(key)) continue;
    if (nurAtlas && !key.endsWith(`~${nurAtlas}`)) continue;
    for (const a of szene.anims.toJSON().anims) if (a.key.startsWith(`${key}:`)) szene.anims.remove(a.key);
    szene.textures.remove(key);
  }
}
