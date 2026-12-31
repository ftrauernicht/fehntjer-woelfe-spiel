/**
 * WER FRAGT, UND WIE OFT - gemeinsam fuer Abgleich-Dienst und Leitstand.
 *
 * Beide stehen hinter demselben Reverse Proxy und bremsen je IP nur im Speicher
 * (ADR 0052, 0096). Der Treff hat eine eigene Abschrift (eigenes Image ohne server/).
 */
import { isIP } from "node:net";

/** Zaehler je Schluessel und Zeitfenster. Vergisst alles, was aelter ist. */
export function zaehler(fensterMs, uhr) {
  const m = new Map();
  return {
    zaehlen(k) {
      const jetzt = uhr(), e = m.get(k);
      if (!e || jetzt - e.ab >= fensterMs) { m.set(k, { ab: jetzt, n: 1 }); return 1; }
      return ++e.n;
    },
    stand(k) { const e = m.get(k); return e && uhr() - e.ab < fensterMs ? e.n : 0; },
    aufraeumen() { const jetzt = uhr(); for (const [k, e] of m) if (jetzt - e.ab >= fensterMs) m.delete(k); },
  };
}

// --- WER FRAGT? (hinter einem Reverse Proxy) -------------------------------------

const ohneV6Huelle = (ip) => (ip?.startsWith("::ffff:") && isIP(ip.slice(7)) === 4 ? ip.slice(7) : ip ?? "");
const v4Zahl = (ip) => ip.split(".").reduce((z, t) => z * 256 + Number(t), 0);

/** "127.0.0.1,172.16.0.0/12,::1" -> Pruefer, ob eine Adresse ein vertrauter Proxy ist. */
export function proxyPruefer(liste) {
  const regeln = String(liste ?? "").split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
    const [ip, bits] = t.split("/");
    if (bits !== undefined && isIP(ip) === 4) {
      const n = Number(bits), maske = n === 0 ? 0 : (0xffffffff << (32 - n)) >>> 0, netz = (v4Zahl(ip) & maske) >>> 0;
      return (a) => isIP(a) === 4 && ((v4Zahl(a) & maske) >>> 0) === netz;
    }
    return (a) => a === ip;
  });
  return (adresse) => { const a = ohneV6Huelle(adresse); return regeln.some((r) => r(a)); };
}

/**
 * Die Adresse des Fragenden. X-Forwarded-For zaehlt nur, wenn die Verbindung
 * von einem vertrauten Proxy kommt; dann von rechts gelesen, bis zur ersten
 * Adresse, die kein vertrauter Proxy ist. Sonst koennte jeder sich mit einem
 * erfundenen Kopf eine neue Ratenbegrenzung holen.
 */
export function clientIp(req, vertraut) {
  const direkt = ohneV6Huelle(req.socket.remoteAddress);
  if (!vertraut(direkt)) return direkt;
  const kette = String(req.headers["x-forwarded-for"] ?? "").split(",").map((t) => ohneV6Huelle(t.trim())).filter((t) => isIP(t));
  for (let i = kette.length - 1; i >= 0; i--) if (!vertraut(kette[i])) return kette[i];
  return kette[0] ?? direkt;
}
