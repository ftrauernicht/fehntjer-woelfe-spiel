/**
 * Baut einen Teilesatz aus mehreren Vorlagen zusammen.
 *
 * ADR 0008: Jedes Koerperteil kommt aus der Quelle, die es am besten zeigt.
 * Der Kopf traegt den Charakter und kommt deshalb nur aus kanonischen
 * Bildern; Gliedmassen kommen aus erzeugten Referenzposen, weil sie dort
 * frei vom Koerper stehen.
 *
 * Damit ein uebernommenes Teil passt, wird es
 *   1. um seinen eigenen Drehpunkt auf den Ursprung geschoben,
 *   2. auf den Massstab der Zielvorlage gebracht,
 *   3. auf den Drehpunkt der Zielvorlage gesetzt.
 *
 * Der Drehpunkt ist dabei der richtige Bezug, nicht die Mitte des Teils:
 * Ein Kopf soll am Hals sitzen, nicht mittig ueber dem Rumpf.
 *
 * Aufruf: node werkzeug/teile-mischen.mjs [rezept.mjs]
 */
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile, copyFile, readdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { lage } from "../kunst/figur-bau.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Inhalt eines Teil-SVG ohne die Huelle. */
async function inhalt(pfad) {
  const roh = await readFile(pfad, "utf8");
  return roh.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
}

export async function mischen(rezept) {
  const { grundlage, uebernahmen, ziel } = rezept;
  const ZIEL = ORT + ziel;
  await mkdir(ZIEL, { recursive: true });

  // Alles aus der Grundlage unveraendert uebernehmen.
  const quelle = ORT + grundlage.teile;
  for (const datei of await readdir(quelle)) {
    await copyFile(`${quelle}/${datei}`, `${ZIEL}/${datei}`);
  }

  const bericht = [];

  /**
   * Ferne Gliedmassen als abgedunkelte Kopie der nahen.
   *
   * Im Profil verdecken sich nahe und ferne Gliedmassen fast vollstaendig.
   * Was vom fernen Arm im Bild uebrig bleibt, ist ein duenner Rest, der sich
   * nicht bewegen laesst. In der Ausschneide-Animation baut man ihn deshalb
   * gar nicht aus dem Bild, sondern kopiert das nahe Glied und dunkelt es ab
   * - so entsteht Tiefe, und beide Seiten bewegen sich gleich gut.
   */
  for (const k of rezept.kopien ?? []) {
    const roh = await inhalt(`${quelle}/${k.von}.svg`);
    const d = k.dunkler ?? 0.78;
    const abgedunkelt = roh.replace(/fill="#([\da-f]{6})"/gi, (_, hex) => {
      const z = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
      const n = z.map((v) => Math.round(v * d).toString(16).padStart(2, "0"));
      return `fill="#${n.join("")}"`;
    });
    const v = k.versatz ?? { x: 0, y: 0 };
    const nr = await import(pathToFileURL(ORT + grundlage.regeln).href);
    await writeFile(`${ZIEL}/${k.nach}.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${nr.BILD.breite}" `
      + `height="${nr.BILD.hoehe}" viewBox="0 0 ${nr.BILD.breite} ${nr.BILD.hoehe}">`
      + `<g transform="translate(${v.x ?? 0} ${v.y ?? 0})">${abgedunkelt}</g></svg>`, "utf8");
    bericht.push(`${k.nach} = Kopie von ${k.von}, ${Math.round((1 - d) * 100)} % dunkler`
      + ((v.x || v.y) ? `, versetzt ${v.x ?? 0},${v.y ?? 0}` : ""));
  }
  for (const u of uebernahmen) {
    const vonRegeln = await import(pathToFileURL(ORT + u.regeln).href);
    const nachRegeln = await import(pathToFileURL(ORT + grundlage.regeln).href);
    const a = vonRegeln.GELENKE[u.teil];
    const b = nachRegeln.GELENKE[u.teil];
    if (!a || !b) throw new Error(`Gelenk fuer "${u.teil}" fehlt in einer der Vorlagen`);

    const s = u.massstab ?? 1;
    /**
     * `versatz` korrigiert nach der Drehpunkt-Ausrichtung.
     *
     * Der Drehpunkt ist der richtige Bezug, aber er sagt nichts darueber,
     * wo das Teil um ihn herum liegt. Der Anstoss-Kopf ist gegen seinen
     * eigenen Halsansatz seitlich versetzt - in seiner Pose richtig, auf
     * einem anderen Rumpf nicht. Ohne Korrektur sass die Kopfmitte 37 px
     * neben der Rumpfmitte, und zwar entgegen der Laufrichtung.
     */
    const v = u.versatz ?? { x: 0, y: 0 };
    // Reihenfolge von rechts nach links lesen: erst auf den Ursprung,
    // dann skalieren, dann an den Zielpunkt samt Versatz.
    /**
     * `spiegeln` dreht ein Teil waagerecht um seinen Drehpunkt.
     *
     * Die kanonischen Koepfe sind leicht zur linken Bildseite gewandt. Soll
     * die Figur nach rechts laufen, blickt sie damit gegen ihre
     * Laufrichtung. Spiegeln behebt das, ohne neu zu erzeugen.
     *
     * ACHTUNG: Nur fuer Teile ohne Schrift und ohne Wappen. Ein
     * gespiegeltes Vereinswappen liest sich verkehrt herum - das ist der
     * Standardfehler beim Spiegeln von Maskottchen, siehe
     * wissen/2026-12-13-2d-figuren-animieren.md.
     */
    const sp = u.spiegeln ? " scale(-1 1)" : "";
    const t = `translate(${b.x + (v.x ?? 0)} ${b.y + (v.y ?? 0)})${sp} `
      + `scale(${s}) translate(${-a.x} ${-a.y})`;
    /**
     * `faerben` berichtigt ERFUNDENE Farben des Nachzeichners.
     *
     * Beim Nachzeichnen entsteht an jeder weichen Kante ein schmaler
     * Streifen in einer Mischfarbe, die in der Vorlage nirgends vorkommt.
     * Meist faellt das nicht auf. Im Auge schon: Der Uebergang vom hellen
     * zum dunklen Blau der Iris wurde zu einem GRAUEN Feld im unteren
     * Drittel der Iris, und ein Auge mit grauem Fleck sieht krank aus.
     * Der Betreiber hat es eingekreist.
     *
     * Die Palette hilft hier nicht: Die Mischfarbe liegt tatsaechlich
     * naeher an Grau als an Blau, sie wird also auch beim Angleichen grau.
     * Und neu nachzeichnen hilft ebenso wenig - mit Palette gemessen,
     * derselbe graue Fleck.
     *
     * Deshalb hier, bei der Uebernahme, und nur fuer benannte Farben: Was
     * der Nachzeichner erfunden hat, wird auf die Farbe gesetzt, die an
     * dieser Stelle in der Vorlage wirklich steht. Nachgemessen an
     * kunst/vorlage/kopfgross-klein.png - die Iris ist dort durchgehend
     * blau, ohne jedes Grau.
     */
    const faerben = Object.fromEntries(Object.entries(u.faerben ?? {})
      .map(([von, nach]) => [von.toUpperCase(), nach]));
    /**
     * Eine Farbe kann ueberall oder nur in einem FELD berichtigt werden.
     *
     * Im Auge reicht die Farbe als Schluessel: Das Grau dort kommt sonst
     * nirgends im Teil vor. Im Ohr nicht: Die grauen Flecken im Rot sind
     * #7C838C, und genau dieses Grau traegt auch die Fellschattierung am
     * halben Kopf. Faerbte man es ueberall, waere der Kopf hin.
     *
     * Deshalb darf ein Eintrag statt einer Farbe eine Liste von
     * `{ nach, feld }` sein. Berichtigt wird dann nur, was GANZ im Feld
     * liegt - ein Pfad, der halb heraushaengt, gehoert nicht dazu.
     */
    let berichtigt = 0;
    const neueFarbe = (hex, pfad) => {
      const regel = faerben[hex.toUpperCase()];
      if (!regel) return null;
      if (typeof regel === "string") return regel;
      const l = lage(pfad);
      if (!l) return null;
      for (const { nach, feld } of regel) {
        if (l.xi >= feld.x && l.xa <= feld.x + feld.breite
          && l.yi >= feld.y && l.ya <= feld.y + feld.hoehe) return nach;
      }
      return null;
    };
    const roh = (await inhalt(`${ORT}${u.teile}/${u.teil}.svg`))
      .replace(/<path\b[^>]*\/?>/g, (pfad) =>
        pfad.replace(/fill="(#[\da-f]{6})"/i, (ganz, hex) => {
          const n = neueFarbe(hex, pfad);
          if (!n) return ganz;
          berichtigt++;
          return `fill="${n}"`;
        }));
    const { breite, hoehe } = nachRegeln.BILD;

    /**
     * Beschnitt in ZIELkoordinaten.
     *
     * Ein Teil aus einer fremden Vorlage bringt Nachbarschaft mit: Der
     * Anstoss-Kopf endet nicht am Hals, sondern traegt Brustkrause bis weit
     * auf das Trikot. Auf dem eigenen Rumpf sass das richtig; auf einem
     * anderen schwebt es darueber und zeichnet Boegen quer ueber das Trikot.
     * Genau diese Naht meint ADR 0008 mit "die Arbeit ist verschoben, nicht
     * umgangen".
     */
    const b2 = u.beschnitt;
    const kennung = `m-${u.teil}`;
    const schnitt = b2
      ? `<clipPath id="${kennung}"><rect x="${b2.x ?? 0}" y="${b2.y ?? 0}" `
        + `width="${b2.breite ?? breite}" height="${b2.hoehe ?? hoehe}"/></clipPath>`
      : "";
    const huelle = b2 ? ` clip-path="url(#${kennung})"` : "";

    await writeFile(`${ZIEL}/${u.teil}.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}" `
      + `viewBox="0 0 ${breite} ${hoehe}"><defs>${schnitt}</defs>`
      + `<g${huelle}><g transform="${t}">${roh}</g></g></svg>`, "utf8");
    bericht.push(`${u.teil} aus ${u.teile.split("/").pop()}  Massstab ${s.toFixed(3)}`
      + ((v.x || v.y) ? `  Versatz ${v.x ?? 0},${v.y ?? 0}` : "")
      + (u.spiegeln ? "  gespiegelt" : "")
      + (b2 ? `  beschnitten unter y=${(b2.y ?? 0) + (b2.hoehe ?? hoehe)}` : "")
      + (berichtigt ? `  ${berichtigt} Pfad(e) umgefaerbt` : ""));
  }

  /**
   * ZULETZT: WAS VON HAND GEMACHT WURDE, GEWINNT.
   *
   * Die Teiledateien sind SVGs, und es ist richtig, dass der Betreiber sie
   * selbst aufmacht und etwas geradezieht - schneller als jede Regel, die
   * dasselbe automatisch treffen soll.
   *
   * Nur: Das Zielverzeichnis wird bei jedem Bau neu geschrieben. Eine
   * Aenderung dort war beim naechsten `npm run figur` weg, ohne Warnung.
   * Genau das ist passiert, nachdem der Betreiber gefragt hatte, ob er die
   * Teile selbst anpassen kann.
   *
   * Deshalb dieser Schritt: Ein eigenes Verzeichnis, das der Bau LIEST und
   * nie schreibt, und das ganz zum Schluss gewinnt - nach der Grundlage,
   * nach den Kopien, nach den Uebernahmen.
   */
  if (rezept.handarbeit) {
    const hand = ORT + rezept.handarbeit;
    let dateien = [];
    try { dateien = await readdir(hand); } catch { /* Verzeichnis fehlt: nichts zu tun */ }
    for (const datei of dateien) {
      if (!datei.endsWith(".svg")) continue;
      await copyFile(`${hand}/${datei}`, `${ZIEL}/${datei}`);
      bericht.push(`${datei.replace(/\.svg$/, "")} VON HAND aus ${rezept.handarbeit}`);
    }
  }

  return bericht;
}

if (process.argv[1] && import.meta.url.endsWith("teile-mischen.mjs")) {
  const datei = process.argv[2] ?? ORT + "kunst/vorlage/rezept-figur.mjs";
  const { REZEPT } = await import(pathToFileURL(datei).href);
  const bericht = await mischen(REZEPT);
  console.log(`ok: ${REZEPT.ziel}`);
  for (const z of bericht) console.log("    " + z);
}
