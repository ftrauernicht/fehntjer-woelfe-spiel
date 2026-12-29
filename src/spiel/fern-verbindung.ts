/**
 * DIE LEITUNG ZUM TREFF (ADR 0058) - ein WebSocket, sonst nichts.
 *
 * Oeffnet einen Raum oder tritt mit drei Bildwoertern bei, reicht danach jede
 * Nachricht an die Sitzung (logik/fern-sitzung.ts) und versucht nach einem
 * Abriss wiederzukommen: mit Code, Platz und Schluessel, WIEDERKOMMEN_MS lang
 * (zwei Minuten, ADR 0076). Was gesendet wird, solange die Leitung weg ist, geht
 * verloren; die Sitzung holt es nach (Gleichlauf.wiederda).
 *
 * Gebaut wird eine Verbindung nur auf Knopfdruck in "Online zu zweit" und nur
 * in einem Bau mit Treff-Adresse (VITE_TREFF_DIENST).
 */
import {
  FASSUNG, SCHLUSS, TREFF_ARTEN, WIEDERKOMMEN_MS, vomTreffLesen, type Raumzeichen, type TreffFehler, type VomTreff,
} from "../logik/fern-protokoll.js";

export type TreffEreignis =
  | { art: "raum"; code: Raumzeichen[]; platz: 0 | 1; andere: boolean }
  | { art: "fehler"; grund: TreffFehler | "netz" }
  | { art: "da" } | { art: "weg" } | { art: "zurueck" }
  /** Der Raum ist weg; "getrennt": das eigene Wiederkommen ist gescheitert. */
  | { art: "zu"; grund: Extract<VomTreff, { art: "zu" }>["grund"] | "getrennt" }
  /** Die eigene Leitung ist abgerissen; es wird versucht wiederzukommen. */
  | { art: "getrennt" }
  /** Wieder im Raum. */
  | { art: "wieder"; andere: boolean }
  | { art: "nachricht"; daten: string | Uint8Array };

/** So lange darf der Aufbau dauern, bevor es "kein Netz" heisst. */
const AUFBAU_MS = 8000;
/** Abstaende zwischen den Versuchen wiederzukommen. */
const WIEDER_MS = [300, 700, 1200, 2000, 3000];

export class TreffVerbindung {
  private ws: WebSocket | null = null;
  private raum: { code: Raumzeichen[]; platz: 0 | 1; schluessel: string } | null = null;
  private endgueltig = false;
  private getrenntSeit: number | null = null;
  private versuch = 0;
  private zeitgeber: ReturnType<typeof setTimeout> | null = null;

  private adresse: string;
  private hoeren: (e: TreffEreignis) => void;

  constructor(adresse: string, hoeren: (e: TreffEreignis) => void) {
    this.adresse = adresse;
    this.hoeren = hoeren;
  }

  oeffnen(): void { this.verbinden({ art: "oeffnen", fassung: FASSUNG }); }
  beitreten(code: readonly Raumzeichen[]): void { this.verbinden({ art: "beitreten", fassung: FASSUNG, code }); }

  /** An das andere Geraet. Ohne offene Leitung geht es verloren - die Sitzung holt nach. */
  senden(daten: string | Uint8Array): void {
    if (this.ws?.readyState === WebSocket.OPEN && this.raum) this.ws.send(daten as string | ArrayBufferView<ArrayBuffer>);
  }

  /** Endgueltig gehen: Der Platz wird frei, es wird nicht wiedergekommen. */
  schliessen(): void {
    this.endgueltig = true;
    if (this.zeitgeber) clearTimeout(this.zeitgeber);
    const ws = this.ws;
    this.ws = null;
    if (ws && ws.readyState <= WebSocket.OPEN) {
      try { ws.close(SCHLUSS.verlassen); } catch { /* schon zu */ }
    }
  }

  private verbinden(erste: object): void {
    let ws: WebSocket;
    try { ws = new WebSocket(this.adresse); } catch { this.misslungen(); return; }
    ws.binaryType = "arraybuffer";
    this.ws = ws;
    const frist = setTimeout(() => { if (ws.readyState !== WebSocket.OPEN || !this.raum) ws.close(); }, AUFBAU_MS);
    ws.onopen = () => ws.send(JSON.stringify(erste));
    ws.onmessage = (e: MessageEvent) => {
      if (this.ws !== ws) return;
      if (typeof e.data !== "string") { this.hoeren({ art: "nachricht", daten: new Uint8Array(e.data as ArrayBuffer) }); return; }
      let o: unknown = null;
      try { o = JSON.parse(e.data); } catch { return; }
      if (!o || typeof o !== "object" || Array.isArray(o)) return;
      const art = (o as Record<string, unknown>)["art"];
      if (typeof art === "string" && TREFF_ARTEN.includes(art)) this.vomTreff(o as Record<string, unknown>, frist);
      else this.hoeren({ art: "nachricht", daten: e.data });
    };
    ws.onclose = () => {
      clearTimeout(frist);
      if (this.ws !== ws || this.endgueltig) return;
      this.ws = null;
      if (!this.raum) { this.misslungen(); return; }
      if (this.getrenntSeit === null) { this.getrenntSeit = Date.now(); this.hoeren({ art: "getrennt" }); }
      this.wiederVersuchen();
    };
    ws.onerror = () => { /* kommt als close */ };
  }

  private vomTreff(o: Record<string, unknown>, frist: ReturnType<typeof setTimeout>): void {
    const n = vomTreffLesen(o);
    if (!n) return;
    switch (n.art) {
      case "raum": {
        clearTimeout(frist);
        const wieder = this.raum !== null;
        this.raum = { code: n.code, platz: n.platz, schluessel: n.schluessel };
        this.getrenntSeit = null; this.versuch = 0;
        this.hoeren(wieder ? { art: "wieder", andere: n.andere } : { art: "raum", code: n.code, platz: n.platz, andere: n.andere });
        return;
      }
      case "fehler":
        // Kommt die Antwort auf ein Wiederkommen, ist der Raum weg.
        if (this.raum) { this.endgueltig = true; this.ws?.close(); this.hoeren({ art: "zu", grund: "getrennt" }); }
        else { this.endgueltig = true; this.ws?.close(); this.hoeren({ art: "fehler", grund: n.grund }); }
        return;
      case "zu": this.endgueltig = true; this.hoeren({ art: "zu", grund: n.grund }); return;
      default: this.hoeren(n);
    }
  }

  private misslungen(): void {
    if (this.endgueltig) return;
    this.endgueltig = true;
    this.hoeren({ art: "fehler", grund: "netz" });
  }

  private wiederVersuchen(): void {
    if (this.endgueltig || !this.raum || this.getrenntSeit === null) return;
    const warten = WIEDER_MS[Math.min(this.versuch++, WIEDER_MS.length - 1)]!;
    if (Date.now() + warten - this.getrenntSeit > WIEDERKOMMEN_MS) {
      this.endgueltig = true;
      this.hoeren({ art: "zu", grund: "getrennt" });
      return;
    }
    this.zeitgeber = setTimeout(() => {
      if (this.endgueltig || !this.raum) return;
      const r = this.raum;
      this.verbinden({ art: "wiederkommen", fassung: FASSUNG, code: r.code, platz: r.platz, schluessel: r.schluessel });
    }, warten);
  }
}
