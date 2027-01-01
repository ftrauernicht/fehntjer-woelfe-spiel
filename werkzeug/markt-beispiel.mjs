/**
 * Erfundene Level fuer die Pruefungen der Markt-Moderation (leitstand-pruefen, leitstand-seite-pruefen):
 * Baupläne von Hand, ohne Atlas und ohne Levelmaker, damit die Pruefungen des Leitstands nur die
 * Abhaengigkeiten des Dienstes brauchen. Der Leitstand zeichnet sie nur; streng gelesen hat sie beim
 * Einreichen der Abgleich (das prueft levelmarkt-pruefen.mjs mit echten Bauplaenen).
 */
import { randomBytes } from "node:crypto";
import { MARKT_ID_ZEICHEN } from "../src/logik/levelmarkt.ts";

/** Ein Bauplan mit Boden, Graben, Huegel, Steg, Baellen, einem Fuchs, einem Pokal und dem Ziel. */
export function beispielBauplan({ name = [1, 2], groesse = 250, versatz = 0 } = {}) {
  const v = versatz;
  return {
    art: "fehntjer-woelfe-bauplan", version: 1,
    kopf: { typ: "allein", kulisse: "spetzerfehn", groesse, name },
    level: {
      LEVEL_BREITE: groesse, BODEN_ZEILE: 13, OBEN: 0,
      GELAENDE: [[60 + v, 84 + v, 11], [150, 170, 10]], KANAL: [[30 + v, 34 + v], [120, 126]], NIEDRIG: [[92, 104, 9], [176, 186, 8]],
      BAELLE: [[12], [16], [20], [40 + v], [70 + v], [98], [160], [181]], FUECHSE: [[110, 12, 106, 118]], KEILER: [[200, 12, 194, 214]],
      POKALE: [[140, 9, "gold"]], STADION: { x: groesse - 20 }, DINGE: [[50, "heuballen"]], SCHMUCK: [], RETTUNG: [], KLAPPEN: [], KAEHNE: [],
      GRENZEN: { bronze: 1, silber: 2, gold: 3, torBaelle: 3 },
    },
  };
}

export const marktId = () => [...randomBytes(10)].map((b) => MARKT_ID_ZEICHEN[b & 31]).join("");

/** Ein Level direkt in markt_level (wie nach dem Urteil des Pruefers), Status `offen`. Gibt die ID zurueck. */
export async function levelEinstellen(db, profil, { name = [1, 2], status = "offen", zeit = Date.now(), merkmale = "0,3", versatz = 0 } = {}) {
  const id = marktId(), plan = beispielBauplan({ name, versatz });
  await db.abfrage(`INSERT INTO markt_level (id, profil, bauplan, pruefsumme, typ, groesse, kulisse, name_eigenschaft, name_ding, merkmale, status,
      eingereicht, geprueft, geaendert, rang, baelle, zeit_ms) VALUES ($1, $2, $3, $4, 'allein', 250, 'spetzerfehn', $5, $6, $7, $8, $9, $9, $9, 3, 8, 61000)`,
    [id, profil, JSON.stringify(plan), randomBytes(16).toString("hex"), name[0], name[1], merkmale, status, zeit]);
  return id;
}
