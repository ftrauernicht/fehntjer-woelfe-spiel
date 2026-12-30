/**
 * Baut eine eigenstaendige HTML-Seite, auf der die Animationen laufen.
 *
 * Die Seite benutzt DENSELBEN Zeichencode wie die Standbilder - figur-bau.mjs
 * wird hineinkopiert, nicht nachgebaut. Haette die Vorschau einen eigenen
 * Weg, liefen die beiden frueher oder spaeter auseinander, und man wuesste
 * nie, welcher der richtige ist.
 *
 * Aufruf: node werkzeug/animation-schau.mjs [regeln.mjs] [teileordner]
 */
import { readFile, writeFile } from "node:fs/promises";
import { teileLaden } from "../kunst/figur-teile.mjs";
import { rahmenMessen } from "./rahmen.mjs";
import { rigPruefen } from "./rig-pruefen.mjs";

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Modul als Browser-Quelltext: die export-Woerter weg, sonst unveraendert. */
const alsBrowser = async (pfad) =>
  (await readFile(ORT + pfad, "utf8")).replace(/^export /gm, "");

export async function schauBauen(regelPfad, teilePfad, ziel) {
  // Stille Rig-Fehler sofort melden statt sie am Bild suchen zu lassen.
  // Genau hier war zweimal eine fehlende FOLGT-Angabe durchgerutscht.
  const klagen = await rigPruefen(regelPfad);
  for (const k of klagen) console.warn(`  ACHTUNG: ${k}`);

  const regeln = await import("file://" + ORT + regelPfad);
  const { REIHENFOLGE, BILD } = regeln;

  /**
   * DAS RIG WIRD GANZ UEBERNOMMEN, NICHT NACH LISTE.
   *
   * Hier stand eine handgepflegte Aufzaehlung der Angaben, die ins HTML
   * wandern. Dreimal ist dabei eine neue Angabe haengengeblieben - zuletzt
   * ANTEILE und INNENTEILE. Das Tueckische daran: Die Standbilder benutzen
   * dasselbe figur-bau.mjs und sehen richtig aus, nur die Schau nicht. Man
   * sucht den Fehler dann in der Figur statt in der Uebergabe.
   *
   * Uebernommen wird jetzt ALLES, was sich in JSON ausdruecken laesst.
   * Ausgenommen sind nur BILD (steht schon woanders) und REGELN - das sind
   * die Zuordnungsregeln fuers Zerschneiden, sie enthalten Funktionen und
   * haben im Browser nichts zu suchen.
   */
  const BAU = Object.fromEntries(Object.entries(regeln)
    .filter(([name, wert]) => !["BILD", "REGELN", "default"].includes(name)
      && typeof wert !== "function" && wert !== undefined));
  const teile = await teileLaden(teilePfad, REIHENFOLGE);
  const rahmen = await rahmenMessen(teilePfad, REIHENFOLGE, 75);

  const quellen = [
    await alsBrowser("kunst/figur-bau.mjs"),
    await alsBrowser("kunst/animation.mjs"),
    await alsBrowser("kunst/animationen.mjs"),
  ].join("\n\n");

  const html = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8">
<title>Fehntjer Woelfe - Animationen</title>
<style>
  :root { --rot:#C8102E; --dunkel:#1A1A1D; --hell:#F4F4F6; }
  * { box-sizing:border-box; }
  body { margin:0; font:15px/1.5 system-ui,sans-serif; background:var(--hell);
         color:var(--dunkel); display:flex; height:100vh; overflow:hidden; }
  aside { width:230px; flex:none; background:#fff; border-right:1px solid #ddd;
          padding:14px; overflow-y:auto; }
  main { flex:1; display:flex; flex-direction:column; align-items:center;
         justify-content:center; position:relative; }
  h1 { font-size:15px; margin:0 0 12px; color:var(--rot); letter-spacing:.3px; }
  h2 { font-size:11px; text-transform:uppercase; letter-spacing:.7px;
       color:#888; margin:16px 0 6px; font-weight:600; }
  button { display:block; width:100%; text-align:left; padding:7px 10px;
           margin-bottom:3px; border:1px solid #ddd; border-radius:6px;
           background:#fff; cursor:pointer; font:inherit; font-size:13px; }
  button:hover { border-color:var(--rot); }
  button.an { background:var(--rot); color:#fff; border-color:var(--rot); }
  label { display:flex; align-items:center; gap:7px; font-size:13px; margin:7px 0; }
  input[type=range] { width:100%; }
  #rollfeld { width:100%; height:100%; overflow:auto; display:flex;
              align-items:safe center; justify-content:safe center; }
  #buehne { display:flex; align-items:center; justify-content:center;
            flex:none; width:100%; height:100%; }
  /*
    DIE FIGUR MUSS IN DAS PANE PASSEN, NICHT NUR IN DIE HOEHE.

    Vorher war nur die Hoehe gesetzt. In einem schmalen Fenster - und das
    Browser-Pane neben dem Terminal IST schmal - wuchs die Breite mit und
    die Figur lief seitlich aus dem Bild. Der Betreiber sah einen halben
    Wolf, und zwar nicht wegen eines Fehlers an der Figur.

    Zwei Umwege, die beide NICHT funktionieren, damit sie niemand noch
    einmal geht:

    * "max-width:100%" am SVG tut nichts. Die Buehne ist ein Flex-Element
      ohne eigene Breite - ihre Breite kommt vom SVG. Eine Prozentangabe
      darauf ist zirkulaer und wird verworfen.
    * "max-width" in festen Einheiten staucht nur den KASTEN. Ein inline
      SVG ist kein ersetztes Element; die Hoehe zieht nicht nach. Man
      bekommt ein schmales, hohes Rechteck mit einer winzigen Figur in der
      Mitte.

    Richtig ist, dem SVG die volle Flaeche zu geben und preserveAspectRatio
    (Voreinstellung xMidYMid meet) passen zu lassen. Der Zoomfaktor steht in
    beiden Massen, damit ueber 100 % gescrollt werden kann - dann ist das
    Hinauslaufen ja gewollt.

    "safe center" sorgt dafuer, dass beim Scrollen der linke Rand
    erreichbar bleibt; mit blossem "center" ist der Ueberhang links nicht
    zu erreichen.
  */
  #buehne svg { width:calc(100% * var(--zoom, 1));
                height:calc(100% * var(--zoom, 1)); }
  #boden { position:absolute; left:8%; right:8%; border-top:2px dashed #c9c9cf; }
  /*
    Im schmalen Pane - und neben einem Terminal ist das Pane schmal - nimmt
    eine 230px-Leiste fast die halbe Breite. Da die Figur in die Breite
    passen muss, schrumpft sie dann mit. Also schrumpft die Leiste zuerst.
  */
  @media (max-width: 820px) {
    aside { width:164px; padding:10px 9px; }
    aside, button { font-size:13px; }
    button { padding:5px 8px; }
    h2 { margin:12px 0 5px; }
    /* Nebeneinander bricht der Text in eine Saeule aus Einzelwoertern. */
    #stand { max-width:88%; font-size:12px; flex-direction:column;
             align-items:flex-start; gap:2px; }
  }
  #marke { position:absolute; bottom:12px; font-size:12px; color:#999; }
  /*
    Reifegrad. Keine Animation gilt als fertig, bevor der Betreiber sie
    einzeln abgenommen hat - ADR 0012. Bis dahin steht sie sichtbar als
    Entwurf da, damit niemand sie versehentlich fuer fertig haelt.
  */
  .punkt { display:inline-block; width:9px; height:9px; border-radius:50%;
           margin-right:7px; vertical-align:middle; }
  .punkt.entwurf     { background:#E8A33D; }
  .punkt.abnahme     { background:#3D8BE8; }
  .punkt.abgenommen  { background:#3DA35D; }
  #stand { position:absolute; top:14px; left:50%; transform:translateX(-50%);
           padding:7px 16px; border-radius:20px; font-size:13px;
           display:flex; align-items:center; gap:9px; max-width:70%; }
  #stand.entwurf    { background:#FDF2E0; color:#8A5A10; border:1px solid #E8A33D; }
  #stand.abnahme    { background:#E8F0FD; color:#17508F; border:1px solid #3D8BE8; }
  #stand.abgenommen { background:#E8F6EC; color:#1D6B38; border:1px solid #3DA35D; }
</style></head><body>
<aside>
  <h1>Fehntjer Woelfe</h1>
  <h2>Grundzustaende</h2><div id="knoepfe1"></div>
  <h2>Sprung (Folge)</h2><div id="knoepfe2"></div>
  <h2>Leerlaufgesten</h2><div id="knoepfe3"></div>
  <h2>Ducken, Schuss, Jubel, Winken</h2><div id="knoepfe4"></div>
  <h2>Reifegrad</h2>
  <div style="font-size:12px;color:#777;line-height:1.9">
    <span class="punkt entwurf"></span>Entwurf, nicht abgenommen<br>
    <span class="punkt abnahme"></span>bereit zur Abnahme<br>
    <span class="punkt abgenommen"></span>abgenommen
  </div>
  <h2>Tasten</h2>
  <div style="font-size:12px;color:#777;line-height:1.7">
    <b>1</b>–<b>8</b> Animation · <b>j</b> Sprung<br>
    <b>Leer</b> neu starten · <b>g</b> Gelenke
  </div>
  <h2>Einstellungen</h2>
  <label>Tempo <span id="tempoAn">100%</span></label>
  <input type="range" id="tempo" min="10" max="200" value="100">
  <!--
    Vergroessern ist kein Luxus. Am 13.12.2026 blieben Handschuh-Pfoten und
    ein zerfallener Schuh in der kleinen Ansicht unsichtbar und fielen erst
    bei voller Groesse auf. Der Markenleitfaden verlangt die Abnahme am
    Bild in voller Groesse - das gilt fuer Bewegung genauso.
  -->
  <label>Zoom <span id="zoomAn">100%</span></label>
  <input type="range" id="zoom" min="50" max="400" value="100">
  <label><input type="checkbox" id="gelenke"> Gelenke zeigen</label>
  <label><input type="checkbox" id="blinzeln" checked> Blinzeln</label>
  <label>Blick <span id="blickAn">auto</span></label>
  <input type="range" id="blick" min="-7" max="7" value="99">
  <label><input type="checkbox" id="folge" checked> Sprungfolge automatisch</label>
  <label><input type="checkbox" id="zeitlupe"> Einzelbild</label>
  <input type="range" id="bild" min="0" max="1000" value="0" disabled>
</aside>
<main>
  <div id="boden"></div>
  <div id="stand"></div>
  <div id="rollfeld"><div id="buehne"></div></div>
  <div id="marke"></div>
</main>
<script>
${quellen}

const TEILE = ${JSON.stringify(teile)};
const BAU = ${JSON.stringify(BAU)};
const RAHMEN = ${JSON.stringify(rahmen)};

const GRUPPEN = {
  knoepfe1: ["idle", "gehen", "rennen"],
  knoepfe2: ["hocke", "abdruck", "scheitel", "fallen", "landung"],
  knoepfe3: ["fragen", "uhr", "strecken", "fuss-wippen", "umsehen"],
  // Diese spielt das Spiel, sie standen aber auf keinem Knopf. winken kam mit der Ersteinrichtung dazu.
  knoepfe4: ["ducken", "schuss", "autsch", "jubel", "winken"],
};
// Die Sprungfolge, so wie das Spiel sie spielen wird.
const SPRUNGFOLGE = ["hocke", "abdruck", "scheitel", "fallen", "landung"];

let aktuell = "idle";
let begonnen = performance.now();
let tempo = 1;
let folgeIndex = -1;          // >=0 waehrend der automatischen Sprungfolge
let seitEingabe = 0;          // fuer die Leerlaufgesten
let geste = null, gesteAb = 0;

function knopfbau() {
  for (const [id, namen] of Object.entries(GRUPPEN)) {
    const ziel = document.getElementById(id);
    for (const n of namen) {
      const b = document.createElement("button");
      const st = ANIMATIONEN[n]?.stand ?? { reife: "entwurf" };
      b.innerHTML = \`<span class="punkt \${st.reife}"></span>\${n}\`;
      b.dataset.name = n;
      b.title = st.offen ?? "";
      b.onclick = () => waehlen(n);
      ziel.appendChild(b);
    }
  }
  const b = document.createElement("button");
  b.textContent = "▶ Sprung ganz";
  b.onclick = () => { folgeIndex = 0; waehlen(SPRUNGFOLGE[0], true); };
  document.getElementById("knoepfe2").appendChild(b);
}

function waehlen(name, inFolge) {
  if (!inFolge) folgeIndex = -1;
  aktuell = name;
  begonnen = performance.now();
  geste = null;
  seitEingabe = 0;
  for (const b of document.querySelectorAll("button[data-name]"))
    b.classList.toggle("an", b.dataset.name === name);
}

/**
 * Gesicht: Blickrichtung auf die Augenteile umsetzen und blinzeln lassen.
 *
 * Der Grundblick folgt der Laufrichtung - die Figur schaut dorthin, wo sie
 * hin will. Einzelne Animationen koennen ihn ueberschreiben (die Uhrgeste
 * schaut aufs Handgelenk).
 */
function gesicht(pose, ms) {
  // Der Grundblick steckt jetzt in den Animationsdaten selbst (RUHE.blickX),
  // nicht mehr als Sonderfall hier. Nur die Handsteuerung greift noch ein.
  if (handBlick !== null) pose.blickX = handBlick;
  pose = blickAnwenden(pose);
  if (document.getElementById("blinzeln").checked) pose.lid = lidschluss(ms);
  return pose;
}

function bild(jetzt) {
  const anim = ANIMATIONEN[aktuell];
  let ms = (jetzt - begonnen) * tempo;

  if (document.getElementById("zeitlupe").checked) {
    ms = Number(document.getElementById("bild").value) / 1000 * anim.dauer;
  } else if (fertig(anim, ms) || (folgeIndex >= 0 && ms >= anim.dauer)) {
    /**
     * IN EINER FOLGE ZAEHLT DIE DAUER, NICHT DIE SCHLEIFE.
     *
     * fertig() wird bei einer schleifenden Animation nie wahr - richtig
     * so, eine Schleife hoert von selbst nicht auf. Der Scheitel des
     * Sprungs IST eine Schleife: Das Spiel haelt ihn, solange die Figur
     * oben ist.
     *
     * In der Vorfuehrung "Sprung ganz" wurde daraus eine Sackgasse. Die
     * Folge lief bis zum Scheitel und blieb dort haengen - mit beiden
     * Armen nach vorn geschwungen, und weil der ferne Arm hinter dem
     * Rumpf gezeichnet wird, war er dabei nicht mehr zu sehen. Der
     * Betreiber hat es so gemeldet: "bei Sprung ganz haengt er am Ende
     * der Animation fest, mit dem Arm hinter dem Ruecken".
     *
     * Innerhalb einer Folge wird deshalb nach EINEM Durchlauf
     * weitergeschaltet, auch wenn die Phase fuer sich schleift.
     */
    /**
     * Einmalige Animationen: weiter in der Folge, oder zurueck in Idle.
     *
     * HIER STECKTE EIN FEHLER: Diese beiden Zweige stiegen mit return aus,
     * BEVOR das naechste Bild angefordert wurde. Damit war die Schleife tot
     * - die Seite blieb stehen, und kein Knopf half mehr, weil waehlen()
     * nur Werte setzt und nichts neu zeichnet.
     *
     * Jetzt faellt der Code durch und fordert am Ende immer ein Bild an.
     */
    if (folgeIndex >= 0 && folgeIndex < SPRUNGFOLGE.length - 1
        && document.getElementById("folge").checked) {
      folgeIndex++;
      waehlen(SPRUNGFOLGE[folgeIndex], true);
    } else if (aktuell !== "idle") {
      folgeIndex = -1;
      waehlen("idle");
    }
    requestAnimationFrame(bild);
    return;
  }

  let pose = poseZurZeit(anim, ms);

  // Leerlaufgesten: nur aus Idle heraus, nach genuegend Ruhe.
  if (aktuell === "idle") {
    seitEingabe += 16 * tempo;
    if (!geste) {
      const g = leerlauf(seitEingabe, GESTEN);
      if (g) { geste = g; gesteAb = jetzt; }
    }
    if (geste) {
      const gms = (jetzt - gesteAb) * tempo;
      if (gms >= geste.dauer) { geste = null; seitEingabe = 0; }
      else pose = mischen(pose, poseZurZeit(geste, gms), Math.min(1, gms / 180));
    }
  }

  pose = gesicht(pose, jetzt * tempo);

  document.getElementById("buehne").innerHTML =
    figurSvg(TEILE, pose, BAU, {
      rahmen: RAHMEN,
      zeigeGelenke: document.getElementById("gelenke").checked,
    });
  bodenSetzen();

  // Reifegrad der laufenden Animation gross anschreiben.
  const st = anim.stand ?? { reife: "entwurf", offen: "noch nicht bewertet" };
  const WORT = { entwurf: "ENTWURF - nicht abgenommen",
                 abnahme: "ZUR ABNAHME",
                 abgenommen: "ABGENOMMEN" };
  const standFeld = document.getElementById("stand");
  standFeld.className = st.reife;
  standFeld.innerHTML = \`<b>\${WORT[st.reife]}</b>\`
    + (st.offen ? \`<span style="opacity:.8">\${st.offen}</span>\` : "");

  const name = geste ? aktuell + " + " + "geste" : aktuell;
  document.getElementById("marke").textContent =
    name + "   " + Math.round(anim.dauer) + " ms"
    + (anim.schleife === false ? " (einmalig)" : " (Schleife)")
    + "   hub " + (pose.hub ?? 0).toFixed(1)
    + "   stauchung " + (pose.stauchung ?? 1).toFixed(3);

  requestAnimationFrame(bild);
}

document.getElementById("zoom").oninput = (e) => {
  document.documentElement.style.setProperty("--zoom", e.target.value / 100);
  document.getElementById("zoomAn").textContent = e.target.value + "%";
  // Der Bodenstrich gilt nur bei 100 % - sonst log er.
  document.getElementById("boden").style.display =
    e.target.value === "100" ? "" : "none";
};

document.getElementById("blick").oninput = (e) => {
  const v = Number(e.target.value);
  handBlick = v === 99 ? null : v;
  document.getElementById("blickAn").textContent = v === 99 ? "auto" : v;
};
let handBlick = null;

document.getElementById("tempo").oninput = (e) => {
  tempo = e.target.value / 100;
  document.getElementById("tempoAn").textContent = e.target.value + "%";
};
document.getElementById("zeitlupe").onchange = (e) => {
  document.getElementById("bild").disabled = !e.target.checked;
};

// Der Boden liegt dort, wo die Figur steht - sichtbar machen, damit
// Flugphase und Squash pruefbar sind.
//
// Die Lage wird an der gerenderten Zeichnung GEMESSEN, nicht aus der
// Fensterhoehe hergeleitet. Sobald die Breite die Hoehe begrenzt (schmales
// Pane), ist die Figur kleiner - eine hergeleitete Linie laege daneben.
// Die 78 px sind am Stand bei 760 px Kastenhoehe abgelesen; 895/760 rechnet
// sie auf den Massstab der Zeichnung um.
const b = document.getElementById("boden");
function bodenSetzen() {
  const s = document.querySelector("#buehne svg");
  if (!s) return;
  const r = s.getBoundingClientRect();
  const m = document.querySelector("main").getBoundingClientRect();
  // preserveAspectRatio zentriert die Zeichnung im Kasten. Gesucht ist die
  // Unterkante der ZEICHNUNG, nicht die des Kastens.
  const mass = Math.min(r.width / RAHMEN.breite, r.height / RAHMEN.hoehe);
  const unten = r.top + (r.height + RAHMEN.hoehe * mass) / 2;
  b.style.top = (unten - m.top - 78 * mass * (895 / 760)) + "px";
}
addEventListener("resize", bodenSetzen);

/**
 * Tastatur. Die Seite ist zum BEURTEILEN da, nicht zum Klicken - wer eine
 * Bewegung zehnmal hintereinander sehen will, soll nicht jedes Mal zur
 * Maus greifen.
 */
const TASTEN = { "1": "idle", "2": "gehen", "3": "rennen", "4": "fragen",
                 "5": "uhr", "6": "strecken", "7": "fuss-wippen", "8": "umsehen" };
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (TASTEN[e.key]) { waehlen(TASTEN[e.key]); return; }
  if (e.key === " ") { e.preventDefault(); waehlen(aktuell); return; }   // neu starten
  if (e.key === "j") { folgeIndex = 0; waehlen(SPRUNGFOLGE[0], true); return; }
  if (e.key === "g") {
    const k = document.getElementById("gelenke"); k.checked = !k.checked;
  }
});

knopfbau();
waehlen("idle");
requestAnimationFrame(bild);
</script></body></html>`;

  await writeFile(ORT + ziel, html, "utf8");
  return { ziel, groesse: Math.round(html.length / 1024) };
}

if (process.argv[1]?.endsWith("animation-schau.mjs")) {
  const regeln = process.argv[2] ?? "kunst/vorlage/regeln-rig.mjs";
  const teile = process.argv[3] ?? "kunst/teile-rig-figur";
  const r = await schauBauen(regeln, teile, "ausgabe/animation-schau.html");
  console.log(`ok: ${r.ziel}  ${r.groesse} KB`);
  console.log(`    im Browser oeffnen und ansehen`);
}
