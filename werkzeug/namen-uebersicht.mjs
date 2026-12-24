#!/usr/bin/env node
/**
 * DIE NAMENSLISTEN ZUM DURCHSEHEN (ADR 0044, ADR 0047).
 *
 * Schreibt plaene/2026-12-24-namen-wortlisten.md aus src/logik/namen.ts:
 * alle Woerter mit ihren drei Formen, die Zahl der Kombinationen, 30
 * Beispiele und - aus GESTRICHEN unten - was bewusst fehlt und warum.
 *
 *   node werkzeug/namen-uebersicht.mjs
 *
 * GESTRICHEN ist zugleich eine Sperre: werkzeug/profile-pruefen.mjs meldet
 * rot, wenn eines dieser Woerter wieder in den Listen steht.
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ADJEKTIVE, GESPERRTE_PAARE, GESPERRTE_ZAHLEN, NOMEN, ZAHL_BIS, alleNamen, gebeugt, nameWuerfeln, zahlWuerfeln } from "../src/logik/namen.ts";
import { zufallAus } from "../src/logik/zufall.ts";

/** Was bewusst nicht in den Listen steht. Ein Grund je Gruppe. */
export const GESTRICHEN = {
  adjektive: [
    [["heiß", "scharf", "süß", "geil", "sexy", "kess", "flott"], "anzüglich, sobald ein Tier dahintersteht („flotte Biene“, „heiße Schnecke“)"],
    [["fix"], "„Fixer“ ist auch ein Wort für Drogenabhängige"],
    [["blau"], "heißt auch betrunken"],
    [["rot", "schwarz", "braun", "grün", "gelb", "grau"], "politisch oder rassistisch belegt; „Roter Stern“ ist ein echter Verein, „Grauer Wolf“ das Zeichen einer rechtsextremen Bewegung"],
    [["dick", "dünn", "klein", "groß", "lahm", "langsam", "faul", "dumm", "böse", "einsam"], "Spott über Körper oder Können, oder düster („einsamer Wolf“, „böser Wolf“, „lahme Ente“)"],
    [["hell"], "„ein Helles“ ist ein Bier"],
    [["frisch"], "vor einem Tier klingt es nach Fleisch"],
    [["weise"], "klingt wie „Waise“"],
    [["nordisch"], "rassistisch belegt"],
    [["friesisch", "ostfriesisch"], "Herkunft als Eigenschaft; dazu die Ostfriesenwitze"],
    [["kühn"], "so heißt auch eine Lebensmittelmarke"],
    [["windig", "listig", "zappelig"], "abwertend („windiger Typ“)"],
    [["sausend"], "„einen sausen lassen“"],
    [["lieb", "brav", "putzig", "winzig"], "für Zehn- bis Zwölfjährige peinlich"],
    [["edel", "dunkel", "müde", "hoch"], "Beugung mit Sonderregel (edler, dunkle, müder, hoher) – lieber gar nicht als einmal falsch"],
    [["prima", "super", "spitze", "klasse", "lila", "rosa"], "lassen sich nicht beugen"],
  ],
  nomen: [
    [["Schnecke", "Biene", "Maus", "Katze", "Hase", "Muschel", "Eichel", "Pflaume", "Gurke", "Banane", "Nuss"], "anzüglich oder Schimpfwort, sobald ein Adjektiv davorsteht"],
    [["Gans", "Kuh", "Sau", "Schwein", "Ziege", "Esel", "Affe", "Ratte", "Huhn", "Pute", "Zicke", "Schaf", "Kamel", "Ochse", "Hund", "Qualle", "Kröte"], "gängige Schimpfwörter (nur der Seehund ist drin)"],
    [["Walross", "Hering", "Wattwurm"], "Spott über den Körper"],
    [["Hengst", "Stute", "Bock"], "anzüglich"],
    [["Kater"], "auch das Gefühl nach zu viel Alkohol"],
    [["Meise", "Kauz"], "„eine Meise haben“, „komischer Kauz“"],
    [["Faultier", "Seepferdchen"], "Spott: faul; Schwimmabzeichen der Kleinsten"],
    [["Fuchs", "Keiler"], "Gegner im Spiel"],
    [["Uhu", "Kicker", "Mannschaft"], "Markennamen (Klebstoff, Zeitschrift, Nationalmannschaft)"],
    [["Fohlen", "Kleeblatt", "Zebra"], "Spitznamen echter Vereine"],
    [["Schwalbe"], "im Fußball das vorgetäuschte Foul"],
    [["Latte", "Torlatte", "Pfosten"], "anzüglich bzw. Schimpfwort"],
    [["Schuss", "Torschuss"], "„goldener Schuss“ (Drogen), „einen Schuss haben“"],
    [["Fahne"], "„eine Fahne haben“; dafür steht die Eckfahne drin"],
    [["Sieg"], "Nähe zu Nazi-Parolen"],
    [["Moor"], "klingt wie ein rassistisches Wort"],
    [["Tee", "Kristall", "Krokodil", "Pilz"], "klingt nach Drogen oder ist der Name einer"],
    [["Schneeflocke"], "Schimpfwort für Empfindliche"],
    [["Tornado", "Orkan", "Hai"], "Kampfflugzeug, Unglück, Horrorfilm („Weißer Hai“)"],
    [["Torwart", "Stürmer", "Kapitän", "Schiri"], "Personen tragen ein Geschlecht, Tiere und Dinge nicht"],
    [["Käfer", "Ente"], "Automarken; „flotter Käfer“, „lahme Ente“"],
    [["Kahn", "Torfkahn"], "Oliver Kahn, ein echter Torwart"],
    [["Taube", "Elf"], "mehrdeutig (die Taube = gehörlose Frau; der Elf, die Elf)"],
    [["Grätsche", "Abseits"], "Foul bzw. „ins Abseits geraten“"],
    [["Löwenzahn"], "Titel einer Fernsehsendung"],
  ],
};

/** Steht ein Grenzfall drin, dann mit Absicht. Hier zum Nachsehen. */
const GRENZFAELLE = [
  ["Möwe", "ist im Hafen-Level die, die den Ball holt (ADR 0042). Gehört trotzdem an die Küste."],
  ["Adler, Löwe, Storch", "im Plural Spitznamen echter Vereine (Frankfurt, 1860, Kiel). Einzeln und mit Adjektiv kein Vereinsname."],
  ["Goldener Ball", "heißt auch ein Fußballpreis. Kein Markenname, darum drin."],
  ["frech, wild", "für Kinder eher Lob („frecher Lupfer“, „wilde Hummel“)."],
  ["gemütlich, verträumt", "freundlich gemeint, vor einem Fußballwort aber leicht ironisch („gemütlicher Konter“)."],
  ["Torf, Watt, Kluntje, Wieke", "Fehn und Küste; Kinder von dort kennen sie, andere lernen sie."],
  ["Rabe, Elster", "„Unglücksrabe“, „diebische Elster“ – mit den Adjektiven hier nicht gemeint."],
];

const zeile = (z) => `| ${z.join(" | ")} |`;
const GRUPPE = { tiere: "Tiere", fussball: "Fußball", kueste: "Küste und Fehn", natur: "Natur" };
const ARTIKEL = { m: "der", f: "die", n: "das" };

function schreiben() {
  const namen = alleNamen();
  const zahlen = ZAHL_BIS - GESPERRTE_ZAHLEN.length;
  const z = zufallAus(20261224);
  const beispiele = Array.from({ length: 30 }, () => `${nameWuerfeln(z)} ${zahlWuerfeln([], z)}`);
  const anzahl = (g) => NOMEN.filter((n) => n.g === g).length;

  const t = [];
  t.push("# Namen für Profile: die Wortlisten", "");
  t.push("**Stand:** 24.12.2026. **Zur Durchsicht durch den Eigentümer**, bevor die Oberfläche sie benutzt.");
  t.push("**Erzeugt** von `werkzeug/namen-uebersicht.mjs` aus [`src/logik/namen.ts`](../src/logik/namen.ts). Wer ein Wort");
  t.push("ändert, ändert es dort und lässt das Werkzeug neu schreiben. **Entscheidung:** [ADR 0044](../decisions/0044-profile-koop-level-und-fell-im-fanshop.md),");
  t.push("[ADR 0047](../decisions/0047-profile-auf-dem-geraet.md).", "");
  t.push("## So entsteht ein Name", "");
  t.push("Ein Adjektiv, ein Nomen und eine Zahl: **„Flinker Wolf 7“**. Das Adjektiv richtet sich nach dem Geschlecht");
  t.push("des Nomens: „Flinker Wolf“, „Flinke Möwe“, „Flinkes Reh“. Jedes Paar ist gleich wahrscheinlich.", "");
  t.push("- Eine freie Eingabe gibt es nicht. So entsteht kein Klarname, und kein Kind kann einem anderen einen gemeinen Namen geben.");
  t.push("- Doppelte Namen sind erlaubt. Heißen zwei Profile auf einem Gerät gleich, bekommen sie verschiedene Zahlen.");
  t.push(`- Die Zahl läuft von 1 bis ${ZAHL_BIS}, ohne ${GESPERRTE_ZAHLEN.join(", ")} (Codes für Rechtsextremes, 69 anzüglich).`, "");
  t.push("## Wie viele", "");
  t.push(zeile(["", "Zahl"]), zeile(["---", "---:"]));
  t.push(zeile(["Adjektive", ADJEKTIVE.length]));
  t.push(zeile(["Nomen", `${NOMEN.length} (${anzahl("m")} der, ${anzahl("f")} die, ${anzahl("n")} das)`]));
  t.push(zeile(["gesperrte Paare", GESPERRTE_PAARE.length]));
  t.push(zeile(["**Namen ohne Zahl**", `**${namen.length.toLocaleString("de-DE")}**`]));
  t.push(zeile(["Zahlen", zahlen]));
  t.push(zeile(["Namen mit Zahl", (namen.length * zahlen).toLocaleString("de-DE")]));
  t.push("", `Der längste Name hat ${Math.max(...namen.map((n) => n.length))} Zeichen („${namen.reduce((a, b) => (b.length > a.length ? b : a))}“).`);
  t.push("Auf einer Kachel steht er in zwei Zeilen: Adjektiv oben, Nomen und Zahl darunter.", "");
  t.push("## 30 Beispiele", "", "Gezogen wie im Spiel, mit festem Startwert:", "");
  for (let i = 0; i < 30; i += 3) t.push(`- ${beispiele.slice(i, i + 3).join(" · ")}`);
  t.push("", "## Die Adjektive", "", zeile(["Grundform", "der …", "die …", "das …"]), zeile(["---", "---", "---", "---"]));
  for (const a of ADJEKTIVE) t.push(zeile([a, gebeugt(a, "m"), gebeugt(a, "f"), gebeugt(a, "n")]));
  t.push("", "## Die Nomen", "");
  for (const [g, titel] of Object.entries(GRUPPE)) {
    t.push(`**${titel}**`, "");
    for (const ge of ["m", "f", "n"]) {
      const w = NOMEN.filter((n) => n.gruppe === g && n.g === ge).map((n) => n.wort);
      if (w.length) t.push(`- *${ARTIKEL[ge]}:* ${w.join(", ")}`);
    }
    t.push("");
  }
  t.push("## Gesperrte Paare", "", "Beide Wörter sind allein harmlos, erst das Paar meint etwas anderes.", "");
  for (const [a, n, grund] of GESPERRTE_PAARE) t.push(`- **${gebeugt(a, NOMEN.find((x) => x.wort === n).g)} ${n}:** ${grund}`);
  t.push("", "## Gestrichen, und warum", "");
  t.push("Geprüft wurde jedes Wort gegen jedes Wort der anderen Liste. Ein Wort, das auch nur in einem Paar");
  t.push("beleidigend, anzüglich, peinlich oder zweideutig wird, ist ganz gestrichen; Sperrpaare gibt es nur, wo das zu viel wäre.", "");
  t.push("**Adjektive**", "");
  for (const [w, grund] of GESTRICHEN.adjektive) t.push(`- ${w.join(", ")}: ${grund}`);
  t.push("", "**Nomen**", "");
  for (const [w, grund] of GESTRICHEN.nomen) t.push(`- ${w.join(", ")}: ${grund}`);
  t.push("", "## Grenzfälle, die drin sind", "", "Bewusst aufgenommen. Wenn eines davon nicht passt: streichen.", "");
  for (const [w, grund] of GRENZFAELLE) t.push(`- **${w}:** ${grund}`);
  t.push("", "## Was nicht geprüft werden kann", "");
  t.push("- Ob ein Name an einer bestimmten Schule ein Spitzname für jemanden ist. Dafür gibt es „Neu würfeln“.");
  t.push("- Zwei Profile nebeneinander ergeben keinen Satz; jedes steht auf seiner eigenen Kachel.");
  t.push("");
  const ziel = new URL("../plaene/2026-12-24-namen-wortlisten.md", import.meta.url);
  writeFileSync(ziel, t.join("\n"));
  console.log(`geschrieben: ${fileURLToPath(ziel)} (${namen.length} Namen)`);
}

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) schreiben();
