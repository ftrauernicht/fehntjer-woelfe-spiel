/**
 * Der reine Figurenbau - OHNE Dateizugriff.
 *
 * Abgetrennt von figur-teile.mjs, damit dieselbe Logik im Browser laeuft.
 * Das Spiel zeichnet die Figur mit genau diesem Code; haette die Vorschau
 * einen eigenen Zeichenweg, wuerden die beiden frueher oder spaeter
 * auseinanderlaufen.
 *
 * Wer Teile von der Platte lesen will, nimmt figur-teile.mjs.
 *
 * ZWEI KNIFFE STECKEN HIER DRIN:
 *
 * 1. Gliedmassen werden nicht noch einmal geschnitten, sondern ueber ZWEI
 *    UEBERLAPPENDE BESCHNEIDUNGSBEREICHE auf demselben Teil geteilt.
 *
 * 2. Der weisse Sticker-Rand wird je Teil beim Zeichnen erzeugt, nicht aus
 *    der Vorlage uebernommen.
 */
/**
 * Kontur je Teil. Sie wird beim Zeichnen erzeugt, weil die Vorlage nur EINE
 * Silhouette ueber die ganze Figur enthaelt - die kann sich nicht mit einem
 * einzelnen Arm mitbewegen.
 */
/**
 * Kontur je Teil. Sie wird beim Zeichnen erzeugt, weil die Vorlage nur EINE
 * Silhouette ueber die ganze Figur enthaelt - die kann sich nicht mit einem
 * einzelnen Arm mitbewegen.
 *
 * BREITE 5, nicht 3. Die Kontur liegt UNTER der Fuellung, sichtbar ist also
 * nur ihre halbe Breite als Saum. Mit 3 waren das anderthalb Pixel, und bei
 * hellen Flaechen vor hellem Grund verschwand die Linie: Die weisse
 * Schuhsohle sah aus, als fehle sie. Sie fehlte nie - man sah nur ihren
 * Umriss nicht.
 */
export const KONTUR = { farbe: "#1A1A1D", breite: 5 };

/**
 * DER SAUM: eine feine Linie GANZ aussen, unter dem weissen Sticker-Rand.
 *
 * Die Figur traegt viel Weiss - Pfoten, Schuhe, Trikotaermel - und der
 * Sticker-Rand ist ebenfalls weiss. Vor hellem Grund verschwinden beide:
 * "der Unterschied zwischen weissem Schuh und Hintergrund ist zu gering."
 *
 * Die schwarze Kontur hilft dort nicht. Sie laeuft je TEIL und liegt
 * deshalb unter dem weissen Rand, der sie nach aussen hin zudeckt - genau
 * da, wo die Trennung gebraucht wird.
 *
 * Der Saum ist breiter als der Rand und liegt darunter: Sichtbar bleibt
 * ringsum ein schmaler Streifen. Nicht schwarz - das waere eine zweite
 * Kontur und wuerde die Figur hart einfassen; ein helles Blaugrau aus der
 * Markenpalette trennt, ohne zu zeichnen.
 */
export const SAUM = { farbe: "#AEB4BD", breite: 1.5 };

export const GRUNDPOSE = {
  hub: 0, neigung: 0, stauchung: 1,
  kopf: 0, schwanz: 0,
  "arm-hinten": 0, "arm-vorn": 0,
  "bein-hinten": 0, "bein-vorn": 0,
  // Beugewinkel der Untergliedmassen
  "arm-hinten-u": 0, "arm-vorn-u": 0,
  "bein-hinten-u": 0, "bein-vorn-u": 0,
};


/**
 * Macht aus Teil-Inhalt eine weisse, verbreiterte Fassung.
 * Jeder Pfad bekommt Fuellung und Kontur in Weiss; die Kontur traegt die
 * Verbreiterung. Darueber kommt spaeter die normale Fassung.
 */
/** Grobe Begrenzung eines Pfades, Verschiebung eingerechnet. */
function masse(p) {
  const d = p.match(/\sd="([^"]+)"/)?.[1];
  if (!d) return null;
  const z = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  let xi = Infinity, yi = Infinity, xa = -Infinity, ya = -Infinity;
  for (let i = 0; i + 1 < z.length; i += 2) {
    const x = z[i], y = z[i + 1];
    if (x < xi) xi = x; if (x > xa) xa = x;
    if (y < yi) yi = y; if (y > ya) ya = y;
  }
  if (!Number.isFinite(xi)) return null;
  return { b: xa - xi, h: ya - yi, flaeche: (xa - xi) * (ya - yi) };
}

/** Lage eines Pfades im Teil, Verschiebung eingerechnet. */
export function lage(p) {
  const d = p.match(/\sd="([^"]+)"/)?.[1];
  if (!d) return null;
  const z = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  let xi = Infinity, yi = Infinity, xa = -Infinity, ya = -Infinity;
  for (let i = 0; i + 1 < z.length; i += 2) {
    const x = z[i], y = z[i + 1];
    if (x < xi) xi = x; if (x > xa) xa = x;
    if (y < yi) yi = y; if (y > ya) ya = y;
  }
  if (!Number.isFinite(xi)) return null;
  const t = p.match(/translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/);
  const ox = t ? +t[1] : 0, oy = t ? +t[2] : 0;
  return { xi: xi + ox, yi: yi + oy, xa: xa + ox, ya: ya + oy,
           farbe: p.match(/fill="([^"]+)"/)?.[1] };
}

/**
 * Behaelt nur die tragenden Formen eines Teils.
 *
 * Kontur und Sticker-Rand gehoeren an den Umriss eines Teils, nicht an jede
 * Flaeche darin. Zwei Fehlversuche zeigen beide Enden:
 *
 *  - Ohne Filter dickt der Strich auch winzige Fellstriche und Glanzlichter
 *    zu schwarzen Flecken auf, die frei um die Figur schweben.
 *  - Mit festem Mindestmass trifft er bei der vielteiligen Brustkrause noch
 *    immer ein Dutzend Zacken, deren Striche unter dem Kinn zu einem
 *    schwarzen Balken verschmelzen.
 *
 * Deshalb wird am Teil selbst gemessen: Nur Pfade ab `anteil` der groessten
 * Flaeche im Teil tragen dessen Umriss.
 */
function nurGrosse(inhalt, mindest, anteil, mitStrich = false) {
  anteil = anteil ?? 0.3;
  /**
   * DAS STRICHWERK GEHOERT IN DEN RAND, ABER NICHT IN DIE KONTUR.
   *
   * Beides einmal falsch gehabt:
   *
   * Steckt es in der KONTUR, bekommt jede Linie der Vorlage noch einen
   * schwarzen Strich darum und wird doppelt so dick.
   *
   * Fehlt es im weissen RAND, verschwindet der Sticker-Rand: Er wird um
   * die Farbflaechen gelegt, das Strichwerk liegt daneben und deckt ihn
   * zu. Die Figur stand ploetzlich ohne weisse Einfassung da. In der
   * Vorlage liegt Weiss AUSSERHALB des Schwarz, also muss der Rand das
   * Schwarz mitfassen.
   */
  const istStrich = (p) => !mitStrich && / data-strich="1"/.test(p);
  /**
   * EINE GELENKSCHEIBE IST WIE DAS STRICHWERK: in den Rand, nicht in die
   * Kontur - und sie darf NIE am Groessenfilter scheitern.
   *
   * Bekaeme sie eine schwarze Kontur, zoege sich ein schwarzer Kreisbogen
   * durch die Luecke, die sie gerade fuellen soll. Fiele sie aus dem
   * weissen Rand, saesse an der Huefte ein Stueck Figur ohne
   * Sticker-Einfassung.
   */
  const istScheibe = (p) => / data-scheibe="/.test(p);
  const pfade = [...inhalt.matchAll(/<path\b[^>]*>/g)].map((m) => m[0])
    .filter((p) => !istStrich(p) && !istScheibe(p));
  const groesste = Math.max(...pfade.map((p) => masse(p)?.flaeche ?? 0), 1);
  // Die zu kleinen Pfade HERAUSNEHMEN, nicht die grossen neu zusammensetzen.
  //
  // Beim Zusammensetzen ging alles verloren, was kein <path> ist - auch die
  // <g transform>-Huelle, die ein aus fremder Vorlage uebernommenes Teil
  // erst an seinen Platz skaliert und schiebt. Fuellung und Kontur liefen
  // dadurch auseinander: Die Fuellung des Kopfes sass richtig, seine Kontur
  // wurde an den Originalkoordinaten der Herkunftsvorlage gezeichnet und zog
  // Boegen quer ueber das Trikot.
  return inhalt.replace(/<path\b[^>]*>/g, (p) => {
    if (istStrich(p)) return "";
    if (istScheibe(p)) return mitStrich ? p : "";
    const m = masse(p);
    if (!m) return "";
    return (m.b >= mindest && m.h >= mindest && m.flaeche >= anteil * groesste)
      ? p : "";
  });
}

/**
 * EINE GELENKSCHEIBE - der aelteste Kniff der Ausschneidefigur.
 *
 * Ein ausgeschnittenes Glied dreht sich um einen Punkt, der an seinem RAND
 * liegt. Jede Drehung schwenkt seine gerade Schnittkante weg, und dahinter
 * klafft der Grund: Am Bein riss die Naht zur Hose auf, sobald die Huefte
 * 20 Grad drehte, und der Betreiber sah den Schuh "sich von der Hose
 * trennen".
 *
 * Der uebliche Ausweg - das Glied ueber die Schnittlinie hinaus stehen
 * lassen - erzeugt den zweiten Fehler statt den ersten zu beheben: Dieser
 * Ueberstand dreht MIT und steht bei starker Beugung seitlich hervor. Der
 * Betreiber nannte es "der linke Fuss nimmt ein Stueck Schienbein mit".
 *
 * Eine KREISSCHEIBE um den Drehpunkt hat keine der beiden Eigenschaften:
 * Sie bildet sich beim Drehen auf sich selbst ab. Was sie deckt, deckt sie
 * in jeder Stellung, und ueber ihren Radius hinaus ragt sie nie. Sie liegt
 * hinter dem Glied und wird vom Koerperteil davor verdeckt - deshalb muss
 * das Glied HINTER dem Rumpf liegen, sonst sieht man die Scheibe auf der
 * Hose.
 *
 * Als Vieleck und nicht als <circle>: Dann greifen Masse, Rand und Kontur
 * ohne Sonderweg.
 */
function scheibePfad(mitte, r, farbe) {
  const ecken = 28;
  let d = "";
  for (let i = 0; i < ecken; i++) {
    const w = (2 * Math.PI * i) / ecken;
    d += `${i ? "L" : "M"}${(mitte.x + r * Math.cos(w)).toFixed(1)} `
       + `${(mitte.y + r * Math.sin(w)).toFixed(1)}`;
  }
  return `<path data-scheibe="1" fill="${farbe}" d="${d}Z"/>`;
}

/**
 * Umrandet ein Teil, und faerbt es auf Wunsch auch aus.
 *
 * `fuellen` entscheidet ueber die beiden Faelle:
 *
 *  - Der weisse Sticker-Rand MUSS fuellen. Er soll eine geschlossene weisse
 *    Flaeche unter der Figur sein, sonst scheint der Hintergrund durch.
 *  - Die schwarze Kontur darf NICHT fuellen. Tut sie es doch, bleibt ueberall
 *    dort Schwarz stehen, wo die Farbflaechen die ausgefuellte Form nicht
 *    ganz abdecken - bei der gezackten Brustkrause ergab das einen breiten
 *    schwarzen Balken unter dem Kinn.
 *
 * Damit entstehen die beiden Lagen, die ein ausgeschnittenes Teil braucht:
 * den weissen Sticker-Rand und die schwarze Kontur. Beide muessen beim
 * Zeichnen erzeugt werden, nicht aus der Vorlage kommen - dort sind sie je
 * EIN Pfad ueber die ganze Figur (einer weiss, einer schwarz, beide ueber
 * 100 % der Flaeche). Ein solcher Pfad kann sich nicht mit einem einzelnen
 * Arm mitbewegen, deshalb wird er beim Zerschneiden verworfen.
 */
function fassung(inhalt, farbe, breite, fuellen = true, anteil = 0.3,
                 mitStrich = false) {
  return nurGrosse(inhalt, breite * 2.5, anteil, mitStrich)
    .replace(/fill="[^"]*"/g, `fill="${fuellen ? farbe : "none"}"`)
    .replace(/<path /g,
      `<path stroke="${farbe}" stroke-width="${breite}" stroke-linejoin="round" `
      + `stroke-linecap="round" `);
}

/**
 * Baut das SVG zu einer Pose.
 * Winkel in Grad; 0 ist die Haltung der Vorlage, nicht "senkrecht".
 */
export function figurSvg(teile, pose = {}, bau, {
  breite = 530, hoehe = 700, hintergrund = "none",
  zeigeGelenke = false, rand = 9, saum = SAUM.breite, rahmen = null,
} = {}) {
  // `rahmen` verschiebt und weitet den Ausschnitt, ohne eine einzige
  // Teilekoordinate anzufassen. Noetig, seit der kanonische Kopf auf dem
  // Rumpf sitzt: Er ist groesser als der erzeugte und ragte oben und
  // seitlich aus der Flaeche der Herkunftsvorlage heraus. Den Kopf dafuer
  // zu verkleinern waere falsch - sein Anteil an der Figur ist Markenregister.
  const r = rahmen ?? { x: 0, y: 0, breite, hoehe };
  const { GELENKE, REIHENFOLGE, GLIEDER = {}, LIDER = {}, FOLGT = {}, SCHEIBEN = {},
          PUPILLEN = {}, INNENTEILE = [], ANTEILE = {}, VORRANG = [] } = bau;
  const p = { ...GRUNDPOSE, ...pose };
  const schnitte = [];

  /**
   * DIE ZEICHENREIHENFOLGE HAENGT VON DER HALTUNG AB.
   *
   * Eine feste Reihenfolge beschreibt eine einzige Haltung. Der ferne Arm
   * gehoert hinter den Rumpf, solange er hinter dem Koerper ist - schwingt
   * er nach vorn, gehoert er davor. Mit einer festen Reihenfolge wurde die
   * Pfote vom Trikot abgeschnitten; der Betreiber hat es am Sprung
   * gesehen: "er muesste auch vor dem Koerper sein, wenn er sich nach
   * vorne bewegt".
   *
   * Das ist kein Kunstgriff, sondern Handwerk der Ausschneidetechnik: Die
   * Tiefenlage ist Teil der Pose, nicht des Aufbaus.
   *
   * Die Schwelle ist gemessen, nicht geraten. Bis -18 Grad verdeckt der
   * Rumpf immer dieselben 22 Prozent des fernen Arms - das ist die
   * Schulter, und die SOLL verdeckt sein. Danach steigt die Verdeckung
   * (24 % bei -20, 36 % bei -30, 52 % bei -40): Da schiebt sich der
   * Unterarm vor die Brust. Genau dort wird gewechselt, damit der Sprung
   * in der Tiefenlage auf den Moment faellt, in dem er am wenigsten
   * ausmacht.
   */
  const umgezogen = new Set();
  const folge = (() => {
    let f = [...REIHENFOLGE];
    for (const v of VORRANG) {
      const wert = p[v.feld ?? v.teil] ?? 0;
      const greift = (v.unter !== undefined && wert < v.unter)
                  || (v.ueber !== undefined && wert > v.ueber);
      if (!greift) continue;
      const i = f.indexOf(v.teil), ziel = f.indexOf(v.hinter);
      if (i < 0 || ziel < 0 || i > ziel) continue;
      f.splice(i, 1);
      f.splice(f.indexOf(v.hinter) + 1, 0, v.teil);
      umgezogen.add(v.teil);
    }
    return f;
  })();

  /**
   * Ein Glied mit Ober- und Unterteil.
   * Das Unterteil haengt IM Oberteil, damit sich die Beugung zur
   * Schulterdrehung addiert - ein Unterarm folgt dem Oberarm.
   */
  const geteilt = (name, inhalt, kennung) => {
    const t = GLIEDER[name];
    const j = t.gelenk;

    /**
     * Die Gelenkscheiben werden NICHT geschnitten.
     *
     * Eine Scheibe um den Drehpunkt bildet sich beim Drehen auf sich
     * selbst ab - geschnitten verliert sie genau diese Eigenschaft: Die
     * obere Haelfte bliebe stehen, die untere schwenkte weg, und zwischen
     * beiden entstuende der Keil wieder, den die Scheibe schliessen soll.
     */
    let scheiben = "";
    inhalt = inhalt.replace(/<path\b[^>]*data-scheibe="1"[^>]*>/g, (pf) => {
      scheiben += pf; return "";
    });

    /**
     * DIE BEIDEN HAELFTEN BRAUCHEN VERSCHIEDENE UEBERSTAENDE.
     *
     * Erst hatten beide denselben, und das war falsch - sie haben
     * verschiedene Aufgaben:
     *
     *   Das OBERTEIL dreht sich nicht. Was es ueber die Schnittlinie
     *   hinausragt, bleibt gerade stehen. Bei starker Beugung schaut
     *   dieser Stummel neben dem weggedrehten Unterteil hervor und sieht
     *   aus wie ein abgetrenntes Stueck. Also: wenig.
     *
     *   Das UNTERTEIL dreht mit. Was es ueber die Schnittlinie nach oben
     *   hinausragt, schwenkt ins Gelenk und deckt es ab. Ohne das klafft
     *   dort eine Luecke. Also: viel.
     *
     * Gemessen am Bild mit Kniewinkeln von 40 bis 85 Grad.
     */
    const u = typeof t.ueberstand === "number"
      ? { oben: t.ueberstand, unten: t.ueberstand }
      : t.ueberstand;
    const dreh = `translate(${j.x} ${j.y}) rotate(${t.winkel})`;

    // Oberteil: nur knapp ueber die Schnittlinie hinaus
    schnitte.push(`<clipPath id="o-${kennung}"><rect x="-2000" y="-2000" `
      + `width="4000" height="${2000 + u.oben}" transform="${dreh}"/></clipPath>`);
    // Unterteil: weit VOR der Schnittlinie beginnend, damit es beim Drehen
    // das Gelenk mit abdeckt
    schnitte.push(`<clipPath id="u-${kennung}"><rect x="-2000" y="${-u.unten}" `
      + `width="4000" height="4000" transform="${dreh}"/></clipPath>`);

    const beugung = p[`${name}-u`] ?? 0;
    const unten = `<g transform="rotate(${beugung.toFixed(2)} ${j.x} ${j.y})">`
      + `<g clip-path="url(#u-${kennung})">${inhalt}</g></g>`;
    const oben = `<g clip-path="url(#o-${kennung})">${inhalt}</g>`;
    // Scheiben ganz nach hinten, Unterteil davor, damit das Oberteil die
    // Naht ueberdeckt
    return scheiben + unten + oben;
  };

  /**
   * NUR DIE PUPILLE WANDERT, NICHT DAS GANZE AUGE.
   *
   * Der Betreiber meldete dreimal, der Wolf schaue weiterhin ihn an statt in
   * die Laufrichtung. Die Ursache: Als die Augen zu beweglichen Teilen
   * wurden, kam die LEDERHAUT mit. Das ganze Auge um sieben Pixel zu
   * schieben verschiebt die Augenhoehle - die Pupille sitzt darin
   * unveraendert mittig, und der Blick aendert sich nie.
   *
   * Ein Blick entsteht nur aus dem VERHAELTNIS von Pupille zu Lederhaut.
   * Deshalb bekommt die Verschiebung hier nur, was innerhalb des in
   * `PUPILLEN` angegebenen Feldes liegt; die Lederhaut bleibt stehen.
   */
  /**
   * WAS WANDERT, BLEIBT IM AUGE.
   *
   * Das ferne Auge bekommt beim Zerschneiden keinen eigenen Lidrand - der
   * gehoert zum grossen Umriss des Kopfes und bleibt dort. Da die Augen
   * ueber dem Kopf liegen, schob sich die Iris beim Blick zur Seite ueber
   * diesen Rand hinaus: "der blaue Anteil kommt raus".
   *
   * Grenzen fuer den Versatz auszurechnen hiesse, sie fuer jedes Auge, jede
   * Kopfdrehung und jede neue Nachzeichnung neu zu suchen. Ein Beschnitt
   * gilt dagegen fuer jeden Versatz.
   *
   * ALS BESCHNITT TAUGT NUR DIE VEREINIGUNG DER STEHENDEN FLAECHEN.
   *
   * Zwei Anlaeufe, die beide das Auge geloescht haben:
   *
   *  - "der groesste Pfad" ist beim nahen Auge der Lidrand, und der ist ein
   *    RING. Beschneidet man darauf, bleibt nur der Ring stehen.
   *  - "die groesste HELLE Flaeche" ist die Lederhaut - und die ist
   *    ebenfalls ein Ring, weil die Iris darin ein Loch laesst. Pupille und
   *    Glanzlicht verschwanden.
   *
   * Eine Nachzeichnung stapelt keine vollen Flaechen uebereinander; sie
   * legt Ringe und Sicheln nebeneinander. Erst ihre VEREINIGUNG ergibt die
   * Form des Auges. Mehrere Kinder in einem clipPath vereinigen sich genau
   * so.
   *
   * Genommen werden ALLE Pfade des Teils, auch die wandernden an ihrer
   * Ausgangsstelle. "Nur die stehenden" lag naeher und war falsch: Die
   * Iris ist ein Ring, ihr Loch ist genau die alte Pupillenstelle - der
   * Beschnitt biss der wandernden Pupille ein Stueck heraus. Die
   * Ausgangsstelle gehoert zum Auge und muss im Rahmen bleiben.
   *
   * Beim fernen Auge trug kein Beschnitt - dort IST die Iris fast das
   * ganze Auge, und ihre Ausgangsstelle reicht bereits bis an den Lidrand
   * des Kopfes. Es steht deshalb auf `starr` und folgt dem Blick gar
   * nicht; die Blickrichtung traegt ohnehin das nahe Auge.
   *
   * Der Clip-Pfad darf den Transform des Teils NICHT mitbekommen - er steht
   * schon darin und erbt ihn. Mit Transform lag er hundert Pixel daneben.
   * Und Clip und Versatz duerfen nicht am SELBEN Element haengen, sonst
   * wandert der Rahmen mit: aussen der Clip, innen der Schub.
   */
  const pupilleTrennen = (name, inhalt, vx, vy, kennung) => {
    const pu = PUPILLEN[name];
    if (!pu || pu.starr || (!vx && !vy)) return inhalt;
    const schub = `translate(${vx.toFixed(2)} ${vy.toFixed(2)})`;

    const wandert = (pfad) => {
      const l = lage(pfad);
      return !!l && l.xi >= pu.x && l.xa <= pu.x + pu.breite
        && l.yi >= pu.y && l.ya <= pu.y + pu.hoehe
        && !(pu.aus ?? []).includes(l.farbe);
    };

    const alle = inhalt.match(/<path\b[^>]*>/g) ?? [];
    let fassen = (k) => k;
    if (alle.length) {
      schnitte.push(`<clipPath id="a-${kennung}">${alle.join("")}</clipPath>`);
      fassen = (k) => `<g clip-path="url(#a-${kennung})">${k}</g>`;
    }

    return inhalt.replace(/<path\b[^>]*>/g, (pfad) =>
      wandert(pfad) ? fassen(`<g transform="${schub}">${pfad}</g>`) : pfad);
  };

  const glied = (name, inhalt, kennung) => {
    const bx = p[`${name}X`] ?? 0, by = p[`${name}Y`] ?? 0;
    const mitBlick = PUPILLEN[name]
      ? pupilleTrennen(name, inhalt, bx, by, kennung) : inhalt;
    const koerperteil = GLIEDER[name] ? geteilt(name, mitBlick, kennung) : mitBlick;
    const g = GELENKE[name];

    /**
     * Teile koennen der Drehung eines ANDEREN Teils folgen.
     *
     * Dass die Augen sich den Drehpunkt des Kopfes teilen, reichte nicht:
     * Ein gemeinsamer Drehpunkt ist noch kein gemeinsamer WINKEL. Der Kopf
     * drehte sich, die Augen blieben stehen - und rutschten aus ihren
     * Hoehlen. Sichtbar, sobald der Kopf sich nach hinten neigt.
     *
     * Der eigene Winkel wird addiert, nicht ersetzt: Ein Auge darf sich
     * zusaetzlich bewegen, muss aber dem Kopf folgen.
     */
    /**
     * Blinzeln: das Augenteil senkrecht zusammenziehen.
     *
     * Muss VOR der Drehung geschehen, damit es in den eigenen Koordinaten
     * des Auges passiert - danach dreht der Kopf das Ergebnis mit.
     */
    const lidTeil = LIDER[name];
    const lid = lidTeil ? Math.min(1, p.lid ?? 0) : 0;
    const gestaucht = lid > 0.01
      ? `<g transform="translate(0 ${lidTeil.linie}) scale(1 ${(1 - lid).toFixed(4)}) `
        + `translate(0 ${-lidTeil.linie})">${koerperteil}</g>`
      : koerperteil;

    const fuehrer = FOLGT[name];
    const winkel = (p[name] ?? 0) + (fuehrer ? (p[fuehrer] ?? 0) : 0);
    const gedreht = winkel && g
      ? `<g transform="rotate(${winkel.toFixed(2)} ${g.x} ${g.y})">${gestaucht}</g>`
      : gestaucht;

    // Teile mit PUPILLEN haben die Verschiebung schon INNEN bekommen - hier
    // nicht noch einmal, sonst wandert das Auge doch wieder als Ganzes.
    const vx = PUPILLEN[name] ? 0 : bx, vy = PUPILLEN[name] ? 0 : by;
    return (vx || vy)
      ? `<g transform="translate(${vx.toFixed(2)} ${vy.toFixed(2)})">${gedreht}</g>`
      : gedreht;
  };

  // Zweimal durchlaufen: erst alle Teile als weisser Rand, dann normal.
  // Getrennte Durchlaeufe und nicht Teil fuer Teil, weil sonst der Rand des
  // Kopfes den bereits gezeichneten Rumpf wieder zudeckt.
  /**
   * `art` waehlt die Lage: "rand" weiss und fett, "kontur" schwarz und
   * schmal, "fuell" das Teil selbst.
   */
  /**
   * Die Scheiben kommen VOR die Fassung - sonst bekaemen sie keinen
   * weissen Rand, und an der Huefte saesse ein Stueck Figur ohne
   * Sticker-Einfassung.
   */
  const mitScheiben = (name, inhalt) => {
    const s = SCHEIBEN[name];
    if (!s) return inhalt;
    let vorn = "";
    /**
     * Die WURZELSCHEIBE entfaellt, wenn das Teil vor den Rumpf gezogen
     * wurde. Sie sitzt an der Schulter und hat genau eine Aufgabe: die
     * Luecke zwischen Arm und Rumpf zu fuellen. Vor dem Rumpf fuellt der
     * Rumpf diese Luecke selbst - die Scheibe waere dort ein grauer Fleck
     * auf dem Trikot.
     */
    if (s.wurzel && GELENKE[name] && !umgezogen.has(name))
      vorn += scheibePfad(GELENKE[name], s.wurzel.r, s.wurzel.farbe);
    if (s.gelenk && GLIEDER[name])
      vorn += scheibePfad(GLIEDER[name].gelenk, s.gelenk.r, s.gelenk.farbe);
    return vorn + inhalt;
  };

  const lauf = (art) => folge.map((name, i) => {
    const roh = teile[name];
    if (!roh) return "";
    if (INNENTEILE.includes(name)) return "";
    const inhalt = mitScheiben(name, roh);
    const gezeichnet =
      // Saum und weisser Rand bekommen die Angabe aus ANTEILE NICHT.
      // Begruendung bei `paare`.
      art === "saum"   ? fassung(inhalt, SAUM.farbe, rand + saum * 2, true, null, true)
      : art === "rand"   ? fassung(inhalt, "#FFFFFF", rand, true, null, true)
      : art === "kontur" ? fassung(inhalt, KONTUR.farbe, KONTUR.breite, false, ANTEILE[name])
      : inhalt;
    return glied(name, gezeichnet, `${art[0]}${i}`);
  }).join("");

  /**
   * Zeichenfolge, und warum gerade so:
   *
   * Der weisse Sticker-Rand laeuft EINMAL ueber alle Teile, vor allem
   * anderen. Je Teil gezeichnet wuerde er die schon gezeichneten Nachbarn
   * zudecken - der Rand des Kopfes loeschte die Schulter. Ein Durchlauf
   * ganz unten ergibt dagegen den Rand um die ganze Figur, so wie in der
   * Vorlage.
   *
   * Die schwarze Kontur dagegen gehoert JE TEIL unter seine Fuellung, damit
   * jedes Glied einen eigenen Umriss hat. Deshalb laufen Kontur und
   * Fuellung paarweise in der Zeichenreihenfolge.
   */
  /**
   * DIE NIEDRIGERE SCHWELLE GILT NUR FUER DIE SCHWARZE KONTUR.
   *
   * Erst galt sie fuer alle drei Lagen, und das war falsch: Jede kleine
   * Flaeche bekam damit auch einen eigenen WEISSEN Sticker-Rand. Der
   * schiebt sich zwischen benachbarte Flaechen, und aus einem Schuh wurden
   * ein paar rote und weisse Kiesel, die beim Beugen des Knies einzeln
   * davonschwammen - "die Beine sehen aus, als bestuenden sie aus
   * Steinen".
   *
   * Die Aufgaben sind verschieden:
   *
   *   Weisser Rand und Saum gehoeren an den UMRISS der Figur. Sie trennen
   *   sie vom Hintergrund. Nach innen haben sie nichts zu suchen.
   *
   *   Die schwarze Kontur gehoert an JEDE gezeichnete Flaeche. Genau so
   *   ist die Vorlage gezeichnet - dicke Striche zwischen den Fingern, um
   *   den Schuhbesatz, zwischen Rot und Weiss am Trikot.
   *
   * INNENTEILE BEKOMMEN KEINE EIGENE FASSUNG.
   *
   * Weisser Rand und schwarze Kontur gehoeren an den UMRISS der Figur. Ein
   * Auge liegt mitten im Kopf; sein Rand ist schon gezeichnet.
   *
   * Das nahe Auge bringt seinen Lidrand als eigenen schwarzen Pfad mit. Die
   * 5 px Kontur legten sich zusaetzlich aussen herum, der Ring wurde halb
   * so dick wieder - das ferne Auge hat keinen solchen Pfad und blieb
   * schmal. Daher zwei verschieden dicke Augen: "es sieht aus, als haette
   * er eine drauf bekommen."
   */
  const paare = folge.map((name, i) => {
    const roh = teile[name];
    if (!roh) return "";
    // Auch hier die Scheiben: paare zeichnet Kontur UND Fuellung. Ohne
    // diese Zeile landeten sie nur im weissen Rand - die Luecke an der
    // Huefte blieb weiss statt grau, und das sah schlimmer aus als vorher.
    const inhalt = mitScheiben(name, roh);
    if (INNENTEILE.includes(name)) return glied(name, inhalt, `f${i}`);
    return glied(name, fassung(inhalt, KONTUR.farbe, KONTUR.breite, false,
                               ANTEILE[name]), `k${i}`)
         + glied(name, inhalt, `f${i}`);
  }).join("");

  // rand <= 0 laesst den weissen Durchlauf weg - fuer die Pruefung der
  // nackten Teile.
  /**
   * Der Lidstrich. Er liegt auf der Linie, zu der das Auge zusammenfaellt.
   *
   * Er folgt NUR der Kopfdrehung - nicht dem Blick. Die Pupille wandert in
   * der Lederhaut, der Lidrand tut das nicht; deshalb geht er nicht durch
   * `glied`, das auch den Blickversatz anwenden wuerde.
   */
  const lidWert = Math.min(1, p.lid ?? 0);
  const kj = GELENKE.kopf;
  const kw = p.kopf ?? 0;
  const striche = lidWert <= 0.01 ? "" :
    `<g transform="rotate(${kw.toFixed(2)} ${kj?.x ?? 0} ${kj?.y ?? 0})">`
    + Object.values(LIDER).map((l) => {
        const bauch = l.breite * 0.16;
        return `<path d="M ${l.x} ${l.linie} Q ${(l.x + l.breite / 2).toFixed(2)} `
          + `${(l.linie + bauch).toFixed(2)} ${l.x + l.breite} ${l.linie}" `
          + `fill="none" stroke="${KONTUR.farbe}" stroke-width="4" `
          + `stroke-linecap="round" opacity="${lidWert.toFixed(2)}"/>`;
      }).join("")
    + `</g>`;

  const koerper = (rand > 0 ? lauf("saum") + lauf("rand") : "")
    + paare + striche;

  const marken = zeigeGelenke
    ? [...Object.entries(GELENKE).filter(([n]) => REIHENFOLGE.includes(n)).map(([, g]) => [g, "#FF00AA"]),
       ...Object.values(GLIEDER).map((t) => [t.gelenk, "#00E0C0"])]
        .map(([g, farbe]) =>
          `<circle cx="${g.x}" cy="${g.y}" r="7" fill="none" stroke="${farbe}" stroke-width="3"/>`
          + `<circle cx="${g.x}" cy="${g.y}" r="2" fill="${farbe}"/>`).join("")
    : "";

  const mitte = GELENKE.rumpf;

  /**
   * Squash and Stretch. Der Drehpunkt liegt am BODEN, nicht in der Mitte -
   * gestaucht um die Mitte heben sich die Fuesse vom Boden, und die Figur
   * sieht aus, als schwebe sie beim Landen.
   *
   * Waagerecht gegenlaeufig mit der Wurzel, damit die Masse ungefaehr
   * gleich bleibt: breiter, wenn flacher. Volle Gegenlaeufigkeit (1/s)
   * uebertreibt bei einem so grossen Kopf.
   */
  const s = p.stauchung ?? 1;
  const boden = r.y + r.hoehe;
  const quer = 1 / Math.sqrt(s);
  const gestaucht = s === 1 ? koerper
    : `<g transform="translate(${mitte.x} ${boden}) scale(${quer.toFixed(4)} `
      + `${s.toFixed(4)}) translate(${-mitte.x} ${-boden})">${koerper}</g>`;

  const ganz = `<g transform="translate(0 ${p.hub.toFixed(2)})">`
    + `<g transform="rotate(${p.neigung.toFixed(2)} ${mitte.x} ${mitte.y})">${gestaucht}</g></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r.breite}" height="${r.hoehe}" `
    + `viewBox="${r.x} ${r.y} ${r.breite} ${r.hoehe}">`
    + `<defs>${schnitte.join("")}</defs>`
    + (hintergrund === "none" ? "" : `<rect x="${r.x}" y="${r.y}" `
       + `width="${r.breite}" height="${r.hoehe}" fill="${hintergrund}"/>`)
    + ganz + marken + `</svg>`;
}

