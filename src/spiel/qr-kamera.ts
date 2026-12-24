/**
 * DIE SPIELERKARTE MIT DER KAMERA LESEN - nur, wo der Browser QR-Codes
 * selbst erkennt (BarcodeDetector: Chrome auf Android, Safari ab iOS 17 hinter
 * einem Schalter, nicht Chrome unter Windows). Sonst gibt es den Knopf nicht,
 * und man tippt die acht Bildzeichen. Kein Paket, kein Bild verlaesst das
 * Geraet. ADR 0052.
 *
 * Wer die Karte mit der Kamera-App des Handys scannt, braucht das hier gar
 * nicht: Der QR-Code ist ein Link, der das Spiel oeffnet.
 */

interface Erkannt { readonly rawValue: string }
interface Erkenner { detect(quelle: HTMLVideoElement): Promise<Erkannt[]> }
type ErkennerBau = new (wahl: { formats: string[] }) => Erkenner;
const Bau = (globalThis as unknown as { BarcodeDetector?: ErkennerBau }).BarcodeDetector;

export const kameraDa = (): boolean => !!Bau && !!navigator.mediaDevices?.getUserMedia;

/**
 * Zeigt das Kamerabild ueber dem Spiel, bis ein QR-Code gelesen ist, auf den
 * `passt` ja sagt, oder bis man schliesst (Knopf, Esc). null: geschlossen
 * oder keine Kamera.
 */
export async function kameraScannen(passt: (text: string) => boolean): Promise<string | null> {
  if (!Bau || !kameraDa()) return null;
  let strom: MediaStream;
  try { strom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); }
  catch { return null; }

  const decke = document.createElement("div");
  decke.style.cssText = "position:fixed;inset:0;z-index:50;background:#18181bee;display:flex;flex-direction:column;"
    + "align-items:center;justify-content:center;gap:16px;font:bold 22px system-ui,sans-serif;color:#fff";
  const video = document.createElement("video");
  video.muted = true; video.playsInline = true; video.srcObject = strom;
  video.style.cssText = "max-width:90vw;max-height:70vh;border:6px solid #fff;border-radius:16px";
  const text = document.createElement("div");
  text.textContent = "Halte die Spielerkarte vor die Kamera";
  const zu = document.createElement("button");
  zu.textContent = "Schließen";
  zu.style.cssText = "font:bold 24px system-ui,sans-serif;padding:14px 36px;border-radius:18px;border:3px solid #18181b;background:#fff";
  decke.append(video, text, zu);
  document.body.append(decke);
  void video.play().catch(() => {});

  const erkenner = new Bau({ formats: ["qr_code"] });
  return new Promise<string | null>((fertig) => {
    let aus = false;
    const ende = (wert: string | null): void => {
      if (aus) return;
      aus = true;
      for (const spur of strom.getTracks()) spur.stop();
      decke.remove();
      removeEventListener("keydown", taste, true);
      fertig(wert);
    };
    // Esc schliesst hier und erreicht das Menue darunter nicht.
    const taste = (e: KeyboardEvent): void => { if (e.key === "Escape") { e.stopImmediatePropagation(); ende(null); } };
    addEventListener("keydown", taste, true);
    zu.addEventListener("click", () => ende(null));
    const suchen = async (): Promise<void> => {
      if (aus) return;
      try {
        for (const f of await erkenner.detect(video)) if (passt(f.rawValue)) { ende(f.rawValue); return; }
      } catch { /* Bild noch nicht bereit */ }
      setTimeout(() => void suchen(), 250);
    };
    void suchen();
  });
}
