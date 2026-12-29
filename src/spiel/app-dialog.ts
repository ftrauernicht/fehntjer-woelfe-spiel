/**
 * "ALS APP AUF DIESEM GERAET?" (ADR 0079) - das Angebot und die Seite fuer Eltern.
 *
 * HTML ueber dem Spiel, wie die Ladeanzeige und der Dreh-Hinweis, kein Phaser:
 * Der Text richtet sich an Eltern, er soll scharf und vergroesserbar sein, und
 * die Knoepfe sind echte Knoepfe. Das Menue ruft nur zwei Funktionen auf
 * (`appAngebot` beim Startbildschirm, `appDialog` unter "Fuer Erwachsene") und
 * ist gesperrt, solange der Kasten steht.
 *
 * Wann das Spiel von sich aus fragt, rechnet logik/app.ts: Tablet oder Handy,
 * noch nicht installiert, ein Level geschafft, Service Worker bereit, nie zuvor
 * beantwortet. "Nicht jetzt" heisst: nie wieder ungefragt.
 *
 * Bild vor Wort: ein Tablet mit dem Symbol des Spiels auf dem Home-Bildschirm
 * und daneben der Wolf aus dem Atlas des Menues - gerendert aus der Figur,
 * nicht gezeichnet (ADR 0001). Auf iPad und iPhone, wo kein Knopf moeglich ist,
 * zeigt eine Bildanleitung "Teilen" und "Zum Home-Bildschirm".
 */
import type Phaser from "phaser";
import { angebotZeigen } from "../logik/app.js";
import { dienstDa } from "./abgleich-ablage.js";
import { beiAppAenderung, appWeg, fingerGeraet, installiert, installieren, offlineMoeglich } from "./app.js";
import { einstellen, einstellungen } from "./einstellungen.js";
import { erfolge } from "./erfolge-ablage.js";

/** Neben dem Knopf unter "Für Erwachsene" (spiel/szene-menue.ts). */
export const APP_SATZ = "Startet schneller, auch ohne Internet, ohne Browser.";
/** Gibt es die Kachel? Nur, solange das Spiel nicht als App auf dem Geraet liegt. */
export const appKachelDa = (): boolean => !installiert();

type Art = "angebot" | "eltern";
/** "hinweis": wie "frage", nachdem der Knopf des Browsers nicht (mehr) ging - dann steht der Weg uebers Menue da. */
type Ansicht = "frage" | "anleitung" | "fertig" | "hinweis";

const WOLF = "wolf-titel";
/** So lange nach dem Oeffnen zaehlt kein Tipp: Der Finger, der den Kasten geoeffnet hat, loest sonst darin aus. */
const SPERRE_MS = 400;

/** In dieser Sitzung schon von sich aus gezeigt: Das Menue baut seinen Startbildschirm oft neu. */
let gezeigt = false;
let warten: (() => void) | null = null;

/**
 * Vom Startbildschirm des Menues, bei jedem Aufbau. Passt alles, kommt das Angebot;
 * fehlt nur noch der Service Worker oder die Meldung des Browsers, kommt es, sobald
 * sie da sind - solange `nochDa()` sagt, dass das Menue noch auf dem Startbildschirm steht.
 */
export function appAngebot(szene: Phaser.Scene, nochDa: () => boolean): void {
  const versuchen = (): boolean => {
    if (gezeigt || !nochDa() || !szene.sys.isActive()) return false;
    const lage = {
      touch: fingerGeraet(), installiert: installiert(), weg: appWeg(), gefragt: einstellungen().appGefragt,
      geschafft: Object.keys(erfolge().level).length > 0, offline: offlineMoeglich(),
    };
    if (!angebotZeigen(lage)) return false;
    gezeigt = true;
    oeffnen(szene, "angebot");
    return true;
  };
  warten?.();
  warten = null;
  if (versuchen() || gezeigt || einstellungen().appGefragt || installiert()) return;
  const ab = beiAppAenderung(() => { if (versuchen()) aufhoeren(); });
  const aufhoeren = (): void => { ab(); if (warten === aufhoeren) warten = null; };
  warten = aufhoeren;
  szene.events.once("shutdown", aufhoeren);
}

/** Unter "Für Erwachsene": dieselbe Seite, mit "Zurück" statt "Nicht jetzt". `danach`: wenn sie zugeht. */
export function appDialog(szene: Phaser.Scene, danach?: () => void): void {
  oeffnen(szene, "eltern", danach);
}

// --- Der Kasten ------------------------------------------------------------------

function oeffnen(szene: Phaser.Scene, art: Art, danach?: () => void): void {
  document.getElementById("app-dialog")?.remove();
  stilEinbauen();
  const eingabe = szene.input, tasten = szene.input.keyboard;
  eingabe.enabled = false;
  if (tasten) tasten.enabled = false;

  const kasten = document.createElement("div");
  kasten.id = "app-dialog";
  kasten.setAttribute("role", "dialog");
  kasten.setAttribute("aria-modal", "true");
  kasten.setAttribute("aria-labelledby", "app-titel");
  kasten.dataset["art"] = art;
  const tafel = document.createElement("div");
  tafel.className = "tafel";
  kasten.append(tafel);
  document.body.append(kasten);

  const wolfBild = wolfAusAtlas(szene);
  let bereitAb = 0;
  let zu = false;

  const schliessen = (): void => {
    if (zu) return;
    zu = true;
    kasten.remove();
    // Nur, wenn die Szene noch steht: Sonst gehoeren die Schalter schon der naechsten.
    if (szene.sys.isActive()) { eingabe.enabled = true; if (tasten) tasten.enabled = true; }
    danach?.();
  };
  /** Im Angebot zaehlt jede Antwort: Danach fragt das Spiel nicht mehr von sich aus. */
  const beantwortet = (): void => { if (art === "angebot") einstellen({ appGefragt: true }); };

  const zeigen = (ansicht: Ansicht): void => {
    kasten.dataset["ansicht"] = ansicht;
    tafel.replaceChildren();
    const weg = appWeg();
    const ios = weg === "ipad" || weg === "iphone";
    const bild = document.createElement("div");
    bild.className = "bild";
    bild.setAttribute("role", "img");
    const text = document.createElement("div");
    text.className = "text";
    const knoepfe = document.createElement("div");
    knoepfe.className = "knoepfe";
    const knopf = (name: string, wort: string, tun: () => void, haupt = false): HTMLButtonElement => {
      const k = document.createElement("button");
      k.type = "button";
      k.dataset["app"] = name;
      k.textContent = wort;
      if (haupt) k.className = "haupt";
      // detail 0: mit Enter oder Leertaste ausgeloest - das ist nie der Tipp, der den Kasten geoeffnet hat.
      k.addEventListener("click", (e) => { if (e.detail === 0 || performance.now() >= bereitAb) tun(); });
      knoepfe.append(k);
      return k;
    };
    const absatz = (inhalt: string, klasse?: string): void => {
      const p = document.createElement("p");
      p.textContent = inhalt;
      if (klasse) p.className = klasse;
      text.append(p);
    };
    const titel = (wort: string): void => {
      const h = document.createElement("h2");
      h.id = "app-titel";
      h.textContent = wort;
      text.append(h);
    };
    const fuerEltern = document.createElement("p");
    fuerEltern.className = "fuer";
    fuerEltern.textContent = "Für Eltern";
    text.append(fuerEltern);

    let vorn: HTMLButtonElement;
    if (ansicht === "anleitung") {
      bild.innerHTML = anleitungBild(weg === "iphone");
      bild.setAttribute("aria-label", weg === "iphone" ? "iPhone: Teilen unten, dann Zum Home-Bildschirm" : "iPad: Teilen oben rechts, dann Zum Home-Bildschirm");
      titel("So kommt das Spiel auf den Home-Bildschirm");
      const schritte = document.createElement("ol");
      schritte.className = "schritte";
      for (const [zeichen, wort] of [
        [TEILEN, weg === "iphone" ? "Auf „Teilen“ tippen. Es ist unten am Rand, manchmal hinter „…“." : "Auf „Teilen“ tippen. Es ist oben rechts."],
        [HINZU, "„Zum Home-Bildschirm“ wählen. Es steht in der Liste etwas weiter unten."],
      ] as const) {
        const li = document.createElement("li");
        li.innerHTML = zeichen;
        const s = document.createElement("span");
        s.textContent = wort;
        li.append(s);
        schritte.append(li);
      }
      text.append(schritte);
      // Auf iPad und iPhone hat die App einen eigenen Speicher (ADR 0079): Der Spielstand bleibt in Safari.
      absatz(dienstDa()
        ? "Die App hat einen eigenen Speicher. Den Spielstand nehmen Sie mit „Online“ und der Karte zum Weiterspielen mit: Zahnrad → Für Erwachsene → Profile."
        : "Die App hat einen eigenen Speicher und beginnt mit einem neuen Spielstand.", "klein");
      vorn = knopf("fertig", "Fertig", () => { beantwortet(); schliessen(); }, true);
    } else if (ansicht === "fertig") {
      bild.innerHTML = tabletBild(wolfBild);
      bild.setAttribute("aria-label", "Das Symbol des Spiels auf dem Home-Bildschirm");
      titel("Fertig!");
      absatz("Das Spiel liegt jetzt als App auf dem Home-Bildschirm. Von dort startet es ohne Browser.");
      vorn = knopf("ok", "OK", schliessen, true);
    } else {
      bild.innerHTML = tabletBild(wolfBild);
      bild.setAttribute("aria-label", "Ein Tablet, auf dem Home-Bildschirm das Symbol des Spiels, daneben der Wolf");
      const geht = weg === "knopf" || ios;
      titel(geht ? "Als App auf diesem Gerät?" : "Als App auf diesem Gerät");
      absatz(APP_SATZ);
      if (!geht) absatz(weg === "eingebettet"
        ? `Das geht nur auf der Seite des Spiels selbst. Öffnen Sie es dafür direkt unter ${location.host}.`
        : weg === "ios-anderer"
          ? "Am einfachsten geht es in Safari: das Spiel dort öffnen, dann „Teilen“ und „Zum Home-Bildschirm“."
          : "Das Spiel kann es hier nicht selbst einrichten. Viele Browser haben dafür einen Eintrag im Menü, etwa „App installieren“ oder „Zum Startbildschirm hinzufügen“.", "hinweis");
      const zurueck = knopf("nein", art === "angebot" ? "Nicht jetzt" : "Zurück", () => { beantwortet(); schliessen(); });
      vorn = zurueck;
      if (geht) vorn = knopf("ja", "Installieren", () => {
        if (ios) { zeigen("anleitung"); return; }
        beantwortet();
        void installieren().then((e) => {
          if (zu) return;
          if (e === "angenommen") zeigen("fertig");
          else if (e === "abgelehnt") schliessen();
          else zeigen("hinweis");
        });
      }, true);
    }
    // Unter "Für Erwachsene" ein Satz dazu, wie das Geraet bei diesem einen Spiel bleibt.
    if (art === "eltern" && ansicht !== "anleitung") absatz(festsetzenSatz(weg), "klein festsetzen");
    tafel.append(bild, text, knoepfe);
    bereitAb = performance.now() + SPERRE_MS;
    vorn.focus({ preventScroll: true });
  };

  kasten.addEventListener("keydown", (e) => {
    // Nichts davon ans Spiel: Die Tastatur des Menues liegt am Fenster.
    e.stopPropagation();
    const alle = [...kasten.querySelectorAll<HTMLButtonElement>("button")];
    const i = alle.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      e.preventDefault();
      if (kasten.dataset["ansicht"] !== "fertig") beantwortet();
      schliessen();
    } else if ((e.key === "Enter" || e.key === " ") && alle.length) {
      // Selbst ausloesen, gleich beim Druecken wie im Menue dahinter; ohne Wahl gilt der Hauptknopf.
      e.preventDefault();
      if (!e.repeat) (alle[i] ?? alle[alle.length - 1]!).click();
    } else if (["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].includes(e.key) && alle.length) {
      e.preventDefault();
      const schritt = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
      alle[Math.max(0, Math.min(alle.length - 1, (i < 0 ? 0 : i) + schritt))]!.focus();
    }
  });
  kasten.addEventListener("keyup", (e) => {
    e.stopPropagation();
    // Die Leertaste loest einen Knopf sonst beim Loslassen ein zweites Mal aus.
    if (e.key === " ") e.preventDefault();
  });
  zeigen("frage");
}

/**
 * Wie man das Geraet bei diesem einen Spiel haelt - kurz und sachlich, ohne zu
 * versprechen, was andere Werkzeuge der Hersteller koennen.
 */
function festsetzenSatz(weg: string): string {
  const apple = weg === "ipad" || weg === "iphone" || weg === "ios-anderer";
  const android = /Android/.test(navigator.userAgent);
  if (apple) return "Soll das Gerät bei diesem Spiel bleiben? Dafür gibt es am iPad und iPhone „Geführter Zugriff“ unter Einstellungen → Bedienungshilfen.";
  if (android) return "Soll das Gerät bei diesem Spiel bleiben? Dafür gibt es auf Android-Geräten „App anheften“ oder „App anpinnen“ unter Einstellungen → Sicherheit.";
  return "Soll ein Tablet bei diesem Spiel bleiben? Am iPad heißt das „Geführter Zugriff“ unter Einstellungen → Bedienungshilfen, auf Android-Geräten „App anheften“ unter Einstellungen → Sicherheit.";
}

/** Der jubelnde Wolf aus dem Atlas des Menues als Bild, oder nichts, wenn er (noch) nicht da ist. */
function wolfAusAtlas(szene: Phaser.Scene): string {
  try { return szene.textures.exists(WOLF) ? szene.textures.getBase64(WOLF, "jubel-06") : ""; } catch { return ""; }
}

// --- Bilder ------------------------------------------------------------------------

/** Das Teilen-Zeichen von iPad und iPhone: Kasten mit Pfeil nach oben. */
const TEILEN = `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="#0a7aff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M17 19h-5v23h24V19h-5"/><path d="M24 31V5M16 13l8-8 8 8"/></g></svg>`;
/** "Zum Home-Bildschirm": Kasten mit Plus. */
const HINZU = `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="#18181b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
  <rect x="8" y="8" width="32" height="32" rx="8"/><path d="M24 16v16M16 24h16"/></g></svg>`;

/**
 * Ein Tablet quer, auf dem Home-Bildschirm Symbole in Grau und eines in
 * Vereinsrot mit dem Wolf: das Symbol des Spiels (symbol-192.png, dieselbe Datei
 * wie auf dem echten Home-Bildschirm). Zwei rote Ringe: Hier tippt man.
 */
function tabletBild(wolf: string): string {
  const zellen: string[] = [];
  const spalten = [118, 172, 226, 280, 334], reihen = [60, 114, 168];
  for (const [r, y] of reihen.entries())
    for (const [s, x] of spalten.entries()) {
      if (r === 1 && s === 2) continue;
      const hell = (r + s) % 3 === 0;
      zellen.push(`<rect x="${x}" y="${y}" width="36" height="36" rx="9" fill="${hell ? "#c9ced6" : "#8a9099"}" opacity="${hell ? 0.5 : 0.65}"/>`,
        `<rect x="${x + 6}" y="${y + 41}" width="24" height="3" rx="1.5" fill="#ffffff" opacity=".45"/>`);
    }
  return `<svg viewBox="0 0 400 260" aria-hidden="true">
  <defs>
    <linearGradient id="app-schirm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d74a3"/><stop offset="1" stop-color="#10243a"/></linearGradient>
    <clipPath id="app-symbol-rand"><rect x="221" y="109" width="46" height="46" rx="11"/></clipPath>
  </defs>
  <rect x="86" y="22" width="304" height="208" rx="22" fill="#18181b"/>
  <rect x="100" y="36" width="276" height="180" rx="10" fill="url(#app-schirm)"/>
  <circle cx="238" cy="29" r="2.4" fill="#3a3f46"/>
  ${zellen.join("\n  ")}
  <circle cx="244" cy="132" r="36" fill="none" stroke="#bf0b02" stroke-width="4" opacity=".55"/>
  <circle cx="244" cy="132" r="30" fill="none" stroke="#ffffff" stroke-width="3"/>
  <image href="symbol-192.png" x="221" y="109" width="46" height="46" clip-path="url(#app-symbol-rand)"/>
  <text x="244" y="172" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11" font-weight="700" fill="#ffffff">Wölfe</text>
  ${wolf ? `<image href="${wolf}" x="0" y="70" width="128" height="186" preserveAspectRatio="xMidYMax meet"/>` : ""}
</svg>`;
}

/**
 * Die Bildanleitung: links das Geraet mit dem Teilen-Zeichen, rot umringt (iPad oben
 * rechts, iPhone unten), rechts die Liste mit "Zum Home-Bildschirm", rot umrandet.
 */
function anleitungBild(iphone: boolean): string {
  const geraet = iphone
    ? `<rect x="40" y="10" width="112" height="226" rx="22" fill="#18181b"/>
  <rect x="48" y="18" width="96" height="210" rx="15" fill="#dfe7ef"/>
  <rect x="48" y="196" width="96" height="32" fill="#f7f7f8"/>
  <g transform="translate(84 199) scale(.55)">${TEILEN.replace(/<\/?svg[^>]*>/g, "")}</g>
  <circle cx="97" cy="212" r="20" fill="none" stroke="#bf0b02" stroke-width="4"/>`
    : `<rect x="6" y="40" width="200" height="146" rx="16" fill="#18181b"/>
  <rect x="14" y="48" width="184" height="130" rx="8" fill="#dfe7ef"/>
  <rect x="14" y="48" width="184" height="26" fill="#f7f7f8"/>
  <rect x="58" y="54" width="90" height="14" rx="7" fill="#e3e5e8"/>
  <g transform="translate(168 50) scale(.46)">${TEILEN.replace(/<\/?svg[^>]*>/g, "")}</g>
  <circle cx="179" cy="61" r="18" fill="none" stroke="#bf0b02" stroke-width="4"/>`;
  return `<svg viewBox="0 0 400 246" aria-hidden="true">
  ${geraet}
  <path d="M${iphone ? 170 : 216} 123h26" stroke="#18181b" stroke-width="5" stroke-linecap="round"/>
  <path d="M${iphone ? 190 : 236} 113l12 10-12 10" fill="none" stroke="#18181b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="${iphone ? 214 : 256}" y="56" width="${iphone ? 180 : 140}" height="134" rx="14" fill="#f2f2f4" stroke="#c9ced6" stroke-width="2"/>
  <rect x="${iphone ? 224 : 264}" y="70" width="${iphone ? 160 : 124}" height="24" rx="6" fill="#ffffff"/>
  <rect x="${iphone ? 224 : 264}" y="106" width="${iphone ? 160 : 124}" height="32" rx="6" fill="#ffffff" stroke="#bf0b02" stroke-width="4"/>
  <g transform="translate(${iphone ? 230 : 268} 110) scale(.5)">${HINZU.replace(/<\/?svg[^>]*>/g, "")}</g>
  <text x="${iphone ? 258 : 292}" y="127" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="${iphone ? 13 : 11}" font-weight="700" fill="#18181b" textLength="${iphone ? 120 : 90}" lengthAdjust="spacingAndGlyphs">Zum Home-Bildschirm</text>
  <rect x="${iphone ? 224 : 264}" y="150" width="${iphone ? 160 : 124}" height="24" rx="6" fill="#ffffff"/>
</svg>`;
}

/** Aussehen wie die Tafeln des Menues: weiss, schwarzer Rand, Vereinsrot fuer den Hauptknopf und den Ring. */
function stilEinbauen(): void {
  if (document.getElementById("app-dialog-stil")) return;
  const s = document.createElement("style");
  s.id = "app-dialog-stil";
  s.textContent = `
#app-dialog{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));
  background:rgba(16,36,58,.72);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#18181b;box-sizing:border-box;
  touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#app-dialog .tafel{box-sizing:border-box;width:min(100%,1000px);max-height:100%;overflow:auto;background:#fff;border:4px solid #18181b;border-radius:24px;
  padding:clamp(14px,3vmin,30px) clamp(16px,3.4vmin,36px);display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);grid-template-areas:"bild text" "knoepfe knoepfe";
  gap:clamp(8px,2vmin,20px) clamp(14px,3vmin,32px);align-items:center}
#app-dialog .bild{grid-area:bild;min-width:0}
#app-dialog .bild svg{display:block;width:100%;height:auto;max-height:min(46vh,340px)}
#app-dialog .text{grid-area:text;min-width:0}
#app-dialog .fuer{margin:0 0 .2em;font-size:clamp(14px,2.2vmin,20px);font-weight:700;color:#bf0b02;text-transform:uppercase;letter-spacing:.06em}
#app-dialog h2{margin:0 0 .35em;font-size:clamp(22px,4.6vmin,42px);line-height:1.1;font-weight:800}
#app-dialog p{margin:0 0 .5em;font-size:clamp(16px,3vmin,27px);line-height:1.3}
#app-dialog p.hinweis{color:#3a3f46}
#app-dialog p.klein{font-size:clamp(14px,2.3vmin,20px);color:#3a3f46}
#app-dialog .schritte{margin:0 0 .5em;padding:0;list-style:none;counter-reset:s}
#app-dialog .schritte li{display:flex;align-items:center;gap:.5em;margin:0 0 .45em;font-size:clamp(16px,3vmin,26px);line-height:1.25;counter-increment:s}
#app-dialog .schritte li::before{content:counter(s);flex:none;display:grid;place-items:center;width:1.6em;height:1.6em;border-radius:50%;background:#bf0b02;color:#fff;font-weight:800}
#app-dialog .schritte svg{flex:none;width:1.9em;height:1.9em}
#app-dialog .knoepfe{grid-area:knoepfe;display:flex;justify-content:flex-end;gap:clamp(10px,2.4vmin,26px);flex-wrap:wrap}
#app-dialog button{font:inherit;font-size:clamp(18px,3.4vmin,32px);font-weight:800;min-height:clamp(52px,9vmin,84px);min-width:clamp(150px,24vmin,280px);padding:0 1em;
  border:3px solid #18181b;border-radius:18px;background:#fff;color:#18181b;cursor:pointer}
#app-dialog button.haupt{background:#bf0b02;color:#fff}
#app-dialog button:focus{outline:none}
#app-dialog button:focus-visible{outline:6px solid #bf0b02;outline-offset:5px}
#app-dialog button.haupt:focus-visible{outline-color:#18181b}
@media (max-aspect-ratio:1/1){#app-dialog .tafel{grid-template-columns:1fr;grid-template-areas:"bild" "text" "knoepfe"}#app-dialog .bild svg{max-height:30vh}}
@media (max-height:440px){#app-dialog .bild svg{max-height:70vh}}
`;
  document.head.append(s);
}
