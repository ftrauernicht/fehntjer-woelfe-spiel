/**
 * DAS DEBUG-MENUE - den Lerner aus dem Spiel starten und ihm zusehen.
 *
 * Nur im Entwicklungsbau: haupt.ts laedt dieses Modul hinter
 * `import.meta.env.DEV`, im gebauten Spiel gibt es weder Modul noch Knopf.
 * Die Gegenseite (Prozess starten, Archiv lesen) ist das Vite-Plugin
 * werkzeug/debug-schnittstelle.mjs; die Levelkarte ist die Lernkarte
 * (werkzeug/lernkarte.html) im iframe - eine Zeichnung, nicht zwei.
 *
 * Tasten:
 *   F2   Menue auf/zu. F2 belegt im Spiel nichts und im Browser nur
 *        "umbenennen" in Eingabefeldern, die es hier nicht gibt.
 *   ^    (die Taste links der 1, `code` "Backquote") oder F3: die
 *        Debugzeilen oben links an/aus (zuerst aus). Geprueft wird
 *        `code`, nicht `key`: Auf der deutschen Tastatur ist ^ eine
 *        Tottaste, `key` ist dort "Dead".
 *   Esc  einen laufenden Bot-Lauf anhalten.
 *
 * WARUM DAS MENUE DIE TASTEN SCHLUCKT: Phaser hoert am window auf keydown.
 * Solange das Menue offen ist oder ein Bot spielt, faengt ein Hoerer in der
 * Capture-Phase am window jede Taste vorher ab - sonst sprange der Wolf,
 * waehrend man eine Zahl eintippt, oder M startete mitten im Bot-Lauf eine
 * Aufnahme (mit Neustart). Beim Oeffnen und Schliessen werden Phasers
 * Tasten zurueckgesetzt, sonst bliebe eine gedrueckte Taste haengen, deren
 * Loslassen das Menue verschluckt hat.
 *
 * HTML statt Phaser-Text: Formular, Tabellen und iframe kann der Browser,
 * und nichts davon soll in der Szene stehen (Spielstand-Feldwache,
 * Pruefsumme).
 */
import type Phaser from "phaser";
import type { SzeneProbe } from "./szene-probe";
import type { Folge, FolgeErgebnis } from "./bot-folge";

const MERKER = "fehntjer-woelfe:debug-menue";
const ALLE_MS = 2000;
/** Ab so vielen Sekunden ohne Aenderung am Archiv gilt ein laufender Lerner als verdaechtig. */
const STEHT_S = 60;
/** "Lauf ab hier": so viele Bilder vor der Stelle beginnt das Zusehen (3 s). */
const VORLAUF_ZUSEHEN = 180;
const TEMPI = [0.5, 1, 2, 4] as const;

interface Einstellungen {
  persona: string; quelle: "archiv" | "frisch"; arbeiter: number; minuten: number;
  startwert: number; bisGeschafft: boolean; sichtbar: boolean; nurPruefen: boolean;
  port: number | null; tempo: number;
}
const VOR: Einstellungen = { persona: "durchkommer", quelle: "archiv", arbeiter: 3, minuten: 10,
  startwert: 7, bisGeschafft: false, sichtbar: false, nurPruefen: false, port: null, tempo: 1 };

interface Ereignis { versuch?: number; bild: number; x: number; art: string; grund: string }
interface Stand {
  jetzt: number; ordner: string; portVor: number; spielUrl: string; personas: string[];
  prozess: null | { pid: number; laeuft: boolean; beginn: number; datei: string; halt: number | null;
    hart: boolean; ende: null | { code: number | null; zeit: number; fehler?: string }; befehl: string;
    einstellungen: Einstellungen & { level: string } };
  fremd: null | { pid: number | null; beginn: string | null; port: number | null; wie: string };
  ausgabe: string[];
  archiv: { datei: string; vorhanden: boolean; laeuft?: boolean; stand?: string; alterS?: number;
    versuche?: number; zellen?: number; startwert?: number; levelPruefsumme?: string;
    bestwert?: null | { x: number; zelle: string; ende: string; grund: string | null; gefuellt?: number };
    ziel?: null | { bilder: number; gefuellt: number; gefunden: string; geprueft: string | null; x: number;
      getreten?: number | null };
    sammeln?: null | { baelleGesamt: number; pokaleGesamt: number;
      meiste: null | { getreten: number; x: number }; ohneVerlustBis: null | { x: number; getreten: number };
      zielFehlt?: string[] | null; jeBall?: unknown[] };
    torBaelle?: number | null;
    torBraucht?: number | null; pokalGold?: number | null;
    arbeiter?: Array<{ port: number; zelle: string; seit: string; versuche: number }>;
    ereignisse?: Ereignis[];
    sitzung?: null | { nr: number; beginn: string; versuche: number; arbeiter: number; ohneArchiv: boolean };
    stichproben?: null | { gut: number; schlecht: number };
    veraendertSitzung?: number;
    neueste?: null | { zelle: string; gefunden: string; x: number } };
}
interface Weg {
  was: string; zelle: string; ziel: boolean; x: number; bilder: number; gefuellt: number | null;
  folge: Folge; startwert: number; startKachel: number | null; persona: string; levelPruefsumme: string;
}

const ART: Record<string, string> = { tod: "Tod", treffer: "Treffer", steckt: "steckt", fortschritt: "Fortschritt" };
const GRUND: Record<string, string> = { wasser: "ins Wasser", loch: "Loch", gegner: "dritte Karte",
  unbekannt: "UNBEKANNT", fuchs: "Fuchs", keiler: "Keiler", "ball-flach": "Ball flach",
  "ball-flanke": "Ball als Flanke", auto: "vors Auto gelaufen", kugel: "Boßelkugel", wand: "Wand", decke: "Decke", kante: "Kante",
  rettung: "Eckfahne", "ball-getreten": "Ball getreten", "ball-verloren": "Ball verloren",
  pokal: "Pokal", ziel: "Ziel" };

const zahl = (x: number, n = 1) => String(+x.toFixed(n)).replace(".", ",");
const tausend = (n: number) => n.toLocaleString("de-DE");
function dauer(s: number): string {
  s = Math.max(0, Math.round(s));
  if (s < 90) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min ${s % 60} s`;
  return `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`;
}

const CSS = `
#dm{position:fixed;left:0;right:0;bottom:0;height:min(80vh,740px);z-index:1000;display:grid;
  grid-template-rows:auto 250px minmax(0,1fr);background:#fbfbfa;color:#18181B;
  border-top:3px solid #BF0B02;box-shadow:0 -8px 30px rgba(24,24,27,.25);
  font:13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
#dm[hidden],#dm-bot[hidden]{display:none}
#dm *{box-sizing:border-box}
#dm .kopf{display:flex;align-items:center;gap:14px;padding:8px 16px;border-bottom:1px solid #e3e3e0;background:#fff}
#dm .kopf b{font-size:15px}
#dm .leise{color:#5f636b}
#dm .marke{padding:2px 9px;border-radius:10px;font-size:12px;font-weight:600;background:#ececec;color:#444}
#dm .marke.an{background:#e8f3ea;color:#1d5e2a}
#dm .marke.warn{background:#fde8e7;color:#8f0801}
#dm .kopf .rechts{margin-left:auto;display:flex;gap:14px;align-items:center}
#dm iframe{width:100%;height:100%;border:0;border-bottom:1px solid #e3e3e0;background:#fff}
#dm .spalten{display:grid;grid-template-columns:1fr 1.15fr 1.25fr 1fr;min-height:0}
#dm section{padding:10px 16px;overflow-y:auto;overflow-x:hidden;border-right:1px solid #e3e3e0;min-height:0}
#dm section:last-child{border-right:0}
#dm h3{margin:0 0 8px;font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#5f636b;font-weight:600}
#dm label{display:flex;align-items:center;gap:6px;margin:3px 0}
#dm .feld{display:grid;grid-template-columns:96px 1fr;align-items:center;gap:4px 8px;margin:4px 0}
#dm input[type=number],#dm select{font:inherit;padding:2px 5px;border:1px solid #cfcfcb;border-radius:4px;background:#fff;width:100%}
#dm .seg{display:inline-flex;border:1px solid #cfcfcb;border-radius:5px;overflow:hidden}
#dm .seg button{border:0;border-right:1px solid #cfcfcb;border-radius:0;padding:3px 10px;margin:0;background:#fff}
#dm .seg button:last-child{border-right:0}
#dm .seg button.an{background:#18181B;color:#fff}
#dm button{font:inherit;padding:5px 12px;border:1px solid #cfcfcb;border-radius:5px;background:#fff;color:#18181B;cursor:pointer;margin:3px 6px 3px 0}
#dm button:hover:not(:disabled){background:#f2f2ef}
#dm button:disabled{opacity:.45;cursor:default}
#dm button.haupt{background:#BF0B02;border-color:#BF0B02;color:#fff;font-weight:600}
#dm button.haupt:hover:not(:disabled){background:#a00901}
#dm button.breit{display:block;width:100%;text-align:left}
#dm .hinweis{font-size:12px;color:#5f636b;margin:2px 0 6px}
#dm .pfad{font-size:11.5px;color:#5f636b;overflow-wrap:anywhere}
#dm .meldung{min-height:18px;font-size:12px;margin-top:4px}
#dm .meldung.fehler{color:#8f0801;font-weight:600}
#dm .warnung{display:none;margin:6px 0;padding:6px 9px;border-radius:5px;background:#fde8e7;border:1px solid #f1b4b0;color:#5c0500;font-size:12.5px}
#dm .warnung.an{display:block}
#dm .gross{display:flex;align-items:baseline;gap:10px}
#dm .gross b{font-size:30px;font-weight:650;color:#BF0B02;font-variant-numeric:tabular-nums}
#dm .kacheln{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin:8px 0}
#dm .kacheln small{display:block;font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:#5f636b}
#dm .kacheln span{font-size:16px;font-weight:600;font-variant-numeric:tabular-nums}
#dm .balken{height:7px;border-radius:4px;background:#e3e3e0;margin-top:3px;position:relative;overflow:hidden}
#dm .balken i{position:absolute;left:0;top:0;bottom:0;background:#8A9099}
#dm .balken i.voll{background:#1d5e2a}
#dm .balken em{position:absolute;top:0;bottom:0;width:2px;background:#18181B}
#dm table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
#dm td{padding:1px 8px 1px 0;vertical-align:top;white-space:nowrap}
#dm td.r{text-align:right}
#dm td.steht{color:#8a4b00;font-weight:600}
#dm code{font-size:12px}
#dm pre{margin:4px 0 0;padding:6px 8px;background:#f2f2ef;border-radius:5px;font-size:11.5px;line-height:1.35;
  white-space:pre-wrap;word-break:break-all;max-height:170px;overflow:auto}
#dm hr{border:0;border-top:1px solid #e3e3e0;margin:10px 0}
#dm-bot{position:fixed;top:10px;right:12px;z-index:1001;display:flex;align-items:center;gap:10px;
  padding:6px 8px 6px 12px;border-radius:20px;background:rgba(24,24,27,.92);color:#fff;
  font:13px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.3)}
#dm-bot .punkt{width:9px;height:9px;border-radius:50%;background:#BF0B02;box-shadow:0 0 0 3px rgba(191,11,2,.35)}
#dm-bot button{font:inherit;font-size:12px;padding:2px 8px;border-radius:10px;border:1px solid #5f636b;background:transparent;color:#fff;cursor:pointer}
#dm-bot button.an{background:#fff;color:#18181B;border-color:#fff}
#dm-bot button.stopp{border-color:#BF0B02;background:#BF0B02}
`;

const HTML = `
<div class="kopf">
  <b>Debug-Menü</b><span class="leise">Lerner</span>
  <span class="marke" data-k="marke">–</span>
  <span class="leise" data-k="kopfText"></span>
  <span class="rechts"><span class="leise">F2 schließt · F3 oder ^ Debugzeilen · Esc stoppt den Bot</span>
    <button data-k="zu" title="Menü schließen (F2)">Schließen</button></span>
</div>
<iframe data-k="karte" title="Lernkarte"></iframe>
<div class="spalten">
  <section>
    <h3>Lerner starten</h3>
    <div class="feld"><span>Persona</span><select data-k="persona"></select></div>
    <label><input type="radio" name="dm-quelle" value="archiv" data-k="qArchiv"> Aus Archiv weiterlernen</label>
    <label><input type="radio" name="dm-quelle" value="frisch" data-k="qFrisch"> Frisch anfangen</label>
    <div class="hinweis" data-k="quelleHinweis"></div>
    <div class="feld"><span>Arbeiter</span><span class="seg" data-k="arbeiter"><button>1</button><button>2</button><button>3</button></span></div>
    <div class="feld"><span>Minuten</span><input type="number" min="0" max="1440" data-k="minuten" title="0 = ohne Zeitgrenze"></div>
    <div class="feld"><span>Startwert</span><input type="number" min="0" data-k="startwert"></div>
    <div class="hinweis" data-k="startwertHinweis"></div>
    <label><input type="checkbox" data-k="bisGeschafft"> bis geschafft (stoppt am Stadiontor)</label>
    <label><input type="checkbox" data-k="sichtbar"> Arbeiter sichtbar (Chrome-Fenster)</label>
    <label><input type="checkbox" data-k="nurPruefen"> nur nachprüfen (nach Leveländerung)</label>
    <div class="feld"><span>Ports ab</span><input type="number" min="1024" max="65000" data-k="port"></div>
    <div>
      <button class="haupt" data-k="start">Lerner starten</button><button data-k="stopp">Anhalten</button>
    </div>
    <div class="meldung" data-k="meldung"></div>
  </section>
  <section>
    <h3>Stand</h3>
    <div class="gross"><b data-k="best">–</b><span class="leise" data-k="bestText"></span></div>
    <div class="warnung" data-k="warnung"></div>
    <div class="kacheln">
      <div><small>Durchs Stadiontor</small><span data-k="tor">–</span></div>
      <div><small>Pokal (Bestweg)</small><span data-k="pokal">–</span><div class="balken"><i data-k="pokalBalken"></i><em data-k="pokalMarke"></em></div></div>
      <div data-k="sammelKachel" hidden><small>Bälle (Sammler)</small><span data-k="sammeln">–</span></div>
      <div><small>Versuche</small><span data-k="versuche">–</span></div>
      <div><small>Zellen</small><span data-k="zellen">–</span></div>
    </div>
    <div class="leise" data-k="alter">–</div>
    <div class="pfad" data-k="datei"></div>
    <div class="leise" data-k="prozess"></div>
    <hr>
    <h3>Arbeiter</h3>
    <div data-k="arbeiterTafel" class="leise">–</div>
  </section>
  <section>
    <h3>Letzte Ereignisse</h3>
    <div data-k="ereignisse" class="leise">–</div>
    <h3 style="margin-top:10px">Ausgabe des Lerners</h3>
    <pre data-k="ausgabe">–</pre>
  </section>
  <section>
    <h3>Im Spiel ansehen</h3>
    <div class="feld"><span>Tempo</span><span class="seg" data-k="tempo"></span></div>
    <button class="breit" data-k="bestlauf">▶ Bestlauf ansehen</button>
    <button class="breit" data-k="neueste">▶ Neueste Entdeckung ansehen</button>
    <button class="breit" data-k="abHier">▶ Lauf ab hier</button>
    <div class="hinweis" data-k="wahl">Stelle: im Streifen oben anklicken.</div>
    <div class="meldung" data-k="ansehenMeldung"></div>
    <hr>
    <h3>Mitschnitt (Taste M)</h3>
    <button data-k="aufnahme">Aufnahme starten</button><button data-k="aufnahmeAnsehen">Letzte ansehen</button>
    <hr>
    <label><input type="checkbox" data-k="einblendung"> Debugzeilen oben links (F3 oder ^)</label>
  </section>
</div>`;

export function debugMenueEinbauen(spiel: Phaser.Game): void {
  const szene = () => spiel.scene.getScene("probe") as SzeneProbe | null;
  /** Steht noch das Menue oder die Levelauswahl da, erst ins Level gehen: Zusehen und Aufnehmen brauchen die Spielszene. */
  async function levelAufmachen(): Promise<void> {
    if (spiel.scene.isActive("probe")) return;
    // Von der Szene aus, die gerade laeuft: Nur die haelt start() dabei an.
    const davor = spiel.scene.getScenes(true)[0] ?? spiel.scene.getScene("auswahl");
    if (!davor) return;
    const alt = (szene() as unknown as { wolf?: object } | null)?.wolf;
    davor.scene.start("probe", { level: level() });
    for (let i = 0; i < 400; i++) {
      await new Promise((r) => setTimeout(r, 25));
      const w = (szene() as unknown as { wolf?: object } | null)?.wolf;
      if (spiel.scene.isActive("probe") && w && w !== alt) return;
    }
    throw new Error("Das Level ging nicht auf");
  }
  /** Das Menue gilt immer dem Level, das im Spiel laeuft. */
  const level = () => szene()?.levelName || "probe";

  let e: Einstellungen = { ...VOR };
  try { e = { ...VOR, ...JSON.parse(localStorage.getItem(MERKER) ?? "{}") as Partial<Einstellungen> }; }
  catch { /* kaputt: Voreinstellung */ }
  const merken = () => { try { localStorage.setItem(MERKER, JSON.stringify(e)); } catch { /* egal */ } };

  const stil = document.createElement("style");
  stil.textContent = CSS;
  document.head.append(stil);
  const dm = document.createElement("div");
  dm.id = "dm"; dm.hidden = true; dm.innerHTML = HTML;
  const bot = document.createElement("div");
  bot.id = "dm-bot"; bot.hidden = true;
  document.body.append(dm, bot);

  const k = <T extends HTMLElement = HTMLElement>(name: string): T => {
    const el = dm.querySelector<T>(`[data-k="${name}"]`);
    if (!el) throw new Error(`Debug-Menue: ${name} fehlt`);
    return el;
  };
  const text = (name: string, t: string) => { k(name).textContent = t; };

  // ------------------------------------------------------------ Tasten --

  /** Laeuft gerade ein Bot im sichtbaren Spiel? Dann gehoert die Tastatur ihm. */
  let botLauf: null | { halt: boolean } = null;
  const phaserTastenLoesen = () => szene()?.input.keyboard?.resetKeys();

  // `hidden` kann in neueren DOM-Typen auch "until-found" sein - darum ausdruecklich.
  const offen = () => dm.hidden !== true;
  /**
   * DEN FOKUS ZURUECK AN DAS SPIEL. Ein Klick in die Karte legt ihn ins
   * iframe - dann gingen alle Tasten dorthin, und weder der Wolf noch F2
   * noch Esc kaeme hier an (so im ersten Nachweis: "Lauf ab hier" lief,
   * danach bewegte sich der Wolf nicht).
   */
  const fokusZumSpiel = () => {
    const f = document.activeElement;
    if (f instanceof HTMLElement && f !== document.body) f.blur();
    window.focus();
  };
  function oeffnen(auf: boolean): void {
    if (offen() === auf) return;
    dm.hidden = !auf;
    phaserTastenLoesen();
    if (auf) { karteLaden(); void abfragen(); } else fokusZumSpiel();
  }

  /** Die eigenen Tasten; true, wenn eine davon war. Auch aus der Karte (postMessage). */
  const eigeneTaste = (code: string, wiederholt: boolean): boolean => {
    if (code === "F2") { oeffnen(!offen()); return true; }
    // F3 schaltet sie auch ohne Debug-Menue (szene-probe.ts); hier gefangen, damit es nicht zweimal schaltet.
    if (code === "Backquote" || code === "F3") {
      if (!wiederholt) einblendungSetzen(!(szene()?.anzeigeSichtbar() ?? false));
      return true;
    }
    if (code === "Escape" && botLauf) { botLauf.halt = true; return true; }
    return false;
  };
  const fangen = (ev: KeyboardEvent) => {
    if (ev.type === "keydown" && eigeneTaste(ev.code, ev.repeat)) {
      ev.preventDefault(); ev.stopImmediatePropagation(); return;
    }
    if (ev.type === "keyup" && ["F2", "F3", "Backquote"].includes(ev.code)) { ev.stopImmediatePropagation(); return; }
    if (offen() || botLauf) ev.stopImmediatePropagation();
  };
  window.addEventListener("keydown", fangen, true);
  window.addEventListener("keyup", fangen, true);

  function einblendungSetzen(an: boolean): void {
    szene()?.anzeigeSichtbar(an);
    k<HTMLInputElement>("einblendung").checked = an;
  }

  // -------------------------------------------------------- Formular --

  const seg = (name: string, werte: readonly number[], beschrift: (v: number) => string,
               lesen: () => number, setzen: (v: number) => void) => {
    const box = k(name);
    if (!box.children.length) for (const v of werte) {
      const b = document.createElement("button"); b.textContent = beschrift(v); box.append(b);
    }
    [...box.children].forEach((b, i) => {
      (b as HTMLButtonElement).onclick = () => { setzen(werte[i]!); merken(); formularZeigen(); };
      b.classList.toggle("an", werte[i] === lesen());
    });
  };

  let letzterStand: Stand | null = null;

  function formularZeigen(): void {
    const p = k<HTMLSelectElement>("persona");
    const personas = letzterStand?.personas ?? ["durchkommer", "sammler"];
    if (p.options.length !== personas.length)
      p.innerHTML = personas.map((x) => `<option>${x}</option>`).join("");
    p.value = e.persona;
    k<HTMLInputElement>("qArchiv").checked = e.quelle === "archiv";
    k<HTMLInputElement>("qFrisch").checked = e.quelle === "frisch";
    text("quelleHinweis", e.quelle === "frisch"
      ? `Schreibt in die eigene Datei ${level()}-archiv-${e.persona}-frisch.json und überschreibt nur DIESE `
        + `(ein früherer Frisch-Lauf ist dann weg). Das gewachsene Archiv bleibt unberührt.`
      : `Liest und erweitert ${level()}-archiv-${e.persona}.json.`);
    seg("arbeiter", [1, 2, 3], String, () => e.arbeiter, (v) => { e.arbeiter = v; });
    seg("tempo", TEMPI, (v) => `${zahl(v)}×`, () => e.tempo, (v) => { e.tempo = v; });
    k<HTMLInputElement>("minuten").value = String(e.minuten);
    k<HTMLInputElement>("startwert").value = String(e.startwert);
    const aw = letzterStand?.archiv.startwert;
    text("startwertHinweis", e.quelle === "archiv" && aw !== undefined
      ? `Gilt nur frisch - das Archiv bringt seinen eigenen mit (${aw}).` : "");
    k<HTMLInputElement>("bisGeschafft").checked = e.bisGeschafft;
    k<HTMLInputElement>("sichtbar").checked = e.sichtbar;
    k<HTMLInputElement>("nurPruefen").checked = e.nurPruefen;
    k<HTMLInputElement>("port").value = String(e.port ?? letzterStand?.portVor ?? 9490);
    k<HTMLInputElement>("einblendung").checked = szene()?.anzeigeSichtbar() ?? false;
  }

  k<HTMLSelectElement>("persona").onchange = (ev) => {
    e.persona = (ev.target as HTMLSelectElement).value; merken(); formularZeigen(); karteLaden(); void abfragen();
  };
  for (const [name, q] of [["qArchiv", "archiv"], ["qFrisch", "frisch"]] as const)
    k<HTMLInputElement>(name).onchange = () => { e.quelle = q; merken(); formularZeigen(); karteLaden(); void abfragen(); };
  for (const name of ["minuten", "startwert", "port"] as const)
    k<HTMLInputElement>(name).onchange = (ev) => {
      const v = Math.floor(Number((ev.target as HTMLInputElement).value));
      if (Number.isFinite(v)) e[name] = v;
      merken();
    };
  for (const name of ["bisGeschafft", "sichtbar", "nurPruefen"] as const)
    k<HTMLInputElement>(name).onchange = (ev) => { e[name] = (ev.target as HTMLInputElement).checked; merken(); };
  k<HTMLInputElement>("einblendung").onchange = (ev) => einblendungSetzen((ev.target as HTMLInputElement).checked);
  k("zu").onclick = () => oeffnen(false);

  function meldung(name: string, t: string, fehler = false): void {
    const m = k(name); m.textContent = t; m.classList.toggle("fehler", fehler);
  }

  async function senden(pfad: string, koerper: unknown): Promise<Record<string, unknown>> {
    const r = await fetch(pfad, { method: "POST", headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify(koerper) });
    const j = await r.json() as Record<string, unknown>;
    if (!r.ok) throw new Error(String(j["fehler"] ?? `HTTP ${r.status}`));
    return j;
  }

  k("start").onclick = async () => {
    if (e.quelle === "frisch" && !confirm(`Frisch anfangen: ${level()}-archiv-${e.persona}-frisch.json `
      + `wird neu geschrieben (ein früherer Frisch-Lauf geht verloren). Das gewachsene Archiv bleibt. Weiter?`)) return;
    meldung("meldung", "starte …");
    try {
      const j = await senden("/__debug/lerner/start", { ...e, level: level(), port: e.port ?? letzterStand?.portVor });
      meldung("meldung", `Gestartet, pid ${String(j["pid"])} - ${String(j["datei"])}`);
    } catch (f) { meldung("meldung", (f as Error).message, true); }
    void abfragen();
  };
  k("stopp").onclick = async () => {
    try {
      const j = await senden("/__debug/lerner/stop", { level: level(), persona: e.persona, quelle: e.quelle });
      meldung("meldung", String(j["meldung"] ?? "angehalten"));
    } catch (f) { meldung("meldung", (f as Error).message, true); }
    void abfragen();
  };

  // ------------------------------------------------------------ Karte --

  let karteQuelle = "";
  function karteLaden(): void {
    // Laeuft ein eigener Lerner, zeigt die Karte SEIN Level und Archiv.
    const l = letzterStand?.prozess?.laeuft ? letzterStand.prozess.einstellungen : null;
    // Jeder Wert einzeln maskiert: Sie kommen aus Auswahlfeldern und vom Server.
    const q = [["level", l?.level ?? level()], ["persona", l?.persona ?? e.persona], ["quelle", l?.quelle ?? e.quelle]]
      .map(([n, w]) => `${n}=${encodeURIComponent(String(w))}`).join("&");
    if (q === karteQuelle) return;
    karteQuelle = q;
    k<HTMLIFrameElement>("karte").src = `/__debug/lernkarte/?${q}&eingebettet=1`;
  }
  let wahl: { x: number; zelle: string | null } | null = null;
  window.addEventListener("message", (ev) => {
    if (ev.origin !== location.origin) return;
    const d = ev.data as { lernkarte?: string; x?: number; zelle?: string | null; code?: string; wiederholt?: boolean };
    if (d?.lernkarte === "taste" && typeof d.code === "string") { eigeneTaste(d.code, !!d.wiederholt); return; }
    if (d?.lernkarte !== "wahl" || typeof d.x !== "number") return;
    wahl = { x: d.x, zelle: d.zelle ?? null };
    text("wahl", `Stelle: x ${zahl(wahl.x)}${wahl.zelle ? ` · Zelle ${wahl.zelle}` : " (nächste Zelle)"}`);
  });

  // ------------------------------------------------------------ Stand --

  let abgefragt = 0;
  /** Die Ausgabe bleibt unten (neueste Zeile sichtbar), bis jemand hochscrollt. */
  let ausgabeUnten = true;
  k("ausgabe").addEventListener("scroll", () => {
    const pre = k("ausgabe");
    ausgabeUnten = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 4;
  });
  async function abfragen(): Promise<void> {
    if (!offen()) return;
    try {
      const r = await fetch(`/__debug/lerner/stand?level=${level()}&persona=${e.persona}&quelle=${e.quelle}`, { cache: "no-store" });
      const s = await r.json() as Stand;
      if (!r.ok) throw new Error(String((s as unknown as { fehler: string }).fehler));
      letzterStand = s; abgefragt = Date.now();
      standZeigen();
      karteLaden();
    } catch (f) {
      meldung("meldung", `Keine Verbindung zur Debug-Schnittstelle: ${(f as Error).message}`, true);
    }
  }
  setInterval(() => { void abfragen(); }, ALLE_MS);
  // Das Alter zaehlt jede Sekunde weiter - auch wenn sich nichts aendert, soll man die Zeit sehen.
  setInterval(() => { if (offen() && letzterStand) alterZeigen(); }, 1000);

  function alterZeigen(): void {
    const s = letzterStand!;
    const a = s.archiv;
    const seitAbfrage = (Date.now() - abgefragt) / 1000;
    const alter = (a.alterS ?? 0) + seitAbfrage;
    const eigen = s.prozess?.laeuft ?? false;
    text("alter", a.vorhanden ? `Stand vor ${dauer(alter)}` : "Noch kein Archiv");
    text("datei", a.datei);
    const w = k("warnung");
    let warn = "";
    const letzteAusgabe = s.ausgabe.at(-1);
    if (eigen && alter > STEHT_S)
      warn = `Seit ${dauer(alter)} keine Änderung am Archiv, obwohl der Lerner läuft. Hängt er? `
        + (letzteAusgabe ? `Letzte Ausgabe: ${letzteAusgabe}` : "Noch keine Ausgabe.");
    else if (!eigen && !s.fremd && a.laeuft && alter > STEHT_S)
      warn = `Das Archiv sagt „läuft", aber seit ${dauer(alter)} schreibt niemand - `
        + `ein abgebrochener Lauf? Beim nächsten Start wird es wieder sauber.`;
    w.textContent = warn; w.classList.toggle("an", !!warn);
  }

  function standZeigen(): void {
    const s = letzterStand!;
    const a = s.archiv;
    const p = s.prozess;
    const marke = k("marke");
    if (p?.laeuft) { marke.textContent = p.halt ? "hält an …" : "läuft"; marke.className = "marke an"; }
    else if (s.fremd) { marke.textContent = "läuft (Terminal)"; marke.className = "marke warn"; }
    else { marke.textContent = "steht"; marke.className = "marke"; }
    text("kopfText", p?.laeuft ? `pid ${p.pid} · Level ${p.einstellungen.level} · ${p.einstellungen.persona} · ${p.einstellungen.quelle}`
      + ` · ${p.einstellungen.arbeiter} Arbeiter ab Port ${p.einstellungen.port}`
      : s.fremd ? `Ein Lerner aus dem Terminal schreibt dieses Archiv${s.fremd.pid ? ` (pid ${s.fremd.pid})` : ""}.`
      : "");
    (k("start") as HTMLButtonElement).disabled = !!p?.laeuft || !!s.fremd;
    (k("stopp") as HTMLButtonElement).disabled = !(p?.laeuft || s.fremd);
    k("stopp").textContent = s.fremd && !p?.laeuft ? "Terminal-Lerner anhalten" : "Anhalten";

    const b = a.bestwert;
    text("best", b ? zahl(b.x, 2) : "–");
    text("bestText", b ? `Bestwert · Zelle ${b.zelle} · ${b.ende === "ziel" ? "Ziel" : `${ART[b.ende] ?? b.ende}`
      + `${b.grund ? `: ${GRUND[b.grund] ?? b.grund}` : ""}`}` : "");
    text("tor", a.ziel ? `ja - ${tausend(a.ziel.bilder)} Bilder` : a.vorhanden ? "nein" : "–");
    const gef = a.ziel?.gefuellt ?? b?.gefuellt ?? null;
    const tor = a.torBraucht ?? 26, gold = a.pokalGold ?? 90;
    text("pokal", gef === null ? "–" : `${gef} / ${tor} fürs Tor`
      + (a.ziel?.getreten != null ? ` · ${a.ziel.getreten} / ${a.torBaelle ?? 5} Bälle` : ""));
    const sm = a.sammeln;
    k("sammelKachel").hidden = !sm?.meiste;
    if (sm?.meiste) text("sammeln", `${sm.meiste.getreten} / ${sm.baelleGesamt}`
      // Ohne jeBall ist es ein aelteres Archiv: Es weiss nur, wie viele, nicht welche.
      + (sm.jeBall ? ` · lückenlos bis ${zahl(sm.ohneVerlustBis?.x ?? 0, 0)}` : "")
      + (sm.zielFehlt ? ` · Zielweg ohne ${sm.zielFehlt.map((b) => b.replace(".", ",")).join(" / ") || "nichts: Platin!"}` : ""));
    const balken = k("pokalBalken");
    balken.style.width = `${Math.min(100, ((gef ?? 0) / gold) * 100)}%`;
    balken.classList.toggle("voll", (gef ?? 0) >= tor);
    k("pokalMarke").style.left = `${(tor / gold) * 100}%`;
    k("pokalMarke").title = `Tor öffnet bei ${tor}; Balken bis Gold (${gold})`;
    text("versuche", a.versuche === undefined ? "–" : tausend(a.versuche)
      + (a.sitzung?.versuche ? ` (+${tausend(a.sitzung.versuche)} in Sitzung ${a.sitzung.nr})` : ""));
    text("zellen", a.zellen === undefined ? "–" : tausend(a.zellen));
    text("prozess", p ? (p.laeuft
      ? `läuft seit ${dauer((s.jetzt - p.beginn) / 1000)}${a.sitzung ? ` · Sitzung ${a.sitzung.nr}` : ""}`
        + (a.stichproben ? ` · Stichproben ${a.stichproben.gut} gut / ${a.stichproben.schlecht} rot` : "")
      : `zuletzt: beendet ${p.ende ? `mit Code ${p.ende.code}${p.hart ? " (hart)" : ""}` : ""}`) : "");

    const arb = a.arbeiter ?? [];
    const tafel = k("arbeiterTafel");
    if (!arb.length) tafel.textContent = p?.laeuft ? "Noch keiner eingetragen - startet oder prüft nach (siehe Ausgabe)."
      : "Keiner.";
    else {
      tafel.innerHTML = "";
      const t = document.createElement("table");
      t.innerHTML = `<tr class="leise"><td>Port</td><td>Zelle</td><td class="r">an ihr seit</td><td class="r">Versuche</td></tr>`;
      for (const x of arb) {
        const seit = (s.jetzt - Date.parse(x.seit)) / 1000;
        const tr = t.insertRow();
        for (const [inhalt, rechts] of [[String(x.port), false], [x.zelle, false],
          [`${seit > 90 ? "⚠ " : ""}${dauer(seit)}`, true], [tausend(x.versuche ?? 0), true]] as const) {
          const td = tr.insertCell(); td.textContent = inhalt; if (rechts) td.className = "r";
          if (seit > 90) td.classList.add("steht");
        }
      }
      tafel.append(t);
    }

    const ev = a.ereignisse ?? [];
    const et = k("ereignisse");
    if (!ev.length) et.textContent = "keine";
    else {
      et.innerHTML = "";
      const t = document.createElement("table");
      t.innerHTML = `<tr class="leise"><td class="r">Versuch</td><td>Art</td><td>Grund</td><td class="r">x</td></tr>`;
      for (const x of ev.slice(0, 10)) {
        const tr = t.insertRow();
        for (const [inhalt, rechts] of [[String(x.versuch ?? "–"), true], [ART[x.art] ?? x.art, false],
          [GRUND[x.grund] ?? x.grund, false], [zahl(x.x), true]] as const) {
          const td = tr.insertCell(); td.textContent = inhalt; if (rechts) td.className = "r";
        }
      }
      et.append(t);
    }
    const pre = k("ausgabe");
    pre.textContent = s.ausgabe.length ? s.ausgabe.slice(-40).join("\n")
      : (s.fremd ? "Der Lerner läuft in einem Terminal - seine Ausgabe steht dort." : "–");
    if (ausgabeUnten) pre.scrollTop = pre.scrollHeight;

    const sz = szene();
    k("aufnahme").textContent = sz?.mitschnittLaeuft() ? "Aufnahme beenden" : "Aufnahme starten";
    (k("aufnahmeAnsehen") as HTMLButtonElement).disabled = !sz?.mitschnittHolen();
    formularZeigen();
    alterZeigen();
  }

  // ------------------------------------------------------ Im Spiel --

  /**
   * EIN BOT SPIELT IM SICHTBAREN SPIEL. Das Menue geht zu (man will das
   * Spiel sehen), oben erscheint die Plakette mit Tempo und Stopp. Am Ende
   * bekommt der Mensch die Tastatur zurueck: botFolge gibt die Tasten frei
   * und weckt die Schleife, hier werden Phasers Tasten zurueckgesetzt.
   */
  async function botSpielen(titel: string, lauf: (halt: () => boolean, tempo: () => number) => Promise<FolgeErgebnis>,
                            warnung = ""): Promise<FolgeErgebnis | null> {
    if (botLauf) return null;
    await levelAufmachen();
    const s = szene();
    if (!s) return null;
    botLauf = { halt: false };
    const meinLauf = botLauf;
    oeffnen(false);
    fokusZumSpiel();
    plakette(titel, warnung);
    let ergebnis: FolgeErgebnis | null = null;
    try {
      ergebnis = await lauf(() => meinLauf.halt, () => e.tempo);
      return ergebnis;
    } catch (f) {
      meldung("ansehenMeldung", `Fehler: ${(f as Error).message}`, true);
      return null;
    } finally {
      botLauf = null;
      phaserTastenLoesen();
      const ende = ergebnis ? { geschafft: "geschafft", gestorben: "gestorben", fertig: "am Ziel des Weges",
        abgebrochen: "angehalten" }[ergebnis.ende] : "Fehler";
      ansehenErgebnis = ergebnis;
      bot.innerHTML = "";
      bot.append(Object.assign(document.createElement("span"),
        { textContent: `Bot fertig: ${ende}${ergebnis ? ` bei x ${zahl(ergebnis.x)}` : ""} · die Tastatur gehört wieder dir` }));
      setTimeout(() => { if (!botLauf) bot.hidden = true; }, 4000);
    }
  }
  let ansehenErgebnis: FolgeErgebnis | null = null;
  // Fuer Werkzeuge (CDP): was der letzte Lauf im Spiel ergab.
  (globalThis as unknown as { debugMenue: object }).debugMenue = {
    ergebnis: () => ansehenErgebnis, laeuft: () => !!botLauf, oeffnen,
  };

  function plakette(titel: string, warnung: string): void {
    bot.hidden = false;
    bot.innerHTML = `<span class="punkt"></span><span data-b="titel"></span>`;
    bot.querySelector("[data-b=titel]")!.textContent = `Bot spielt · ${titel}${warnung ? ` · ⚠ ${warnung}` : ""}`;
    for (const t of TEMPI) {
      const b = document.createElement("button");
      b.textContent = `${zahl(t)}×`;
      b.classList.toggle("an", t === e.tempo);
      b.onclick = () => {
        e.tempo = t; merken();
        bot.querySelectorAll("button[data-t]").forEach((x) => x.classList.toggle("an", x === b));
      };
      b.dataset["t"] = String(t);
      bot.append(b);
    }
    const stopp = document.createElement("button");
    stopp.className = "stopp"; stopp.textContent = "Stopp (Esc)";
    stopp.onclick = () => { if (botLauf) botLauf.halt = true; };
    bot.append(stopp);
  }

  async function wegAnsehen(art: "best" | "neueste" | "zelle"): Promise<void> {
    meldung("ansehenMeldung", "");
    const p = letzterStand?.prozess;
    if (p?.laeuft && p.einstellungen.level !== level()) {
      meldung("ansehenMeldung", `Der Lerner übt gerade Level „${p.einstellungen.level}", im Spiel läuft „${level()}".`, true); return;
    }
    let q = `level=${level()}&persona=${e.persona}&quelle=${e.quelle}&art=${art}`;
    if (art === "zelle") {
      if (!wahl) { meldung("ansehenMeldung", "Erst im Streifen oben eine Stelle anklicken.", true); return; }
      q += wahl.zelle ? `&zelle=${encodeURIComponent(wahl.zelle)}` : `&x=${wahl.x}`;
    }
    const r = await fetch(`/__debug/lerner/weg?${q}`, { cache: "no-store" });
    const w = await r.json() as Weg & { fehler?: string };
    if (!r.ok) { meldung("ansehenMeldung", w.fehler ?? `HTTP ${r.status}`, true); return; }
    const warnung = w.levelPruefsumme === szene()?.levelSumme ? ""
      : "Leveldaten seit dem Archiv geändert - der Weg kann woanders landen";
    // "Lauf ab hier": bis 3 s vor der Stelle vorspulen, dann zusehen - und danach selbst weiterspielen.
    const echtzeitAb = art === "zelle" ? Math.max(0, w.bilder - VORLAUF_ZUSEHEN) : 0;
    await botSpielen(w.was, (halt, tempo) => szene()!.botFolge(w.startKachel, w.folge, {
      startwert: w.startwert, persona: w.persona, verwundbar: true, abbrechenBeiTod: true,
      echtzeit: true, tempo, echtzeitAb, halt }), warnung);
  }
  k("bestlauf").onclick = () => void wegAnsehen("best");
  k("neueste").onclick = () => void wegAnsehen("neueste");
  k("abHier").onclick = () => void wegAnsehen("zelle");

  k("aufnahme").onclick = async () => {
    await levelAufmachen();
    const s = szene();
    if (!s) return;
    // Die Aufnahme startet mit einem Neustart; das Menue geht zu, damit die Tasten dem Spiel gehoeren.
    if (s.mitschnittLaeuft()) { s.mitschnittBeenden(false); meldung("ansehenMeldung", "Aufnahme beendet."); }
    else { s.mitschnittStarten(); oeffnen(false); }
    if (letzterStand) standZeigen();
  };
  k("aufnahmeAnsehen").onclick = () => {
    const d = szene()?.mitschnittHolen();
    if (!d) return;
    void botSpielen("Mitschnitt", (halt, tempo) => szene()!.mitschnittAbspielen(d, { echtzeit: true, tempo, halt }));
  };

  formularZeigen();
}
