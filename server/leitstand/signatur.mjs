/**
 * DIE SIGNATUR DER BETREIBERNAMEN (ADR 0096, Stufe 2).
 *
 * Ein Name, den der Betreiber vergibt, kommt mit einer Signatur zum Geraet: ECDSA P-256
 * ueber signaturText (src/logik/betreiber.ts). Gebraucht wird sie erst im Treff (Stufe 3):
 * Dort zeigt ein Geraet einen fremden Freitextnamen nur, wenn er signiert ist - sonst den
 * Namen aus der Wortliste. Bis dahin ist die Signatur Vorrat.
 *
 * Der private Schluessel liegt in einer Datei (LEITSTAND_SIGNATUR_DATEI, als Secret
 * eingehaengt), als JWK mit der Nummer in "kid". Ohne Datei bleibt die Signatur leer.
 */
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { signaturText } from "../../src/logik/betreiber.ts";

/** Den Schluessel aus der Datei lesen. null: keine Datei angegeben. Wirft, wenn sie nicht taugt. */
export function signiererLaden(datei) {
  return datei ? signiererAus(JSON.parse(readFileSync(datei, "utf8"))) : null;
}

/** Aus einem privaten JWK (P-256, Nummer in "kid"). */
export function signiererAus(jwk) {
  const nummer = Number(jwk?.kid);
  if (jwk?.kty !== "EC" || jwk.crv !== "P-256" || typeof jwk.d !== "string" || !Number.isSafeInteger(nummer) || nummer < 1)
    throw new Error("LEITSTAND_SIGNATUR_DATEI: kein privater P-256-Schluessel mit Nummer (kid)");
  const schluessel = createPrivateKey({ key: jwk, format: "jwk" });
  return {
    nummer,
    /** Signatur fuer einen Namen, base64url (r||s, 64 Byte) - so prueft sie Web Crypto. */
    signieren: (name) => sign("sha256", Buffer.from(signaturText({ ...name, schluessel: nummer }), "utf8"),
      { key: schluessel, dsaEncoding: "ieee-p1363" }).toString("base64url"),
  };
}

/** Ein neues Schluesselpaar: privat in die Datei (0600, nie ueberschreiben), oeffentlich zurueck. */
export async function schluesselErzeugen(datei, nummer = 1) {
  if (!Number.isSafeInteger(nummer) || nummer < 1) throw new Error("Die Nummer ist eine ganze Zahl ab 1.");
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = { ...privateKey.export({ format: "jwk" }), kid: String(nummer) };
  // "wx": nur anlegen, nie ueberschreiben - in einem Schritt, ohne vorherige Pruefung.
  try { writeFileSync(datei, `${JSON.stringify(jwk)}\n`, { mode: 0o600, flag: "wx" }); } catch (f) {
    if (f?.code === "EEXIST") throw new Error(`${datei} gibt es schon - ein Schluessel wird nie ueberschrieben.`);
    throw f;
  }
  const pub = createPublicKey(privateKey).export({ format: "jwk" });
  return { nummer, x: pub.x, y: pub.y };
}
