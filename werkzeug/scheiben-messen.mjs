/**
 * MISST, WIE GROSS EINE GELENKSCHEIBE SEIN DARF.
 *
 * Eine Gelenkscheibe (siehe scheibePfad in kunst/figur-bau.mjs) fuellt die
 * Luecke, die eine Drehung am Gelenk aufreisst. Ist sie zu klein, bleibt
 * die Luecke. Ist sie zu gross, steht sie hervor, sobald sich das Glied
 * wegdreht - am fernen Knie ergab das einen grauen Zipfel, den der
 * Betreiber als "der Fuss nimmt ein Stueck Schienbein mit" gemeldet hat.
 *
 * Die richtige Groesse ist keine Geschmacksfrage, sie ist messbar: Es ist
 * der groesste Kreis um den Drehpunkt, der noch ganz unter dem liegt, was
 * ihn decken soll. Dieses Werkzeug tastet ihn ab, indem es vom Drehpunkt
 * aus in 72 Richtungen geht und meldet, wo die Deckung zuerst aufhoert.
 *
 * Gemessen wird gegen drei Deckungen, weil die Gelenke verschieden sind:
 *
 *   teil    Das Glied selbst. Gilt fuer Knie und Ellbogen: Dort liegt der
 *           Drehpunkt MITTEN im Glied, die Scheibe muss sich darunter
 *           verstecken koennen.
 *   davor   Das Teil, das davor gezeichnet wird (Rumpf). Gilt dort, wo die
 *           Scheibe im Ruhestand ganz verdeckt sein soll.
 *   figur   Die ganze Silhouette. Die aeusserste Grenze: Was darueber
 *           hinausgeht, steht aus der Figur heraus.
 *
 * Huefte und ferne Schulter liegen NICHT im Glied (dort beginnt das Bein
 * erst unter dem Hosensaum). Ihre Scheibe darf deshalb aus dem Glied
 * herausragen - sie bildet den Oberschenkel, den die Vorlage nicht als
 * eigenes Teil hergibt. Fuer sie zaehlt `figur`.
 *
 * Aufruf: node werkzeug/scheiben-messen.mjs [--teile=teile-rig-figur]
 */
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");

const BREITE = 608, HOEHE = 780;

/** Alphamaske einer Teilauswahl, ohne Rand und Saum und ohne Gelenkschnitte. */
async function maske(teile, bau, auswahl) {
  const nur = Object.fromEntries(auswahl.map((n) => [n, teile[n]]).filter(([, v]) => v));
  const svg = figurSvg(nur, {}, { ...bau, SCHEIBEN: {}, GLIEDER: {},
    REIHENFOLGE: bau.REIHENFOLGE.filter((n) => auswahl.includes(n)) },
    { breite: BREITE, hoehe: HOEHE, rand: 0, saum: 0 });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: BREITE } }).render().asPng();
  const { data, info } = await sharp(png).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  return { data, info, sk: info.width / BREITE };
}

/** Groesster Radius um `punkt`, der ganz in der Maske liegt. */
function radius({ data, info, sk }, punkt, hoechstens = 90) {
  const da = (x, y) => {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= info.width || yi >= info.height) return false;
    return data[(yi * info.width + xi) * 4 + 3] > 128;
  };
  const mx = punkt.x * sk, my = punkt.y * sk;
  for (let r = 2; r <= hoechstens; r++) {
    for (let a = 0; a < 72; a++) {
      const w = (a * Math.PI) / 36;
      if (!da(mx + r * Math.cos(w), my + r * Math.sin(w))) return r - 1;
    }
  }
  return hoechstens;
}

export async function scheibenMessen({
  teile: verzeichnis = "teile-rig-figur",
  regeln = "kunst/vorlage/regeln-rig.mjs",
} = {}) {
  const bau = await import(pathToFileURL(regeln).href);
  const teile = await teileLaden(verzeichnis, bau.REIHENFOLGE);
  const ganz = await maske(teile, bau, bau.REIHENFOLGE);

  const zeilen = [];
  for (const name of Object.keys(bau.GLIEDER ?? {})) {
    const allein = await maske(teile, bau, [name]);
    const vorIhm = bau.REIHENFOLGE.slice(bau.REIHENFOLGE.indexOf(name) + 1);
    const davor = await maske(teile, bau, vorIhm);
    for (const [art, punkt] of [["wurzel", bau.GELENKE[name]],
                                ["gelenk", bau.GLIEDER[name].gelenk]]) {
      if (!punkt) continue;
      zeilen.push({ name, art,
        teil: radius(allein, punkt), davor: radius(davor, punkt),
        figur: radius(ganz, punkt),
        ist: bau.SCHEIBEN?.[name]?.[art]?.r ?? null });
    }
  }
  return zeilen;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const wert = (n, s) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1] ?? s;
  const zeilen = await scheibenMessen({ teile: wert("teile", "teile-rig-figur"),
                                        regeln: wert("regeln", "kunst/vorlage/regeln-rig.mjs") });
  console.log("\n  Groesster Radius, der noch gedeckt ist:\n");
  console.log("    Teil           Stelle   im Teil   davor   in der Figur   gesetzt");
  for (const z of zeilen) {
    const grenze = z.art === "wurzel" ? z.figur : Math.min(z.teil, z.figur);
    const urteil = z.ist == null ? "" : z.ist <= grenze ? "  ok" : `  ZU GROSS (hoechstens ${grenze})`;
    console.log(`    ${z.name.padEnd(14)} ${z.art.padEnd(8)} ${String(z.teil).padStart(5)}`
      + `   ${String(z.davor).padStart(5)}   ${String(z.figur).padStart(10)}`
      + `   ${String(z.ist ?? "-").padStart(7)}${urteil}`);
  }
  console.log("");
  console.log("  ZU GROSS heisst: nicht gedeckt - nicht automatisch falsch.");
  console.log("  Eine GELENKscheibe soll gedeckt sein; steht sie heraus, ist sie");
  console.log("  ein grauer Keil. Eine WURZELscheibe an der Huefte soll dagegen");
  console.log("  zu sehen sein - sie fuellt die Luecke zwischen Hose und Bein.");
  console.log("  Bei ihr entscheidet das Bild, nicht diese Zahl.");
  console.log("");
}
