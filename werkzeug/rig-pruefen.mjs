/**
 * Prueft einen Regelsatz auf stille Rig-Fehler.
 *
 * Anlass war ein Fehler, der zweimal auftrat und beide Male erst am Bild
 * auffiel: Die Augen teilten sich den Drehpunkt des Kopfes, aber nicht
 * seinen WINKEL. Beim Neigen blieben sie stehen und rutschten aus ihren
 * Hoehlen. Das zweite Mal, weil ein Textumbau den FOLGT-Block mitgeloescht
 * hatte - ohne dass irgendetwas gemeckert haette.
 *
 * Ein gemeinsamer Drehpunkt ohne FOLGT-Eintrag ist fast immer ein Fehler:
 * Zwei Teile, die sich um denselben Punkt drehen sollen, muessen sich auch
 * um denselben WINKEL drehen.
 *
 * Aufruf: node werkzeug/rig-pruefen.mjs [regeln.mjs]
 */
const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

export async function rigPruefen(regelPfad) {
  const r = await import("file://" + ORT + regelPfad);
  const { GELENKE = {}, REIHENFOLGE = [], FOLGT = {}, LIDER = {} } = r;
  const klagen = [];

  // 1. Teile, die sich einen Drehpunkt teilen, ohne einander zu folgen
  const nachOrt = new Map();
  for (const [name, g] of Object.entries(GELENKE)) {
    if (!REIHENFOLGE.includes(name)) continue;
    const schluessel = `${g.x},${g.y}`;
    nachOrt.set(schluessel, [...(nachOrt.get(schluessel) ?? []), name]);
  }
  for (const [ort, namen] of nachOrt) {
    if (namen.length < 2) continue;
    const ohne = namen.filter((n) => !FOLGT[n] && !namen.some((m) => FOLGT[m] === n));
    if (ohne.length > 1) {
      klagen.push(`Drehpunkt ${ort} teilen sich ${namen.join(", ")} - aber `
        + `${ohne.join(" und ")} folgen einander nicht. Beim Drehen bleiben sie stehen.`);
    }
  }

  // 2. FOLGT zeigt auf etwas, das es nicht gibt
  for (const [teil, fuehrer] of Object.entries(FOLGT)) {
    if (!REIHENFOLGE.includes(teil))
      klagen.push(`FOLGT nennt "${teil}", das nicht in REIHENFOLGE steht.`);
    if (!GELENKE[fuehrer])
      klagen.push(`"${teil}" soll "${fuehrer}" folgen, aber das hat keinen Drehpunkt.`);
  }

  // 3. Lider ohne zugehoeriges Teil
  for (const teil of Object.keys(LIDER)) {
    if (!REIHENFOLGE.includes(teil))
      klagen.push(`LIDER nennt "${teil}", das nicht gezeichnet wird.`);
  }

  // 4. Teile in REIHENFOLGE ohne Drehpunkt
  for (const name of REIHENFOLGE) {
    if (!GELENKE[name])
      klagen.push(`"${name}" wird gezeichnet, hat aber keinen Drehpunkt - `
        + `es kann sich nie bewegen.`);
  }

  return klagen;
}

if (process.argv[1]?.endsWith("rig-pruefen.mjs")) {
  const pfad = process.argv[2] ?? "kunst/vorlage/regeln-seite.mjs";
  const klagen = await rigPruefen(pfad);
  if (!klagen.length) console.log(`ok: ${pfad} - keine stillen Rig-Fehler`);
  else {
    console.log(`${klagen.length} Beanstandung(en) in ${pfad}:`);
    for (const k of klagen) console.log(`  - ${k}`);
    process.exitCode = 1;
  }
}
