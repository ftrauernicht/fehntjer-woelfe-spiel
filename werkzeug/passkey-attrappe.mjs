/**
 * EIN PASSKEY IN SOFTWARE, nur fuer die Pruefungen des Leitstands (ADR 0096).
 *
 * Erzeugt Antworten, wie sie ein Browser mit Authenticator schickt: ES256,
 * Attestierung "none", auffindbar, mit Benutzerpruefung. Jede Zutat laesst sich
 * verfaelschen (Herkunft, rpID, Flags, Signatur, Zaehler, Art), damit die
 * Pruefungen zeigen, dass der Dienst genau das ablehnt.
 *
 * Kein Teil des Spiels und kein Teil eines Images.
 */
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";

const b64 = (b) => Buffer.from(b).toString("base64url");
const sha = (b) => createHash("sha256").update(b).digest();

// --- CBOR, nur was WebAuthn braucht ----------------------------------------------

function kopf(art, n) {
  if (n < 24) return Buffer.from([(art << 5) | n]);
  if (n < 256) return Buffer.from([(art << 5) | 24, n]);
  if (n < 65536) { const b = Buffer.alloc(3); b[0] = (art << 5) | 25; b.writeUInt16BE(n, 1); return b; }
  const b = Buffer.alloc(5); b[0] = (art << 5) | 26; b.writeUInt32BE(n, 1); return b;
}
export function cbor(v) {
  if (Number.isInteger(v)) return v >= 0 ? kopf(0, v) : kopf(1, -1 - v);
  if (Buffer.isBuffer(v) || v instanceof Uint8Array) return Buffer.concat([kopf(2, v.length), Buffer.from(v)]);
  if (typeof v === "string") { const t = Buffer.from(v, "utf8"); return Buffer.concat([kopf(3, t.length), t]); }
  if (Array.isArray(v)) return Buffer.concat([kopf(4, v.length), ...v.map(cbor)]);
  if (v instanceof Map) return Buffer.concat([kopf(5, v.size), ...[...v].flatMap(([k, w]) => [cbor(k), cbor(w)])]);
  if (v && typeof v === "object") return cbor(new Map(Object.entries(v)));
  throw new Error(`CBOR kennt ${typeof v} nicht`);
}

// --- DER AUTHENTICATOR ---------------------------------------------------------------

const UP = 0x01, UV = 0x04, AT = 0x40;

export function passkeyAttrappe({ herkunft, rpId = new URL(herkunft).hostname } = {}) {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = publicKey.export({ format: "jwk" });
  const credId = randomBytes(32);
  let zaehler = 0, userHandle = null;
  const cose = () => cbor(new Map([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(jwk.x, "base64url")], [-3, Buffer.from(jwk.y, "base64url")]]));
  const client = (type, challenge, f) => Buffer.from(JSON.stringify({
    type: f.typ ?? type, challenge: f.challenge ?? challenge, origin: f.herkunft ?? herkunft, crossOrigin: false,
  }));
  const flags = (f, extra = 0) => (f.ohneUp ? 0 : UP) | (f.ohneUv ? 0 : UV) | extra;
  const zaehlerBytes = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };

  return {
    id: b64(credId),
    /** Antwort auf generateRegistrationOptions. */
    erstellen(optionen, f = {}) {
      userHandle = optionen.user.id;
      const cd = client("webauthn.create", optionen.challenge, f);
      const authData = Buffer.concat([
        sha(f.rpId ?? optionen.rp?.id ?? rpId), Buffer.from([flags(f, AT)]), zaehlerBytes(0),
        Buffer.alloc(16), Buffer.from([0, credId.length]), credId, cose(),
      ]);
      const att = cbor(new Map([["fmt", "none"], ["attStmt", new Map()], ["authData", authData]]));
      return { id: b64(credId), rawId: b64(credId), type: "public-key", clientExtensionResults: {}, authenticatorAttachment: "platform",
        response: { clientDataJSON: b64(cd), attestationObject: b64(att), transports: ["internal"] } };
    },
    /** Antwort auf generateAuthenticationOptions. */
    anmelden(optionen, f = {}) {
      zaehler = f.zaehler ?? zaehler + 1;
      const cd = client("webauthn.get", optionen.challenge, f);
      const authData = Buffer.concat([sha(f.rpId ?? rpId), Buffer.from([flags(f)]), zaehlerBytes(zaehler)]);
      let sig = sign("sha256", Buffer.concat([authData, sha(cd)]), privateKey);
      if (f.falscheSignatur) { sig = Buffer.from(sig); sig[sig.length - 3] ^= 0x55; }
      return { id: b64(credId), rawId: b64(credId), type: "public-key", clientExtensionResults: {}, authenticatorAttachment: "platform",
        response: { clientDataJSON: b64(cd), authenticatorData: b64(authData), signature: b64(sig), ...(userHandle ? { userHandle } : {}) } };
    },
  };
}
