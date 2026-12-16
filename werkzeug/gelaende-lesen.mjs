#!/usr/bin/env node
/**
 * DAS GELAENDE EINES ABSCHNITTS AUSLESEN - Tritte, Luecken, Hoehen.
 *
 * Aufruf: gelaende-lesen.mjs <vonKachel> <bisKachel>
 *
 * Ohne das raet man ueber eine Stelle, statt sie anzusehen. Die Luecken
 * zwischen den Tritten stehen mit dabei: sie sind das, was zaehlt.
 */
import { messChrome } from "./mess-chrome.mjs";

const VON = Number(process.argv[2] ?? 50);
const BIS = Number(process.argv[3] ?? 70);

const { werten, schliessen } = await messChrome({ port: 9341 });
try {
  const e = await werten(`(() => {
    const s = globalThis.messhaken.scene.getScene("probe");
    const w = s.botWelt(); const K = 48; const aus = [];
    for (const b of w.statisch) {
      if (!b.enable) continue;
      const von = b.x / K, bis = (b.x + b.width) / K;
      if (bis < ${VON} || von > ${BIS}) continue;
      aus.push({ von: +von.toFixed(2), bis: +bis.toFixed(2),
                 zeile: +(b.y / K).toFixed(2) });
    }
    aus.sort((a, b) => a.von - b.von || a.zeile - b.zeile);
    const gegner = (w.gegner ?? []).map((g) => +(g.x / K).toFixed(2))
      .filter((x) => x >= ${VON} && x <= ${BIS});
    const baelle = (w.baelle ?? []).map((b) => +(b.x / K).toFixed(2))
      .filter((x) => x >= ${VON} && x <= ${BIS});
    return { aus, gegner, baelle };
  })()`);

  console.log(`Gelaende ${VON} bis ${BIS}:\n`);
  let vorige = null;
  for (const b of e.aus) {
    if (vorige !== null && b.von - vorige > 0.05)
      console.log(`      ---- Luecke ${(b.von - vorige).toFixed(2)} ----`);
    console.log(`  ${String(b.von).padStart(7)} .. ${String(b.bis).padEnd(7)}`
      + `  Zeile ${b.zeile}   (${(b.bis - b.von).toFixed(2)} breit)`);
    if (vorige === null || b.bis > vorige) vorige = b.bis;
  }
  if (e.gegner.length) console.log(`\n  Gegner bei: ${e.gegner.join(", ")}`);
  if (e.baelle.length) console.log(`  Baelle bei: ${e.baelle.join(", ")}`);
} finally { schliessen(); }
