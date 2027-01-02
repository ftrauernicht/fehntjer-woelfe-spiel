/**
 * TEIL 3 VON levelmarkt-pruefen.mjs: der Markt im Spiel, mit dem echten Pruef-Arbeiter.
 *
 * Braucht Vite mit VITE_ABGLEICH_DIENST=/api und VITE_MARKT=an, das /api an den Dienst dieses
 * Werkzeugs weiterreicht (ABGLEICH_ZIEL=http://127.0.0.1:<--dienst-port>). Laeuft nur aus
 * levelmarkt-pruefen.mjs heraus.
 */
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";
import { arbeiterStarten } from "../server/pruefer/arbeiter.mjs";
import { geheimnisText } from "../src/logik/kopplung.ts";
import { entwurfMachen, entwurfText } from "../src/logik/entwurf.ts";
import { MARKT_PUNKTE } from "../src/logik/levelmarkt.ts";

const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;

export async function imSpiel({ PORT, DIENST_PORT, FOTOS, SPIEL_URL, PLAN, ZZ_PLAN, MASKEN, pruefe }) {
  console.log(`\n3. Im Spiel (${SPIEL_URL}, Dienst auf ${DIENST_PORT})`);
  if (FOTOS) mkdirSync(FOTOS, { recursive: true });
  const db = await pglite();
  const dienst = await dienstStarten({ port: DIENST_PORT, datenbank: db, markt: true, grenzen: { jeMinute: 10_000 } });
  const protokoll = [];
  let arbeiter = null, browser = null;
  const rufe = async (weg, koerper, methode = "POST") => {
    const r = await fetch(dienst.adresse + weg, { method: methode, headers: { "content-type": "application/json" }, body: JSON.stringify(koerper) });
    return { status: r.status, daten: await r.json().catch(() => ({})) };
  };
  const profil = async (id) => {
    const geheimnis = geheimnisText(randomBytes(16));
    await rufe("/profil/abgleich", { id, geheimnis, stand: { profil: { id, name: "Mutige Möwe", zahl: 3, farbe: 2, code: null, geaendert: Date.now() }, teile: {} } });
    return { id, geheimnis };
  };
  try {
    browser = await messChrome({ port: PORT, level: null, url: SPIEL_URL });
    const { werten, ws } = browser;
    let nr = 3e6;
    const warten = new Map();
    ws.addEventListener("message", (e) => { const n = JSON.parse(e.data); if (warten.has(n.id)) { warten.get(n.id)(n.result); warten.delete(n.id); } });
    const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; warten.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    let breite = 1280, hoehe = 800;
    const groesse = async (b, h) => { breite = b; hoehe = h; await cdp("Emulation.setDeviceMetricsOverride", { width: b, height: h, deviceScaleFactor: 1, mobile: b < 1000 }); await schlaf(400); };
    await groesse(1280, 800);
    const mod = (rumpf) => werten(`(async () => { const pa = await ${MODUL("profil-ablage")}, ab = await ${MODUL("abgleich-ablage")},
      ei = await ${MODUL("einstellungen")}, lm = await ${MODUL("levelmarkt-ablage")}, la = await ${MODUL("levelmaker-ablage")},
      fa = await ${MODUL("fanshop-ablage")}; ${rumpf} })()`);
    const szene = () => werten(`messhaken.scene.getScenes(true).map((s) => s.sys.settings.key)[0]`);
    const wert = (ausdruck) => werten(`(() => { const g = messhaken, m = g.scene.getScene("menue"), k = g.scene.getScene("levelmarkt"),
      s = g.scene.getScene("probe"), a = g.scene.getScene("auswahl"); return ${ausdruck}; })()`);
    const bis = async (ausdruck, frist = 20000) => {
      const ab = Date.now();
      while (Date.now() - ab < frist) {
        try { if (await wert(`!!(${ausdruck})`)) return true; } catch { /* Szene wechselt */ }
        await schlaf(120);
      }
      return false;
    };
    const knoepfe = (key) => werten(`messhaken.scene.getScene(${jsWert(key)}).knoepfe.map((k) => k.name)`);
    async function klick(key, knopf) {
      const p = await werten(`(() => { const s = messhaken.scene.getScene(${jsWert(key)}), k = s.knoepfe.find((k) => k.name === ${jsWert(knopf)});
        if (!k) return null; const r = messhaken.canvas.getBoundingClientRect(), c = s.cameras.main;
        return { x: r.left + (k.x - c.scrollX) * r.width / messhaken.scale.width, y: r.top + (k.y - c.scrollY) * r.height / messhaken.scale.height }; })()`);
      if (!p) { pruefe(false, `Knopf „${knopf}“ in ${key} fehlt (${await knoepfe(key).catch(() => "?")})`); return false; }
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
        await cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(50);
      }
      await schlaf(250);
      return true;
    }
    async function taste(key, code, vk) {
      await cdp("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk }); await schlaf(60);
      await cdp("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk }); await schlaf(250);
    }
    async function foto(name) {
      if (!FOTOS) return;
      await schlaf(500);
      const b = await cdp("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(FOTOS, `markt-${breite}x${hoehe}-${name}.png`), Buffer.from(b.data, "base64"));
    }
    const texte = (key) => werten(`messhaken.scene.getScene(${jsWert(key)}).ebene.list.filter((o) => typeof o.text === "string").map((o) => o.text)`);
    async function neuLaden() {
      await werten(`void (globalThis.alteSeite = true)`);
      await cdp("Page.navigate", { url: SPIEL_URL });
      for (let i = 0; i < 200; i++) {
        await schlaf(150);
        try {
          if (await werten(`!globalThis.alteSeite && !!globalThis.messhaken && messhaken.scene.isActive("menue")`)) {
            // Jede Frage ans Netz zaehlen: Die Liste der Ressourcen laeuft unter Vite nach 250 Eintraegen voll.
            await werten(`(() => { const f = globalThis.fetch; globalThis.__api = 0;
              globalThis.fetch = (a, b) => { if (String(a?.url ?? a).includes("/api/")) globalThis.__api++; return f(a, b); }; })()`);
            return;
          }
        } catch { /* wechselt */ }
      }
      throw new Error("Spiel kam nach dem Neuladen nicht hoch");
    }
    /**
     * Von Hand gespielt, Bild fuer Bild: Tasten nach der festen Folge, Bildlaenge 1/60 s. Das
     * Laufbuch der Szene schreibt mit wie bei einem Kind. Danach laeuft die Schleife wieder.
     */
    const vonHand = (zwei = false) => werten(`(async () => {
      const s = messhaken.scene.getScene("probe"), masken = ${JSON.stringify([...MASKEN])};
      globalThis.__naechsterStartwert = 7;
      let n = 0;
      const zaehlen = () => { n++; };
      await new Promise((fertig) => { globalThis.__nachCreate = () => {
        delete globalThis.__nachCreate; s.schleifeSchlafen(); s.events.on("preupdate", zaehlen); s.physics.world._elapsed = 0; fertig(); };
        s.scene.restart(); });
      // Allein die Pfeile; zu zweit drueckt jeder dieselbe Folge auf seinen Tasten (eingabe-quellen.ts).
      const kb = s.input.keyboard, namen = ${zwei} ? [["A", "D", "W", "S", "F"], ["LEFT", "RIGHT", "UP", "DOWN", "L"]] : [["LEFT", "RIGHT", "SPACE", "DOWN", "X"]];
      const KS = namen.map((n) => n.map((t) => kb.addKey(t)));
      let t = s.game.loop.time;
      for (let i = 0; i < masken.length + 120 && !s.geschafft; i++) {
        const m = masken[n] ?? 0;
        for (const K of KS) K.forEach((k, b) => { k.isDown = !!(m & (1 << b)); });
        t += 1000 / 60; s.game.step(t, 1000 / 60);
      }
      s.events.off("preupdate", zaehlen);
      for (const K of KS) K.forEach((k) => { k.isDown = false; });
      delete globalThis.__naechsterStartwert;
      s.schleifeWecken();
      return { geschafft: s.geschafft, bilder: n, text: s.ausText.text, mitBuch: !!s.laufbuch, durch: s.durchgespielt?.bilder ?? null,
        woelfe: s.woelfe.length, spieler: s.durchgespielt?.spieler ?? null };
    })()`, 600_000);

    // --- 3a. Kachel, Online aus -------------------------------------------------------
    await werten(`localStorage.clear()`);
    await neuLaden();
    if (!(await mod(`return lm.marktDa();`))) throw new Error("Vite laeuft ohne VITE_MARKT=an und VITE_ABGLEICH_DIENST=/api.");
    const id1 = await mod(`const p = pa.profilAnlegen({ name: "Flinker Wolf", zahl: 7 }); la.elternFreigeben(true); return p.id;`);
    await neuLaden();
    pruefe((await knoepfe("menue")).includes("markt"), "Startseite: Kachel „Markt“ neben dem Levelmaker");
    await foto("1-menue");
    await klick("menue", "markt");
    pruefe(await bis(`k?.sys.isActive() && k.zustand === "aus"`), "Online aus: Der Markt sagt, dass er noch nicht eingeschaltet ist");
    pruefe((await texte("levelmarkt")).includes("Der Markt ist noch nicht eingeschaltet."), "… mit dem Satz dazu");
    pruefe(await werten(`globalThis.__api`) === 0, "… und fragt kein Netz");
    await foto("2-aus");
    await klick("levelmarkt", "erwachsene");
    pruefe(await bis(`m?.sys.isActive() && m.seite === "schranke"`), "„Für Erwachsene“ fuehrt zur Elternschranke");
    const { zahl } = await wert(`m.aufgabe`);
    for (const z of String(zahl)) await klick("menue", `ziffer-${z}`);
    await klick("menue", "pruefen");
    pruefe(await bis(`m.seite === "onlinepin"`), "danach die Empfehlung der Eltern-PIN (ADR 0109)");
    await klick("menue", "ohne-pin");
    pruefe(await bis(`m.seite === "onlineschalter"`), "„Ohne PIN weiter“: der Schalter „Online“");
    pruefe(await wert(`m.ebene.list.some((o) => o.text === "Markt: Selbst gebaute Level sieht jeder. Teilen ist an und lässt sich hier ausschalten.")
        && m.ebene.list.some((o) => o.text === "Dazu gehen Fanshop und Levelmaker auf.") && m.knoepfe.some((k) => k.name === "markt-teilen-an")`),
      "der Schalter nennt den Markt (Level sieht jeder, Teilen hier abschaltbar) und den Levelmaker");
    await foto("3-online-schalter");
    await klick("menue", "online-an");
    pruefe(await bis(`k?.sys.isActive() && k.zustand === "da"`), "nach „An“ zurueck in den Markt, die Liste ist da (noch leer)");
    pruefe(await mod(`await ab.abgleichBald(${jsWert(id1)}); return ab.zustand(${jsWert(id1)}) === "gleich";`), "das Profil ist beim Dienst");
    pruefe(await werten(`globalThis.__api`) > 0, "(die Zaehlung der Netzfragen zaehlt)");
    await foto("4-leer");

    // --- 3b. Durchspielen im Levelmaker -----------------------------------------------
    const ent = entwurfMachen("mrkt0001", id1, Date.now(), true, PLAN);
    await werten(`localStorage.setItem("fehntjer-woelfe:entwurf:mrkt0001", ${jsWert(entwurfText(ent))})`);
    await werten(`(async () => { const t = await ${MODUL("levelmaker-tuer")}; await t.levelmakerOeffnen(messhaken.scene.getScenes(true)[0], { zurueck: { entwurf: "mrkt0001", sicht: 0 } }); })()`);
    pruefe(await bis(`g.scene.isActive("levelmaker") && g.scene.getScene("levelmaker").cameras?.main && g.scene.getScene("levelmaker").seite === "bau" && g.scene.getScene("levelmaker").knoepfe.some((x) => x.name === "von-vorn")`, 60000),
      "der Entwurf ist im Levelmaker offen");
    // „Ab hier“ zaehlt nicht fuer den Markt (Nachtrag zu ADR 0094): ein Satz beim Start und am Ziel, nichts am Entwurf.
    await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${50 * 48})`);
    await schlaf(300);
    await klick("levelmaker", "ab-hier");
    pruefe(await bis(`s?.sys.isActive() && s.wolf?.body && s.probieren?.ab > 0 && !s.laufbuch`), "„Ab hier“ beginnt an einer Fahne und schreibt keinen Lauf mit");
    pruefe(await bis(`s.hinweisText.visible && s.hinweisText.text.includes("Du startest an einer Fahne.\\nFür den Markt zählt nur „Von vorn“.")`),
      "beim Start im Auftrag: „Du startest an einer Fahne. Für den Markt zählt nur „Von vorn“.“");
    await foto("5a-ab-hier-start");
    await werten(`(() => { const s = messhaken.scene.getScene("probe"); s.gefuellt = 999; s.getreten = 99;
      s.wolf.body.reset(s.level.STADION.x * 48 - 96, s.wolf.y); })()`);
    await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
    const abHierZiel = await bis(`s.geschafft`, 10000);
    await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
    await schlaf(1200);
    const abHierText = await wert(`s.ausText.text`);
    pruefe(abHierZiel && abHierText.includes("Für den Markt zählt nur „Von vorn“.") && !abHierText.includes("im Markt zeigen") && !(await wert(`!!s.durchgespielt`)),
      `„Ab hier“ bis ins Ziel: „Für den Markt zählt nur „Von vorn“.“, kein Lauf fuer den Markt (${JSON.stringify(abHierText)})`);
    await foto("5b-ab-hier-ziel");
    await taste("Enter", "Enter", 13);
    await bis(`g.scene.getScene("levelmaker")?.sys.isActive() && g.scene.getScene("levelmaker").seite === "bau"`);
    pruefe(!(await werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:entwurf:mrkt0001")).durchgespielt`)), "am Entwurf haengt danach kein Lauf");
    await werten(`messhaken.scene.getScene("levelmaker").scene.start("menue")`);
    await bis(`m?.sys.isActive() && m.seite === "start"`);
    await klick("menue", "markt");
    await bis(`k?.sys.isActive() && k.zustand === "da"`);
    await klick("levelmarkt", "reiter-meine");
    await bis(`k.zustand === "da" && k.reiter === "meine"`);
    await klick("levelmarkt", "einreichen");
    await bis(`k.seite === "einreichen" && k.knoepfe.some((x) => x.name === "entwurf-mrkt0001")`);
    pruefe((await texte("levelmarkt")).includes("Noch nicht geschafft"), "„Level einreichen“ nach „Ab hier“: „Noch nicht geschafft“");
    await klick("levelmarkt", "entwurf-mrkt0001");
    pruefe(await bis(`k.seite === "einreichen" && k.hinweisText?.text === "Schaff es erst selbst: Im Levelmaker auf „Von vorn“, bis ins Ziel."`),
      "… antippen fuehrt nicht zum Einreichen: „Schaff es erst selbst: Im Levelmaker auf „Von vorn“, bis ins Ziel.“");
    await foto("5c-ab-hier-nicht-einreichen");
    await werten(`(async () => { const t = await ${MODUL("levelmaker-tuer")}; await t.levelmakerOeffnen(messhaken.scene.getScenes(true)[0], { zurueck: { entwurf: "mrkt0001", sicht: 0 } }); })()`);
    await bis(`g.scene.isActive("levelmaker") && g.scene.getScene("levelmaker").cameras?.main && g.scene.getScene("levelmaker").seite === "bau" && g.scene.getScene("levelmaker").knoepfe.some((x) => x.name === "von-vorn")`, 60000);
    await klick("levelmaker", "von-vorn");
    pruefe(await bis(`s?.sys.isActive() && s.wolf?.body && s.probieren?.ab === 0`), "„Von vorn“: vom Start aus");
    const hand = await vonHand();
    pruefe(hand.geschafft && hand.mitBuch && hand.durch === hand.bilder, `von Hand bis ins Ziel: ${hand.bilder} Bilder, mitgeschrieben (${hand.durch})`);
    pruefe(hand.text.includes("Jetzt kannst du es im Markt zeigen."), "am Ziel: „Jetzt kannst du es im Markt zeigen.“");
    await foto("5-probieren-ziel");
    await taste("Enter", "Enter", 13);
    pruefe(await bis(`g.scene.getScene("levelmaker")?.sys.isActive() && g.scene.getScene("levelmaker").seite === "bau"`), "Enter: zurueck zum Bauen");
    const gemerkt = await werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:entwurf:mrkt0001")).durchgespielt`);
    pruefe(gemerkt?.lauf?.bilder === hand.bilder && gemerkt.lauf.spieler === 1, "der Lauf haengt jetzt am Entwurf");

    // --- 3c. Einreichen ueber die Seiten des Markts -----------------------------------
    await werten(`messhaken.scene.getScene("levelmaker").scene.start("menue")`);
    await bis(`m?.sys.isActive() && m.seite === "start"`);
    await klick("menue", "markt");
    await bis(`k?.sys.isActive() && k.zustand === "da"`);
    await klick("levelmarkt", "reiter-meine");
    await bis(`k.zustand === "da" && k.reiter === "meine"`);
    await klick("levelmarkt", "einreichen");
    pruefe(await bis(`k.seite === "einreichen" && k.knoepfe.some((x) => x.name === "entwurf-mrkt0001")`), "„Level einreichen“ zeigt den Entwurf");
    pruefe((await texte("levelmarkt")).includes("✓ Selbst geschafft"), "… als selbst geschafft");
    await foto("6-einreichen");
    await klick("levelmarkt", "entwurf-mrkt0001");
    pruefe(await bis(`k.seite === "merkmale"`), "dann die Merkmale");
    await klick("levelmarkt", "merkmal-0"); await klick("levelmarkt", "merkmal-6");
    pruefe(gleichArr(await wert(`k.merkmale`), [0, 6]), "zwei Merkmale angetippt: „Für Anfänger“, „Zum Rennen“");
    await foto("7-merkmale");
    await klick("levelmarkt", "absenden");
    pruefe(await bis(`k.seite === "fertig"`), "abgeschickt");
    pruefe((await texte("levelmarkt")).includes("Geschickt! Jetzt wird dein Level geprüft. Danach steht es im Markt."), "„Geschickt! Jetzt wird dein Level geprüft.“");
    await foto("8-geschickt");
    const zeile = (await db.abfrage("SELECT id, status, merkmale, profil FROM markt_level WHERE typ = 'allein'")).rows;
    pruefe(zeile.length === 1 && zeile[0].status === "wartet" && zeile[0].merkmale === "0,6" && zeile[0].profil === id1, "beim Dienst: wartet, mit den Merkmalen");
    const L = zeile[0]?.id;
    pruefe(JSON.parse(await werten(`localStorage.getItem("fehntjer-woelfe:entwurf:mrkt0001")`)).eingereicht?.id === L, "der Entwurf weiss, dass er eingereicht ist");

    // --- 3c2. Zu zweit: probiert mit zwei Woelfen, eingereicht --------------------------
    const ent2 = entwurfMachen("mrkt0002", id1, Date.now(), true, ZZ_PLAN);
    await werten(`localStorage.setItem("fehntjer-woelfe:entwurf:mrkt0002", ${jsWert(entwurfText(ent2))})`);
    await werten(`(async () => { const t = await ${MODUL("levelmaker-tuer")}; await t.levelmakerOeffnen(messhaken.scene.getScenes(true)[0], { zurueck: { entwurf: "mrkt0002", sicht: 0 } }); })()`);
    await schlaf(500);
    await bis(`g.scene.isActive("levelmaker") && g.scene.getScene("levelmaker").cameras?.main && g.scene.getScene("levelmaker").seite === "bau" && g.scene.getScene("levelmaker").knoepfe.some((x) => x.name === "von-vorn")`, 60000);
    await klick("levelmaker", "von-vorn");
    pruefe(await bis(`m?.sys.isActive() && m.seite === "spieler2"`), "zu zweit: erst „Wer ist Spieler 2?“");
    await klick("menue", "ohne");
    pruefe(await bis(`s?.sys.isActive() && s.wolf?.body && s.woelfe.length === 2 && s.probieren?.ab === 0`), "zwei Woelfe, Probieren vom Start aus");
    const zz = await vonHand(true);
    pruefe(zz.geschafft && zz.spieler === 2 && zz.durch === zz.bilder, `zu zweit von Hand bis ins Ziel: ${zz.bilder} Bilder, Lauf mit ${zz.spieler} Spielern`);
    await taste("Enter", "Enter", 13);
    await bis(`g.scene.getScene("levelmaker")?.sys.isActive()`);
    pruefe((await werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:entwurf:mrkt0002")).durchgespielt?.lauf?.spieler`)) === 2, "der Lauf zu zweit haengt am Entwurf");
    await werten(`messhaken.scene.getScene("levelmaker").scene.start("menue")`);
    await bis(`m?.sys.isActive() && m.seite === "start"`);
    await klick("menue", "markt");
    await bis(`k?.sys.isActive() && k.zustand === "da"`);
    await klick("levelmarkt", "reiter-meine");
    await bis(`k.zustand === "da" && k.reiter === "meine"`);
    await klick("levelmarkt", "einreichen");
    await bis(`k.seite === "einreichen" && k.knoepfe.some((x) => x.name === "entwurf-mrkt0002")`);
    await klick("levelmarkt", "entwurf-mrkt0002");
    await bis(`k.seite === "merkmale"`);
    await klick("levelmarkt", "absenden");
    pruefe(await bis(`k.seite === "fertig"`) && (await db.abfrage("SELECT 1 FROM markt_level WHERE typ = 'zuzweit'")).rows.length === 1,
      "zu zweit eingereicht");

    // --- 3d. Der echte Pruefer ---------------------------------------------------------
    arbeiter = await arbeiterStarten({ datenbank: db, seite: `${SPIEL_URL}pruefen.html`, portAb: PORT + 2, ruhenMs: 300, melden: (t) => protokoll.push(t), gesundDatei: null });
    pruefe(await arbeiter.bisLeer(600_000), "der Pruef-Arbeiter hat nachgespielt");
    const geprueft = (await db.abfrage("SELECT status, grund, rang, baelle, pruefbau FROM markt_level WHERE id = $1", [L])).rows[0];
    pruefe(geprueft?.status === "offen" && geprueft.rang >= 1 && geprueft.pruefbau, `bitgleich nachgespielt und angenommen: ${geprueft?.status}${geprueft?.grund ? ` (${geprueft.grund})` : ""}, Rang ${geprueft?.rang}, ${geprueft?.baelle} Baelle`);
    const zzUrteil = (await db.abfrage("SELECT status, grund, rang FROM markt_level WHERE typ = 'zuzweit'")).rows[0];
    pruefe(zzUrteil?.status === "offen", `zu zweit bitgleich nachgespielt und angenommen: ${zzUrteil?.status}${zzUrteil?.grund ? ` (${zzUrteil.grund})` : ""}`);
    console.log(`         ${protokoll.filter((t) => t.startsWith("Markt")).join(" | ")}`);
    await klick("levelmarkt", "weiter");
    pruefe(await bis(`k.zustand === "da" && k.liste?.karten?.length === 2 && k.liste.karten.every((x) => x.status === "offen")`), "unter „Meine“: beide im Markt");
    await foto("9-meine");

    // --- 3e. Ein zweites Profil: Favorit, Fussbaelle, ohne Netz spielen ----------------
    const id2 = await mod(`const p = pa.profilAnlegen({ name: "Mutige Möwe", zahl: 4 }); pa.profilWaehlen(p.id); await ab.abgleichBald(p.id); return p.id;`);
    await werten(`messhaken.scene.getScenes(true)[0].scene.start("menue")`);
    await bis(`m?.sys.isActive()`);
    await klick("menue", "markt");
    await bis(`k?.sys.isActive() && k.zustand === "da"`);
    await klick("levelmarkt", "reiter-neu");
    pruefe(await bis(`k.reiter === "neu" && k.zustand === "da" && k.liste?.karten?.some((x) => x.id === ${jsWert(L)})`), "Profil 2 sieht das Level unter „Neu“");
    await foto("10-neu");
    await klick("levelmarkt", `karte-${L}`);
    pruefe(await bis(`k.seite === "level" && k.offen?.bauplan`), "die Seite des Levels, mit Bauplan");
    await klick("levelmarkt", "favorit");
    pruefe(await bis(`localStorage.getItem("fehntjer-woelfe:marktfavorit:${id2}:${L}") !== null`), "Herz: als Favorit auf dem Geraet");
    await schlaf(500);
    pruefe((await db.abfrage("SELECT 1 FROM markt_favorit WHERE level_id = $1 AND profil = $2", [L, id2])).rows.length === 1, "… und beim Dienst");
    await klick("levelmarkt", "ball-4");
    await schlaf(500);
    pruefe((await db.abfrage("SELECT fussbaelle FROM markt_bewertung WHERE level_id = $1 AND profil = $2", [L, id2])).rows[0]?.fussbaelle === 4,
      "vier Fussbaelle angetippt: beim Dienst");
    pruefe(await bis(`k.offen?.karte?.meineStimme === 4 && k.offen.karte.stimmen === 1`), "die Seite zeigt die Stimme");
    await foto("11-level");
    const punkteVorher = await mod(`return fa.punkte();`);
    await mod(`ei.einstellen({ online: false });`);
    await schlaf(300);
    const apiZahl = () => werten(`globalThis.__api`);
    const apiVorher = await apiZahl();
    await werten(`messhaken.scene.getScenes(true)[0].scene.start("auswahl", { abschnitt: "favoriten" })`);
    pruefe(await bis(`a?.sys.isActive() && a.reiter.some((r) => r.name === "favoriten")`), "ohne Netz: in der Levelauswahl der Reiter „Favoriten“");
    await foto("12-favoriten");
    await taste("Enter", "Enter", 13);
    pruefe(await bis(`s?.sys.isActive() && s.wolf?.body && s.marktLevel?.id === ${jsWert(L)}`), "Enter startet den Favoriten, ohne Netz");
    const hand2 = await vonHand();
    const punkteNach = await mod(`return fa.punkte();`);
    pruefe(hand2.geschafft && hand2.text.includes("Zum ersten Mal geschafft!") && punkteNach - punkteVorher === MARKT_PUNKTE,
      `geschafft: „Zum ersten Mal geschafft!“, +${punkteNach - punkteVorher} Punkte`);
    pruefe(await werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:profil:${id2}:fanshop")).dinge.includes("markt:${L}")`), "im Fanshop-Stand: „markt:<level>“");
    await foto("13-ziel");
    await werten(`messhaken.scene.getScene("probe").scene.restart()`);
    await bis(`s?.sys.isActive() && s.wolf?.body && !s.geschafft`);
    const hand3 = await vonHand();
    pruefe(hand3.geschafft && !hand3.text.includes("Zum ersten Mal") && await mod(`return fa.punkte();`) === punkteNach, "noch einmal geschafft: keine Punkte mehr");
    const apiNachher = await apiZahl();
    pruefe(apiNachher === apiVorher, `Online aus: zweimal gespielt, keine Frage ans Netz (${apiNachher - apiVorher})`);
    await taste("Enter", "Enter", 13);
    pruefe(await bis(`a?.sys.isActive()`), "Enter: zurueck zu den Favoriten");

    // --- 3f. Dreimal gemeldet ----------------------------------------------------------
    await mod(`ei.einstellen({ online: true }); localStorage.setItem("fehntjer-woelfe:einwilligung", JSON.stringify({ fassung: 1, zeit: Date.now() }));`);
    for (const p of [await profil("markt0fff001"), await profil("markt0fff002"), await profil("markt0fff003")])
      await rufe("/markt/melden", { ...p, level: L, grund: "gemein" });
    pruefe((await db.abfrage("SELECT status FROM markt_level WHERE id = $1", [L])).rows[0]?.status === "ausgeblendet", "drei Meldungen: ausgeblendet");
    await werten(`messhaken.scene.getScenes(true)[0].scene.start("menue")`);
    await bis(`m?.sys.isActive()`);
    await klick("menue", "markt");
    pruefe(await bis(`k?.sys.isActive() && k.reiter === "neu" && k.zustand === "da"`) && !(await wert(`k.liste.karten.some((x) => x.id === ${jsWert(L)})`)), "nicht mehr in der Liste");
    await werten(`messhaken.scene.getScenes(true)[0].scene.start("auswahl", { abschnitt: "favoriten" })`);
    pruefe(await bis(`a?.sys.isActive() && a.reiter.some((r) => r.name === "favoriten")`), "der Favorit bleibt auf dem Geraet spielbar");

    // --- 3g. Profil loeschen, Schalter der Eltern ---------------------------------------
    await mod(`pa.profilLoeschen(${jsWert(id2)});`);
    pruefe(await werten(`Object.keys(localStorage).filter((k) => k.startsWith("fehntjer-woelfe:marktfavorit:")).length`) === 0, "Profil geloescht: seine Favoriten auf dem Geraet auch");
    await mod(`pa.profilWaehlen(${jsWert(id1)});`);
    await werten(`messhaken.scene.getScenes(true)[0].scene.start("menue")`);
    await bis(`m?.sys.isActive()`);
    await werten(`messhaken.scene.getScene("menue").zeigen("levelmakereltern")`);
    pruefe((await knoepfe("menue")).includes("markt-teilen-aus"), "unter „Für Erwachsene“ beim Levelmaker: „Level im Markt teilen“");
    await foto("14-eltern");
    await klick("menue", "markt-teilen-aus");
    pruefe(await mod(`return ei.einstellungen().marktTeilen === false && !lm.teilenErlaubt();`), "aus: gemerkt");
    await werten(`(async () => { const t = await ${MODUL("levelmarkt-tuer")}; await t.levelmarktOeffnen(messhaken.scene.getScenes(true)[0], { reiter: "meine" }); })()`);
    await bis(`k?.sys.isActive() && k.zustand === "da"`);
    await klick("levelmarkt", "einreichen");
    pruefe(await bis(`k.seite === "einreichen"`) && (await texte("levelmarkt")).includes("Deine Eltern haben das Teilen ausgeschaltet.\nLevel aus dem Markt spielen geht trotzdem."),
      "Einreichen sagt: „Deine Eltern haben das Teilen ausgeschaltet.“");
    pruefe((await rufe("/markt/liste", { reiter: "neu" })).status === 200, "(der Dienst antwortet weiter)");

    // --- 3h. Fotos auch auf dem Handy quer ---------------------------------------------
    if (FOTOS) {
      await mod(`ei.einstellen({ marktTeilen: true });`);
      for (const [b, h] of [[844, 390], [1280, 800]]) {
        await groesse(b, h);
        // Erst wenn eine Szene laeuft: Gleich nach dem Umschalten der Groesse kann es einen Augenblick keine geben.
        await bis(`messhaken.scene.getScenes(true).length > 0`);
        await werten(`messhaken.scene.getScenes(true)[0].scene.start("menue")`); await bis(`m?.sys.isActive()`); await foto("a-menue");
        await werten(`messhaken.scene.getScene("menue").zeigen("levelmakereltern")`); await foto("b-eltern");
        await werten(`(async () => { const t = await ${MODUL("levelmarkt-tuer")}; await t.levelmarktOeffnen(messhaken.scene.getScenes(true)[0], { reiter: "meine" }); })()`);
        await bis(`k?.sys.isActive() && k.zustand === "da"`); await foto("c-meine");
        await klick("levelmarkt", `karte-${L}`); await bis(`k.seite === "level" && k.offen?.bauplan`); await foto("d-level-eigen");
        await klick("levelmarkt", "zurueck"); await klick("levelmarkt", "einreichen"); await bis(`k.seite === "einreichen"`); await foto("e-einreichen");
      }
    }
  } catch (f) {
    pruefe(false, `abgebrochen: ${f.message}`);
    console.log(protokoll.slice(-5).join("\n"));
  } finally {
    await arbeiter?.schliessen();
    await browser?.schliessen();
    await dienst.schliessen();
  }
}

const gleichArr = (a, b) => JSON.stringify(a) === JSON.stringify(b);
