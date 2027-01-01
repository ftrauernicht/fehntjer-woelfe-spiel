/**
 * IMPRESSUM UND DATENSCHUTZ: "Zum Spiel" fuehrt ins Spiel zurueck, das schon offen ist.
 *
 * Das Spiel oeffnet beide Seiten in einem eigenen Fenster (spiel/fuer-eltern.ts) und haengt
 * `?vom=spiel` an. "Zum Spiel" (`href="./"`) lud dort bisher ein zweites Spiel: Am Handy liefen
 * dann zwei Spiele in zwei Tabs mit demselben Speicher (Testrunde 01.01.2027). Jetzt schliesst
 * der Link dieses Fenster, und man steht wieder im Spiel, wo man war. Laesst der Browser das
 * Schliessen nicht zu, geht der Link wie bisher zum Spiel. Ohne `?vom=spiel` (ein Lesezeichen,
 * ein geteilter Link) bleibt alles, wie es war.
 *
 * Ein eigenes Skript und kein Inline-Code: Die Seiten laufen unter derselben CSP wie das Spiel
 * (script-src 'self', deploy/Caddyfile).
 */
const vomSpiel = new URLSearchParams(location.search).get("vom") === "spiel";

if (vomSpiel) {
  for (const a of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    const ziel = a.getAttribute("href");
    if (ziel === "./") {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        window.close();
        // Noch da? Dann hat der Browser das Schliessen abgelehnt: wie bisher zum Spiel.
        setTimeout(() => { location.href = "./"; }, 300);
      });
    } else if (ziel === "./impressum.html" || ziel === "./datenschutz.html") {
      // Von einer Seite zur anderen bleibt es dasselbe Fenster aus dem Spiel.
      a.setAttribute("href", `${ziel}?vom=spiel`);
    }
  }
}
