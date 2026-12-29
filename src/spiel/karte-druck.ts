/**
 * DIE SPIELERKARTE ZUM DRUCKEN - eine eigene, schlichte HTML-Seite
 * (ADR 0052). Das Menue zeigt die Karte im Spiel; gedruckt wird hier, weil
 * ein Browser HTML sauber auf Papier bringt, ein Spielbild nicht.
 *
 * Der QR-Code kommt als SVG (scharf in jeder Groesse), Wolf, Name und
 * Bildzeichen als Bild aus dem Spiel. Kein Netz, kein fremdes Skript: Die
 * Seite entsteht im Browser und lebt nur in diesem Fenster.
 *
 * Kein Skript IN der Seite (auch kein onclick): Das leere Fenster erbt die
 * Content-Security-Policy des Spiels (deploy/Caddyfile), und die erlaubt nur
 * Skripte aus Dateien. Den Knopf verdrahtet darum `karteDrucken` von aussen.
 */

const zeichen = (t: string): string =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export interface Karte {
  /** "Flinker Wolf 7" */
  readonly name: string;
  /** Wolf, Name und Kurzcode, wie im Spiel (data:-URL). */
  readonly bild: string;
  readonly qrSvg: string;
  /** Bis wann der Kurzcode gilt, "14:32". */
  readonly bis: string;
}

export function karteSeite(k: Karte): string {
  return `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Karte zum Weiterspielen für ${zeichen(k.name)}</title>
<style>
  @page { size: A4; margin: 15mm; }
  body { font-family: system-ui, sans-serif; color: #18181b; margin: 24px; }
  .karte { width: 170mm; box-sizing: border-box; border: 0.6mm dashed #8a9099; border-radius: 6mm; padding: 6mm;
           display: flex; align-items: center; gap: 6mm; }
  .karte img.bild { width: 100mm; height: auto; }
  .qr { text-align: center; font-size: 10pt; }
  .qr svg { width: 52mm; height: 52mm; display: block; }
  h1 { font-size: 16pt; margin: 0 0 4mm; }
  p { font-size: 11pt; max-width: 170mm; line-height: 1.4; }
  .klein { color: #5b616a; font-size: 9.5pt; }
  button { font: inherit; font-size: 14pt; padding: 8px 20px; border-radius: 10px; border: 2px solid #18181b;
           background: #bf0b02; color: #fff; cursor: pointer; }
  @media print { button, .nur-bildschirm { display: none; } body { margin: 0; } }
</style></head>
<body>
  <h1>Fehntjer Wölfe · Karte zum Weiterspielen</h1>
  <div class="karte">
    <img class="bild" src="${k.bild}" alt="Wolf und Name: ${zeichen(k.name)}">
    <div class="qr">${k.qrSvg}<div>Mit der Kamera scannen</div></div>
  </div>
  <p>Mit dieser Karte spielt <b>${zeichen(k.name)}</b> auf einem anderen Gerät weiter. Dazu den QR-Code mit der Kamera
     scannen oder im Spiel bei „Wer spielt?“ auf „Ich hab schon einen Wolf“ tippen.</p>
  <p class="klein">Die acht Bilder gelten nur bis ${zeichen(k.bis)} Uhr. Der QR-Code gilt, bis jemand im Spiel eine neue
     Karte macht, unter „Für Erwachsene“ → „Profile“. Bitte gut aufheben und nicht herumzeigen. Wer die Karte hat,
     kann mit diesem Profil spielen.</p>
  <p class="nur-bildschirm"><button type="button" id="drucken">Drucken</button></p>
</body></html>`;
}

/**
 * In das Fenster schreiben, das der Knopf schon geoeffnet hat (das muss im
 * Augenblick des Tippens geschehen, sonst haelt der Browser es fuer Werbung).
 */
export function karteDrucken(fenster: Window, k: Karte): void {
  fenster.document.open();
  fenster.document.write(karteSeite(k));
  fenster.document.close();
  fenster.document.getElementById("drucken")?.addEventListener("click", () => fenster.print());
  fenster.focus();
  // Ein Augenblick fuer das Bild, dann der Druckdialog.
  fenster.setTimeout(() => fenster.print(), 300);
}
