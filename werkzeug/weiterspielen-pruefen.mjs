#!/usr/bin/env node
/**
 * Prueft "Auf anderem Geraet weiterspielen" IM SPIEL (ADR 0052): drei
 * frische Browser sind drei Geraete, dazu der lokale Abgleich-Dienst.
 *
 *   VITE_ABGLEICH_DIENST=/api npx vite --port 5211 --strictPort      (Vite reicht /api an 127.0.0.1:5290 weiter)
 *   SPIEL_URL=http://localhost:5211/ node werkzeug/weiterspielen-pruefen.mjs [--port 9816] [--fotos ordner]
 *
 * Laeuft unter der Adresse kein Dienst, startet das Werkzeug selbst einen
 * (im Speicher), bei "/api" auf dem Port aus ABGLEICH_ZIEL (sonst 5290, wie
 * vite.config.ts). Erfundene Profile, keine echten Daten.
 *
 * Geprueft wird ueber die Knoepfe, wie ein Erwachsener es taete: der Schalter
 * „Online" hinter der Elternschranke (ADR 0066), Spielerkarte mit Kurzcode und QR, Drucken,
 * "Ich spiele schon" auf einem frischen Geraet, die Karte als Link, das
 * Wolkenzeichen, Erneuern, Loeschen - und dass `?level=` nie abgleicht.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";
import { standText } from "../src/logik/kopplung.ts";

const arg = (name, vor) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : vor; };
const PORT = Number(arg("--port", 9816));
const FOTOS = arg("--fotos", null);
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };

const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;

/** Ein Geraet: ein frischer Browser mit dem Spielmenue. */
async function geraet(port, name) {
  const { werten, schliessen, ws } = await messChrome({ port, level: null });
  let nr = 1e6;
  const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
  const g = {
    name, werten, schliessen, cdp,
    m: (ausdruck) => werten(`(() => { const m = messhaken.scene.getScene("menue"); return ${ausdruck}; })()`),
    bis: async (ausdruck, frist = 15000) => {
      const ab = Date.now();
      while (Date.now() - ab < frist) {
        if (await werten(`(async () => { try { const m = messhaken.scene.getScene("menue");
          const ab = await ${MODUL("abgleich-ablage")}, pa = await ${MODUL("profil-ablage")}; return !!(${ausdruck}); } catch { return false; } })()`)) return true;
        await schlaf(80);
      }
      return false;
    },
    /** In den Modulen des Spiels: ab = abgleich-ablage, pa = profil-ablage, ea = erfolge-ablage. */
    mod: (rumpf) => werten(`(async () => { const ab = await ${MODUL("abgleich-ablage")}, pa = await ${MODUL("profil-ablage")},
      ea = await ${MODUL("erfolge-ablage")}; ${rumpf} })()`),
    seite: () => werten(`messhaken.scene.getScene("menue").seite`),
    namen: () => werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`),
    steht: (wort) => werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => typeof o.text === "string" && o.text.includes(${jsWert(wort)}))`),
    async klick(x, y) {
      const p = await werten(`(() => { const r = messhaken.canvas.getBoundingClientRect(), c = messhaken.scene.getScene("menue").cameras.main;
        return { x: r.left + (${x} - c.scrollX) * r.width / messhaken.scale.width, y: r.top + ${y} * r.height / messhaken.scale.height }; })()`);
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
        cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(60);
      }
      await schlaf(140);
    },
    async auf(knopf) {
      const k = await werten(`(() => { const k = messhaken.scene.getScene("menue").knoepfe.find((k) => k.name === ${jsWert(knopf)}); return k && { x: k.x, y: k.y }; })()`);
      if (!k) { pruefe(false, `${name}: Knopf „${knopf}“ ist nicht da (Seite ${await g.seite()}: ${await g.namen()})`); return; }
      await g.klick(k.x, k.y);
    },
    async esc() {
      const t = { code: "Escape", key: "Escape", windowsVirtualKeyCode: 27 };
      cdp("Input.dispatchKeyEvent", { type: "keyDown", ...t }); await schlaf(60);
      cdp("Input.dispatchKeyEvent", { type: "keyUp", ...t }); await schlaf(120);
    },
    /** Die Elternschranke loesen, mit der Maus. */
    async schranke() {
      const { zahl } = await g.m("m.aufgabe");
      for (const z of String(zahl)) await g.auf(`ziffer-${z}`);
      await g.auf("pruefen");
    },
    async foto(datei) {
      if (!FOTOS) return;
      await schlaf(350);
      const b = await werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
      writeFileSync(`${FOTOS}/${datei}.png`, Buffer.from(b, "base64"));
    },
    async gehe(url) {
      await werten(`void (globalThis.alteSeite = true)`);
      cdp("Page.navigate", { url });
      const ab = Date.now();
      while (Date.now() - ab < 20000) {
        await schlaf(150);
        try {
          if (await werten(`!globalThis.alteSeite && !!globalThis.messhaken && (messhaken.scene.isActive("menue") || !!messhaken.scene.getScene("probe")?.wolf)`)) return true;
        } catch { /* Seite wechselt gerade */ }
      }
      return false;
    },
  };
  return g;
}

const geraete = [];
let eigenerDienst = null, eigeneDb = null;
try {
  console.log("Weiterspielen im Spiel (ADR 0052)");
  const A = await geraet(PORT, "Tablet"); geraete.push(A);
  const eingestellt = await A.mod(`return ab.dienstAdresse();`);
  if (!eingestellt) throw new Error("Der Entwicklungsserver laeuft ohne VITE_ABGLEICH_DIENST - so gibt es kein Weiterspielen.");
  // "/api" heisst: derselbe Host, Vite reicht an 127.0.0.1:5290 weiter (vite.config.ts).
  const adresse = new URL(eingestellt, SPIEL_URL).href.replace(/\/+$/, "");
  const da = await fetch(`${adresse}/gesund`).then((r) => r.ok, () => false);
  if (!da) {
    const hinter = eingestellt.startsWith("/") ? new URL(process.env.ABGLEICH_ZIEL ?? "http://127.0.0.1:5290") : new URL(adresse);
    eigeneDb = await pglite();
    // Andere Adresse als das Spiel: dann braucht der Browser CORS fuer genau diese Herkunft.
    eigenerDienst = await dienstStarten({ port: Number(hinter.port), host: hinter.hostname, datenbank: eigeneDb, herkunft: new URL(SPIEL_URL).origin });
  }
  console.log(`  Dienst: ${eingestellt} -> ${adresse}${eigenerDienst ? " (vom Werkzeug gestartet, PGlite)" : " (lief schon)"}`);

  // --- 1. Tablet: ein Profil mit Fortschritt, Weiterspielen noch aus.
  const id = await A.mod(`const p = pa.profilAnlegen(pa.namensVorschlag()); ea.erfolgMerken("probe", { rang: "silber", baelle: 3, zeit: 90 }); return p.id;`);
  await A.gehe(SPIEL_URL);
  pruefe(await A.mod(`return ab.dienstDa() && !ab.eingeschaltet() && ab.zustand() === "aus";`), "zuerst: Dienst bekannt, Weiterspielen AUS, nichts geschickt");
  pruefe(!(await A.m("m.wolke?.visible")), "ausgeschaltet: keine Wolke am Profilschild");
  await A.auf("einstellungen"); await A.auf("erwachsene"); await A.schranke();
  pruefe((await A.seite()) === "erwachsene" && (await A.namen()).includes("online") && !(await A.namen()).includes("abgleich"),
    "hinter der Elternschranke: ein Schalter „Online“, kein eigener fuer Weiterspielen (ADR 0066)");
  await A.auf("online");
  pruefe((await A.seite()) === "onlinepin", "ohne Eltern-PIN: erst die Empfehlung, eine festzulegen (ADR 0106, 0109)");
  await A.auf("ohne-pin");
  pruefe((await A.seite()) === "onlineschalter" && await A.steht("Weiterspielen: Profil mit ausgewürfeltem Namen"), "die Seite sagt, was online liegt");
  pruefe(await A.m(`m.knoepfe[m.wahl].name === "zurueck" && m.knoepfe.some((k) => k.name === "online-an") && !m.knoepfe.some((k) => k.name === "online-aus")`),
    "aus: vorgewaehlt ist „Zurück“, einschalten nur mit dem Knopf, der die Einwilligung ist (ADR 0109)");
  await A.foto("1-online-aus");
  await A.auf("online-an");
  pruefe(await A.bis(`ab.zustand() === "gleich"`), "eingeschaltet: das Profil ist sofort beim Dienst");
  pruefe(await A.werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:einstellungen")).online === true`), "der Schalter ist gemerkt (Geraet, nicht Profil)");
  await A.esc(); await A.esc(); await A.esc();
  pruefe((await A.seite()) === "start" && (await A.m("m.wolke?.visible")) === false, "abgeglichen: keine Wolke");
  {
    const treff = await A.werten(`${MODUL("fern-spiel")}.then((f) => f.treffDa())`);
    // Online zu zweit liegt unter "Zu zweit" (ADR 0076); mit dem Schalter an steht es dort ohne Schloss.
    pruefe(!(await A.namen()).includes("online"), "im Menue keine eigene Kachel „Online“");
    if (treff) {
      await A.auf("zuzweit");
      pruefe((await A.seite()) === "zuzweit" && (await A.namen()).includes("zuzweit-online")
        && !(await A.m(`m.ebene.list.some((o) => o.name === "online-schloss")`)), "derselbe Schalter oeffnet „Online“ unter „Zu zweit“, ohne Schloss");
      await A.esc();
    }
  }

  // --- 2. Spielerkarte.
  await A.auf("einstellungen"); await A.auf("erwachsene"); await A.schranke(); await A.auf("profile"); await A.auf(`profil-${id}`);
  pruefe((await A.seite()) === "elternprofil" && await A.steht("auf dem Server aktuell"), "Profil hinter der Schranke: „auf dem Server aktuell“");
  await A.auf("karte");
  pruefe(await A.bis(`typeof m.karte === "object" && m.karte?.code?.length === 8`), "„Karte zum Weiterspielen“ zeigt die Karte mit acht Bildzeichen");
  const karte = await A.m("m.karte");
  pruefe(/#koppeln=[a-z0-9]+\.[a-z2-7]{26}$/.test(karte.link) && karte.link.includes(id), "der QR-Code traegt den Link mit ID und Geheimnis");
  pruefe(await A.steht("Die Bilder gelten bis"), "die Karte sagt, bis wann die Bilder gelten");
  await A.foto("2-spielerkarte");

  // Drucken: das Fenster abfangen, das der Knopf oeffnet.
  await A.werten(`(() => { const o = window.open; window.open = (...a) => { const w = o.apply(window, a); if (w) w.print = () => { globalThis.gedruckt = true; }; return (globalThis.druck = w); }; })()`);
  await A.auf("drucken");
  let druck = null;
  for (let i = 0; i < 40 && !druck; i++) {
    await schlaf(150);
    druck = await A.werten(`(() => { const d = globalThis.druck?.document; const img = d?.querySelector("img.bild");
      return img && d.querySelector(".qr svg") ? { html: d.documentElement.outerHTML, bild: img.src.slice(0, 22), titel: d.title } : null; })()`);
  }
  pruefe(!!druck && druck.bild === "data:image/png;base64," && druck.html.includes("<svg"), "„Drucken“ oeffnet eine eigene Druckseite: Bild aus dem Spiel, QR als SVG");
  pruefe(!!druck && druck.titel.startsWith("Karte zum Weiterspielen"), `Druckseite: „${druck?.titel}“`);
  await schlaf(500);
  pruefe(await A.werten(`globalThis.gedruckt === true`), "... und ruft den Druckdialog");
  if (FOTOS && druck) writeFileSync(`${FOTOS}/3-druckansicht.html`, `<!DOCTYPE html>${druck.html}`);
  await A.werten(`globalThis.druck?.close()`);

  // --- 3. Handy: frisch, "Ich spiele schon".
  const B = await geraet(PORT + 1, "Handy"); geraete.push(B);
  await B.auf("weiter");
  pruefe((await B.seite()) === "profilneu" && (await B.namen()).includes("schonda"), "frisches Geraet: „Los!“ fragt nach dem Namen, daneben „Ich hab schon einen Wolf“");
  await B.foto("4-name-mit-schonda");
  await B.auf("schonda");
  pruefe((await B.seite()) === "schonda" && await B.steht("Das muss hier erst ein Erwachsener einschalten."), "dort noch aus: Ein Erwachsener muss Online einschalten");
  await B.foto("5-schonda-aus");
  await B.auf("erwachsene"); await B.schranke();
  pruefe((await B.seite()) === "onlinepin", "Elternschranke fuehrt zur Empfehlung der Eltern-PIN (ADR 0109)");
  await B.auf("ohne-pin");
  pruefe((await B.seite()) === "onlineschalter", "„Ohne PIN weiter“: der Schalter „Online“");
  await B.auf("online-an");
  pruefe((await B.seite()) === "schonda" && (await B.namen()).filter((n) => n.startsWith("zeichen-")).length === 17,
    "eingeschaltet: zurueck bei „Ich hab schon einen Wolf“, sechzehn Bildzeichen und ⌫");
  for (const z of karte.code.slice(0, 5)) await B.auf(`zeichen-${z}`);
  await B.foto("6-schonda-tippen");
  for (const z of karte.code.slice(5)) await B.auf(`zeichen-${z}`);
  pruefe(await B.bis(`m.seite === "start"`), "acht Bilder getippt: das Menue, mit dem Profil vom Tablet");
  pruefe(await B.mod(`return pa.aktiv().id;`) === id && await B.mod(`return ea.erfolge().level.probe?.rang;`) === "silber",
    "gleiche ID, gleicher Fortschritt");
  await B.foto("7-handy-mit-profil");

  // --- 4. Auseinander spielen, wieder gleich.
  await A.mod(`ea.erfolgMerken("wieke", { rang: "bronze", baelle: 1, zeit: 200 });`);
  await B.mod(`ea.erfolgMerken("dorf", { rang: "gold", baelle: 5, zeit: 150 }); ea.erfolgMerken("probe", { rang: "gold", baelle: 2, zeit: 70 });`);
  pruefe(await A.bis(`ab.zustand() === "gleich"`) && await B.bis(`ab.zustand() === "gleich"`), "nach jedem Erfolg gleicht jedes Geraet still ab");
  await B.mod(`await ab.abgleichBald();`);
  await A.mod(`await ab.abgleichBald();`);
  const tA = await A.mod(`return JSON.stringify(pa.standLesen(${jsWert(id)}));`), tB = await B.mod(`return JSON.stringify(pa.standLesen(${jsWert(id)}));`);
  const lev = JSON.parse(tA).teile.erfolge.level;
  pruefe(Object.keys(lev).sort().join() === "dorf,probe,wieke" && lev.probe.rang === "gold" && lev.probe.baelle === 3,
    "beide haben alle drei Level, je Level das Beste");
  pruefe(standText(JSON.parse(tA)) === standText(JSON.parse(tB)), "Tablet und Handy sind gleich (bis auf die Reihenfolge der Felder)");

  // --- 4b. Zwei Profile auf einem Geraet (ADR 0083): Spieler 2 spielt mit eigenem Profil, das Tablet
  //     gleicht beide ab, jedes mit seinem eigenen Geheimnis. Spieler 1 bleibt dabei aktiv.
  const id2 = await A.mod(`const p = pa.profilAnlegen(pa.namensVorschlag(), true);
    ea.zusammenMerkenFuer(p.id, "wieke", { rang: "gold", baelle: 4, zeit: 120 }); return p.id;`);
  pruefe(await A.bis(`ab.zustand(${jsWert(id2)}) === "gleich" && ab.zustand() === "gleich"`),
    "Spieler 2 mit eigenem Profil: nach seinem Ergebnis zu zweit sind beide Profile beim Dienst");
  pruefe(await A.mod(`return pa.aktiv().id;`) === id, "Spieler 1 bleibt dabei das aktive Profil");
  {
    const geheim = await A.mod(`return [JSON.parse(pa.profilTeilLesen(${jsWert(id)}, "abgleich")).geheimnis,
      JSON.parse(pa.profilTeilLesen(${jsWert(id2)}, "abgleich")).geheimnis];`);
    const beimDienst = await fetch(`${adresse}/profil/abgleich`, { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: id2, geheimnis: geheim[1], stand: null }) }).then((r) => r.json());
    pruefe(geheim[0] !== geheim[1] && beimDienst.stand?.teile?.zusammen?.level?.wieke?.rang === "gold",
      "jedes Profil hat sein eigenes Geheimnis, und der Dienst haelt das Ergebnis von Spieler 2 in dessen Profil");
  }

  // --- 5. Ohne Netz: die Wolke.
  await B.werten(`(() => { globalThis.echtesFetch = fetch; globalThis.fetch = () => Promise.reject(new Error("kein Netz")); })()`);
  await B.mod(`ea.erfolgMerken("hafen", { rang: "bronze", baelle: 0, zeit: 300 });`);
  await schlaf(400);
  pruefe(await B.mod(`return ab.zustand();`) === "offen", "ohne Netz: „noch nicht abgeglichen“, sonst nichts");
  await B.m(`m.zeigen("start")`);
  pruefe(await B.m("m.wolke?.visible") === true, "die kleine Wolke am Profilschild");
  await B.foto("8-wolke");
  await B.werten(`void (globalThis.fetch = globalThis.echtesFetch)`);
  await B.mod(`await ab.abgleichBald();`);
  pruefe(await B.bis(`ab.zustand() === "gleich" && m.wolke?.visible === false`), "Netz wieder da: abgeglichen, die Wolke geht von selbst");

  // --- 6. Falscher Code.
  await B.auf("profil"); await B.auf("schonda");
  for (let i = 0; i < 8; i++) await B.auf("zeichen-tee");
  pruefe(await B.bis(`m.seite === "schonda" && m.ebene.list.some((o) => typeof o.text === "string" && o.text.includes("Diese Bilder kennt das Spiel nicht"))`),
    "ein falscher Code: eine Zeile, warum, und von vorn");
  await B.foto("9-falscher-code");
  await B.esc();
  pruefe((await B.seite()) === "profile", "Esc: zurueck zu „Wer spielt?“");

  // --- 7. Schule: die Karte als Link (wie nach dem Scannen mit der Handykamera).
  const C = await geraet(PORT + 2, "Schulrechner"); geraete.push(C);
  await C.gehe(karte.link);
  pruefe((await C.seite()) === "linkfrage" && !(await C.werten(`location.hash`)), "der Link fragt, ob hier weitergespielt wird; das Geheimnis ist sofort aus der Adresszeile");
  await C.foto("10-linkfrage");
  await C.auf("ja"); await C.schranke();
  pruefe((await C.seite()) === "onlinepin", "hier noch aus: Elternschranke, dann die Empfehlung der Eltern-PIN");
  await C.auf("ohne-pin");
  pruefe((await C.seite()) === "onlineschalter", "„Ohne PIN weiter“: der Schalter „Online“");
  await C.auf("online-an");
  pruefe(await C.bis(`m.seite === "start"`) && await C.mod(`return pa.aktiv().id;`) === id
    && await C.mod(`return Object.keys(ea.erfolge().level).length;`) === 4, "eingeschaltet: das Profil ist da, mit allen vier Leveln");

  // --- 8. Karte erneuern.
  await A.esc();   // von der Karte zurueck zum Profil
  await A.auf("karte");
  await A.bis(`typeof m.karte === "object" && m.karte?.code`);
  const alteKarte = await A.m("m.karte");
  await A.auf("erneuern");
  pruefe((await A.seite()) === "erneuern" && (await A.m("m.knoepfe[m.wahl].name")) === "nein", "„Karte erneuern?“ - Nein ist vorgewaehlt");
  await A.foto("11-erneuern");
  await A.auf("ja");
  pruefe(await A.bis(`typeof m.karte === "object" && m.karte?.link && m.karte.link !== ${jsWert(alteKarte.link)}`), "erneuert: eine neue Karte mit neuem Link");
  await B.mod(`ab.abgleichBald();`);
  pruefe(await B.bis(`ab.zustand() === "getrennt"`), "das Handy mit der alten Karte ist getrennt ...");
  pruefe(await B.mod(`return Object.keys(ea.erfolge().level).length;`) === 4, "... und behaelt seinen Stand");
  await B.m(`m.zeigen("start")`);
  pruefe(await B.m("m.wolke?.visible") === true, "... die Wolke zeigt es");
  const nachher = await C.gehe(alteKarte.link).then(() => C.seite());
  if (nachher === "linkfrage") await C.auf("ja");
  pruefe(await C.bis(`m.ebene.list.some((o) => typeof o.text === "string" && o.text.includes("Diese Bilder kennt das Spiel nicht"))`), "die alte Karte als Link: unbekannt");

  // --- 9. Loeschen.
  await A.esc();
  pruefe((await A.seite()) === "elternprofil", "zurueck beim Profil");
  await A.auf("loeschen");
  pruefe(await A.steht("auch auf dem Server"), "„Löschen?“ sagt: auch auf dem Server");
  await A.auf("ja");
  await schlaf(600);
  await C.m(`m.zeigen("start")`);
  await C.mod(`ab.abgleichBald();`);
  pruefe(await C.bis(`ab.zustand() === "getrennt"`), "danach: der Schulrechner wird nicht mehr abgeglichen (geloescht)");

  // --- 10. ?level= gleicht nie ab.
  await C.mod(`ea.erfolgMerken("probe", { rang: "platin", baelle: 9, zeit: 10 });`);
  await C.werten(`performance.clearResourceTimings()`);
  await C.gehe(`${SPIEL_URL}?level=probe`);
  await schlaf(1500);
  pruefe(await C.werten(`${MODUL("abgleich-ablage")}.then((ab) => !ab.dienstDa() && !ab.eingeschaltet())`),
    "mit ?level=: kein Dienst, auch wenn der Schalter an ist");
  await C.werten(`${MODUL("erfolge-ablage")}.then((ea) => ea.erfolgMerken("probe", { rang: "gold", baelle: 1, zeit: 1 }))`);
  await schlaf(800);
  pruefe(!(await C.werten(`performance.getEntriesByType("resource").some((e) => e.name.startsWith(${jsWert(adresse)}))`)),
    "... und keine einzige Anfrage an den Dienst");
} catch (f) {
  rot++;
  console.log(`  ROT    ${f.stack ?? f.message}`);
} finally {
  for (const g of geraete) g.schliessen();
  await eigenerDienst?.schliessen();
  await eigeneDb?.schliessen();
}
console.log(rot ? `weiterspielen-pruefen: ROT (${rot})` : "weiterspielen-pruefen: GRUEN");
process.exit(rot ? 1 : 0);
