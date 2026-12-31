/**
 * JEDE KOMBINATION IST DARSTELLBAR (ADR 0081) - die Messung im Browser.
 *
 * `KOMBI_MESSEN` ist ein Ausdruck fuer die Seite (CDP Runtime.evaluate) und
 * laeuft, waehrend der Fanshop offen ist: Dort sind Bereichs-, Augen- und
 * Musterkarten und alle Aufsaetze geladen. werkzeug/fanshop-laden-pruefen.mjs
 * bewertet das Ergebnis.
 *
 * Gerechnet wird mit dem echten Weg des Spiels (spiel/wolf-look.ts,
 * lookTextur): je Kombination aus einem Artikel pro Platz das Bild "idle-00",
 * und jeder Bildpunkt wird gegen das gehalten, was dort zu sehen sein muss.
 *
 * WELCHE KOMBINATIONEN (ADR 0095): Alle waeren mit 8 Trikots und 15
 * Kopfbedeckungen 38 400, im Browser rund sechs Minuten. Gerechnet wird
 * darum jede Kombination der kleineren Plaetze, jede mit jedem Artikel des
 * zweitgroessten Platzes, und der groesste Platz reihum dazu. So kommt JEDES
 * PAAR aus zwei Plaetzen mindestens einmal vor (das Ergebnis meldet es), in
 * gut einem Fuenfzehntel der Zeit. Die volle Liste prueft die Logik ohne
 * Browser (werkzeug/fanshop-pruefen.mjs). Was gemessen wird:
 *
 *   Iris        wo die Augenkarte ganz Iris sagt: die Augenfarbe des Looks
 *               (oder das Blau der Vorlage) - kein Aufsatz verdeckt sie, kein
 *               Muster liegt darauf
 *   Fell        Fellbereich ohne Muster: der Verlauf der Fellfarbe
 *   Muster      Fellbereich, wo die Musterkarte ganz traegt: der Verlauf des
 *               Musters (bei `ton` eine Stufe genau dieser Fellfarbe)
 *   Trikot,     ihr Verlauf
 *   Schuhe
 *   Rest        wie im Atlas - was dort anders ist, hat ein Aufsatz gemalt.
 *               Ohne Aufsatz darf es so etwas nicht geben, mit muss es da sein.
 *
 * Gemessen wird der Anteil der Punkte, die passen (Abstand je Kanal hoechstens
 * TOLERANZ). Ein Aufsatz verdeckt einen Teil des Kopffells; darum gelten fuer
 * Fell und Muster die Grenzen in fanshop-laden-pruefen.mjs, nicht 100 %.
 *
 * Dazu je Aufsatz ALLE Bilder des Atlas: Wie viel der Iris bleibt sichtbar,
 * auch beim Ducken, Springen, Jubeln? (Ein Aufsatz liegt ueber dem Kopf, die
 * Augen darunter - ADR 0048 Punkt 4.)
 */
export const TOLERANZ = 12;

export const KOMBI_MESSEN = `(async () => {
  const g = messhaken, f = g.scene.getScene("fanshop"), t = g.textures;
  const modul = (d) => import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes(d)) ?? d);
  const [L, K, U, WL] = await Promise.all([modul("/logik/fanshop.ts"), modul("/logik/fanshop-katalog.ts"),
                                           modul("/logik/umfaerben.ts"), modul("/spiel/wolf-look.ts")]);
  const TOL = ${TOLERANZ}, SCHWELLE = U.SCHWELLE;
  const fr = t.getFrame("wolf", "idle-00"), B = fr.cutWidth, H = fr.cutHeight;
  const c = document.createElement("canvas"); c.width = B; c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const lies = (quelle, x, y) => { ctx.clearRect(0, 0, B, H); ctx.drawImage(quelle, x, y, B, H, 0, 0, B, H); return ctx.getImageData(0, 0, B, H).data; };
  // Die Karten liegen als Bild im Cache "wolf-karten", nicht als Textur (spiel/wolf-look.ts, ADR 0085).
  const karten = g.cache.custom["wolf-karten"];
  const bild = (key) => lies(key === "wolf" ? t.get(key).getSourceImage() : karten.get(key), fr.cutX, fr.cutY);
  const A = bild("wolf"), KB = bild("wolf-bereiche"), KA = bild("wolf-augen");
  const KM = {};
  for (const a of K.KATALOG) if (a.aussehen.art === "fellmuster" && !KM[a.aussehen.muster]) KM[a.aussehen.muster] = bild("wolf-muster-" + a.aussehen.muster);
  const hell = (d, i) => (77 * d[i] + 150 * d[i + 1] + 29 * d[i + 2]) >> 8;
  const bereich = new Uint8Array(B * H);
  for (let p = 0, i = 0; p < B * H; p++, i += 4) {
    const kr = KB[i], kg = KB[i + 1], kb = KB[i + 2], u = Math.min(kr, kg, kb);
    bereich[p] = kr - u >= SCHWELLE && kr >= kg && kr >= kb ? 1 : kg - u >= SCHWELLE && kg >= kb ? 2 : kb - u >= SCHWELLE ? 3 : 0;
  }

  const plaetze = L.PLAETZE.filter((p) => K.KATALOG.some((a) => a.platz === p));
  const je = plaetze.map((p) => K.KATALOG.filter((a) => a.platz === p));
  // Der groesste Platz geht reihum, alle anderen voll (siehe oben).
  const reihum = je.reduce((m, x, i) => (x.length > je[m].length ? i : m), 0);
  const besitz = Object.fromEntries(K.KATALOG.filter((a) => !a.grund).map((a) => [a.id, a.preis]));
  const ergebnisse = [];
  const messen = (wahl) => {
    const angelegt = Object.fromEntries(wahl.map((a, n) => [a.platz, { id: a.grund ? "" : a.id, zeit: n }]));
    const l = L.look({ ...L.leer(), besitz, angelegt }, K.KATALOG);
    const key = WL.lookTextur(f, l, ["idle-00"]);
    const R = lies(t.get(key).getSourceImage(), 0, 0);
    if (key !== f.vorschauTextur) t.remove(key);
    const tf = l.fell && U.tafel(U.VORLAGE.fell, l.fell), tm = l.muster && U.tafel(U.VORLAGE.fell, l.muster.verlauf);
    const tt = l.trikot && U.tafel(U.VORLAGE.trikot, l.trikot), ts = l.schuhe && U.tafel(U.VORLAGE.trikot, l.schuhe);
    const km = l.muster ? KM[l.muster.name] : null, iris = U.rgb(l.augen ?? U.IRIS);
    const z = { iris: [0, 0], fell: [0, 0], muster: [0, 0], trikot: [0, 0], schuhe: [0, 0], fremd: 0 };
    const nah = (i, r, gg, b) => Math.abs(R[i] - r) <= TOL && Math.abs(R[i + 1] - gg) <= TOL && Math.abs(R[i + 2] - b) <= TOL;
    for (let p = 0, i = 0; p < B * H; p++, i += 4) {
      if (KA[i] >= 250 && A[i + 3] === 255) {
        z.iris[1]++;
        if (Math.abs(R[i] - iris[0]) <= 30 && Math.abs(R[i + 1] - iris[1]) <= 30 && Math.abs(R[i + 2] - iris[2]) <= 30) z.iris[0]++;
        continue;
      }
      if (KA[i] > 0) continue;
      const b = bereich[p], h3 = hell(A, i) * 3;
      let soll = null, art = null;
      if (b === 1 && km && km[i] >= 250) { art = "muster"; soll = [tm[h3], tm[h3 + 1], tm[h3 + 2]]; }
      else if (b === 1 && (!km || km[i] < SCHWELLE)) { art = "fell"; soll = tf ? [tf[h3], tf[h3 + 1], tf[h3 + 2]] : [A[i], A[i + 1], A[i + 2]]; }
      else if (b === 2) { art = "trikot"; soll = tt ? [tt[h3], tt[h3 + 1], tt[h3 + 2]] : [A[i], A[i + 1], A[i + 2]]; }
      else if (b === 3) { art = "schuhe"; soll = ts ? [ts[h3], ts[h3 + 1], ts[h3 + 2]] : [A[i], A[i + 1], A[i + 2]]; }
      else if (b === 0) {
        // Kein Bereich: bleibt wie im Atlas - sonst hat ein Aufsatz hier gemalt.
        const weg = Math.max(Math.abs(R[i] - A[i]), Math.abs(R[i + 1] - A[i + 1]), Math.abs(R[i + 2] - A[i + 2]), Math.abs(R[i + 3] - A[i + 3]));
        if (weg > 40) z.fremd++;
        continue;
      }
      if (!art || A[i + 3] !== 255) continue;
      z[art][1]++;
      if (nah(i, soll[0], soll[1], soll[2])) z[art][0]++;
    }
    const anteil = (x) => (x[1] ? +(x[0] / x[1]).toFixed(4) : null);
    ergebnisse.push({ wahl: wahl.map((a) => a.id), aufsatz: !!l.aufsaetze, iris: anteil(z.iris), fell: anteil(z.fell),
                      muster: anteil(z.muster), trikot: anteil(z.trikot), schuhe: anteil(z.schuhe), fremd: z.fremd });
  };
  const ab = performance.now();
  const paare = new Set();
  let nr = 0;
  const rek = (i, wahl) => {
    if (i === plaetze.length) {
      const voll = [...wahl];
      // Je Durchgang um eins versetzt: Sonst liefe der groesste Platz im Gleichtakt mit einem
      // kleineren, dessen Zahl ihn teilt (15 Muetzen, 5 Augen), und Paare fehlten.
      const n = je[reihum].length;
      voll.splice(reihum, 0, je[reihum][(nr + Math.floor(nr / n)) % n]);
      nr++;
      for (const x of voll) for (const y of voll) if (x.platz < y.platz) paare.add(x.id + "|" + y.id);
      return messen(voll);
    }
    if (i === reihum) return rek(i + 1, wahl);
    for (const a of je[i]) rek(i + 1, [...wahl, a]);
  };
  rek(0, []);
  const ms = Math.round(performance.now() - ab);
  let allePaare = 0;
  for (let i = 0; i < je.length; i++) for (let k = i + 1; k < je.length; k++) allePaare += je[i].length * je[k].length;
  const erwartet = je.reduce((n, x, i) => (i === reihum ? n : n * x.length), 1);

  // Je Aufsatz alle Bilder: Wie viel Iris bleibt sichtbar?
  const augenGanz = karten.get("wolf-augen"), atlasGanz = t.get("wolf").getSourceImage();
  const gross = (q) => { const cc = document.createElement("canvas"); cc.width = q.width; cc.height = q.height;
    const x = cc.getContext("2d", { willReadFrequently: true }); x.drawImage(q, 0, 0); return x.getImageData(0, 0, q.width, q.height).data; };
  const GA = gross(atlasGanz), GK = gross(augenGanz), breite = atlasGanz.width;
  const aufsaetze = [];
  // Je Zeichnung einmal: Die Farbe aendert nicht, was ein Aufsatz verdeckt (ADR 0095).
  const formen = K.KATALOG.filter((x, i, alle) => x.aussehen.art === "aufsatz" && alle.findIndex((y) => y.aussehen.bild === x.aussehen.bild) === i);
  for (const a of formen) {
    const key = WL.lookTextur(f, { aufsaetze: [a.aussehen.bild] });
    const GR = gross(t.get(key).getSourceImage());
    t.remove(key);
    let schlechteste = { bild: null, anteil: 1, n: 0 }, bilder = 0;
    for (const n of t.get("wolf").getFrameNames()) {
      const q = t.getFrame("wolf", n);
      let iris = 0, frei = 0;
      for (let y = 0; y < q.cutHeight; y++) for (let x = 0; x < q.cutWidth; x++) {
        const i = ((q.cutY + y) * breite + q.cutX + x) * 4;
        if (GK[i] < 250 || GA[i + 3] !== 255) continue;
        iris++;
        if (Math.max(Math.abs(GR[i] - GA[i]), Math.abs(GR[i + 1] - GA[i + 1]), Math.abs(GR[i + 2] - GA[i + 2])) <= 40) frei++;
      }
      if (iris < 10) continue;
      bilder++;
      if (frei / iris < schlechteste.anteil) schlechteste = { bild: n, anteil: +(frei / iris).toFixed(4), n: iris };
    }
    aufsaetze.push({ id: a.id, bilder, schlechteste });
  }
  return { ms, anzahl: ergebnisse.length, erwartet, paare: { da: paare.size, alle: allePaare }, ergebnisse, aufsaetze };
})()`;
