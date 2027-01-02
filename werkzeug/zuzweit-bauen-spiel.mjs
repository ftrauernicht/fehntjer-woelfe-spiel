/**
 * TEIL 4 VON levelmarkt-pruefen.mjs: ZU ZWEIT BAUEN UEBER DEN TREFF (ADR 0102), zwei Geraete.
 *
 * Zwei kopflose Chrome (Ports PORT+4 und PORT+5) mit je eigenem Profil, ein Treff und ein Dienst
 * in diesem Prozess, der echte Pruef-Arbeiter. Gastgeber A haelt den Entwurf, Gast B baut mit:
 *
 *   a. A oeffnet am Entwurf "Zu zweit"; B tippt unter "Mitbauen" die drei Bilder ein und sieht den Bau.
 *   b. Beide bauen gleichzeitig; jeder sieht den Zeiger des anderen mit Namen, beide zeigen denselben
 *      Bau (gleiche Pruefsumme). Rueckgaengig nimmt nur das Eigene.
 *   c. B fragt "Ab hier", A sagt Ja: Beide beginnen an derselben Fahne, der Lauf zaehlt nicht. Dann
 *      fragt A "Von vorn", B sagt Ja: Beide spielen online zu zweit, ohne Bot, bis ins Ziel. Der
 *      Lauf haengt an As Entwurf; B hat zugesagt, dass sein Name mit in den Markt darf.
 *   d. A reicht ein, der Pruefer spielt den Lauf bitgleich nach, im Markt stehen beide Namen, beide
 *      sehen das Level unter "Meine".
 *   e. Ein Level allein, zu zweit gebaut: B geht, A baut allein weiter; neuer Raum, B kommt wieder.
 *      Jeder probiert allein. Bei B haben die Eltern das Teilen aus: Nur As Name steht dabei, B
 *      erfaehrt es mit einem Satz.
 *
 * Namen im Treff (ADR 0103, Nachtrag), wenn das Vite einen Schluessel hat (`signieren`): B hat einen
 * gueltig signierten Namen vom Betreiber („Käpt'n Fehn“), A einen gefaelschten. A zeigt B ueberall unter
 * diesem Namen (Schild oben, Zeiger, ueber dem Wolf) und legt ihn mit der Zusage am Entwurf ab; die Saetze
 * zum Markt nennen ihn („Im Markt stehen dann beide Namen …“, „Ihr steht beide dabei …“). B zeigt A mit
 * dem Namen aus der Wortliste.
 *
 * Namen vom Betreiber im Markt (ADR 0099, Nachtrag): Der Dienst liest sie aus dem Leitstand, nicht vom
 * Geraet. Hier hat A dort „Deichgraf“, B „Käpt'n Fehn“ - im Markt stehen beide so.
 *
 * Fotos (mit --fotos) von beiden Geraeten in 1280 x 800 und 844 x 390.
 */
import { generateKeyPairSync } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";
import { arbeiterStarten } from "../server/pruefer/arbeiter.mjs";
import { treffStarten } from "../treff/treff.mjs";
import { entwurfMachen, entwurfText } from "../src/logik/entwurf.ts";
import { bauplanPruefsumme } from "../src/logik/bauplan.ts";
import { schluessel } from "../src/logik/profile.ts";

const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;

/** Ein Geraet: ein Chrome, die Hilfen zum Tippen, Warten und Fotografieren. */
async function geraet({ port, url, name, fotos, pruefe }) {
  const browser = await messChrome({ port, level: null, url });
  const { werten, ws } = browser;
  let nr = 5e6;
  const warten = new Map();
  ws.addEventListener("message", (e) => { const n = JSON.parse(e.data); if (warten.has(n.id)) { warten.get(n.id)(n.result); warten.delete(n.id); } });
  const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; warten.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const g = { name, browser, werten, cdp, breite: 1280, hoehe: 800 };
  g.groesse = async (b, h) => { g.breite = b; g.hoehe = h; await cdp("Emulation.setDeviceMetricsOverride", { width: b, height: h, deviceScaleFactor: 1, mobile: b < 1000 }); await schlaf(500); };
  g.wert = (ausdruck) => werten(`(() => { const g = messhaken, m = g.scene.getScene("menue"), k = g.scene.getScene("levelmarkt"),
    s = g.scene.getScene("probe"), l = g.scene.getScene("levelmaker"); return ${ausdruck}; })()`);
  g.bis = async (ausdruck, frist = 20000) => {
    const ab = Date.now();
    while (Date.now() - ab < frist) {
      try { if (await g.wert(`!!(${ausdruck})`)) return true; } catch { /* Szene wechselt */ }
      await schlaf(120);
    }
    return false;
  };
  g.mod = (rumpf) => werten(`(async () => { const pa = await ${MODUL("profil-ablage")}, ab = await ${MODUL("abgleich-ablage")},
    ei = await ${MODUL("einstellungen")}, lm = await ${MODUL("levelmarkt-ablage")}, la = await ${MODUL("levelmaker-ablage")},
    zb = await ${MODUL("zusammen-bauen")}.catch(() => null), lt = await ${MODUL("levelmaker-tuer")}; ${rumpf} })()`);
  g.knoepfe = (key) => werten(`messhaken.scene.getScene(${jsWert(key)}).knoepfe.map((k) => k.name)`);
  /** Maus an diese Stelle (Spielpixel der Szene), druecken, loslassen. */
  g.maus = async (x, y, nurBewegen = false) => {
    const p = await werten(`(() => { const r = messhaken.canvas.getBoundingClientRect();
      return { x: r.left + ${x} * r.width / messhaken.scale.width, y: r.top + ${y} * r.height / messhaken.scale.height }; })()`);
    for (const type of nurBewegen ? ["mouseMoved"] : ["mouseMoved", "mousePressed", "mouseReleased"]) {
      await cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: nurBewegen ? "none" : "left", clickCount: 1 }); await schlaf(50);
    }
  };
  g.klick = async (key, knopf) => {
    // Die Kamera der Szene zaehlt mit: Markt und Menue halten die Buehne auf breiten Bildschirmen mittig (buehne.ts).
    const k = await werten(`(() => { const s = messhaken.scene.getScene(${jsWert(key)}), c = s.cameras.main,
      k = s.knoepfe.find((k) => k.name === ${jsWert(knopf)});
      return k ? { x: c.x + (k.x - c.worldView.x) * c.zoom, y: c.y + (k.y - c.worldView.y) * c.zoom } : null; })()`);
    if (!k) { pruefe(false, `${name}: Knopf „${knopf}“ in ${key} fehlt (${await g.knoepfe(key).catch(() => "?")})`); return false; }
    await g.maus(k.x, k.y);
    await schlaf(250);
    return true;
  };
  /** Im Levelmaker an eine Stelle des Levels tippen (Kacheln, Zeilen). */
  g.tippen = async (x, zeile) => {
    await g.hinsehen(x);
    const p = await werten(`messhaken.scene.getScene("levelmaker").weltPunkt(${x}, ${zeile})`);
    await g.maus(p.x, p.y);
    await schlaf(200);
  };
  /** Die Ansicht so schieben, dass die Stelle x (Kacheln) mitten im Bild steht, wenn sie es nicht schon ist. */
  g.hinsehen = async (x) => {
    const p = await werten(`messhaken.scene.getScene("levelmaker").weltPunkt(${x}, 12)`);
    if (p.x < 120 || p.x > 1160) { await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${x * 48})`); await schlaf(100); }
  };
  g.zeigen = async (x, zeile) => {
    await g.hinsehen(x);
    const p = await werten(`messhaken.scene.getScene("levelmaker").weltPunkt(${x}, ${zeile})`);
    await g.maus(p.x, p.y, true);
  };
  g.foto = async (titel) => {
    if (!fotos) return;
    await schlaf(600);
    const b = await cdp("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(fotos, `zuzweit-${titel}-${name}-${g.breite}x${g.hoehe}.png`), Buffer.from(b.data, "base64"));
  };
  /**
   * Nur mit Fotos: dasselbe Bild noch einmal in 1280 x 800 (das Geraet laeuft sonst in 844 x 390), danach zurueck.
   * `breit` und `schmal`: worauf nach dem Umstellen zu warten ist.
   */
  g.fotoAuch1280 = async (titel, breit = "true", schmal = "true") => {
    if (!fotos) return;
    const alt = [g.breite, g.hoehe];
    await g.groesse(1280, 800); await g.bis(breit, 5000);
    await g.foto(titel);
    await g.groesse(...alt); await g.bis(schmal, 5000);
  };
  g.neuLaden = async () => {
    await werten(`void (globalThis.alteSeite = true)`);
    await cdp("Page.navigate", { url });
    for (let i = 0; i < 200; i++) {
      await schlaf(150);
      try { if (await werten(`!globalThis.alteSeite && !!globalThis.messhaken && !!globalThis.fernhaken && messhaken.scene.isActive("menue")`)) return; } catch { /* wechselt */ }
    }
    throw new Error(`${name}: Spiel kam nach dem Neuladen nicht hoch`);
  };
  /** Was der Levelmaker gerade zeigt: Seite, Bau (Pruefsumme), zu zweit, Zeiger des anderen, letzter Hinweis. */
  g.lm = () => g.mod(`const s = messhaken.scene.getScene("levelmaker"), z = zb?.zusammen(), lmm = await import("/logik/levelmaker.ts"),
    bp = await import("/logik/bauplan.ts");
    const teile = s?.teile;
    return s ? { aktiv: s.sys.isActive(), seite: s.seite, summe: s.bau && teile ? bp.bauplanPruefsumme(lmm.bauZuBauplan(s.bau, teile)) : null,
      dinge: s.bau?.dinge?.length ?? null, baelle: s.bau?.baelle?.length ?? null, hinweis: s.letzterHinweis, entwurf: s.entwurfId,
      zusammen: z ? { rolle: z.rolle, da: z.partnerDa, code: z.raumCode, partner: z.partnerName, frage: z.frage?.von ?? null,
        zeiger: z.zeiger ? { x: z.zeiger.x, z: z.zeiger.z, w: z.zeiger.w } : null } : null,
      zeigerZu: s.zeigerDinge?.[1]?.visible ? s.zeigerDinge[1].text : null } : null;`);
  g.schliessen = () => browser.schliessen();
  return g;
}

export async function zuzweitImSpiel({ PORT, DIENST_PORT, TREFF_PORT, FOTOS, SPIEL_URL, ZZ_PLAN, PLAN, FOLGE, pruefe, signieren = null }) {
  console.log(`\n4. Zu zweit bauen im Spiel (Treff auf ${TREFF_PORT}, zwei Geraete)`);
  if (FOTOS) mkdirSync(FOTOS, { recursive: true });
  const db = await pglite();
  // Derselbe Port wie in Teil 3 (dorthin reicht Vite /api weiter); Teil 3 hat seinen Dienst schon geschlossen.
  // Die zwei Tabellen des Leitstands, die der Abgleich liest, mit je einem Namen fuer A und B (ids kommen unten).
  // Ohne Zeile in profil_stand stellt der Abgleich den Geraeten nichts zu: Ihr Teil "betreiber" bleibt, wie er ist.
  for (const sql of ["CREATE SCHEMA leitstand",
    "CREATE TABLE leitstand.aenderung (nr bigserial PRIMARY KEY, profil text NOT NULL, art text NOT NULL, inhalt jsonb NOT NULL, signatur text, zeit bigint NOT NULL, aktiv boolean NOT NULL DEFAULT true)",
    "CREATE TABLE leitstand.profil_stand (profil text PRIMARY KEY, nr bigint NOT NULL, geaendert bigint NOT NULL, zugestellt_nr bigint, zugestellt_zeit bigint)"]) await db.abfrage(sql);
  const dienst = await dienstStarten({ port: DIENST_PORT, datenbank: db, markt: true, grenzen: { jeMinute: 10_000 } });
  const treff = await treffStarten({ port: TREFF_PORT });
  const protokoll = [];
  let arbeiter = null, A = null, B = null;
  try {
    // Den Treff nennt der Pruefhaken (fernhaken.treff): Dasselbe Vite dient so Teil 3 und diesem Teil.
    A = await geraet({ port: PORT + 4, url: SPIEL_URL, name: "A", fotos: FOTOS, pruefe });
    B = await geraet({ port: PORT + 5, url: SPIEL_URL, name: "B", fotos: FOTOS, pruefe });
    const ids = {};
    for (const [g, n, z] of [[A, "Flinker Wolf", 7], [B, "Kluge Möwe", 3]]) {
      await g.werten(`localStorage.clear()`);
      await g.neuLaden();
      ids[g.name] = await g.mod(`const p = pa.profilAnlegen({ name: ${jsWert(n)}, zahl: ${z} }); la.elternFreigeben(true); ei.einstellen({ online: true });
        localStorage.setItem("fehntjer-woelfe:einwilligung", JSON.stringify({ fassung: 1, zeit: Date.now() }));
        await ab.abgleichBald(p.id); return p.id;`);
      await g.werten(`fernhaken.treff(${jsWert(`ws://127.0.0.1:${TREFF_PORT}`)})`);
    }
    pruefe(!!ids.A && !!ids.B && ids.A !== ids.B, "zwei Geraete, jedes mit eigenem Profil und Online an");
    for (const [id, text] of [[ids.A, "Deichgraf"], [ids.B, "Käpt'n Fehn"]])
      await db.abfrage("INSERT INTO leitstand.aenderung (profil, art, inhalt, zeit) VALUES ($1, 'name', $2, 1)", [id, JSON.stringify({ text, seit: 1, schluessel: 1 })]);
    // Namen im Treff (ADR 0103, Nachtrag): B gueltig signiert, A mit einem fremden Schluessel (gefaelscht).
    const NAME_B = signieren ? "Käpt'n Fehn" : "Kluge Möwe 3";
    if (signieren) {
      const fremd = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey;
      const teil = (name) => JSON.stringify({ version: 1, nr: 1, geaendert: 1, punkte: 0, name, level: { erfolge: {}, zusammen: {} },
        frei: { saison: [], zusammen: [], levelmaker: false } });
      for (const [g, name] of [[A, signieren("Sturmwolf", 1_767_225_600_000, 1, fremd)], [B, signieren(NAME_B, 1_767_225_600_000)]]) {
        await g.werten(`localStorage.setItem(${jsWert(schluessel(ids[g.name], "betreiber"))}, ${jsWert(teil(name))})`);
        await g.neuLaden();
        await g.werten(`fernhaken.treff(${jsWert(`ws://127.0.0.1:${TREFF_PORT}`)})`);
      }
      const eigen = (g) => g.mod(`const ba = await ${MODUL("betreiber-ablage")}; await ba.namenPruefen(); return ba.profilName(pa.aktiv());`);
      const [eA, eB] = [await eigen(A), await eigen(B)];
      pruefe(eA === "Flinker Wolf 7" && eB === NAME_B, `auf dem eigenen Geraet: A heisst „${eA}“ (gefaelscht: Wortliste), B „${eB}“ (gueltig)`);
    }
    await A.groesse(1280, 800);
    await B.groesse(844, 390);

    // --- 4a. A oeffnet einen Raum am Entwurf, B baut mit -------------------------------
    const entA = entwurfMachen("zz000001", ids.A, Date.now(), true, ZZ_PLAN);
    await A.werten(`localStorage.setItem("fehntjer-woelfe:entwurf:zz000001", ${jsWert(entwurfText(entA))})`);
    await A.mod(`await lt.levelmakerOeffnen(messhaken.scene.getScenes(true)[0], { zurueck: { entwurf: "zz000001", sicht: 0 } });`);
    pruefe(await A.bis(`l?.sys.isActive() && l.seite === "bau" && l.knoepfe.some((x) => x.name === "zuzweit")`, 60000), "A: am eigenen Entwurf steht „Zu zweit“");
    await A.foto("1-bau-allein");
    // Die obere Leiste mit „Zu zweit bauen“, „Von vorn“ und „Ab hier“: nichts ueberlappt, auch nicht der Name (Nachtrag zu ADR 0094).
    const leiste = (g) => g.wert(`(() => { const k = l.knoepfe.filter((x) => x.y < 64).map((x) => [x.name, x.x - x.b / 2, x.x + x.b / 2]).sort((a, b) => a[1] - b[1]);
      const n = l.ui.list.find((o) => o.type === "Text" && o.x === 170 && o.y === 34), B = l.scale.width;
      return { B, k: k.map((x) => x.join(" ")).join(", "), rechts: Math.round(n.x + n.displayWidth), frei: k.every((x, i) => i === 0 || x[1] >= k[i - 1][2])
        && k.at(-1)[2] <= B && n.x + n.displayWidth <= B - 785 && ["von-vorn", "ab-hier"].every((w) => k.some((x) => x[0] === w)) }; })()`);
    let lz = await leiste(A);
    pruefe(lz.frei && lz.k.includes("zuzweit"), `A, 1280 x 800: Leiste mit „Zu zweit bauen“ ohne Ueberlappung (Name bis ${lz.rechts}; ${lz.k})`);
    await A.groesse(844, 390);
    await A.bis(`l.seite === "bau" && l.knoepfe.some((x) => x.name === "ab-hier" && x.x > 1400)`);
    lz = await leiste(A);
    pruefe(lz.frei && lz.k.includes("zuzweit"), `A, 844 x 390: Leiste mit „Zu zweit bauen“ ohne Ueberlappung (Breite ${lz.B}, Name bis ${lz.rechts}; ${lz.k})`);
    await A.foto("1-bau-allein");
    await A.groesse(1280, 800);
    await A.bis(`l.seite === "bau" && l.knoepfe.some((x) => x.name === "ab-hier" && x.x < 1200)`);
    await A.klick("levelmaker", "zuzweit");
    pruefe(await A.bis(`l.seite === "bau"`) && await A.bis(`(l.knoepfe.some((x) => x.name === "zz-allein"))`), "A: Der Raum ist offen, die drei Bilder stehen da");
    let a = await A.lm();
    const code = a?.zusammen?.code;
    pruefe(Array.isArray(code) && code.length === 3 && a.zusammen.rolle === "halter", `A haelt den Entwurf, Raum ${code?.join(" ")}`);
    await A.foto("2-raum");
    const join = async () => {
      await B.mod(`await lt.levelmakerOeffnen(messhaken.scene.getScenes(true)[0]);`);
      await B.bis(`l?.sys.isActive() && l.seite === "liste"`, 60000);
      await B.klick("levelmaker", "mitbauen");
      if (!(await B.bis(`l.seite === "mitbauen"`))) return false;
      await B.foto("3-mitbauen");
      const c = (await A.lm())?.zusammen?.code ?? [];
      for (const z of c) await B.klick("levelmaker", `raum-${z}`);
      return B.bis(`l.seite === "bau" && !!l.bau`, 20000);
    };
    pruefe(await join(), "B: „Mitbauen“, drei Bilder getippt - und das Level von A ist da");
    pruefe(await A.bis(`!l.knoepfe.some((x) => x.name === "zz-allein")`), "A: Der andere ist da, die Bilder gehen weg");
    a = await A.lm(); let b = await B.lm();
    pruefe(a.summe === b.summe && b.zusammen?.rolle === "gast" && b.entwurf === null && a.zusammen?.partner === NAME_B && b.zusammen?.partner === "Flinker Wolf 7",
      `beide zeigen denselben Bau (${a.summe}); B ohne eigenen Entwurf; jeder kennt den Namen des anderen (A: ${a.zusammen?.partner}, B: ${b.zusammen?.partner})`);
    if (signieren) {
      const schild = (g) => g.wert(`l.ui.list.find((o) => o.name === "zz-partner")?.text ?? null`);
      const [sA, sB] = [await schild(A), await schild(B)];
      pruefe(sA === NAME_B && sB === "Flinker Wolf 7", `Schild oben: A zeigt den Namen vom Betreiber („${sA}“), B fuer die Faelschung die Wortliste („${sB}“)`);
    }

    // --- 4b. Gleichzeitig bauen ---------------------------------------------------------
    await A.klick("levelmaker", "reiter-zier"); await A.klick("levelmaker", "werkzeug-ding");
    await B.klick("levelmaker", "reiter-zier"); await B.klick("levelmaker", "werkzeug-ding");
    const dingeVorher = a.dinge;
    await Promise.all([A.tippen(60, 12), B.tippen(90, 12)]);
    await A.tippen(150, 12);
    await schlaf(800);
    a = await A.lm(); b = await B.lm();
    pruefe(a.dinge === dingeVorher + 3 && a.summe === b.summe, `gleichzeitig getippt: drei Dinge mehr, bei beiden gleich (${a.dinge})`);
    await B.zeigen(120, 11);
    pruefe(await A.bis(`l.zeigerDinge?.[1]?.visible && l.zeigerDinge[1].text.startsWith(${jsWert(NAME_B)})`), `A sieht den Zeiger von B, mit Namen und Werkzeug („${NAME_B} · …“)`);
    a = await A.lm();
    pruefe(a.zusammen.zeiger && Math.abs(a.zusammen.zeiger.x - 120) < 1 && a.zusammen.zeiger.w === "ding", `… an der richtigen Stelle (${a.zusammen.zeiger?.x})`);
    await A.zeigen(80, 11);
    pruefe(await B.bis(`l.zeigerDinge?.[1]?.visible && l.zeigerDinge[1].text.startsWith("Flinker Wolf 7")`), "und B den von A („Flinker Wolf 7 · …“)");
    // Fuer die Fotos schauen beide auf dieselbe Stelle, jeder zeigt neben den anderen.
    if (FOTOS) {
      for (const g of [A, B]) await g.werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${100 * 48})`);
      await B.zeigen(104, 11); await A.zeigen(96, 10);
      await schlaf(400);
    }
    await A.foto("4-zusammen");
    await B.foto("4-zusammen");
    for (const [g, gr] of [[A, "1280 x 800"], [B, "844 x 390"]]) {
      const z = await leiste(g);
      pruefe(z.frei && !z.k.includes("zuzweit"), `${g.name}, ${gr}, zusammen: Leiste und Schild des anderen ohne Ueberlappung (Name bis ${z.rechts}; ${z.k})`);
    }
    await B.fotoAuch1280("4-zusammen", `l.seite === "bau" && l.knoepfe.some((x) => x.name === "ab-hier" && x.x < 1300)`,
      `l.seite === "bau" && l.knoepfe.some((x) => x.name === "ab-hier" && x.x > 1400)`);
    // Rueckgaengig: A nimmt sein letztes Ding zurueck; das von B bleibt.
    await A.klick("levelmaker", "rueckgaengig");
    await schlaf(800);
    a = await A.lm(); b = await B.lm();
    // Dinge rasten ein (60 -> 58): "ungefaehr" genuegt.
    const bei = (liste, x) => liste.some((d) => Math.abs(d - x) < 4);
    const alleDinge = await A.wert(`l.bau.dinge.map((d) => Math.round(d[0]))`);
    pruefe(a.dinge === dingeVorher + 2 && a.summe === b.summe && bei(alleDinge, 90) && !bei(alleDinge, 150),
      `A nimmt zurueck: nur sein eigenes letztes Ding geht, das von B bleibt - bei beiden (${alleDinge}; ${a.summe}/${b.summe}; ${a.hinweis ?? ""})`);
    await B.klick("levelmaker", "rueckgaengig");
    await schlaf(800);
    a = await A.lm(); b = await B.lm();
    const alleDinge2 = await B.wert(`l.bau.dinge.map((d) => Math.round(d[0]))`);
    pruefe(a.summe === b.summe && !bei(alleDinge2, 90) && bei(alleDinge2, 60), `B nimmt zurueck: sein Ding geht, das erste von A bleibt (${alleDinge2}; ${b.hinweis ?? ""})`);
    await B.klick("levelmaker", "wiederholen");
    await schlaf(800);
    a = await A.lm(); b = await B.lm();
    pruefe(a.summe === b.summe && a.dinge === dingeVorher + 2, "B wiederholt: sein Ding ist wieder da");
    pruefe(JSON.parse(await A.werten(`localStorage.getItem("fehntjer-woelfe:entwurf:zz000001")`)).bauplan.level.DINGE.length === a.dinge,
      "As Entwurf ist nach jeder Aenderung gespeichert, auch nach denen von B");

    // --- 4c. Zu zweit probieren --------------------------------------------------------
    // Erst „Ab hier“ (Nachtrag zu ADR 0094): B fragt, A sagt Ja; beide beginnen an derselben Fahne, nichts fuer den Markt.
    await B.werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${50 * 48})`);
    await schlaf(300);
    const abB = await B.wert(`l.abHier()`);
    await B.klick("levelmaker", "ab-hier");
    pruefe(abB > 0 && await A.bis(`l.knoepfe.some((x) => x.name === "zz-ja") && l.ui.list.some((o) => typeof o.text === "string" && o.text.includes("will ab einer Fahne"))`),
      `B fragt „Ab hier“ (Fahne ${abB}): A liest „… will ab einer Fahne zu zweit probieren.“`);
    await A.foto("5a-frage-ab-hier");
    await A.klick("levelmaker", "zz-ja");
    const anFahne = `s?.sys.isActive() && s.fern && s.woelfe.length === 2 && s.probieren?.ab === ${abB} && s.wolf?.body
      && s.woelfe.every((z) => Math.abs(z.wolf.x / 48 - s.level.RETTUNG[${abB}]) < 4)`;
    pruefe(await A.bis(anFahne, 30000) && await B.bis(anFahne, 30000), `A sagt Ja: beide spielen online ab Fahne ${abB}, beide Woelfe dort`);
    pruefe(await A.bis(`s.hinweisText.visible && s.hinweisText.text.includes("Ihr startet an einer Fahne.")`), "im Auftrag: „Ihr startet an einer Fahne. Für den Markt zählt nur „Von vorn“.“");
    await schlaf(800);
    await A.foto("5b-ab-hier"); await B.foto("5b-ab-hier");
    await A.werten(`fernhaken.fragen("auswahl")`); await schlaf(300); await B.werten(`fernhaken.fragen("auswahl")`);
    pruefe(await A.bis(`l?.sys.isActive() && l.seite === "bau" && !!l.bau`, 30000) && await B.bis(`l?.sys.isActive() && l.seite === "bau" && !!l.bau`, 30000)
      && !JSON.parse(await A.werten(`localStorage.getItem("fehntjer-woelfe:entwurf:zz000001")`)).durchgespielt,
      "beide zurueck ins Bauen; am Entwurf haengt kein Lauf");
    // Jetzt „Von vorn“, bis ins Ziel.
    const folge = FOLGE.map(({ t, n }) => ({ t: `${t}|${t}`, n }));
    for (const g of [A, B]) await g.werten(`fernhaken.pruefen(${jsWert({ folge, tempo: 4 })})`);
    await A.klick("levelmaker", "von-vorn");
    pruefe(await B.bis(`l.knoepfe.some((x) => x.name === "zz-ja")`), "A fragt „Von vorn“: B sieht die Frage mit Ja und Nein");
    pruefe((await A.lm()).zusammen.frage === "ich", "A wartet auf die Antwort");
    pruefe(await B.bis(`l.ui.list.some((o) => typeof o.text === "string" && o.text.startsWith("Flinker Wolf 7 will das Level"))`),
      "… und liest „Flinker Wolf 7 will das Level zu zweit probieren.“");
    await B.foto("5-frage");
    await B.fotoAuch1280("5-frage", `l.knoepfe.some((x) => x.name === "ab-hier" && x.x < 1300)`, `l.knoepfe.some((x) => x.name === "ab-hier" && x.x > 1400)`);
    await A.foto("5-frage");
    await B.klick("levelmaker", "zz-ja");
    pruefe(await A.bis(`s?.sys.isActive() && s.fern && s.woelfe.length === 2`, 30000) && await B.bis(`s?.sys.isActive() && s.fern && s.woelfe.length === 2`, 30000),
      "B sagt Ja: beide spielen online zu zweit, zwei Woelfe, kein Bot");
    pruefe(await A.bis(`s.probieren?.ab === 0`) && await B.bis(`s.probieren?.ab === 0`), "… beide vom Start aus");
    await schlaf(1500);
    // Ueber den Woelfen und in der Verbindungsanzeige: derselbe Name wie im Bau.
    const schilder = (g) => g.wert(`s.woelfe.map((z) => z.schild?.text ?? "")`);
    const [wA, wB] = [await schilder(A), await schilder(B)];
    pruefe(wB[0] === "Flinker Wolf 7" && wB[1] === `Du · ${NAME_B}` && wA[0] === "Du · Flinker Wolf 7" && wA[1] === NAME_B,
      `ueber den Woelfen: A sieht ${JSON.stringify(wA)}, B sieht ${JSON.stringify(wB)}`);
    await A.foto("6-probieren"); await B.foto("6-probieren");
    await B.fotoAuch1280("6-probieren");
    const geschafft = await A.bis(`fernhaken.zustand().geschafft`, 240000);
    pruefe(geschafft, "bis ins Ziel (die feste Folge auf beiden Geraeten)");
    await schlaf(1500);
    await A.foto("7-ziel"); await B.foto("7-ziel");
    await B.fotoAuch1280("7-ziel");
    pruefe((await A.wert(`s.ausText.text`)).includes("Jetzt könnt ihr es im Markt zeigen."), "am Ziel: „Jetzt könnt ihr es im Markt zeigen.“");
    const entwurf = () => A.werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:entwurf:zz000001"))`);
    pruefe(await A.bis(`JSON.parse(localStorage.getItem("fehntjer-woelfe:entwurf:zz000001")).durchgespielt?.lauf?.spieler === 2`, 10000),
      "der Lauf zu zweit haengt an As Entwurf");
    const e1 = await entwurf();
    pruefe(e1.durchgespielt.pruefsumme === bauplanPruefsumme(e1.bauplan) && e1.durchgespielt.lauf.takt === "fest",
      "… fuer genau diesen Bau, im festen Takt wie auf dem Dienst");
    pruefe(await A.bis(`JSON.parse(localStorage.getItem("fehntjer-woelfe:entwurf:zz000001")).mit?.zusage`, 15000), "B hat zugesagt: Sein Name darf mit in den Markt");
    const mitB = (await entwurf()).mit;
    pruefe(signieren ? mitB.bname?.text === NAME_B && !!mitB.bname.signatur && mitB.name >= 0 : mitB.bname === undefined,
      `am Entwurf: Bs Name aus der Wortliste${signieren ? ` und sein Name vom Betreiber mit Signatur („${mitB.bname?.text}“)` : ""}`);
    const ziel = { fern: await A.werten(`fernhaken.aufzeichnung("geschafft")?.ergebnis`), b: await B.werten(`fernhaken.aufzeichnung("geschafft")?.ergebnis`) };
    pruefe(ziel.fern && ziel.b && ziel.fern.summe === ziel.b.summe && ziel.fern.bilder === ziel.b.bilder,
      `beide Geraete enden gleich (Bild ${ziel.fern?.bilder}, Summe ${ziel.fern?.summe})`);
    await A.werten(`fernhaken.fragen("auswahl")`);
    // Die Zusage kam im Lauf; der Satz dazu steht da, sobald A wieder im Levelmaker ist.
    const mitSatz = `Im Markt stehen dann beide Namen: deiner und ${NAME_B}.`;
    pruefe(await A.bis(`l?.sys.isActive() && l.seite === "bau" && l.hinweisText?.active && l.hinweisText.text === ${jsWert(mitSatz)}`, 30000),
      `A liest: „${await A.wert("l?.letzterHinweis")}“ (sichtbar)`);
    await A.foto("8-markt-satz");
    pruefe(await A.bis(`l?.sys.isActive() && l.seite === "bau" && !!l.bau`, 30000) && await B.bis(`l?.sys.isActive() && l.seite === "bau" && !!l.bau`, 30000),
      "danach zurueck ins gemeinsame Bauen, beide");
    a = await A.lm(); b = await B.lm();
    pruefe(a.zusammen?.da && b.zusammen?.da && a.summe === b.summe, "der Raum steht noch, der Bau ist derselbe");
    await A.foto("8-zurueck"); await B.foto("8-zurueck");

    // --- 4d. Einreichen, Pruefer, beide Namen -------------------------------------------
    await A.klick("levelmaker", "fertig");
    pruefe(await B.bis(`l.seite === "liste"`, 15000), "A ist fertig: B kommt zur Liste zurueck");
    pruefe((await B.lm()).hinweis.includes("hat den Raum zugemacht"), `B liest: „${(await B.lm()).hinweis}“`);
    await A.mod(`const t = await ${MODUL("levelmarkt-tuer")}; await t.levelmarktOeffnen(messhaken.scene.getScenes(true)[0], { reiter: "meine" });`);
    await A.bis(`k?.sys.isActive() && k.zustand === "da"`, 30000);
    await A.klick("levelmarkt", "einreichen");
    pruefe(await A.bis(`k.seite === "einreichen" && k.knoepfe.some((x) => x.name === "entwurf-zz000001")`), "A: Einreichen zeigt den Entwurf, selbst geschafft");
    await A.klick("levelmarkt", "entwurf-zz000001");
    await A.bis(`k.seite === "merkmale"`);
    const dabei = `Ihr steht beide dabei: du und ${NAME_B}.`;
    pruefe(await A.bis(`k.hinweisText?.text === ${jsWert(dabei)}`, 10000), `Merkmale: „${dabei}“ (die Signatur am Entwurf neu geprueft)`);
    if (signieren) {
      // Gefaelscht am Entwurf (ein anderer Text unter derselben Signatur): die Wortliste.
      await A.werten(`(() => { const k = "fehntjer-woelfe:entwurf:zz000001", e = JSON.parse(localStorage.getItem(k));
        localStorage.setItem(k + "-echt", JSON.stringify(e)); e.mit.bname.text = "Sturmwolf"; localStorage.setItem(k, JSON.stringify(e)); })()`);
      await A.klick("levelmarkt", "zurueck");
      await A.klick("levelmarkt", "entwurf-zz000001");
      await A.bis(`k.seite === "merkmale"`);
      await schlaf(800);
      const t = await A.wert(`k.hinweisText?.text`);
      pruefe(t === "Ihr steht beide dabei: du und Kluge Möwe 3.", `ein veraenderter Name am Entwurf gilt nicht: „${t}“`);
      await A.werten(`(() => { const k = "fehntjer-woelfe:entwurf:zz000001"; localStorage.setItem(k, localStorage.getItem(k + "-echt")); localStorage.removeItem(k + "-echt"); })()`);
      await A.klick("levelmarkt", "zurueck");
      await A.klick("levelmarkt", "entwurf-zz000001");
      await A.bis(`k.seite === "merkmale"`);
      pruefe(await A.bis(`k.hinweisText?.text === ${jsWert(dabei)}`, 10000), "wieder der echte: der Name vom Betreiber");
    }
    await A.foto("9-merkmale");
    await A.klick("levelmarkt", "absenden");
    pruefe(await A.bis(`k.seite === "fertig"`), "abgeschickt");
    const fertig = await A.wert(`k.meldung`);
    pruefe(fertig === `Geschickt! Jetzt wird euer Level geprüft. Danach steht es im Markt, mit dir und ${NAME_B}.`, `nach dem Schicken: „${fertig}“`);
    const zeile = (await db.abfrage("SELECT id, profil, miterbauer, status FROM markt_level WHERE typ = 'zuzweit'")).rows[0];
    pruefe(zeile?.profil === ids.A && zeile.miterbauer === ids.B && zeile.status === "wartet", "beim Dienst: A haelt es, B ist zweiter Erbauer");
    arbeiter = await arbeiterStarten({ datenbank: db, seite: `${SPIEL_URL}pruefen.html`, portAb: PORT + 6, ruhenMs: 300, melden: (t) => protokoll.push(t), gesundDatei: null });
    pruefe(await arbeiter.bisLeer(600_000), "der Pruef-Arbeiter hat nachgespielt");
    const geprueft = (await db.abfrage("SELECT status, grund, rang FROM markt_level WHERE id = $1", [zeile?.id])).rows[0];
    pruefe(geprueft?.status === "offen", `der Lauf zu zweit aus dem gemeinsamen Probieren: bitgleich nachgespielt, ${geprueft?.status}${geprueft?.grund ? ` (${geprueft.grund})` : ""}`);
    await A.klick("levelmarkt", "weiter");
    pruefe(await A.bis(`k.zustand === "da" && k.liste?.karten?.some((x) => x.id === ${jsWert(zeile?.id)} && x.miterbauer)`, 20000), "A: unter „Meine“, mit beiden Namen");
    await A.foto("a-meine");
    await B.mod(`const t = await ${MODUL("levelmarkt-tuer")}; await t.levelmarktOeffnen(messhaken.scene.getScenes(true)[0], { reiter: "meine" });`);
    pruefe(await B.bis(`k?.sys.isActive() && k.zustand === "da" && k.liste?.karten?.some((x) => x.id === ${jsWert(zeile?.id)} && x.ichMit)`, 30000),
      "B sieht es auch unter „Meine“ - als zweiter Erbauer");
    const karteB = await B.wert(`k.liste.karten.find((x) => x.id === ${jsWert(zeile?.id)})`);
    pruefe(/^Deichgraf · \d{4}$/.test(karteB.erbauer) && /^Käpt'n Fehn · \d{4}$/.test(karteB.miterbauer),
      `im Markt die Namen vom Betreiber aus dem Leitstand: ${karteB.erbauer} und ${karteB.miterbauer}`);
    const zeileB = await B.wert(`k.ebene.list.find((o) => o.type === "Text" && o.text.startsWith("von "))?.text ?? null`);
    pruefe(/^von Deichgraf · \d{4} und dir$/.test(zeileB ?? ""), `B liest auf der Karte: „${zeileB}“`);
    await B.foto("a-meine");
    await B.klick("levelmarkt", `karte-${zeile?.id}`);
    if (!(await B.bis(`k.seite === "level" && k.offen?.bauplan`))) {
      console.log("   (Diagnose) aktiv:", await B.wert(`messhaken.scene.getScenes(true).map((x) => x.sys.settings.key).join(",")`),
        "alle:", await B.wert(`messhaken.scene.scenes.map((x) => x.sys.settings.key + ":" + x.sys.settings.status).join(",")`));
    }
    const knB = await B.wert(`k.knoepfe.map((x) => x.name)`);
    pruefe(knB.includes("herausnehmen"), `B darf es auch aus dem Markt nehmen (${knB})`);
    await B.foto("b-levelseite");
    await B.foto("b-level");
    for (const [g, gr] of [[A, [844, 390]], [B, [1280, 800]]]) {
      await g.groesse(...gr);
      await g.mod(`const t = await ${MODUL("levelmarkt-tuer")}; await t.levelmarktOeffnen(messhaken.scene.getScenes(true)[0], { reiter: "neu" });`);
      await g.bis(`k?.sys.isActive() && k.zustand === "da"`, 20000);
      await g.foto("c-neu");
    }
    await A.groesse(1280, 800); await B.groesse(844, 390);

    // --- 4e. Ein Level allein, zu zweit gebaut; B geht und kommt wieder; Eltern bei B: Teilen aus ----
    const entA2 = entwurfMachen("zz000002", ids.A, Date.now(), true, PLAN);
    await A.werten(`localStorage.setItem("fehntjer-woelfe:entwurf:zz000002", ${jsWert(entwurfText(entA2))})`);
    await A.mod(`await lt.levelmakerOeffnen(messhaken.scene.getScenes(true)[0], { zurueck: { entwurf: "zz000002", sicht: 0 } });`);
    await A.bis(`l?.sys.isActive() && l.seite === "bau" && l.knoepfe.some((x) => x.name === "zuzweit")`, 60000);
    await A.klick("levelmaker", "zuzweit");
    await A.bis(`l.knoepfe.some((x) => x.name === "zz-allein")`);
    pruefe(await join(), "ein zweites Level (allein): neuer Raum, B baut wieder mit");
    await B.klick("levelmaker", "fertig");
    pruefe(await A.bis(`l.seite === "bau" && !l.knoepfe.some((x) => x.name === "zz-allein") && !(l.knoepfe.some((x) => x.name === "zuzweit") === false)`, 15000)
      && (await A.lm()).zusammen === null, "B geht: A baut allein weiter, der Entwurf bleibt offen");
    a = await A.lm();
    pruefe(a.hinweis.includes("ist gegangen. Du baust allein weiter."), `A liest: „${a.hinweis}“`);
    await A.klick("levelmaker", "zuzweit");
    await A.bis(`l.knoepfe.some((x) => x.name === "zz-allein")`);
    pruefe(await join(), "A oeffnet wieder, B kommt wieder dazu");
    a = await A.lm(); b = await B.lm();
    pruefe(a.summe === b.summe && a.summe === bauplanPruefsumme(PLAN), "B sieht wieder den ganzen Bau von A");
    // B probiert allein: ein Level allein probiert jedes Geraet fuer sich, der Raum bleibt.
    await B.klick("levelmaker", "von-vorn");
    pruefe(await B.bis(`s?.sys.isActive() && !s.fern && s.woelfe.length === 1 && s.probieren?.zurueck?.zusammen`, 20000), "B probiert allein, auf seinem Geraet");
    await B.werten(`messhaken.scene.getScene("probe").zumBauen()`);
    pruefe(await B.bis(`l?.sys.isActive() && l.seite === "bau" && !!l.bau`, 30000) && (await B.lm()).zusammen?.da, "B kommt zurueck in den gemeinsamen Bau");
    // Bei B schalten die Eltern das Teilen aus. A spielt allein durch (von Hand, Bild fuer Bild).
    await B.mod(`ei.einstellen({ marktTeilen: false });`);
    await A.klick("levelmaker", "von-vorn");
    await A.bis(`s?.sys.isActive() && s.wolf?.body && s.probieren?.ab === 0`, 20000);
    const hand = await A.werten(`(async () => {
      const s = messhaken.scene.getScene("probe"), masken = ${JSON.stringify(FOLGE.flatMap(({ t, n }) => Array(n).fill(t)))}
        .map((t) => (t.includes("R") ? 2 : 0) | (t.includes("J") ? 4 : 0) | (t.includes("S") ? 16 : 0));
      globalThis.__naechsterStartwert = 7;
      await new Promise((fertig) => { globalThis.__nachCreate = () => { delete globalThis.__nachCreate; s.schleifeSchlafen(); s.physics.world._elapsed = 0; fertig(); }; s.scene.restart(); });
      const kb = s.input.keyboard, KS = ["LEFT", "RIGHT", "SPACE", "DOWN", "X"].map((t) => kb.addKey(t));
      let t = s.game.loop.time, n = 0;
      for (; n < masken.length + 120 && !s.geschafft; n++) {
        const m = masken[n] ?? 0; KS.forEach((k, b) => { k.isDown = !!(m & (1 << b)); });
        t += 1000 / 60; s.game.step(t, 1000 / 60);
      }
      KS.forEach((k) => { k.isDown = false; }); delete globalThis.__naechsterStartwert; s.schleifeWecken();
      return { geschafft: s.geschafft, durch: !!s.durchgespielt };
    })()`, 600_000);
    pruefe(hand.geschafft && hand.durch, "A spielt das Level allein durch");
    await A.werten(`messhaken.scene.getScene("probe").zumBauen()`);
    await A.bis(`l?.sys.isActive() && l.seite === "bau"`, 30000);
    pruefe(await A.bis(`l.letzterHinweis === "Im Markt steht dann nur dein Name."`, 15000), "bei B ist Teilen aus: A liest „Im Markt steht dann nur dein Name.“");
    pruefe(await B.bis(`l.letzterHinweis === "Geschafft! Dein Name steht nicht dabei. Das können deine Eltern einschalten."`, 15000),
      "B liest: „Dein Name steht nicht dabei. Das können deine Eltern einschalten.“");
    await A.foto("d-nur-dein-name"); await B.foto("d-eltern");
    const e2 = JSON.parse(await A.werten(`localStorage.getItem("fehntjer-woelfe:entwurf:zz000002")`));
    pruefe(e2.durchgespielt && !e2.mit, "am Entwurf: durchgespielt, ohne Zusage");
    await A.klick("levelmaker", "fertig");
    pruefe(await B.bis(`l.seite === "liste"`, 15000), "A ist fertig: B ist wieder in seiner Liste");
  } catch (f) {
    pruefe(false, `abgebrochen: ${f.stack ?? f.message}`);
    console.log(protokoll.slice(-5).join("\n"));
  } finally {
    await arbeiter?.schliessen();
    await A?.schliessen();
    await B?.schliessen();
    await treff.schliessen();
    await dienst.schliessen();
  }
}
