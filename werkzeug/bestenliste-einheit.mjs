#!/usr/bin/env node
/**
 * Prueft die Regeln der Bestenliste (ADR 0060) ohne Browser und ohne Dienst -
 * schnell genug fuer jeden CI-Lauf:
 *
 *   node werkzeug/bestenliste-einheit.mjs
 *
 * Das Format eines Laufs (src/logik/lauf.ts): was es annimmt, was nicht, und
 * welche Regelfassung es nachspielt (ADR 0082). Das
 * Urteil nach dem Nachspielen: Werte nur aus dem Nachspielen, gefaelschte
 * Laeufe abgelehnt. Die Rangfolge und die Namen (src/logik/bestenliste.ts).
 *
 * Ob ein gefaelschter Lauf beim Nachspielen wirklich scheitert, kann nur ein
 * Browser zeigen: werkzeug/bestenliste-pruefen.mjs. Hier wird das Urteil mit
 * den Ergebnissen gefuettert, die das Nachspielen dort liefert.
 */
import { faelschungen, fernLaufAus, laufAusArchiv, laufAusZuzweit, alsMensch, levelSumme, LAUF } from "./bestenliste-laeufe.mjs";
import { bildZeichen } from "../src/logik/fern.ts";
import { anzeigeName, besser, GAST_NAME, grundText, listen, listenName, listenZeit, paarName, statusText, unterscheidung, untergrenzeMs, vergleichen, vorabWerte } from "../src/logik/bestenliste.ts";
import { lesen as einstellungenLesen, VOR } from "../src/logik/einstellungen.ts";
import { chmodSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gesundDatei, gesundLesen, gesundSchreiben } from "../server/pruefer/gesund.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";

let rot = 0, gruen = 0;
const pruefe = (ok, text) => { if (ok) gruen++; else rot++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);
const { laufPruefen, urteilen, base64Aus, base64Lesen, zahlenAus, zahlenLesen, FEST_MS, HOECHSTENS_BILDER, LISTEN_LEVEL } = LAUF;
const fehler = (lauf) => { const p = laufPruefen(lauf); return p.ok ? "ok" : p.fehler; };

// --- 1. Format -------------------------------------------------------------------------
abschnitt("1. Das Format eines Laufs");
const probe = laufAusArchiv("probe", "durchkommer");
const schleuse = laufAusZuzweit("schleuse");
const wallhecken = laufAusZuzweit("wallhecken");
const muehle = laufAusZuzweit("muehle");
pruefe(fehler(probe) === "ok" && fehler(schleuse) === "ok" && fehler(wallhecken) === "ok" && fehler(muehle) === "ok",
  "echte Bestwege (allein, zu zweit in allen Koop-Leveln) halten die Form");
const pd = laufPruefen(probe).daten;
pruefe(pd.kategorie === "allein" && laufPruefen(schleuse).daten.kategorie === "zuzweit"
  && laufPruefen(wallhecken).daten.kategorie === "zuzweit", "Kategorie aus der Spielerzahl");
pruefe(pd.zeitMs === Math.round(probe.bilder * FEST_MS), `Zeit im festen Takt: Bilder × 1/60 s (${pd.zeitMs} ms)`);
const mensch = alsMensch(probe, (i) => (i % 2 ? 16 : 17.5));
pruefe(laufPruefen(mensch).daten.zeitMs === Math.round(Math.ceil(probe.bilder / 2) * 17.5 + Math.floor(probe.bilder / 2) * 16),
  "Zeit im Takt eines Menschen: Summe der Bildlaengen");
const zuf = Uint8Array.from({ length: 1000 }, (_, i) => (i * 37) & 255);
pruefe(base64Aus(zuf) === Buffer.from(zuf).toString("base64") && Buffer.from(base64Lesen(base64Aus(zuf))).equals(Buffer.from(zuf)),
  "Base64 wie Node, hin und zurueck");
const zahlen = Float64Array.from([16.66, 0, 250, 1e-9, 33.333333333]);
pruefe(zahlenLesen(zahlenAus(zahlen)).every((z, i) => z === zahlen[i]), "Bildlaengen bitgenau hin und zurueck");
pruefe(base64Lesen("ab$=") === null && base64Lesen("abc") === null, "kaputtes Base64 wird nicht gelesen");
const KAPUTT = [
  ["kein Objekt", null, "form"], ["falsche Art", { ...probe, art: "x" }, "form"], ["Version 2", { ...probe, version: 2 }, "form"],
  ["Bau mit Leerzeichen", { ...probe, bau: "a b" }, "form"], ["Pruefsumme kein Hex", { ...probe, levelPruefsumme: "xyz" }, "form"],
  ["Startwert negativ", { ...probe, startwert: -1 }, "form"], ["Physikrest zu gross", { ...probe, physikRest: 17 }, "form"],
  ["unbekanntes Level", { ...probe, level: "mond" }, "level"], ["Testbuehne", { ...probe, level: "koop-probe" }, "level"],
  ["drei Spieler", { ...probe, spieler: 3 }, "spieler"], ["allein im Level fuer zwei", { ...probe, level: "schleuse" }, "spieler"],
  ["Eingaben zu kurz", { ...probe, bilder: probe.bilder + 1 }, "eingaben"],
  ["unbenutzte Bits", { ...probe, bilder: 2, eingaben: base64Aus(Uint8Array.from([1, 32])) }, "eingaben"],
  ["fest mit Bildlaengen", { ...probe, deltaMs: zahlenAus(new Float64Array(probe.bilder)) }, "takt"],
  ["mensch ohne Bildlaengen", { ...probe, takt: "mensch" }, "takt"],
  ["Bild ueber 250 ms", alsMensch(probe, (i) => (i === 9 ? 251 : 16)), "takt"],
  ["Bildlaenge NaN", alsMensch(probe, (i) => (i === 9 ? NaN : 16)), "takt"],
  ["Bildlaenge negativ", alsMensch(probe, (i) => (i === 9 ? -1 : 16)), "takt"],
  ["zu viele Bilder", { ...probe, bilder: HOECHSTENS_BILDER + 1 }, "zu-lang"],
  ["ueber 15 Minuten", (() => { const n = 4000; return { ...probe, takt: "mensch", bilder: n,
    eingaben: base64Aus(new Uint8Array(n)), deltaMs: zahlenAus(new Float64Array(n).fill(240)) }; })(), "zu-lang"],
  ["Geraetewerte unlesbar", { ...probe, geraet: { rang: "diamant", baelle: 1, zeitMs: 1 } }, "form"],
  ["Regelfassung 3", { ...probe, regel: 3 }, "form"], ["Regelfassung als Text", { ...probe, regel: "2" }, "form"],
];
for (const [name, lauf, erwartet] of KAPUTT) pruefe(fehler(lauf) === erwartet, `${name}: ${fehler(lauf)}`);
const extra = laufPruefen({ ...probe, boese: "<script>" });
pruefe(extra.ok && !("boese" in extra.daten.lauf), "unbekannte Felder fallen weg");
// Regelfassung (ADR 0082): neu gebaute Laeufe tragen die aktuelle, alte ohne Feld sind Fassung 1.
const { REGEL, regelVon } = LAUF;
const { regel: _r, ...ohneRegel } = probe;
pruefe(REGEL === 2 && probe.regel === REGEL && laufPruefen(probe).daten.lauf.regel === 2,
  "ein neu gebauter Lauf traegt die aktuelle Regelfassung (2)");
pruefe(fehler(ohneRegel) === "ok" && laufPruefen(ohneRegel).daten.lauf.regel === 1 && regelVon(ohneRegel) === 1,
  "ein Lauf ohne Regelfassung (vor ADR 0082) gilt und wird nach Fassung 1 nachgespielt");
pruefe(laufPruefen({ ...probe, regel: 1 }).daten.lauf.regel === 1, "Fassung 1 ausdruecklich geht auch");
pruefe(LISTEN_LEVEL.length === 11 && LISTEN_LEVEL.includes("moor") && LISTEN_LEVEL.includes("wallhecken") && LISTEN_LEVEL.includes("muehle") && !LISTEN_LEVEL.includes("koop-probe"),
  `Listen fuer ${LISTEN_LEVEL.join(", ")}`);
pruefe(listen().find((l) => l.level === "schleuse").kategorien.join() === "zuzweit"
  && listen().find((l) => l.level === "wallhecken").kategorien.join() === "zuzweit"
  && listen().find((l) => l.level === "muehle").kategorien.join() === "zuzweit"
  && listen().find((l) => l.level === "probe").kategorien.join() === "allein,zuzweit", "Koop-Level nur zu zweit, sonst beides");

// Online zu zweit (ADR 0058): fern-lauf -> Lauf
const { laufAusFern } = LAUF;
const fl = fernLaufAus("schleuse");
const ausFern = laufAusFern(fl);
pruefe(ausFern && ausFern.eingaben === schleuse.eingaben && ausFern.bilder === schleuse.bilder && ausFern.startwert === schleuse.startwert
  && ausFern.takt === "fest" && ausFern.physikRest === 0 && fehler(ausFern) === "ok", "fern-lauf wird derselbe Lauf wie die Folge zu zweit");
let rund = true;
for (let a = 0; a < 32 && rund; a++) for (let b = 0; b < 32; b++) {
  const l = laufAusFern({ ...fl, ergebnis: { ...fl.ergebnis, bilder: 1 }, folge: [{ t: bildZeichen(a, b), n: 1 }] });
  const m = l && laufPruefen(l).ok ? laufPruefen(l).daten.masken : null;
  if (!m || m[0] !== a || m[1] !== b) { rund = false; break; }
}
pruefe(rund, "alle 32 × 32 Tastenpaare: bildZeichen und laufAusFern passen zusammen");
pruefe(laufAusFern({ ...fl, ergebnis: { ...fl.ergebnis, ende: "abgebrochen" } }) === null, "abgebrochener Lauf online wird keiner");
pruefe(laufAusFern({ ...fl, ergebnis: { ...fl.ergebnis, bilder: fl.ergebnis.bilder + 1 } }) === null, "Folge kuerzer als die Bilder: keiner");
pruefe(laufAusFern({ ...fl, folge: [{ t: "RX", n: fl.ergebnis.bilder }] }) === null, "fremdes Tastenzeichen: keiner");
pruefe(laufAusFern({ ...fl, art: "lauf" }) === null && laufAusFern(null) === null, "keine Aufzeichnung: keiner");

// --- 2. Urteil -------------------------------------------------------------------------
abschnitt("2. Das Urteil: nur was das Nachspielen ergibt");
// So meldet die Pruefseite probe/durchkommer (gemessen, wissen/2026-12-25-bestenliste-nachspielen.md).
const echt = { ende: "geschafft", bilder: 4423, levelPruefsumme: levelSumme("probe"), rang: "bronze", baelle: 11, endPruefsumme: "d943395d" };
let u = urteilen(pd, echt);
pruefe(u.eingetragen && u.rang === "bronze" && u.baelle === 11 && u.zeitMs === pd.zeitMs, "echter Lauf: eingetragen, Werte aus dem Nachspielen");
const NACH = {   // was das Nachspielen je Faelschung ergibt (Messung mit Chromium)
  "Zeit vom Geraet halbiert": echt,
  "Eingaben ab einem Viertel geleert": { ...echt, ende: "fertig", rang: null, baelle: 2 },
  "jede zweite Sekunde ohne Sprung": { ...echt, ende: "fertig", rang: null, baelle: 1 },
  "200 Bilder am Ende abgeschnitten": { ...echt, ende: "fertig", bilder: 4223, rang: null },
  "60 leere Bilder angehaengt": echt,
  "falsche Leveldaten-Pruefsumme": echt,
  "Takt mensch mit halb so langen Bildern": { ...echt, ende: "fertig", rang: null, baelle: 3 },
};
for (const f of faelschungen(probe)) {
  const d = laufPruefen(f.lauf);
  if (!d.ok) { pruefe(false, `${f.name}: Form ${d.fehler}`); continue; }
  u = urteilen(d.daten, NACH[f.name]);
  const ok = f.erwartet.status === "eingetragen"
    ? u.eingetragen && u.zeitMs === f.erwartet.zeitMs && u.rang === "bronze"
    : !u.eingetragen && u.grund === f.erwartet.grund;
  pruefe(ok, `${f.name}: ${u.eingetragen ? `eingetragen mit ${u.zeitMs} ms, ${u.rang}` : `abgelehnt (${u.grund})`}`);
}
pruefe(urteilen(pd, { ...echt, ende: "gestorben", rang: null }).grund === "nicht-geschafft", "gestorben: nicht anerkannt");
pruefe(urteilen(pd, { ...echt, rang: null }).grund === "nicht-geschafft", "geschafft ohne Pokal: nicht anerkannt");
pruefe(grundText("laenge").length > 10 && grundText("???").length > 10, "jeder Grund hat einen Satz");

// --- 3. Rangfolge ----------------------------------------------------------------------
abschnitt("3. Rangfolge: Pokal, Baelle, Zeit, wer zuerst da war");
const e = (rang, baelle, zeitMs, eingereicht = 0) => ({ rang, baelle, zeitMs, eingereicht });
const liste = [e("gold", 30, 60000), e("platin", 40, 90000), e("gold", 30, 55000), e("gold", 31, 99000), e("bronze", 50, 1000),
               e("platin", 40, 90000, 5), e("platin", 40, 90000, 2)];
const sortiert = [...liste].sort(vergleichen).map((x) => `${x.rang}/${x.baelle}/${x.zeitMs}/${x.eingereicht}`);
pruefe(sortiert.join(" ") === "platin/40/90000/0 platin/40/90000/2 platin/40/90000/5 gold/31/99000/0 gold/30/55000/0 gold/30/60000/0 bronze/50/1000/0",
  sortiert.join("  "));
pruefe(besser(e("silber", 1, 1), e("bronze", 99, 1)) && !besser(e("gold", 5, 100), e("gold", 5, 100)), "besser: streng, Gleichstand ist nicht besser");

// --- 4. Namen ---------------------------------------------------------------------------
abschnitt("4. Namen nur aus den Wortlisten, dazu eine Nummer");
pruefe(listenName({ name: "Flinker Wolf", zahl: 7 }) === "Flinker Wolf 7", "Name aus der Wortliste");
pruefe(listenName({ name: "Kevin", zahl: 7 }) === null, "frei getippt: nicht in der Liste");
pruefe(listenName({ name: "Flinker Wolf", zahl: 88 }) === null && listenName({ name: "Flinker Wolf", zahl: 0 }) === null
  && listenName({ name: "Flinker Wolf", zahl: 100 }) === null, "gesperrte oder unmoegliche Zahl: nicht in der Liste");
pruefe(/^\d{4}$/.test(unterscheidung("abc123def456")) && unterscheidung("abc123def456") === unterscheidung("abc123def456")
  && unterscheidung("abc123def456") !== unterscheidung("abc123def457"), `Nummer: vier Ziffern, fest je Profil (${unterscheidung("abc123def456")})`);
pruefe(anzeigeName({ name: "Kevin", zahl: 1 }, "x").startsWith("Treuer Wolf · "), "zur Sicherheit ein Ersatzname, nie ein fremder Text");
pruefe(listenZeit(73717) === "1:13,72" && listenZeit(9990) === "9,99 s" && listenZeit(60000) === "1:00,00", "Zeit: 1:13,72 und 9,99 s");

// Zu zweit (ADR 0086): beide Namen, Spieler 1 zuerst; ohne Profil fuer den anderen "& Gast".
pruefe(paarName(["Flinker Wolf 7 · 4821", "Kluge Möwe 3 · 1234"], false) === "Flinker Wolf 7 · 4821 & Kluge Möwe 3 · 1234",
  "zu zweit: Name & Name");
pruefe(paarName(["Flinker Wolf 7 · 4821"], true) === `Flinker Wolf 7 · 4821 & ${GAST_NAME}`, "zu zweit mit Gast: Name & Gast");
pruefe(paarName(["Flinker Wolf 7 · 4821"], false) === "Flinker Wolf 7 · 4821",
  "zu zweit, der andere hat (noch) nicht eingereicht: nur der eine Name");

// --- 4b. Vorlaeufig ---------------------------------------------------------------------
abschnitt("4b. Vorlaeufig in der Liste: nur moegliche Werte des Geraets (ADR 0080)");
const mitGeraet = (lauf, geraet) => laufPruefen({ ...lauf, geraet }).daten;
const probeS = laufAusArchiv("probe", "sammler");
let v = vorabWerte(mitGeraet(probe, { rang: "bronze", baelle: 11, zeitMs: 1 }));
pruefe(v && v.rang === "bronze" && v.baelle === 11 && v.zeitMs === pd.zeitMs,
  `Pokal und Baelle vom Geraet, die Zeit aus den Bildlaengen des Laufs (${v?.zeitMs} ms, nicht die 1 ms des Geraets)`);
pruefe(vorabWerte(laufPruefen(probe).daten) === null, "ohne Werte des Geraets: nicht vorlaeufig");
pruefe(vorabWerte(mitGeraet(probe, { rang: "gold", baelle: 44, zeitMs: 1 })) === null, "mehr Baelle, als das Level hat (43): nicht vorlaeufig");
pruefe(vorabWerte(mitGeraet(probe, { rang: "gold", baelle: -1, zeitMs: 1 })) === null, "negative Baelle: nicht vorlaeufig");
pruefe(vorabWerte(mitGeraet(probe, { rang: "platin", baelle: 42, zeitMs: 1 })) === null, "Platin ohne alle Baelle: nicht vorlaeufig");
pruefe(vorabWerte(mitGeraet(probeS, { rang: "platin", baelle: 43, zeitMs: 1 }))?.rang === "platin", "Platin mit allen 43 Baellen: vorlaeufig");
const kurz = { ...probe, bilder: 600, eingaben: base64Aus(new Uint8Array(600)), geraet: { rang: "gold", baelle: 30, zeitMs: 10000 } };
pruefe(fehler(kurz) === "ok" && vorabWerte(laufPruefen(kurz).daten) === null,
  `10 s fuer Durchs Fehn (Untergrenze ${Math.round(untergrenzeMs("probe") / 1000)} s): nicht vorlaeufig`);
const BESTWEGE = ["probe", "wieke", "dorf", "gallimarkt", "hafen", "meer", "bosseln", "moor"].map((l) => laufAusArchiv(l, "durchkommer")).concat([schleuse, wallhecken, muehle]);
const knapp = BESTWEGE.map((w) => ({ level: w.level, anteil: laufPruefen(w).daten.zeitMs / untergrenzeMs(w.level) }));
pruefe(knapp.every((k) => k.anteil > 1.3),
  `jeder gelernte Bestweg liegt weit ueber der Untergrenze (${knapp.map((k) => `${k.level} ${k.anteil.toFixed(2)}`).join(", ")})`);
pruefe(statusText("wartet", true) === "Deine Zeit steht schon drin und wird noch geprüft." && statusText("pruefen") === "Deine Zeit wird geprüft.",
  "eigener Status: „steht schon drin und wird noch geprüft“, solange er vorlaeufig drin steht");
pruefe(grundText("absturz") !== grundText("???") && grundText("zeit") !== grundText("???"), "eigener Satz fuer Frist und Absturz bei gesundem Browser");

// --- 5. Schalter -----------------------------------------------------------------------
// Seit ADR 0066 kommt die Liste mit dem einen Schalter "Online"; `bestenliste` wird nur noch
// fuer aeltere Fassungen gleich `online` mitgeschrieben.
abschnitt("5. Der Schalter");
const lies = (o) => einstellungenLesen(JSON.stringify({ version: 1, ...o }));
pruefe(VOR.online === false && VOR.bestenliste === false && einstellungenLesen(null).online === false, "zuerst aus");
pruefe(lies({ abgleich: true }).online === true && lies({ abgleich: true }).bestenliste === true,
  "aeltere Einstellungen mit Weiterspielen an: Online an, die Liste kommt mit (Migration, ADR 0066)");
pruefe(lies({ bestenliste: "ja" }).online === false && lies({ bestenliste: true }).online === true
  && lies({ online: true }).bestenliste === true, "nur true schaltet ein; Online und Liste gehen zusammen");

// --- Gesundheitsauskunft des Pruef-Arbeiters (ADR 0080): eigener Ordner, nur fuer diesen Nutzer ---
{
  const basis = wegwerfProfil("bestenliste-einheit").pfad;
  try {
    pruefe(/fehntjer-woelfe-pruefer[\\/]gesund\.json$/.test(gesundDatei({})) && gesundDatei({ PRUEFER_GESUND_DATEI: "x" }) === "x",
      "Gesundheitsauskunft: Vorgabe im eigenen Unterordner, sonst PRUEFER_GESUND_DATEI");
    const datei = join(basis, "neu", "gesund.json"), jetzt = Date.now();
    gesundSchreiben(datei, { gesund: true, zeit: jetzt, geprueft: jetzt });
    writeFileSync(`${datei}.${process.pid}.neu`, "Rest", { mode: 0o600 });
    gesundSchreiben(datei, { gesund: false, zeit: jetzt, geprueft: jetzt, fehler: "kaputt" });
    const r = gesundLesen(datei, { jetzt });
    pruefe(!r.ok && r.stand?.fehler === "kaputt", "Gesundheitsauskunft: Ordner angelegt, Rest einer Nebendatei stoert nicht, wird ueberschrieben");
    if (process.platform !== "win32") {
      pruefe((statSync(join(basis, "neu")).mode & 0o777) === 0o700 && (statSync(datei).mode & 0o777) === 0o600,
        "Gesundheitsauskunft: Ordner 0700, Datei 0600");
      const offen = join(basis, "offen");
      gesundSchreiben(join(offen, "gesund.json"), { gesund: true, zeit: jetzt });
      chmodSync(offen, 0o777);
      let abgelehnt = null;
      try { gesundSchreiben(join(offen, "gesund.json"), { gesund: true, zeit: jetzt }); } catch (f) { abgelehnt = f.message; }
      pruefe(/andere schreiben/.test(abgelehnt ?? ""), `Gesundheitsauskunft: Ordner, in den andere schreiben duerfen, wird verweigert (${abgelehnt})`);
    }
  } finally { rmSync(basis, { recursive: true, force: true }); }
}

console.log(`\n${gruen} gruen, ${rot} rot`);
process.exit(rot ? 1 : 0);
