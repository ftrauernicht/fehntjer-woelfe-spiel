#!/usr/bin/env node
/**
 * Prueft die Warteschlange der Loeschauftraege und die Einwilligung zu "Online" (ADR 0109) ohne
 * Browser und ohne Dienst - die reine Rechnung aus src/logik/loeschauftraege.ts und
 * src/logik/einwilligung.ts:
 *
 *   node werkzeug/loeschauftraege-pruefen.mjs
 *
 *   1. Lesen/Schreiben: Kaputtes faellt weg, derselbe Auftrag steht nur einmal da, leer heisst weg.
 *   2. Abarbeiten: 200, 404, 410 (und 400, 403) beenden einen Auftrag; kein Netz, 5xx und 429
 *      lassen ihn stehen; eine Ausnahme beim Senden zaehlt wie kein Netz.
 *   3. Zwei Tabs: Was der andere Tab waehrenddessen dazulegt, geht nicht verloren; schickt er
 *      denselben Auftrag, ist der mit 410 ebenso erledigt.
 *   4. Einwilligung: nur Fassung und Zeit, aeltere Fassung gilt nicht, Kaputtes heisst "keine".
 *
 * Von Ende zu Ende (Menue, Speicher, Dienst) pruefen menue-pruefen.mjs und dienst-pruefen.mjs.
 * Exit 0 gruen, 1 rot.
 */
import { auftraegeAbarbeiten, auftraegeLesen, auftraegeText, auftragDazu, auftragWeg, LOESCHEN_HOECHSTENS, loeschenEndgueltig } from "../src/logik/loeschauftraege.ts";
import { EINWILLIGUNG_FASSUNG, einwilligungGilt, einwilligungLesen } from "../src/logik/einwilligung.ts";

let rot = 0, gruen = 0;
const pruefe = (ok, was) => { if (ok) gruen++; else rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${was}`); };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const G = (z) => z.repeat(26);
const a1 = { id: "profil1", geheimnis: G("a"), seit: 1 }, a2 = { id: "profil2", geheimnis: G("b"), seit: 2 }, a3 = { id: "profil3", geheimnis: G("c"), seit: 3 };

/** Ein Speicher wie localStorage, den beide "Tabs" teilen. */
function speicher(anfang = null) {
  let wert = anfang;
  return { lesen: () => wert, schreiben: (t) => { wert = t; } };
}

console.log("1. Lesen und Schreiben");
pruefe(gleich(auftraegeLesen(null), []) && gleich(auftraegeLesen("kaputt"), []) && gleich(auftraegeLesen("{}"), []), "nichts, Kaputtes, kein Feld: keine Auftraege");
pruefe(gleich(auftraegeLesen(JSON.stringify([a1, { id: "X!", geheimnis: G("a") }, { id: "profil9", geheimnis: "kurz" }, 7, null])), [a1]),
  "unbrauchbare Zeilen (falsche ID, falsches Geheimnis, keine Objekte) fallen weg");
pruefe(auftraegeLesen(JSON.stringify([{ id: "profil1", geheimnis: G("a") }]))[0]?.seit === 0, "ohne Zeitpunkt: seit 0");
pruefe(gleich(auftragDazu(auftragDazu([a1], a2), { ...a1, seit: 9 }).map((a) => a.id), ["profil2", "profil1"]), "derselbe Auftrag steht nur einmal da (der neue zaehlt)");
pruefe(auftragDazu([a1], { ...a1, geheimnis: G("d") }).length === 2, "dasselbe Profil mit anderem Geheimnis: zwei Auftraege");
pruefe(gleich(auftragWeg([a1, a2], { id: "profil1", geheimnis: G("d") }), [a1, a2]) && gleich(auftragWeg([a1, a2], a1), [a2]), "weg geht nur genau der Auftrag (ID und Geheimnis)");
pruefe(auftraegeText([]) === null && auftraegeText([a1]) === JSON.stringify([a1]), "leere Liste: Schluessel weg");
const viele = Array.from({ length: LOESCHEN_HOECHSTENS + 5 }, (_, i) => ({ id: `profil${i}`, geheimnis: G("e"), seit: i }));
pruefe(auftraegeLesen(JSON.stringify(viele)).length === LOESCHEN_HOECHSTENS && auftraegeLesen(JSON.stringify(viele)).at(-1).seit === viele.length - 1,
  `hoechstens ${LOESCHEN_HOECHSTENS} Auftraege, die neuesten bleiben`);

console.log("2. Abarbeiten");
pruefe([200, 404, 410, 400, 403].every(loeschenEndgueltig) && ![0, 429, 500, 502, 503, 504, 401].some(loeschenEndgueltig),
  "endgueltig: 200, 404, 410, 400, 403; nicht: kein Netz, 429, 5xx, 401");
for (const [status, bleibt] of [[200, false], [404, false], [410, false], [0, true], [429, true], [500, true], [503, true]]) {
  const s = speicher(auftraegeText([a1]));
  const r = await auftraegeAbarbeiten({ ...s, senden: async () => status });
  pruefe(r.offen === (bleibt ? 1 : 0) && r.erledigt.length === (bleibt ? 0 : 1) && (s.lesen() === null) === !bleibt,
    `Antwort ${status || "kein Netz"}: ${bleibt ? "der Auftrag bleibt" : "erledigt, der Schluessel ist weg"}`);
}
{
  const s = speicher(auftraegeText([a1]));
  const r = await auftraegeAbarbeiten({ ...s, senden: async () => { throw new TypeError("Failed to fetch"); } });
  pruefe(r.offen === 1 && s.lesen() === auftraegeText([a1]), "Fehler beim Senden (kein Netz): der Auftrag bleibt");
}
{
  const s = speicher(auftraegeText([a1, a2, a3]));
  const antwort = { profil1: 200, profil2: 503, profil3: 410 };
  const gesendet = [];
  const r = await auftraegeAbarbeiten({ ...s, senden: async (a) => { gesendet.push(a.id); return antwort[a.id]; } });
  pruefe(gleich(gesendet, ["profil1", "profil2", "profil3"]) && r.offen === 1 && gleich(auftraegeLesen(s.lesen()), [a2]),
    "drei Auftraege: jeder einmal geschickt, nur der mit 503 bleibt");
  const zweiter = await auftraegeAbarbeiten({ ...s, senden: async () => 200 });
  pruefe(zweiter.offen === 0 && s.lesen() === null, "beim naechsten Versuch geht auch er durch");
}

console.log("3. Zwei Tabs");
{
  // Tab 1 arbeitet ab; waehrend seine Anfrage unterwegs ist, legt Tab 2 einen neuen Auftrag dazu.
  const s = speicher(auftraegeText([a1]));
  await auftraegeAbarbeiten({ ...s, senden: async () => { s.schreiben(auftraegeText(auftragDazu(auftraegeLesen(s.lesen()), a2))); return 200; } });
  pruefe(gleich(auftraegeLesen(s.lesen()), [a2]), "was der andere Tab waehrenddessen dazulegt, bleibt stehen");
}
{
  // Beide Tabs schicken denselben Auftrag; der Dienst loescht einmal und antwortet danach 410.
  const s = speicher(auftraegeText([a1]));
  let geloescht = false;
  const senden = async () => { await new Promise((r) => setTimeout(r, 5)); if (geloescht) return 410; geloescht = true; return 200; };
  const [r1, r2] = await Promise.all([auftraegeAbarbeiten({ ...s, senden }), auftraegeAbarbeiten({ ...s, senden })]);
  pruefe(r1.erledigt.length === 1 && r2.erledigt.length === 1 && s.lesen() === null, "beide schicken denselben: 200 und 410, beide fertig, nichts bleibt haengen");
}
{
  // Der andere Tab hat den Auftrag schon weggenommen: Wegnehmen aus dem frischen Stand schadet nicht.
  const s = speicher(auftraegeText([a1, a2]));
  await auftraegeAbarbeiten({ ...s, senden: async (a) => { if (a.id === "profil1") s.schreiben(auftraegeText([a2])); return a.id === "profil1" ? 200 : 503; } });
  pruefe(gleich(auftraegeLesen(s.lesen()), [a2]), "schon weggenommen: kein Fehler, der offene bleibt");
}

console.log("4. Einwilligung");
const jetzt = Date.now();
pruefe(EINWILLIGUNG_FASSUNG >= 1, `Fassung dieses Baus: ${EINWILLIGUNG_FASSUNG}`);
pruefe(gleich(einwilligungLesen(JSON.stringify({ fassung: EINWILLIGUNG_FASSUNG, zeit: jetzt, extra: "x" })), { fassung: EINWILLIGUNG_FASSUNG, zeit: jetzt }),
  "gemerkt wird nur Fassung und Zeitpunkt");
pruefe([null, "", "kaputt", "[]", "{}", JSON.stringify({ fassung: 0, zeit: jetzt }), JSON.stringify({ fassung: 1.5, zeit: jetzt }),
  JSON.stringify({ fassung: 1, zeit: -1 }), JSON.stringify({ fassung: "1", zeit: jetzt })].every((t) => einwilligungLesen(t) === null),
  "Fehlendes, Kaputtes, Unsinniges: keine Einwilligung");
pruefe(einwilligungGilt({ fassung: 1, zeit: jetzt }, 1) && einwilligungGilt({ fassung: 2, zeit: jetzt }, 1), "die aktuelle (oder eine neuere) Fassung gilt");
pruefe(!einwilligungGilt({ fassung: 1, zeit: jetzt }, 2) && !einwilligungGilt(null), "eine aeltere Fassung gilt nicht, keine auch nicht: Online ruht");

console.log(`\n${rot ? `ROT: ${rot}` : `GRUEN (${gruen})`}`);
process.exit(rot ? 1 : 0);
