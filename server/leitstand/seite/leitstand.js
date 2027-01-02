/*
 * Die Seite des Leitstands (ADR 0096). Ohne Rahmenwerk, ohne fremde Dateien.
 *
 * Die CSP verlangt Trusted Types ohne erlaubte Richtlinie: Kein innerHTML, kein
 * insertAdjacentHTML, kein eval. Alles entsteht mit createElement und textContent -
 * so kann ein Name aus einem Profil nie als HTML wirken.
 *
 * Abschnitte stehen im Anker (#/profile), Einzelheiten nicht: Eine Profil-ID soll
 * nicht im Verlauf des Browsers stehen.
 */

// --- KLEINE WERKZEUGE --------------------------------------------------------------

/** el("p", {class: "leise"}, "Text", kind, ...) */
function el(tag, attr, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "text") e.textContent = v;
    else e.setAttribute(k, v === true ? "" : String(v));
  }
  for (const k of kinder.flat(Infinity)) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}
const $ = (id) => document.getElementById(id);
const zeit = (ms) => (ms ? new Date(ms).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "–");
const tag = (ms) => (ms ? new Date(ms).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "–");
const vorWann = (ms) => {
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 90) return "gerade eben";
  if (s < 5400) return `vor ${Math.round(s / 60)} min`;
  if (s < 129600) return `vor ${Math.round(s / 3600)} h`;
  return `vor ${Math.round(s / 86400)} Tagen`;
};
const zahl = (n) => (n === null || n === undefined ? null : Number(n).toLocaleString("de-DE"));
/** Eine Zahl der Statistik: null heisst "weniger als 5". */
const zelle = (n) => (n === null || n === undefined ? el("span", { class: "unter", title: "weniger als 5 - aus Datenschutzgründen nicht gezeigt" }, "< 5") : zahl(n));
const sekunden = (s) => (s === null || s === undefined ? "–" : `${Number(s).toLocaleString("de-DE", { maximumFractionDigits: 1 })} s`);
const RANGNAME = { bronze: "Bronze", silber: "Silber", gold: "Gold", platin: "Platin" };
const medaille = (r) => (r ? el("span", {}, el("span", { class: `medaille m-${r}`, "aria-hidden": "true" }), RANGNAME[r]) : "–");
const marke = (text, farbe = "") => el("span", { class: `marke-klein ${farbe}` }, text);

// --- WEBAUTHN: JSON <-> ArrayBuffer ---------------------------------------------------

const ausB64 = (t) => {
  const s = atob(t.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((t.length + 3) % 4));
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u.buffer;
};
const zuB64 = (buf) => {
  const u = new Uint8Array(buf);
  let s = "";
  for (const b of u) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const listeAus = (l) => (l ?? []).map((c) => ({ ...c, id: ausB64(c.id) }));

async function passkeyErstellen(o) {
  const c = await navigator.credentials.create({ publicKey: {
    ...o, challenge: ausB64(o.challenge), user: { ...o.user, id: ausB64(o.user.id) }, excludeCredentials: listeAus(o.excludeCredentials),
  } });
  const r = c.response;
  return { id: c.id, rawId: zuB64(c.rawId), type: c.type, clientExtensionResults: c.getClientExtensionResults(),
    authenticatorAttachment: c.authenticatorAttachment ?? undefined,
    response: { clientDataJSON: zuB64(r.clientDataJSON), attestationObject: zuB64(r.attestationObject),
                transports: typeof r.getTransports === "function" ? r.getTransports() : [] } };
}

async function passkeyBenutzen(o) {
  const c = await navigator.credentials.get({ publicKey: { ...o, challenge: ausB64(o.challenge), allowCredentials: listeAus(o.allowCredentials) } });
  const r = c.response;
  return { id: c.id, rawId: zuB64(c.rawId), type: c.type, clientExtensionResults: c.getClientExtensionResults(),
    authenticatorAttachment: c.authenticatorAttachment ?? undefined,
    response: { clientDataJSON: zuB64(r.clientDataJSON), authenticatorData: zuB64(r.authenticatorData), signature: zuB64(r.signature),
                userHandle: r.userHandle ? zuB64(r.userHandle) : undefined } };
}

/** Bricht der Mensch den Dialog ab, ist das kein Fehler, den man laut melden muss. */
const abgebrochen = (f) => f && (f.name === "NotAllowedError" || f.name === "AbortError");

// --- DIE SCHNITTSTELLE ---------------------------------------------------------------

/** `nav` zaehlt jeden Wechsel des Abschnitts: Eine Ansicht, die noch laedt, zeichnet danach nicht mehr darueber. */
const zustand = { sitzung: null, abschnitt: "start", ablaufUhr: 0, nav: 0 };

class ApiFehler extends Error {
  constructor(status, daten) { super(daten?.fehler ?? `Fehler ${status}`); this.status = status; this.daten = daten ?? {}; }
}

async function api(weg, koerper = {}, { nochmal = true } = {}) {
  const kopf = { "Content-Type": "application/json" };
  if (zustand.sitzung?.schutz) kopf["X-Leitstand-Schutz"] = zustand.sitzung.schutz;
  const r = await fetch(weg, { method: "POST", headers: kopf, body: JSON.stringify(koerper), credentials: "same-origin", cache: "no-store" });
  let daten = null;
  try { daten = await r.json(); } catch { /* leer */ }
  if (r.ok) {
    if (zustand.sitzung) zustand.ablaufUhr = Date.now();
    return daten;
  }
  if (r.status === 401 && zustand.sitzung && !weg.startsWith("/api/anmelden") && !weg.startsWith("/api/einrichten")) {
    zustand.sitzung = null;
    zeigen("anmelden", "Die Sitzung ist abgelaufen. Bitte neu anmelden.");
    throw new ApiFehler(401, daten);
  }
  if (r.status === 403 && daten?.bestaetigen && nochmal) {
    await bestaetigen();
    return api(weg, koerper, { nochmal: false });
  }
  throw new ApiFehler(r.status, daten);
}

async function bestaetigen() {
  const { optionen } = await api("/api/bestaetigen/optionen");
  const antwort = await passkeyBenutzen(optionen);
  await api("/api/bestaetigen", { antwort });
}

// --- GERUEST: Kopf, Leiste, Meldungen ------------------------------------------------

const ABSCHNITTE = [
  { id: "start", name: "Start", zeichen: "⌂" },
  { id: "statistik", name: "Statistik", zeichen: "▥" },
  { id: "profile", name: "Profile", zeichen: "☺" },
  { id: "bestenliste", name: "Liste", zeichen: "★" },
  { id: "markt", name: "Markt", zeichen: "▦" },
  { id: "mehr", name: "Mehr", zeichen: "≡" },
];
const UNTER = { fehler: "mehr", protokoll: "mehr", passkeys: "mehr" };

function leisteZeichnen() {
  const l = $("leiste");
  l.hidden = !zustand.sitzung;
  l.replaceChildren(...ABSCHNITTE.map((a) => el("button", {
    type: "button", "aria-current": (UNTER[zustand.abschnitt] ?? zustand.abschnitt) === a.id ? "page" : null,
    // Steht der Anker schon dort (etwa in einer Profil- oder Levelansicht), kommt kein hashchange: dann direkt.
    onclick: () => { if (location.hash === `#/${a.id}`) zeigen(a.id); else location.hash = `#/${a.id}`; },
  }, el("span", { class: "z", "aria-hidden": "true" }, a.zeichen), a.name)));
  $("wer").textContent = zustand.sitzung ? zustand.sitzung.passkey.bezeichnung : "";
}

function meldung(text, art = "fehler") { return el("div", { class: `meldung ${art}`, role: art === "fehler" ? "alert" : "status" }, text); }
function karte(titel, ...inhalt) { return el("section", { class: "karte" }, titel ? el("h2", {}, titel) : null, ...inhalt); }

function seite(titel, ...inhalt) {
  const m = $("inhalt");
  // replaceChildren macht aus null den Text "null": Leeres vorher weg.
  m.replaceChildren(...[titel ? el("h1", {}, titel) : null, ...inhalt.flat()].filter((k) => k !== null && k !== undefined && k !== false));
  window.scrollTo(0, 0);
  return m;
}

/** Laedt und zeigt; ein Fehler kommt als Meldung auf die Seite statt in die Konsole. */
async function laden(titel, tun) {
  const nav = zustand.nav;
  seite(titel, el("p", { class: "leise" }, "Lädt …"));
  try { await tun(); }
  catch (f) {
    if ((f instanceof ApiFehler && f.status === 401) || nav !== zustand.nav) return;
    seite(titel, meldung(f.message || "Das hat nicht geklappt."));
  }
}

function knopf(text, tun, { klasse = "", art = "button" } = {}) {
  const b = el("button", { type: art, class: klasse }, text);
  b.addEventListener("click", async (ev) => {
    if (art === "submit") return;
    ev.preventDefault();
    b.disabled = true;
    try { await tun(b); } finally { b.disabled = false; }
  });
  return b;
}

// --- EINGRIFFE: DIALOG, GRUND, RUECKGAENGIG (Stufe 2) ------------------------------------

/** Eine Kennung je Absenden: Ein doppelter Klick wirkt auf dem Server nur einmal. */
const einmalNeu = () => (crypto.randomUUID ? crypto.randomUUID() : zuB64(crypto.getRandomValues(new Uint8Array(18))));

/** Vorher und nachher nebeneinander, als Tabelle. `zeilen`: [[Bezeichnung, vorher, nachher], ...] */
function vergleich(zeilen) {
  return el("table", { class: "tabelle vergleich" },
    el("thead", {}, el("tr", {}, el("th", {}, ""), el("th", {}, "jetzt"), el("th", {}, "danach"))),
    el("tbody", {}, zeilen.map(([name, vor, nach]) => el("tr", { class: String(vor) === String(nach) ? "" : "anders" },
      el("th", {}, name), el("td", {}, vor ?? "–"), el("td", {}, nach ?? "–")))));
}

/**
 * EIN EINGRIFF IM DIALOG: Felder, eine Vorschau "jetzt -> danach", ein Pflichtfeld Grund.
 * `vorschau()` liefert die Zeilen fuer `vergleich` (oder null, solange die Eingabe nicht passt),
 * `absenden(grund, einmal)` ruft die Schnittstelle. Ein Fehler bleibt im Dialog stehen.
 */
function eingriffDialog({ titel, text = null, felder = [], vorschau = () => null, hinweis = null, knopfText = "Speichern", gefahr = false, absenden }) {
  const grund = el("textarea", { id: "eingriff-grund", rows: 2, maxlength: 200, required: true, placeholder: "etwa: Gutschrift nach Rückmeldung der Eltern" });
  const platz = el("div"), bild = el("div", { class: "vorschau" });
  const ok = el("button", { type: "submit", class: gefahr ? "gefahr" : "haupt" }, knopfText);
  const einmal = einmalNeu();
  const neuZeichnen = () => {
    const v = vorschau();
    bild.replaceChildren(v ? vergleich(v) : el("p", { class: "leise klein" }, "Noch unvollständig."));
    ok.disabled = !v || grund.value.trim().length < 3;
  };
  const form = el("form", { method: "dialog" },
    el("h2", {}, titel), text ? el("p", { class: "leise klein" }, text) : null, ...felder, bild,
    el("label", { for: "eingriff-grund" }, "Grund (Pflicht, steht im Protokoll)"), grund,
    hinweis ? el("p", { class: "hinweis klein" }, hinweis) : null, platz,
    el("div", { class: "knopfreihe" }, ok, el("button", { type: "button", onclick: () => d.close() }, "Abbrechen")));
  const d = el("dialog", { class: "eingriff", "aria-labelledby": "eingriff-titel" }, form);
  form.querySelector("h2").id = "eingriff-titel";
  form.addEventListener("input", neuZeichnen);
  form.addEventListener("change", neuZeichnen);
  return new Promise((fertig) => {
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      ok.disabled = true;
      platz.replaceChildren();
      try {
        const r = await absenden(grund.value.trim(), einmal);
        d.close();
        fertig(r);
      } catch (f) {
        if (!(f instanceof ApiFehler && f.status === 401)) platz.replaceChildren(meldung(f.message));
        ok.disabled = false;
      }
    });
    d.addEventListener("close", () => { d.remove(); fertig(null); });
    document.body.append(d);
    neuZeichnen();
    d.showModal();
    (felder.find((f) => f.querySelector?.("input, select")))?.querySelector("input, select")?.focus();
  });
}

/** Ein Eingriff, dann eine Leiste mit "Rueckgaengig" fuer 30 Sekunden. */
let leisteUhr = 0;
function rueckgaengigAnbieten(protokoll, text, danach) {
  clearTimeout(leisteUhr);
  const alt = $("hinweis-leiste");
  if (alt) alt.remove();
  const leiste = el("div", { id: "hinweis-leiste", class: "hinweis-leiste", role: "status" }, el("span", {}, text),
    el("button", { type: "button", onclick: async () => { leiste.remove(); await zuruecknehmenDialog(protokoll, danach); } }, "Rückgängig"));
  document.body.append(leiste);
  leisteUhr = setTimeout(() => leiste.remove(), 30_000);
}

/** Einen Eingriff zuruecknehmen: auch das mit Grund und im Protokoll; laesst sich selbst zuruecknehmen. */
async function zuruecknehmenDialog(protokoll, danach) {
  const r = await eingriffDialog({
    titel: "Zurücknehmen", text: `Eintrag #${protokoll} im Protokoll wird zurückgenommen. Das geht nur, solange danach nichts anderes daran geändert wurde.`,
    vorschau: () => [["Eintrag", `#${protokoll}`, "zurückgenommen"]], knopfText: "Zurücknehmen",
    absenden: (grund, einmal) => api("/api/zuruecknehmen", { protokoll, grund, einmal }),
  });
  if (r) { rueckgaengigAnbieten(r.protokoll, "Zurückgenommen.", danach); await danach?.(); }
}

const RANG_WAHL = [["", "nicht geschafft"], ["bronze", "Bronze"], ["silber", "Silber"], ["gold", "Gold"], ["platin", "Platin"]];
const wertText = (w) => (w ? `${RANGNAME[w.rang]} · ${w.baelle} B · ${sekunden(w.zeit)}` : "nicht geschafft");

// --- ANMELDEN UND EINRICHTEN ---------------------------------------------------------

async function anmeldenZeigen(hinweis) {
  const s = await api("/api/sitzung");
  if (s.angemeldet) { zustand.sitzung = s; zeigen(abschnittAusAnker()); return; }
  const platz = el("div");
  const anmelden = knopf("Mit Passkey anmelden", async () => {
    platz.replaceChildren();
    try {
      const { optionen } = await api("/api/anmelden/optionen");
      const antwort = await passkeyBenutzen(optionen);
      zustand.sitzung = await api("/api/anmelden", { antwort });
      zustand.ablaufUhr = Date.now();
      zeigen(abschnittAusAnker());
    } catch (f) { if (!abgebrochen(f)) platz.replaceChildren(meldung(f.message)); }
  }, { klasse: "haupt breit" });
  const m = seite(null);
  m.append(el("div", { class: "anmelden" },
    karte("Anmelden",
      el("p", { class: "leise" }, "Nur für den Betreiber. Die Anmeldung geht ausschließlich mit einem hinterlegten Passkey."),
      hinweis ? meldung(hinweis, "") : null,
      s.gebremstBis ? meldung(`Viele Fehlschläge: Bis ${new Date(s.gebremstBis).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr werden sie gebremst. Mit dem hinterlegten Passkey geht die Anmeldung trotzdem.`, "") : null,
      s.eingerichtet ? anmelden : el("p", {}, "Noch kein Passkey hinterlegt."),
      platz,
      el("div", { class: "trenner" }),
      el("button", { type: "button", class: "breit", onclick: () => einrichtenZeigen() }, s.eingerichtet ? "Passkey mit Einrichtungscode hinzufügen" : "Einrichten mit Code"))));
}

function einrichtenZeigen() {
  const code = el("input", { id: "code", name: "code", class: "code-eingabe", autocomplete: "one-time-code", autocapitalize: "characters", spellcheck: "false",
    placeholder: "XXXX-XXXX-XXXX-…", required: true, maxlength: 60 });
  const name = el("input", { id: "bezeichnung", name: "bezeichnung", autocomplete: "off", placeholder: "etwa: Handy", required: true, maxlength: 40, value: "" });
  const platz = el("div");
  const form = el("form", {}, el("label", { for: "code" }, "Einrichtungscode"), code,
    el("p", { class: "leise klein" }, "Den Code erzeugt der Betreiber auf dem Server. Er gilt eine Stunde und nur einmal."),
    el("label", { for: "bezeichnung" }, "Name für diesen Passkey"), name, platz,
    el("div", { class: "knopfreihe" }, el("button", { type: "submit", class: "haupt" }, "Passkey anlegen"),
      el("button", { type: "button", onclick: () => zeigen("anmelden") }, "Zurück")));
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const b = form.querySelector("button[type=submit]");
    b.disabled = true;
    platz.replaceChildren();
    try {
      const { optionen } = await api("/api/einrichten/code", { code: code.value, bezeichnung: name.value });
      const antwort = await passkeyErstellen(optionen);
      zustand.sitzung = await api("/api/einrichten/passkey", { antwort });
      zustand.ablaufUhr = Date.now();
      location.hash = "#/start";
      zeigen("start");
    } catch (f) { if (!abgebrochen(f)) platz.replaceChildren(meldung(f.message)); }
    finally { b.disabled = false; }
  });
  const m = seite(null);
  m.append(el("div", { class: "anmelden" }, karte("Passkey einrichten", form)));
  code.focus();
}

// --- START --------------------------------------------------------------------------

function zahlKachel(wert, text) { return el("div", { class: "zahl" }, el("b", {}, wert), el("span", {}, text)); }

async function startZeigen() {
  await laden("Übersicht", async () => {
    const u = await api("/api/uebersicht");
    const f = u.fehler;
    seite("Übersicht",
      karte("Aktive Profile",
        el("div", { class: "zahlen" }, zahlKachel(zelle(u.aktiv.tag), "heute (24 h)"), zahlKachel(zelle(u.aktiv.woche), "7 Tage"),
          zahlKachel(zelle(u.aktiv.monat), "30 Tage"), zahlKachel(zelle(u.aktiv.gesamt), "online gespeichert")),
        el("p", { class: "leise klein" }, `Profile mit Weiterspielen. Werte unter ${u.schwelle} werden nicht gezeigt.`),
        u.verlauf.length > 1 ? verlaufZeichnen(u.verlauf) : null),
      karte("Fehlerberichte",
        el("div", { class: "zahlen" }, zahlKachel(zahl(f.neu24h), "neu (24 h)"), zahlKachel(zahl(f.letzte24h), "aufgetreten (24 h)"),
          zahlKachel(zahl(f.eintraege), "Einträge"), zahlKachel(zahl(f.meldungen), "Meldungen gesamt")),
        u.neueFehler.length ? el("ul", { class: "liste" }, u.neueFehler.map((x) => el("li", {}, el("div", { class: "zeilenkopf" },
          el("span", { class: "code" }, x.text || "(ohne Text)"), el("span", { class: "wert" }, `${x.anzahl}×`))))) : null,
        el("div", { class: "knopfreihe" }, el("button", { type: "button", onclick: () => { location.hash = "#/fehler"; } }, "Alle Fehlerberichte"))),
      u.markt ? karte("Markt",
        el("div", { class: "zahlen" }, zahlKachel(zahl(u.markt.gemeldet), "gemeldet"), zahlKachel(zahl(u.markt.ausgeblendet), "davon ausgeblendet"),
          zahlKachel(zahl(u.markt.entfernt), "entfernt"), zahlKachel(zahl(u.markt.gesperrt), "Erbauer gesperrt")),
        el("div", { class: "knopfreihe" }, el("button", { type: "button", class: u.markt.gemeldet ? "haupt" : "",
          onclick: () => { marktWahl = { auswahl: "gemeldet", reihe: "meldungen", seite: 0 }; location.hash = "#/markt"; } }, u.markt.gemeldet ? "Gemeldete ansehen" : "Zum Markt"))) : null,
      u.namen && (u.namen.gesamt || u.namen.schluessel) ? namenKarte(u.namen) : null,
      karte("Zuletzt im Protokoll", protokollListe(u.letzte),
        el("div", { class: "knopfreihe" }, el("button", { type: "button", onclick: () => { location.hash = "#/protokoll"; } }, "Ganzes Protokoll"))));
  });
}

/**
 * Stufe 3 (ADR 0103): Wie weit sind die Namen vom Betreiber signiert und auf den Geraeten? Erst wenn
 * alle angekommen sind, kommt der oeffentliche Schluessel ins Spiel - sonst verschwinden Namen.
 */
function namenKarte(n) {
  const fertig = n.schluessel !== null && n.angekommen === n.gesamt;
  return karte("Namen vom Betreiber",
    el("div", { class: "zahlen" }, zahlKachel(zahl(n.gesamt), "Namen gesetzt"), zahlKachel(zahl(n.signiert), "signiert"),
      zahlKachel(zahl(n.angekommen), "signiert angekommen"), zahlKachel(n.schluessel === null ? "–" : `Nr. ${n.schluessel}`, "Schlüssel")),
    el("p", { class: "leise klein" }, n.schluessel === null
      ? "Ohne Schlüssel: Namen gehen unsigniert hinaus. Das Spiel zeigt sie, solange es selbst keinen Schlüssel kennt."
      : fertig ? "Alle Namen sind signiert auf den Geräten. Der öffentliche Schlüssel kann jetzt ins Spiel (BETREIBER_SCHLUESSEL)."
      : "Noch nicht alle signierten Namen sind auf den Geräten angekommen. Erst danach den öffentlichen Schlüssel ins Spiel bauen."),
    fertig || n.schluessel === null ? null : el("p", {}, marke("noch warten", "gelb")));
}

/** Ein schlichter Verlauf als Balken, ohne Bibliothek und ohne Canvas. */
function verlaufZeichnen(verlauf) {
  const werte = verlauf.map((v) => v.tag ?? 0), hoch = Math.max(5, ...werte);
  const ns = "http://www.w3.org/2000/svg", b = 300, h = 60, w = b / verlauf.length;
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${b} ${h}`);
  // Balken duerfen sich strecken; sonst bleibt der Verlauf auf breiten Schirmen ein schmaler Streifen.
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Aktive Profile je Tag, letzte 30 Tage");
  // Eine Klasse statt eines style-Attributs: Die CSP erlaubt keine Stile im Markup.
  svg.setAttribute("class", "verlauf");
  verlauf.forEach((v, i) => {
    const r = document.createElementNS(ns, "rect"), wert = v.tag ?? 0, hh = Math.max(1, (wert / hoch) * (h - 2));
    r.setAttribute("x", String(i * w + 1)); r.setAttribute("width", String(Math.max(1, w - 2)));
    r.setAttribute("y", String(h - hh)); r.setAttribute("height", String(hh));
    r.setAttribute("fill", v.tag === null || v.tag === undefined ? "#8a909955" : "#bf0b02");
    const t = document.createElementNS(ns, "title");
    t.textContent = `${tag(Date.parse(v.datum))}: ${v.tag === null ? "weniger als 5" : v.tag === undefined ? "?" : v.tag}`;
    r.append(t);
    svg.append(r);
  });
  return svg;
}

// --- STATISTIK ----------------------------------------------------------------------

async function statistikZeigen() {
  await laden("Statistik", async () => {
    const s = await api("/api/statistik");
    let teil = "allein";
    const tabelle = el("div");
    const zeichnen = () => {
      const zeilen = s.level.filter((l) => l.teil === teil);
      tabelle.replaceChildren(el("div", {}, el("table", { class: "tabelle" },
        el("thead", {}, el("tr", {}, el("th", {}, "Level"), el("th", { class: "r" }, "geschafft"), el("th", { class: "r" }, "Gold+"),
          el("th", { class: "r" }, "Bälle ⌀"), el("th", { class: "r" }, "Zeit (Median)"))),
        el("tbody", {}, zeilen.map((l) => el("tr", {},
          el("td", {}, l.titel, l.art === "koop" ? " " : null, l.art === "koop" ? marke("zu zweit") : null),
          el("td", { class: "r" }, zelle(l.geschafft)),
          el("td", { class: "r" }, l.geschafft === null ? "–" : zelle(l.goldPlus)),
          el("td", { class: "r" }, l.baelleMittel === null ? "–" : zahl(l.baelleMittel)),
          el("td", { class: "r" }, sekunden(l.zeitMedian))))))));
      for (const b of umschalter.children) b.setAttribute("aria-pressed", String(b.dataset.teil === teil));
    };
    const umschalter = el("div", { class: "umschalter", role: "group", "aria-label": "Allein oder zu zweit" },
      el("button", { type: "button", "data-teil": "allein", onclick: () => { teil = "allein"; zeichnen(); } }, "Allein"),
      el("button", { type: "button", "data-teil": "zusammen", onclick: () => { teil = "zusammen"; zeichnen(); } }, "Zu zweit"));
    const fan = (titel, r) => karte(titel, r.liste.length
      ? el("ol", { class: "liste" }, r.liste.map((a) => el("li", {}, el("div", { class: "zeilenkopf" }, el("span", {}, a.name), el("span", { class: "wert" }, zahl(a.anzahl))))))
      : el("p", { class: "leise" }, "Noch nichts mit mindestens 5."),
      r.weitereUnterSchwelle ? el("p", { class: "leise klein" }, `${r.weitereUnterSchwelle} weitere unter 5, nicht gezeigt.`) : null);
    seite("Statistik",
      el("p", { class: "leise klein" }, `Stand ${zeit(s.stand)}. Aus den online gespeicherten Ständen; jede Zahl unter ${s.schwelle} bleibt verborgen. Nur für den Betreiber, keine Ausfuhr.`),
      karte("Level", umschalter, tabelle),
      el("div", { class: "raster zwei" }, fan("Fanshop: am häufigsten gekauft", s.fanshop.gekauft), fan("Fanshop: am häufigsten getragen", s.fanshop.getragen)),
      zaehlerBereich);
    zeichnen();
    void zaehlerLaden();
  });
}

// --- ANONYME ZAEHLER (Stufe 3, ADR 0103) ----------------------------------------------

/** Zeitraum: 7, 30 oder 90 Tage aus den Tagessummen, oder "jahre": 104 Wochen, je Woche (ADR 0103, Nachtrag). */
let zaehlerZeitraum = 7, zaehlerTeil = "allein";
const ZEITRAEUME = [[7, "7 Tage"], [30, "30 Tage"], [90, "90 Tage"], ["jahre", "2 Jahre"]];
const zaehlerBereich = el("div", { id: "zaehler" });

async function zaehlerLaden() {
  const nav = zustand.nav;
  zaehlerBereich.replaceChildren(el("p", { class: "leise" }, "Lädt die anonymen Zähler …"));
  try {
    const z = await api("/api/zaehler", zaehlerZeitraum === "jahre" ? { wochen: 104 } : { tage: zaehlerZeitraum });
    if (nav === zustand.nav) zaehlerZeichnen(z);
  } catch (f) { if (!(f instanceof ApiFehler && f.status === 401)) zaehlerBereich.replaceChildren(meldung(f.message)); }
}

const prozent = (x) => (x === null || x === undefined ? "–" : `${Math.round(x * 100)} %`);

function zaehlerZeichnen(z) {
  const zeitraum = el("div", { class: "umschalter", role: "group", "aria-label": "Zeitraum" },
    ZEITRAEUME.map(([t, w]) => el("button", { type: "button", "aria-pressed": String(t === zaehlerZeitraum), onclick: () => { zaehlerZeitraum = t; void zaehlerLaden(); } }, w)));
  const jeWoche = z.einheit === "woche";
  const teil = el("div", { class: "umschalter", role: "group", "aria-label": "Allein oder zu zweit" },
    [["allein", "Allein"], ["zusammen", "Zu zweit"]].map(([t, w]) => el("button", { type: "button", "aria-pressed": String(t === zaehlerTeil),
      onclick: () => { zaehlerTeil = t; zaehlerZeichnen(z); } }, w)));
  const level = z.level.filter((l) => l.teil === zaehlerTeil);
  const kopf = el("p", { class: "leise klein" }, jeWoche
    ? `Seit ${z.abKw} (${tag(Date.parse(z.ab))}), die laufende Woche bis zum Stand. Die letzten 90 Tage aus den Tagessummen, ältere aus den Wochensummen (ISO-Woche, UTC), `
      + `je Woche zusammengezählt; nach zwei Jahren gelöscht. Ohne Profil und ohne IP. Jede Gruppe mit weniger als ${z.schwelle} Meldungen `
      + "(Gerät und Tag) bleibt verborgen, auch je Woche. Nur ansehen, keine Ausfuhr."
    : `Seit ${tag(Date.parse(z.ab))}, heute bis zum Stand. Tagessummen der Geräte mit „Online“, ohne Profil und ohne IP. `
      + "Die Geräte melden beim Spielen etwa alle fünf Minuten, was dazukam; ein Tag beginnt um 0 Uhr UTC (1 Uhr, im Sommer 2 Uhr). "
      + `Jede Gruppe mit weniger als ${z.schwelle} Meldungen (Gerät und Tag) bleibt verborgen; ein Gerät zählt je Tag einmal, wie oft es auch meldet. Nur ansehen, keine Ausfuhr.`);
  // Fast live (ADR 0103, Nachtrag): wann gelesen wurde, und neu lesen, ohne den Zeitraum zu wechseln.
  const stand = el("div", { class: "zeilenkopf" }, el("span", { class: "leise klein", id: "zaehler-stand" }, `Stand ${zeit(z.stand)}`),
    knopf("Neu laden", () => zaehlerLaden()));
  const treffReihe = jeWoche ? z.treff.wochen : z.treff.tage;
  // replaceChildren kennt kein null (es schriebe "null" hin): darum gefiltert.
  zaehlerBereich.replaceChildren(...[
    el("h2", { class: "abschnitt-titel" }, "Anonyme Zähler"), kopf, stand, zeitraum,
    z.eingerichtet ? null : meldung(jeWoche ? "Die Wochensummen sind noch nicht eingerichtet (Abgleich ab statistik-2 und Leitstand ab zaehler-2)."
      : "Die Zähler sind noch nicht eingerichtet (Abgleich ab statistik-1 und Leitstand ab zaehler-1).", "hinweis"),
    jeWoche && z.eingerichtet ? karte("Verlauf je Woche",
      wochenBalken(z.verlauf),
      el("div", { class: "achse leise klein" }, el("span", {}, z.verlauf[0]?.kw ?? ""), el("span", {}, z.verlauf.at(-1)?.kw ?? "")),
      el("div", { class: "zahlen" }, zahlKachel(zelle(z.meldungen), "Meldungen"),
        zahlKachel(zahl(z.verlauf.filter((w) => w.meldungen === null || w.meldungen > 0).length), "Wochen mit Meldungen")),
      el("p", { class: "leise klein" }, "Je Woche: hell die Anläufe aller Level, dunkel die davon im Ziel. Grau: unter 5 Meldungen, ohne Zahl.")) : null,
    karte("Wo der Wolf „Aus!“ ist", teil,
      el("p", { class: "leise klein" }, "Je Level ein Streifen von links (Start) nach rechts (Stadion), ein Feld je 10 Kacheln. Je dunkler, desto öfter Aus. Schraffiert: unter 5."),
      level.length ? el("div", { class: "waerme-liste" }, level.map(waermeStreifen)) : el("p", { class: "leise" }, "Noch keine Meldungen.")),
    karte("Abbruch je Level",
      el("div", { class: "breite-tabelle" }, el("table", { class: "tabelle" },
        el("thead", {}, el("tr", {}, el("th", {}, "Level"), el("th", { class: "r" }, "Anläufe"), el("th", { class: "r" }, "im Ziel"),
          el("th", { class: "r" }, "Abbruch"), el("th", { class: "r" }, "Aus"))),
        el("tbody", {}, level.map((l) => el("tr", {},
          el("td", {}, l.titel, l.art === "koop" ? [el("br"), marke("zu zweit")] : null),
          el("td", { class: "r" }, zelle(l.angefangen)), el("td", { class: "r" }, l.angefangen === null ? "–" : zahl(l.geschafft)),
          el("td", { class: "r" }, l.abbruch === null ? "–" : el("span", { class: l.abbruch >= 0.7 ? "schlecht" : "" }, prozent(l.abbruch))),
          el("td", { class: "r" }, l.todeGesamt === null ? "–" : zahl(l.todeGesamt))))))),
      el("p", { class: "leise klein" }, "Abbruch: Anläufe, die nicht im Stadion ankamen. Aus: wie oft der Wolf „Aus!“ war. Nur die aktuelle Fassung jedes Levels; ältere Fassungen (anderer Spielstand) zählen getrennt.")),
    el("div", { class: "raster zwei" },
      karte(jeWoche ? "Treff: Räume je Woche" : "Treff: Räume je Tag",
        z.treffAbgeholt ? null : el("p", { class: "leise klein" }, "Der Leitstand holt keine Zahlen beim Treff ab (LEITSTAND_TREFF fehlt)."),
        treffReihe.length ? treffBalken(treffReihe, jeWoche) : el("p", { class: "leise" }, "Noch keine Zahlen."),
        el("div", { class: "zahlen" }, zahlKachel(zelle(z.treff.geoeffnet), "Räume geöffnet"), zahlKachel(zelle(z.treff.zuzweit), "davon zu zweit"))),
      karte("Spielversionen",
        z.baue.liste.length ? el("ol", { class: "liste" }, z.baue.liste.map((b) => el("li", {}, el("div", { class: "zeilenkopf" },
          el("span", { class: "code" }, b.bau), el("span", { class: "wert" }, zahl(b.meldungen)))))) : el("p", { class: "leise" }, "Noch nichts mit mindestens 5."),
        z.baue.weitereUnterSchwelle ? el("p", { class: "leise klein" }, `${z.baue.weitereUnterSchwelle} weitere unter 5, nicht gezeigt.`) : null,
        el("p", { class: "leise klein" }, jeWoche ? "Meldungen je Version (Gerät und Tag) in den zwei Jahren." : "Meldungen je Version (Gerät und Tag).")))].filter(Boolean));
}

/** Ein Level als Streifen der Waermekarte: ein Feld je Abschnitt, Rot nach Anzahl, schraffiert unter 5. */
function waermeStreifen(l) {
  const ns = "http://www.w3.org/2000/svg", n = l.abschnitte, b = 600, h = 28, w = b / n;
  const hoch = Math.max(1, ...l.tode.map((x) => x ?? 0));
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${b} ${h}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `${l.titel}: Aus je Abschnitt`);
  svg.setAttribute("class", "waerme");
  l.tode.forEach((x, i) => {
    const r = document.createElementNS(ns, "rect");
    r.setAttribute("x", String(i * w)); r.setAttribute("width", String(w + 0.5)); r.setAttribute("y", "0"); r.setAttribute("height", String(h));
    if (x === null) r.setAttribute("fill", "url(#schraffur)");
    else r.setAttribute("fill", x === 0 ? "#8a909922" : `rgba(191, 11, 2, ${(0.15 + 0.85 * (x / hoch)).toFixed(3)})`);
    const t = document.createElementNS(ns, "title");
    t.textContent = `Kachel ${i * 10}–${i * 10 + 9}: ${x === null ? "unter 5" : `${x} × Aus`}`;
    r.append(t);
    svg.append(r);
  });
  // Die Schraffur fuer "unter 5" - ohne innerHTML (die CSP verlangt Trusted Types).
  const svgEl = (name, attr, ...kinder) => { const e = document.createElementNS(ns, name); for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v); e.append(...kinder); return e; };
  svg.prepend(svgEl("defs", {}, svgEl("pattern", { id: "schraffur", width: "6", height: "6", patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" },
    svgEl("rect", { width: "6", height: "6", fill: "#8a909922" }), svgEl("line", { x1: "0", y1: "0", x2: "0", y2: "6", stroke: "#8a909988", "stroke-width": "2" }))));
  const spitze = l.tode.reduce((m, x, i) => (x !== null && x > (l.tode[m] ?? -1) ? i : m), 0);
  return el("div", { class: "waerme-zeile" },
    el("div", { class: "zeilenkopf" }, el("span", {}, el("strong", {}, l.titel), l.art === "koop" ? [" ", marke("zu zweit")] : null),
      el("span", { class: "wert leise klein" }, l.meldungen === null ? "unter 5 Meldungen" : l.todeGesamt ? `meist bei Kachel ${spitze * 10}–${spitze * 10 + 9}` : "kein Aus")),
    svg);
}

/** Je Woche Anlaeufe (hell) und im Ziel (dunkel), grau ohne Zahl unter 5 Meldungen; eine Woche ohne Meldung bleibt leer. */
function wochenBalken(wochen) {
  const ns = "http://www.w3.org/2000/svg", b = 300, h = 60, w = b / Math.max(wochen.length, 7);
  const hoch = Math.max(5, ...wochen.map((x) => x.angefangen ?? 0));
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${b} ${h}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Anläufe und im Ziel je Woche");
  svg.setAttribute("class", "verlauf");
  wochen.forEach((x, i) => {
    const text = `${x.kw} (ab ${tag(Date.parse(x.woche))}): ${x.meldungen === null ? "unter 5 Meldungen" : x.meldungen === 0 ? "keine Meldungen"
      : `${zahl(x.meldungen)} Meldungen, ${zahl(x.angefangen)} Anläufe, ${zahl(x.geschafft)} im Ziel`}`;
    const reihe = x.meldungen === null ? [[null, "#8a909955"]] : x.meldungen === 0 ? [] : [[x.angefangen, "#bf0b0255"], [x.geschafft, "#bf0b02"]];
    for (const [wert, farbe] of reihe) {
      const r = document.createElementNS(ns, "rect"), hh = wert === null ? 3 : Math.max(1, (wert / hoch) * (h - 2));
      r.setAttribute("x", String(i * w + 0.25)); r.setAttribute("width", String(Math.max(0.5, w - 0.5)));
      r.setAttribute("y", String(h - hh)); r.setAttribute("height", String(hh)); r.setAttribute("fill", farbe);
      const tt = document.createElementNS(ns, "title");
      tt.textContent = text;
      r.append(tt);
      svg.append(r);
    }
  });
  return svg;
}

/** Raeume im Treff je Tag (oder je Woche): geoeffnet hell, zu zweit dunkel. */
function treffBalken(tage, jeWoche = false) {
  const ns = "http://www.w3.org/2000/svg", b = 300, h = 60, w = b / Math.max(tage.length, 7);
  const hoch = Math.max(5, ...tage.map((t) => t.geoeffnet ?? 0));
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${b} ${h}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", jeWoche ? "Räume im Treff je Woche" : "Räume im Treff je Tag");
  svg.setAttribute("class", "verlauf");
  tage.forEach((t, i) => {
    for (const [wert, farbe] of [[t.geoeffnet, "#bf0b0255"], [t.zuzweit, "#bf0b02"]]) {
      const r = document.createElementNS(ns, "rect"), hh = wert === null ? 3 : Math.max(1, (wert / hoch) * (h - 2));
      r.setAttribute("x", String(i * w + 1)); r.setAttribute("width", String(Math.max(1, w - 2)));
      r.setAttribute("y", String(h - hh)); r.setAttribute("height", String(hh)); r.setAttribute("fill", wert === null ? "#8a909955" : farbe);
      const tt = document.createElementNS(ns, "title");
      tt.textContent = `${jeWoche ? t.kw : tag(Date.parse(t.tag))}: ${t.geoeffnet === null ? "unter 5" : t.geoeffnet} geöffnet, ${t.zuzweit === null ? "unter 5" : t.zuzweit} zu zweit`;
      r.append(tt);
      svg.append(r);
    }
  });
  return svg;
}

// --- PROFILE ------------------------------------------------------------------------

let letzteSuche = { text: "", nummer: "" };

function profileZeigen() {
  const text = el("input", { id: "suche-name", type: "search", placeholder: "Name, etwa: Flinker Wolf 7", autocomplete: "off", value: letzteSuche.text, maxlength: 60 });
  const nummer = el("input", { id: "suche-nummer", inputmode: "numeric", pattern: "\\d{4}", placeholder: "#1234", autocomplete: "off", value: letzteSuche.nummer, maxlength: 5 });
  const ergebnis = el("div");
  const form = el("form", { role: "search" }, el("div", { class: "suchfeld" },
    el("div", {}, el("label", { for: "suche-name" }, "Name"), text),
    el("div", {}, el("label", { for: "suche-nummer" }, "Nummer (Bestenliste)"), nummer)),
    el("div", { class: "knopfreihe" }, el("button", { type: "submit", class: "haupt" }, "Suchen")));
  const suchen = async () => {
    letzteSuche = { text: text.value, nummer: nummer.value.replace("#", "") };
    ergebnis.replaceChildren(el("p", { class: "leise" }, "Sucht …"));
    try {
      const r = await api("/api/profile/suchen", letzteSuche);
      ergebnis.replaceChildren(r.treffer.length
        ? el("div", {}, r.treffer.map((t) => el("button", { type: "button", class: "zeile", onclick: () => profilZeigen(t.id) },
            el("div", { class: "zeilenkopf" }, el("strong", {}, t.betreiberName ? `${t.betreiberName} (${t.name} ${t.zahl})` : `${t.name} ${t.zahl}`), el("span", { class: "wert leise" }, `#${t.nummer}`)),
            el("div", { class: "leise klein" }, `zuletzt abgeglichen ${vorWann(t.letzterAbgleich)}`))),
          r.mehr ? el("p", { class: "leise klein" }, "Mehr als 20 Treffer - bitte genauer suchen.") : null)
        : el("p", { class: "leise" }, "Kein Profil gefunden."));
    } catch (f) { if (!(f instanceof ApiFehler && f.status === 401)) ergebnis.replaceChildren(meldung(f.message)); }
  };
  form.addEventListener("submit", (ev) => { ev.preventDefault(); void suchen(); });
  // Stufe 3 (ADR 0103): die Rueckfragenummer aus dem Elternbereich. Gebremst, jede Suche im Protokoll.
  const rf = el("input", { id: "suche-rueckfrage", inputmode: "numeric", placeholder: "482 917 305", autocomplete: "off", maxlength: 13 });
  const rfErgebnis = el("div");
  const rfForm = el("form", { role: "search" }, el("div", {}, el("label", { for: "suche-rueckfrage" }, "Rückfragenummer (von den Eltern)"), rf),
    el("div", { class: "knopfreihe" }, el("button", { type: "submit" }, "Nummer suchen")));
  rfForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    rfErgebnis.replaceChildren(el("p", { class: "leise" }, "Sucht …"));
    try {
      const r = await api("/api/profile/rueckfrage", { nummer: rf.value });
      rfErgebnis.replaceChildren(r.treffer.length
        ? el("div", {}, r.treffer.map((t) => el("button", { type: "button", class: "zeile", onclick: () => profilZeigen(t.id) },
            el("div", { class: "zeilenkopf" }, el("strong", {}, t.betreiberName ? `${t.betreiberName} (${t.name} ${t.zahl})` : `${t.name} ${t.zahl}`), el("span", { class: "wert leise" }, `#${t.nummer}`)),
            el("div", { class: "leise klein" }, `zuletzt abgeglichen ${vorWann(t.letzterAbgleich)}`))))
        : el("p", { class: "leise" }, "Kein Profil mit dieser Nummer. Vielleicht noch nicht abgeglichen, oder die Eltern haben eine neue."));
    } catch (f) { if (!(f instanceof ApiFehler && f.status === 401)) rfErgebnis.replaceChildren(meldung(f.message)); }
  });
  seite("Profile", karte(null, el("p", { class: "leise klein" }, "Nur Profile mit Weiterspielen sind hier. Jede geöffnete Profilansicht steht im Protokoll."), form), ergebnis,
    karte(null, rfForm, el("p", { class: "leise klein" }, "Höchstens 10 Suchen in 10 Minuten. Jede Suche steht im Protokoll, die Nummer selbst nicht."), rfErgebnis));
  if (letzteSuche.text || letzteSuche.nummer) void suchen(); else text.focus();
}

async function profilZeigen(id) {
  zustand.abschnitt = "profile";
  await laden("Profil", async () => {
    const nav = zustand.nav;
    // Markt (ADR 0101): ohne eingerichtete Moderation (503) fehlt die Karte, der Rest bleibt.
    const [p, mk] = await Promise.all([api("/api/profil", { id }),
      api("/api/markt/erbauer", { id }).catch((f) => { if (f instanceof ApiFehler && f.status === 401) throw f; return null; })]);
    if (nav !== zustand.nav) return;
    const b = p.betreiber, neu = () => profilZeigen(id);
    const zurueck = el("button", { type: "button", onclick: () => profileZeigen() }, "← Zur Suche");
    const pk = p.punkte;
    /** Jeder Eingriff an diesem Profil: mit der Nummer des Standes, den diese Seite zeigt. */
    const eingriff = (art, eingabe, grund, einmal) => api("/api/aktion", { art, ziel: id, eingabe, grund, einmal, stand_nr: b.standNr });
    const fertig = (r, text) => { if (r) { rueckgaengigAnbieten(r.protokoll, text, neu); void neu(); } };
    const angekommen = b.standNr === 0 ? null : b.zugestelltNr !== null && b.zugestelltNr >= b.standNr
      ? marke("auf dem Gerät angekommen", "gruen")
      : marke("noch nicht auf dem Gerät", "gelb");
    seite(b.name ? b.name : `${p.name} ${p.zahl}`,
      el("p", { class: "leise" }, b.name ? `gewürfelt: ${p.name} ${p.zahl} · ` : "", `#${p.nummer} · zuletzt abgeglichen ${zeit(p.letzterAbgleich)}${p.bildcode ? " · mit Bildcode" : ""}`,
        p.rueckfrage ? ` · Rückfragenummer ${p.rueckfrage}` : "",
        p.inListe ? null : " · ", p.inListe ? null : marke("erscheint nicht in der Bestenliste")),
      angekommen ? el("p", {}, angekommen, el("span", { class: "leise klein" },
        b.zugestelltZeit ? ` Eingriffe Stand ${b.standNr}, Gerät hat ${b.zugestelltNr} (bestätigt ${zeit(b.zugestelltZeit)}).` : ` Eingriffe Stand ${b.standNr}. Kommt mit dem nächsten Abgleich.`)) : null,
      karte("Punkte", pk
        ? el("table", { class: "tabelle" }, el("tbody", {},
            el("tr", {}, el("td", {}, "Medaillen"), el("td", { class: "r" }, zahl(pk.raenge))),
            el("tr", {}, el("td", {}, "Meilensteine"), el("td", { class: "r" }, zahl(pk.meilensteine))),
            el("tr", {}, el("td", {}, "Geschaffte Läufe"), el("td", { class: "r" }, zahl(pk.abschluesse))),
            el("tr", {}, el("td", {}, "Bonus"), el("td", { class: "r" }, zahl(pk.bonus))),
            pk.betreiber ? el("tr", {}, el("td", {}, "Vom Betreiber"), el("td", { class: "r" }, `${pk.betreiber > 0 ? "+" : "−"} ${zahl(Math.abs(pk.betreiber))}`)) : null,
            el("tr", {}, el("td", {}, "Im Fanshop ausgegeben"), el("td", { class: "r" }, `− ${zahl(pk.ausgegeben)}`)),
            el("tr", {}, el("td", {}, el("strong", {}, "Kontostand")), el("td", { class: "r" }, el("strong", {}, zahl(pk.kontostand))))))
        : el("p", { class: "leise" }, "Kein Fanshop-Stand."),
        el("div", { class: "knopfreihe" }, knopf("Punkte ändern", async () => fertig(await punkteDialog(p, eingriff), "Punkte geändert.")))),
      karte("Name",
        el("p", {}, b.name ? [el("strong", {}, b.name), el("span", { class: "leise" }, ` statt ${p.name} ${p.zahl}`)] : el("span", {}, `${p.name} ${p.zahl} (gewürfelt)`)),
        el("p", { class: "leise klein" }, "Der Name gilt in Bestenliste, Markt und Treff und auf dem Gerät."),
        el("div", { class: "knopfreihe" },
          knopf("Umbenennen", async () => fertig(await nameDialog(p, eingriff), "Umbenannt.")),
          b.name ? knopf("Gewürfelten Namen zurück", async () => fertig(await eingriffDialog({
            titel: "Gewürfelten Namen zurück", vorschau: () => [["Name", b.name, `${p.name} ${p.zahl}`]],
            absenden: (grund, einmal) => eingriff("name-frei", {}, grund, einmal) }), "Name zurückgesetzt.")) : null)),
      karte("Level", el("p", { class: "leise klein" }, "So, wie es auf dem Gerät gilt. „gesetzt“: vom Betreiber; was danach besser gespielt wird, zählt wieder. Gesetzte Werte kommen nie in die Bestenliste."),
        el("div", { class: "breite-tabelle" }, el("table", { class: "tabelle" },
          el("thead", {}, el("tr", {}, el("th", {}, "Level (zum Ändern antippen)"), el("th", {}, "Allein"), el("th", {}, "Zu zweit"))),
          el("tbody", {}, p.level.map((l) => el("tr", {},
            // Der Name ist der Knopf: eine Spalte weniger, damit die Tabelle auch auf dem Handy passt.
            el("td", {}, el("button", { type: "button", class: "verweis", "aria-label": `${l.titel} ändern`,
              onclick: async () => fertig(await levelDialog(p, l, eingriff), "Level geändert.") }, l.titel), l.frei ? [" ", marke("frei", "gruen")] : null),
            el("td", {}, l.art === "koop" ? "" : [laufZelle(l.allein), l.alleinGesetzt ? [" ", marke("gesetzt", "gelb")] : null]),
            el("td", {}, laufZelle(l.zusammen), l.zusammenGesetzt ? [" ", marke("gesetzt", "gelb")] : null)))))),
        el("div", { class: "knopfreihe" }, b.frei.levelmaker
          ? knopf("Levelmaker-Freischaltung entfernen", async () => fertig(await eingriffDialog({ titel: "Levelmaker", vorschau: () => [["Levelmaker", "frei (Betreiber)", "wie gespielt"]],
              absenden: (grund, einmal) => eingriff("frei-weg", { art: "levelmaker" }, grund, einmal) }), "Freischaltung entfernt."))
          : knopf("Levelmaker freischalten", async () => fertig(await eingriffDialog({ titel: "Levelmaker freischalten", vorschau: () => [["Levelmaker", "wie gespielt", "frei"]],
              absenden: (grund, einmal) => eingriff("frei", { art: "levelmaker" }, grund, einmal) }), "Levelmaker frei.")))),
      karte("Eingriffe an diesem Profil", b.aenderungen.length
        ? el("ul", { class: "liste" }, b.aenderungen.map((a) => el("li", {}, el("div", { class: "zeilenkopf" },
            el("span", {}, aenderungText(a, p.level)), a.protokoll ? knopf("Rückgängig", () => zuruecknehmenDialog(a.protokoll, neu)) : null),
            el("div", { class: "leise klein" }, `${zeit(a.zeit)}${a.protokoll ? ` · Protokoll #${a.protokoll}` : ""}`))))
        : el("p", { class: "leise" }, "Keine.")),
      mk ? karte("Markt",
        el("p", {}, mk.gesperrt ? marke(`gesperrt seit ${zeit(mk.seit)}`, "rot") : marke("nicht gesperrt", "gruen"),
          el("span", { class: "leise klein" }, ` · ${zahl(mk.level)} Level eingereicht, ${zahl(mk.sichtbar)} sichtbar${mk.gesperrt ? " (ohne Sperre)" : ""}, ${zahl(mk.entfernt)} entfernt`)),
        el("p", { class: "leise klein" }, "Gesperrt: keine neuen Level, keine Stimmen, keine Meldungen; seine Level sind nicht zu sehen. Spielen geht weiter, das Kind sieht keinen Hinweis."),
        mk.verlauf.length ? marktVerlauf(mk.verlauf, neu) : null,
        el("div", { class: "knopfreihe" }, knopf(mk.gesperrt ? "Erbauer entsperren" : "Für den Markt sperren", async () => {
          const r = await sperrDialog({ ...mk, id }, b.name ? b.name : `${p.name} ${p.zahl}`);
          if (r) { rueckgaengigAnbieten(r.protokoll, mk.gesperrt ? "Entsperrt." : "Gesperrt.", neu); void neu(); }
        }, { klasse: mk.gesperrt ? "" : "gefahr" }))) : null,
      karte("Fanshop", p.fanshop
        ? el("div", {}, el("h3", {}, "Getragen"), p.fanshop.getragen.length ? el("p", {}, p.fanshop.getragen.map((g) => g.name).join(", ")) : el("p", { class: "leise" }, "Grundausstattung"),
            el("h3", {}, `Besitz (${p.fanshop.besitz.length})`),
            p.fanshop.besitz.length ? el("ul", { class: "liste" }, p.fanshop.besitz.map((x) => el("li", {}, el("div", { class: "zeilenkopf" }, el("span", {}, x.name), el("span", { class: "wert leise" }, `${zahl(x.preis)} P`)))))
              : el("p", { class: "leise" }, "Noch nichts gekauft."))
        : el("p", { class: "leise" }, "Kein Fanshop-Stand.")),
      el("p", { class: "leise klein" }, `Gespeicherte Teile: ${p.teile.join(", ") || "keine"}. Jeder Eingriff steht mit Grund im Protokoll; das Kind sieht keinen Hinweis.`),
      zurueck);
  });
}
const laufZelle = (x) => (x ? el("span", {}, medaille(x.rang), el("span", { class: "leise klein" }, ` · ${x.baelle} B · ${sekunden(x.zeit)}`)) : el("span", { class: "leise" }, "–"));

const FREI_TEXT = { saison: "Level frei", zusammen: "Level zu zweit frei", levelmaker: "Levelmaker frei" };
function aenderungText(a, level = []) {
  const i = a.inhalt ?? {};
  const titel = (n) => level.find((l) => l.name === n)?.titel ?? n;
  if (a.art === "punkte") return `${i.wert > 0 ? "+" : "−"}${zahl(Math.abs(i.wert))} Punkte`;
  if (a.art === "name") return `Name „${i.text}“`;
  if (a.art === "level") return `${titel(i.level)} ${i.teil === "zusammen" ? "zu zweit" : "allein"}: ${wertText(i.wert)}`;
  if (a.art === "frei") return `${FREI_TEXT[i.art] ?? i.art}${i.level ? `: ${titel(i.level)}` : ""}`;
  return a.art;
}

function punkteDialog(p, eingriff) {
  const wert = el("input", { id: "punkte-wert", type: "number", inputmode: "numeric", step: 1, min: -10000, max: 10000, placeholder: "etwa 50 oder -20" });
  const vor = p.punkte?.kontostand ?? 0, roh = p.punkte?.roh ?? 0;
  return eingriffDialog({
    titel: "Punkte ändern", text: "Eine Gutschrift (oder ein Abzug) kommt zum Kontostand dazu. Gekauftes bleibt; der Kontostand fällt nie unter 0.",
    felder: [el("div", {}, el("label", { for: "punkte-wert" }, "Punkte (+ oder −, höchstens 10.000)"), wert)],
    vorschau: () => {
      const n = Number(wert.value);
      if (!Number.isInteger(n) || n === 0 || Math.abs(n) > 10000) return null;
      // Wie kontostand() in src/logik/fanshop.ts: erst alles zusammen, dann nie unter 0.
      return [["Vom Betreiber", zahl(p.betreiber.punkte), zahl(p.betreiber.punkte + n)], ["Kontostand", zahl(vor), zahl(Math.max(0, roh + p.betreiber.punkte + n))]];
    },
    absenden: (grund, einmal) => eingriff("punkte", { wert: Number(wert.value) }, grund, einmal),
  });
}

/** Wie src/logik/betreiber.ts (betreiberNameGilt): Der Server prueft dasselbe noch einmal. */
const NAME_REGEL = /^[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF0-9](?:[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF0-9.'\u2019-]| (?! ))*$/;
const nameGilt = (t) => { const n = [...t].length; return n >= 2 && n <= 24 && NAME_REGEL.test(t) && !t.endsWith(" "); };

function nameDialog(p, eingriff) {
  const name = el("input", { id: "name-neu", maxlength: 24, autocomplete: "off", spellcheck: "false", placeholder: "etwa: Sturmwolf", value: p.betreiber.name ?? "" });
  return eingriffDialog({
    titel: "Umbenennen", felder: [el("div", {}, el("label", { for: "name-neu" }, "Neuer Name (2–24 Zeichen)"), name)],
    hinweis: "Keine echten Vor- oder Nachnamen: Der Name ist in Bestenliste, Markt und Treff für alle sichtbar. Nur Fantasienamen wie „Sturmwolf“.",
    vorschau: () => {
      const t = name.value.normalize("NFC").trim().replace(/\s+/g, " ");
      return nameGilt(t) && t !== p.betreiber.name ? [["Name", p.betreiber.name ?? `${p.name} ${p.zahl}`, t]] : null;
    },
    absenden: (grund, einmal) => eingriff("name", { text: name.value }, grund, einmal),
  });
}

function levelDialog(p, l, eingriff) {
  const koop = l.art === "koop";
  const teil = el("select", { id: "level-teil" }, koop ? [] : el("option", { value: "erfolge" }, "Allein"), el("option", { value: "zusammen" }, "Zu zweit"));
  const was = el("select", { id: "level-was" },
    el("option", { value: "setzen" }, "Wert setzen"), el("option", { value: "zurueck" }, "Gesetzten Wert entfernen (gespielt gilt)"),
    el("option", { value: "frei" }, l.frei ? "Freischaltung entfernen" : "Freischalten (ohne Wert)"));
  const rang = el("select", { id: "level-rang" }, RANG_WAHL.map(([v, t]) => el("option", { value: v }, t)));
  const baelle = el("input", { id: "level-baelle", type: "number", min: 0, max: 999, step: 1, inputmode: "numeric" });
  const sek = el("input", { id: "level-zeit", type: "number", min: 0.1, max: 36000, step: 0.1, inputmode: "decimal" });
  const werte = el("div", { class: "drei" }, el("div", {}, el("label", { for: "level-rang" }, "Medaille"), rang),
    el("div", {}, el("label", { for: "level-baelle" }, "Bälle"), baelle), el("div", {}, el("label", { for: "level-zeit" }, "Bestzeit (s)"), sek));
  const jetzt = () => (teil.value === "zusammen" ? l.zusammen : l.allein);
  const gesetzt = () => (teil.value === "zusammen" ? l.zusammenGesetzt : l.alleinGesetzt);
  const gespielt = () => (teil.value === "zusammen" ? l.zusammenGespielt : l.alleinGespielt);
  const vorbelegen = () => { const w = jetzt(); rang.value = w?.rang ?? ""; baelle.value = w ? String(w.baelle) : ""; sek.value = w ? String(w.zeit) : ""; };
  teil.addEventListener("change", vorbelegen);
  vorbelegen();
  const neuWert = () => {
    if (!rang.value) return null;
    const b = Number(baelle.value), z = Number(sek.value);
    return Number.isInteger(b) && b >= 0 && b <= 999 && z > 0 && z <= 36000 ? { rang: rang.value, baelle: b, zeit: z } : undefined;
  };
  return eingriffDialog({
    titel: l.titel, text: "Gesetzte Werte liegen über dem Gespielten. Spielt das Kind danach besser, zählt das wieder. In die Bestenliste kommt davon nichts.",
    felder: [el("div", {}, el("label", { for: "level-teil" }, "Teil"), teil), el("div", {}, el("label", { for: "level-was" }, "Was"), was), werte],
    vorschau: () => {
      werte.hidden = was.value !== "setzen";
      if (was.value === "setzen") {
        const w = neuWert();
        if (w === undefined || JSON.stringify(w) === JSON.stringify(jetzt())) return null;
        return [[`${teil.value === "zusammen" ? "Zu zweit" : "Allein"}`, wertText(jetzt()), wertText(w)]];
      }
      if (was.value === "zurueck") return gesetzt() ? [["Wert", wertText(jetzt()), `${wertText(gespielt())} (gespielt)`]] : null;
      return [["Freischaltung", l.frei ? "frei" : "wie gespielt", l.frei ? "wie gespielt" : "frei"]];
    },
    absenden: (grund, einmal) => {
      if (was.value === "setzen") return eingriff("level", { teil: teil.value, level: l.name, wert: neuWert() }, grund, einmal);
      if (was.value === "zurueck") return eingriff("level-zurueck", { teil: teil.value, level: l.name }, grund, einmal);
      return eingriff(l.frei ? "frei-weg" : "frei", { art: koop ? "zusammen" : "saison", level: l.name }, grund, einmal);
    },
  });
}

// --- BESTENLISTE --------------------------------------------------------------------

let listeWahl = { level: "", kategorie: "allein" };

async function bestenlisteZeigen() {
  await laden("Bestenliste", async () => {
    const st = await api("/api/statistik");
    const level = [...new Map(st.level.map((l) => [l.name, l])).values()];
    if (!listeWahl.level) listeWahl.level = level[0]?.name ?? "";
    const wahl = el("select", { id: "liste-level", onchange: () => { listeWahl.level = wahl.value; void neu(); } },
      level.map((l) => el("option", { value: l.name, selected: l.name === listeWahl.level }, l.titel)));
    const umschalter = el("div", { class: "umschalter", role: "group", "aria-label": "Kategorie" },
      ["allein", "zuzweit"].map((k) => el("button", { type: "button", "data-k": k, "aria-pressed": String(listeWahl.kategorie === k),
        onclick: () => { listeWahl.kategorie = k; void neu(); } }, k === "allein" ? "Allein" : "Zu zweit")));
    const liste = el("div");
    const neu = async () => {
      for (const b of umschalter.children) b.setAttribute("aria-pressed", String(b.dataset.k === listeWahl.kategorie));
      liste.replaceChildren(el("p", { class: "leise" }, "Lädt …"));
      try {
        const r = await api("/api/bestenliste", listeWahl);
        liste.replaceChildren(r.eintraege.length ? el("ol", { class: "liste" }, r.eintraege.map((e) => el("li", {},
          el("div", { class: "zeilenkopf" }, el("strong", {}, `${e.name} `, el("span", { class: "leise" }, `#${e.nummer}`)), el("span", { class: "wert" }, e.rang ? medaille(e.rang) : "–")),
          el("div", { class: "leise klein" }, `${e.baelle ?? "–"} Bälle · ${e.zeitMs === null ? "–" : sekunden(e.zeitMs / 1000)} · ${tag(e.eingereicht)}`,
            e.spielerNr ? ` · Wolf ${e.spielerNr}` : "", e.gast ? " · mit Gast" : ""),
          el("div", {}, statusMarke(e.status), e.vorlaeufig ? [" ", marke("vorläufig", "gelb")] : null, e.alteFassung ? [" ", marke("alte Levelfassung")] : null,
            e.korrigiert ? [" ", marke("korrigiert", "gelb")] : null,
            e.grund ? el("span", { class: "leise klein" }, ` ${e.grund}`) : null),
          e.korrektur ? el("div", { class: "leise klein" }, `Korrektur: ${e.korrektur.grund}`) : null,
          korrekturKnoepfe(e, neu)))) : el("p", { class: "leise" }, "Noch keine Einträge."));
      } catch (f) { if (!(f instanceof ApiFehler && f.status === 401)) liste.replaceChildren(meldung(f.message)); }
    };
    seite("Bestenliste", karte(null, el("label", { for: "liste-level" }, "Level"), wahl, umschalter,
      el("p", { class: "leise klein" }, "Alle Läufe mit Status, auch abgelehnte. Korrekturen brauchen einen Grund, lassen sich zurücknehmen und erscheinen öffentlich ohne Hinweis. Einträge erfinden geht nicht.")), liste);
    await neu();
  });
}
const STATUS = { eingetragen: ["eingetragen", "gruen"], wartet: ["wartet", "gelb"], pruefen: ["wird geprüft", "gelb"], ueberholt: ["überholt", ""], abgelehnt: ["abgelehnt", "rot"],
                 ungueltig: ["ungültig (Betreiber)", "rot"], geloescht: ["gelöscht (Betreiber)", "rot"] };

/** Ungueltig, loeschen, Werte aendern - und zuruecknehmen, was zuletzt korrigiert wurde. */
function korrekturKnoepfe(e, neu) {
  const aktion = (art, eingabe, grund, einmal) => api("/api/aktion", { art, ziel: String(e.nr), eingabe, grund, einmal });
  const fertig = (r, text) => { if (r) { rueckgaengigAnbieten(r.protokoll, text, neu); void neu(); } };
  const kopf = `${e.name} #${e.nummer}`;
  const werte = `${e.rang ? RANGNAME[e.rang] : "–"} · ${e.baelle ?? "–"} B · ${e.zeitMs === null ? "–" : sekunden(e.zeitMs / 1000)}`;
  const knoepfe = [];
  if (["wartet", "pruefen", "eingetragen", "ueberholt"].includes(e.status))
    knoepfe.push(knopf("Ungültig", async () => fertig(await eingriffDialog({ titel: "Eintrag ungültig", text: kopf,
      vorschau: () => [["Status", STATUS[e.status]?.[0] ?? e.status, "ungültig"], ["Werte", werte, werte]], knopfText: "Ungültig machen", gefahr: true,
      absenden: (grund, einmal) => aktion("lauf-ungueltig", {}, grund, einmal) }), "Eintrag ungültig.")));
  if (e.status !== "geloescht")
    knoepfe.push(knopf("Löschen", async () => fertig(await eingriffDialog({ titel: "Eintrag löschen", text: `${kopf}. Gelöscht heißt: nicht mehr gezeigt. Der Originalwert bleibt 400 Tage, zum Zurücknehmen.`,
      vorschau: () => [["Status", STATUS[e.status]?.[0] ?? e.status, "gelöscht"]], knopfText: "Löschen", gefahr: true,
      absenden: (grund, einmal) => aktion("lauf-loeschen", {}, grund, einmal) }), "Eintrag gelöscht.")));
  if (e.status === "eingetragen") knoepfe.push(knopf("Werte ändern", async () => fertig(await laufWerteDialog(e, kopf, werte, aktion), "Werte geändert.")));
  if (e.korrektur?.protokoll) knoepfe.push(knopf("Korrektur zurücknehmen", () => zuruecknehmenDialog(e.korrektur.protokoll, neu)));
  return knoepfe.length ? el("div", { class: "knopfreihe klein-knoepfe" }, knoepfe) : null;
}

function laufWerteDialog(e, kopf, werte, aktion) {
  const rang = el("select", { id: "lauf-rang" }, RANG_WAHL.slice(1).map(([v, t]) => el("option", { value: v, selected: v === e.rang }, t)));
  const baelle = el("input", { id: "lauf-baelle", type: "number", min: 0, max: 999, step: 1, value: e.baelle ?? "" });
  const sek = el("input", { id: "lauf-zeit", type: "number", min: 0.01, step: 0.01, value: e.zeitMs === null ? "" : e.zeitMs / 1000 });
  const neuWerte = () => {
    const b = Number(baelle.value), ms = Math.round(Number(sek.value) * 1000);
    return Number.isInteger(b) && b >= 0 && b <= 999 && ms >= 1 && ms <= 36_000_000 ? { rang: rang.value, baelle: b, zeitMs: ms } : null;
  };
  return eingriffDialog({
    titel: "Werte ändern", text: `${kopf}. Der Originalwert bleibt erhalten und lässt sich wiederherstellen.`,
    felder: [el("div", { class: "drei" }, el("div", {}, el("label", { for: "lauf-rang" }, "Medaille"), rang),
      el("div", {}, el("label", { for: "lauf-baelle" }, "Bälle"), baelle), el("div", {}, el("label", { for: "lauf-zeit" }, "Zeit (s)"), sek))],
    vorschau: () => { const w = neuWerte(); return w ? [["Werte", werte, `${RANGNAME[w.rang]} · ${w.baelle} B · ${sekunden(w.zeitMs / 1000)}`]] : null; },
    absenden: (grund, einmal) => aktion("lauf-aendern", neuWerte(), grund, einmal),
  });
}
const statusMarke = (s) => marke(...(STATUS[s] ?? [s, ""]));

// --- FEHLERBERICHTE -----------------------------------------------------------------

async function fehlerZeigen() {
  await laden("Fehlerberichte", async () => {
    const r = await api("/api/fehler");
    seite("Fehlerberichte",
      el("p", { class: "leise klein" }, `${zahl(r.zaehlung.eintraege)} Einträge, ${zahl(r.zaehlung.meldungen)} Meldungen. Ohne Profil und ohne IP; gelöscht 90 Tage nach dem letzten Auftreten.`),
      r.liste.length ? el("div", {}, r.liste.map((f) => el("button", { type: "button", class: "zeile", onclick: () => fehlerEintragZeigen(f.kennung) },
        el("div", { class: "zeilenkopf" }, el("span", { class: "code" }, f.text || "(ohne Text)"), el("span", { class: "wert" }, `${zahl(f.anzahl)}×`)),
        el("div", { class: "leise klein" }, f.neu ? [marke("neu", "rot"), " "] : null, `${f.stelle || "ohne Stelle"} · Stand ${f.stand || "?"} · zuletzt ${vorWann(f.letztes)}`))))
        : karte(null, el("p", { class: "leise" }, "Keine Fehlerberichte.")));
  });
}

async function fehlerEintragZeigen(kennung) {
  zustand.abschnitt = "fehler";
  await laden("Fehlerbericht", async () => {
    const f = await api("/api/fehler/eintrag", { kennung });
    const paare = (o) => Object.entries(o ?? {}).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}: ${n}`).join(", ") || "–";
    const feld = (name, wert) => (wert === undefined || wert === null || wert === "" ? null : el("tr", {}, el("th", {}, name), el("td", { class: "code" }, typeof wert === "object" ? JSON.stringify(wert) : String(wert))));
    seite("Fehlerbericht",
      karte(null, el("p", { class: "code" }, f.text || "(ohne Text)"),
        el("p", { class: "leise klein" }, `${zahl(f.anzahl)}× · zuerst ${zeit(f.erstes)} · zuletzt ${zeit(f.letztes)}`)),
      karte("Umstände", el("table", { class: "tabelle" }, el("tbody", {},
        feld("Stelle", f.stelle), feld("Stand", f.stand), feld("Bau", f.bau), feld("Art", f.art), feld("Szene", f.szene), feld("Zustand", f.zustand),
        feld("Level", f.level), feld("Modus", f.modus), feld("Speicher", f.speicher), feld("Textur", f.textur), feld("WebView", f.webview),
        feld("Browser", paare(f.browser)), feld("Zeichner", paare(f.zeichner))))),
      f.aufgeloest?.length ? karte("Im Quelltext", el("ol", { class: "stapel" }, f.aufgeloest.map((a) => el("li", {},
        el("div", { class: "code leise" }, a.von),
        a.fehler ? el("div", { class: "leise klein" }, a.fehler)
          : [el("div", { class: "code" }, `${a.quelle}:${a.zeile}:${a.spalte}${a.funktion ? `  in ${a.funktion}` : ""}`), a.auszug ? el("div", { class: "code leise" }, a.auszug) : null]))))
        : f.quellkarten === false ? el("p", { class: "leise klein" }, "Ohne Quellkarten (LEITSTAND_QUELLKARTEN nicht gesetzt).") : null,
      f.stapel.length ? karte("Stapel", el("ol", { class: "stapel code" }, f.stapel.map((z) => el("li", {}, String(z))))) : null,
      el("button", { type: "button", onclick: () => { void fehlerZeigen(); } }, "← Alle Fehlerberichte"));
  });
}

// --- MEHR: PROTOKOLL, PASSKEYS, ABMELDEN ----------------------------------------------

/** Die festen Gruende aus dem Protokoll (server/leitstand/gemeinsam.mjs, GRUENDE). */
const GRUND = {
  "unbekannt": "Passkey unbekannt", "gesperrt": "Passkey gesperrt", "art": "falsche Art", "herkunft": "fremde Herkunft", "rp-id": "falsche rpID",
  "benutzerpruefung": "ohne Benutzerprüfung", "anwesenheit": "ohne Anwesenheit", "signatur": "Signatur ungültig", "zaehler": "Zähler rückwärts",
  "algorithmus": "Algorithmus nicht erlaubt", "format": "Antwort unvollständig", "ungueltig": "ungültig",
};

const AKTION = {
  "anmeldung": "Angemeldet", "abmeldung": "Abgemeldet", "anmeldung-fehlgeschlagen": "Anmeldung fehlgeschlagen",
  "anmeldung-gebremst": "Anmeldung gebremst", "anmeldung-gesperrt": "Anmeldung gesperrt", "bestaetigt": "Mit Passkey bestätigt", "bestaetigung-fehlgeschlagen": "Bestätigung fehlgeschlagen",
  "passkey-angelegt": "Passkey angelegt", "passkey-gesperrt": "Passkey gesperrt", "passkey-anlegen-fehlgeschlagen": "Passkey anlegen fehlgeschlagen",
  "einrichtungscode-erzeugt": "Einrichtungscode erzeugt", "einrichtungscode-falsch": "Falscher Einrichtungscode", "einrichten-gesperrt": "Einrichten gesperrt",
  "einrichten-ruht": "Einrichten ruht für einen Anschluss", "entsperrt": "Entsperrt (Kommandozeile)",
  "ueberall-abgemeldet": "Überall abgemeldet", "notfall-alles-gesperrt": "Notfall: alles gesperrt", "profil-angesehen": "Profil angesehen",
  "eingriff-punkte": "Punkte geändert", "eingriff-name": "Umbenannt", "eingriff-name-frei": "Gewürfelter Name zurück", "eingriff-level": "Level gesetzt",
  "eingriff-level-zurueck": "Gesetzten Levelwert entfernt", "eingriff-frei": "Freigeschaltet", "eingriff-frei-weg": "Freischaltung entfernt",
  "bestenliste-ungueltig": "Bestenliste: ungültig", "bestenliste-geloescht": "Bestenliste: gelöscht", "bestenliste-geaendert": "Bestenliste: Werte geändert",
  "zurueckgenommen": "Zurückgenommen",
  "markt-freigabe-entziehen": "Markt: Freigabe entzogen", "markt-zurueckholen": "Markt: zurückgeholt", "markt-loeschen": "Markt: endgültig gelöscht",
  "erbauer-sperren": "Markt: Erbauer gesperrt", "erbauer-entsperren": "Markt: Erbauer entsperrt",
};
const UMKEHRBAR = new Set(["eingriff-punkte", "eingriff-name", "eingriff-name-frei", "eingriff-level", "eingriff-level-zurueck", "eingriff-frei",
  "eingriff-frei-weg", "bestenliste-ungueltig", "bestenliste-geloescht", "bestenliste-geaendert", "zurueckgenommen",
  "markt-freigabe-entziehen", "markt-zurueckholen", "erbauer-sperren", "erbauer-entsperren"]);

/** Was ein Eingriff geaendert hat, in einer Zeile. */
function wirkungText(e) {
  const v = e.vorher ?? {}, n = e.nachher ?? {};
  if (!e.nachher) return "";
  // Markt (ADR 0101): ein Level (Status, erledigte Meldungen, geloescht) oder die Sperre eines Erbauers.
  if (e.aktion === "markt-loeschen") return `${v.titel ?? e.levelTitel ?? "Level"}: gelöscht (${MARKT_STATUS[v.status]?.[0] ?? v.status}, ${zahl(v.meldungen ?? 0)} Meldungen, ${zahl(v.stimmen ?? 0)} Stimmen, ${zahl(v.favoriten ?? 0)} Favoriten)`;
  if (n.markt && n.markt.gesperrt !== undefined) return `Markt: ${v.gesperrt ? "gesperrt" : "frei"} → ${n.gesperrt ? "gesperrt" : "frei"}${n.level !== undefined ? ` · ${zahl(n.level)} Level` : ""}`;
  if (n.markt) return `${n.titel ?? e.levelTitel ?? "Level"}: ${MARKT_STATUS[v.status]?.[0] ?? v.status} → ${MARKT_STATUS[n.status]?.[0] ?? n.status}`
    + `${v.meldungen !== n.meldungen ? ` · offene Meldungen ${zahl(v.meldungen)} → ${zahl(n.meldungen)}` : ""}`;
  const zeileText = (z) => `${STATUS[z.status]?.[0] ?? z.status}, ${z.rang ? RANGNAME[["", "bronze", "silber", "gold", "platin"][z.rang]] : "–"} · ${z.baelle ?? "–"} B · ${z.zeit_ms === null ? "–" : sekunden(z.zeit_ms / 1000)}`;
  const lv = e.levelTitel ?? n.level;
  if (e.ziel_art === "lauf" && n.zeilen?.length) return `${lv} (${n.kategorie === "zuzweit" ? "zu zweit" : "allein"}): ${zeileText(v.zeilen?.[0] ?? {})} → ${zeileText(n.zeilen[0])}`;
  if (n.teil) return `${lv} ${n.teil === "zusammen" ? "zu zweit" : "allein"}: ${wertText(v.wert)} → ${wertText(n.wert)}`;
  const teile = [];
  if (n.wert !== undefined && typeof n.wert === "number") teile.push(`${n.wert > 0 ? "+" : "−"}${zahl(Math.abs(n.wert))} Punkte`);
  if (v.name !== n.name) teile.push(`Name: ${v.name ?? "gewürfelt"} → ${n.name ?? "gewürfelt"}`);
  if (n.inhalt?.art) teile.push(`${FREI_TEXT[n.inhalt.art] ?? n.inhalt.art}${n.inhalt.level ? `: ${e.levelTitel ?? n.inhalt.level}` : ""}`);
  if (n.art && !n.inhalt) teile.push(`${FREI_TEXT[n.art] ?? n.art}${n.level ? `: ${lv}` : ""}`);
  if (v.kontostand !== n.kontostand) teile.push(`Kontostand ${zahl(v.kontostand)} → ${zahl(n.kontostand)}`);
  return teile.join(" · ");
}

function protokollListe(eintraege, neu = null) {
  if (!eintraege.length) return el("p", { class: "leise" }, "Noch keine Einträge.");
  return el("ul", { class: "liste" }, eintraege.map((e) => el("li", {},
    el("div", { class: "zeilenkopf" }, el("span", {}, AKTION[e.aktion] ?? e.aktion, e.ergebnis === "abgelehnt" ? [" ", marke("abgelehnt", "rot")] : null,
        e.bezug ? el("span", { class: "leise" }, ` (#${e.bezug})`) : null),
      el("span", { class: "wert leise klein" }, `#${e.nr} · ${zeit(e.zeit)}`)),
    (UMKEHRBAR.has(e.aktion) || e.aktion === "markt-loeschen") && e.nachher ? el("div", { class: "klein" }, wirkungText(e)) : null,
    el("div", { class: "leise klein" },
      e.passkey ? `mit „${e.passkey}“` : "ohne Anmeldung",
      e.ziel_art === "profil" && e.zielName ? ` · ${e.zielName} #${e.zielNummer}` : "",
      e.ziel_art === "markt-level" && e.levelTitel ? ` · Level „${e.levelTitel}“` : "",
      e.ziel_art === "profil-geloescht" ? " · Profil inzwischen gelöscht" : "",
      e.ziel_art === "lauf-geloescht" ? " · Eintrag inzwischen gelöscht" : "",
      e.grund ? ` · ${Object.hasOwn(GRUND, e.grund) ? GRUND[e.grund] : e.grund}` : ""),
    e.zurueckgenommen ? el("div", { class: "leise klein" }, "zurückgenommen") : null,
    neu && UMKEHRBAR.has(e.aktion) && e.nachher && e.ziel && !e.zurueckgenommen ? el("div", { class: "knopfreihe klein-knoepfe" }, knopf("Rückgängig", () => zuruecknehmenDialog(e.nr, neu))) : null)));
}

async function protokollZeigen() {
  await laden("Protokoll", async () => {
    const liste = el("div"), mehr = el("div");
    const holen = async (vor) => {
      const r = await api("/api/protokoll", vor ? { vor } : {});
      liste.append(protokollListe(r.eintraege, () => protokollZeigen()));
      mehr.replaceChildren(r.weiter ? knopf("Ältere laden", () => holen(r.weiter)) : el("p", { class: "leise klein" }, "Ende des Protokolls. Einträge bleiben 400 Tage."));
    };
    seite("Protokoll", karte(null, liste, mehr));
    await holen(null);
  });
}

async function passkeysZeigen() {
  await laden("Passkeys", async () => {
    const r = await api("/api/passkeys");
    const platz = el("div");
    const name = el("input", { id: "neuer-passkey", placeholder: "etwa: Laptop", maxlength: 40, autocomplete: "off" });
    const neu = knopf("Weiteren Passkey anlegen", async () => {
      platz.replaceChildren();
      try {
        const { optionen } = await api("/api/passkey/neu/optionen", { bezeichnung: name.value });
        const antwort = await passkeyErstellen(optionen);
        await api("/api/passkey/neu", { antwort });
        await passkeysZeigen();
      } catch (f) { if (!abgebrochen(f) && !(f instanceof ApiFehler && f.status === 401)) platz.replaceChildren(meldung(f.message)); }
    }, { klasse: "haupt" });
    const aktive = r.passkeys.filter((p) => !p.gesperrt).length;
    seite("Passkeys",
      karte(null, el("ul", { class: "liste" }, r.passkeys.map((p) => el("li", {},
        el("div", { class: "zeilenkopf" }, el("strong", {}, p.bezeichnung, p.dieser ? [" ", marke("diese Sitzung", "gruen")] : null),
          p.gesperrt ? marke("gesperrt", "rot") : (aktive > 1 ? knopf("Sperren", async () => {
            if (!confirm(`Passkey „${p.bezeichnung}“ sperren? Seine Sitzungen enden sofort.`)) return;
            try {
              const x = await api("/api/passkey/sperren", { id: p.id });
              if (x.abgemeldet) { zustand.sitzung = null; zeigen("anmelden", "Dieser Passkey ist gesperrt."); return; }
              await passkeysZeigen();
            } catch (f) { if (!abgebrochen(f) && !(f instanceof ApiFehler && f.status === 401)) platz.replaceChildren(meldung(f.message)); }
          }, { klasse: "gefahr" }) : null)),
        el("div", { class: "leise klein" }, `angelegt ${tag(p.angelegt)} · zuletzt ${p.zuletzt ? zeit(p.zuletzt) : "nie"}${p.gesperrt ? ` · gesperrt ${tag(p.gesperrt)}` : ""}`)))),
        aktive === 1 ? el("p", { class: "leise klein" }, "Den letzten aktiven Passkey kann man hier nicht sperren. Im Notfall auf dem Server: einrichten.mjs sperren --alle.") : null),
      karte("Neuer Passkey", el("label", { for: "neuer-passkey" }, "Name"), name,
        el("p", { class: "leise klein" }, "Anlegen und Sperren verlangt eine frische Bestätigung mit dem Passkey (höchstens 5 Minuten alt)."),
        el("div", { class: "knopfreihe" }, neu), platz));
  });
}

function mehrZeigen() {
  const s = zustand.sitzung;
  const ablauf = s ? `Sitzung endet spätestens ${new Date(s.ablauf.spaetestens).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr, nach 15 Minuten ohne Aktion früher.` : "";
  const platz = el("div");
  seite("Mehr",
    el("div", {}, ["fehler:Fehlerberichte:Alle gemeldeten Fehler des Spiels", "protokoll:Protokoll:Jede Aktion im Leitstand, 400 Tage", "passkeys:Passkeys:Anlegen, sperren"].map((z) => {
      const [id, name, text] = z.split(":");
      return el("button", { type: "button", class: "zeile", onclick: () => { location.hash = `#/${id}`; } }, el("strong", {}, name), el("div", { class: "leise klein" }, text));
    })),
    karte("Sitzung", el("p", { class: "leise klein" }, ablauf),
      el("div", { class: "knopfreihe" },
        knopf("Abmelden", async () => { try { await api("/api/abmelden"); } finally { zustand.sitzung = null; location.hash = ""; zeigen("anmelden", "Abgemeldet."); } }, { klasse: "haupt" }),
        knopf("Überall abmelden", async () => {
          if (!confirm("Alle Sitzungen auf allen Geräten beenden?")) return;
          try { await api("/api/ueberall-abmelden"); zustand.sitzung = null; zeigen("anmelden", "Überall abgemeldet."); }
          catch (f) { platz.replaceChildren(meldung(f.message)); }
        }, { klasse: "gefahr" })), platz),
    el("p", { class: "leise klein" }, "Fehntjer Wölfe · Leitstand Stufe 2 (lesen und eingreifen, Markt-Moderation)"));
}

// --- MARKT: MODERATION (ADR 0101) ----------------------------------------------------------

const MARKT_AUSWAHL = [["gemeldet", "Gemeldet oder ausgeblendet"], ["sichtbar", "Sichtbar im Markt"], ["entfernt", "Entfernt"], ["gesperrt", "Von gesperrten Erbauern"], ["alle", "Alle"]];
const MARKT_REIHE = [["neu", "Neueste zuerst"], ["meldungen", "Meiste Meldungen zuerst"]];
const MARKT_STATUS = { offen: ["sichtbar", "gruen"], ausgeblendet: ["ausgeblendet", "rot"], entfernt: ["entfernt", "gelb"], wartet: ["wartet auf Prüfung", ""],
                       pruefen: ["wird geprüft", ""], abgelehnt: ["abgelehnt", ""] };
/** Wie MELDEGRUND_WORT in src/logik/levelmarkt.ts. */
const MELDEGRUND = { "nicht-schaffbar": "Nicht schaffbar", gemein: "Gemein gebaut", bild: "Unpassendes Bild" };
const marktStatus = (s) => marke(...(MARKT_STATUS[s] ?? [s, ""]));
const marktStatusWort = (s) => MARKT_STATUS[s]?.[0] ?? s;
/** Wie der Dienst vergleicht (markt.mjs): Gross und klein und Leerzeichen zaehlen nicht. */
const vergleichbar = (t) => String(t ?? "").normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("de");
let marktWahl = { auswahl: "gemeldet", reihe: "neu", seite: 0 };

async function marktZeigen() {
  zustand.abschnitt = "markt";
  await laden("Markt", async () => {
    const nav = zustand.nav;
    const r = await api("/api/markt/liste", marktWahl);
    if (nav !== zustand.nav) return;
    const wahl = (id, text, werte, schluessel) => el("div", {}, el("label", { for: id }, text),
      el("select", { id, onchange: (ev) => { marktWahl = { ...marktWahl, [schluessel]: ev.target.value, seite: 0 }; void marktZeigen(); } },
        werte.map(([v, t]) => el("option", { value: v, selected: marktWahl[schluessel] === v }, t))));
    const blaettern = (n) => { marktWahl = { ...marktWahl, seite: marktWahl.seite + n }; void marktZeigen(); };
    seite("Markt",
      karte(null, el("div", { class: "suchfeld" }, wahl("markt-auswahl", "Zeigen", MARKT_AUSWAHL, "auswahl"), wahl("markt-reihe", "Reihenfolge", MARKT_REIHE, "reihe")),
        el("p", { class: "leise klein" }, `${zahl(r.gesamt)} Level. Wer gemeldet hat, zeigt der Leitstand nicht. Jeder Eingriff mit Grund im Protokoll.`)),
      r.eintraege.length
        ? el("div", {}, r.eintraege.map((e) => el("button", { type: "button", class: "zeile", onclick: () => marktLevelZeigen(e.id) },
            el("div", { class: "zeilenkopf" }, el("strong", {}, e.titel), el("span", {}, marktStatus(e.status))),
            el("div", { class: "klein" }, e.meldungen ? marke(`${e.meldungen} ${e.meldungen === 1 ? "Meldung" : "Meldungen"} offen`, "rot") : null,
              e.gesperrt ? [" ", marke("Erbauer gesperrt", "rot")] : null),
            el("div", { class: "leise klein" }, `${e.erbauer.name} #${e.erbauer.nummer}${e.miterbauer ? ` und ${e.miterbauer.name} #${e.miterbauer.nummer}` : ""} · ${tag(e.eingereicht)} · ${e.stimmen ? `⌀ ${zahl(e.schnitt)} (${e.stimmen})` : "keine Stimmen"}`))))
        : el("p", { class: "leise" }, marktWahl.auswahl === "gemeldet" ? "Nichts gemeldet." : "Keine Level."),
      r.seite > 0 || r.mehr ? el("div", { class: "knopfreihe" }, r.seite > 0 ? knopf("← Neuere", () => blaettern(-1)) : null,
        r.mehr ? knopf("Ältere →", () => blaettern(1)) : null) : null);
  });
}

/** Die Skizze eines Levels als SVG: Rechtecke und Punkte, keine Bilder des Spiels. */
const SKIZZE_FARBE = { boden: "#8b6a43", wasser: "#3b82c4", gelaende: "#6f8f3c", steg: "#a9825a", eis: "#a8dcef", wand: "#5b6068" };
const PUNKT_FARBE = { ball: "#ffffff", fuchs: "#e07a1f", keiler: "#5a3b22", pokal: "#e2b43a", ding: "#8a9099", ziel: "#bf0b02", start: "#1f7a3a" };
const PUNKT_WORT = { ball: "Ball", fuchs: "Fuchs", keiler: "Keiler", pokal: "Pokal", ding: "Ding", ziel: "Ziel", start: "Start" };
function skizzeZeichnen(s, titel) {
  const ns = "http://www.w3.org/2000/svg", k = 8, hoehe = s.unten - s.oben;
  const svg = document.createElementNS(ns, "svg");
  const neu = (tag, attr) => { const x = document.createElementNS(ns, tag); for (const [a, v] of Object.entries(attr)) x.setAttribute(a, String(v)); return x; };
  svg.setAttribute("viewBox", `0 ${s.oben} ${s.breite} ${hoehe}`);
  svg.setAttribute("width", String(s.breite * k));
  svg.setAttribute("height", String(hoehe * k));
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `Skizze von ${titel}: ${s.zahlen.baelle} Bälle, ${s.zahlen.gegner} Gegner, ${s.zahlen.pokale} Pokale`);
  svg.setAttribute("class", "skizze-bild");
  svg.append(neu("rect", { x: 0, y: s.oben, width: s.breite, height: hoehe, fill: "#dcecf5" }));
  for (const f of s.flaechen) svg.append(neu("rect", { x: f.x, y: f.y, width: f.b, height: f.h, fill: SKIZZE_FARBE[f.art] ?? "#999" }));
  for (const p of s.punkte) {
    const farbe = PUNKT_FARBE[p.art] ?? "#000";
    const form = p.art === "ziel" ? neu("rect", { x: p.x - 0.2, y: p.y - 1.4, width: 0.4, height: 2.4, fill: farbe })
      : p.art === "ding" ? neu("rect", { x: p.x - 0.5, y: p.y - 0.5, width: 1, height: 1, fill: farbe })
      : neu("circle", { cx: p.x, cy: p.y, r: p.art === "ball" ? 0.4 : 0.55, fill: farbe, stroke: "#18181b", "stroke-width": 0.12 });
    const t = document.createElementNS(ns, "title");
    t.textContent = `${PUNKT_WORT[p.art] ?? p.art} bei ${Math.round(p.x)}`;
    form.append(t);
    svg.append(form);
  }
  return svg;
}
function skizzeLegende() {
  const feld = (farbe, text) => el("span", { class: "legende-eintrag" }, el("span", { class: `legende-farbe l-${farbe}`, "aria-hidden": "true" }), text);
  return el("p", { class: "legende klein leise" }, feld("boden", "Boden"), feld("wasser", "Wasser"), feld("gelaende", "Hügel"), feld("steg", "Steg"),
    feld("ball", "Ball"), feld("fuchs", "Fuchs"), feld("keiler", "Keiler"), feld("pokal", "Pokal"), feld("ziel", "Ziel"));
}

/** Ein Protokolleintrag der Moderation, mit Rueckgaengig, wenn er sich noch zuruecknehmen laesst. */
function marktVerlauf(verlauf, neu) {
  if (!verlauf.length) return el("p", { class: "leise" }, "Noch kein Eingriff.");
  return el("ul", { class: "liste" }, verlauf.map((v) => el("li", {},
    el("div", { class: "zeilenkopf" }, el("span", {}, AKTION[v.aktion] ?? v.aktion, v.bezug ? el("span", { class: "leise" }, ` (#${v.bezug})`) : null),
      v.umkehrbar ? knopf("Rückgängig", () => zuruecknehmenDialog(v.nr, neu)) : null),
    el("div", { class: "klein" }, wirkungText({ ...v, ziel_art: v.nachher?.markt?.gesperrt !== undefined ? "profil" : "markt-level" })),
    el("div", { class: "leise klein" }, `#${v.nr} · ${zeit(v.zeit)}${v.passkey ? ` · mit „${v.passkey}“` : ""} · ${v.grund}`),
    v.zurueckgenommen ? el("div", { class: "leise klein" }, "zurückgenommen") : null)));
}

/** Erbauer sperren oder entsperren: von der Levelansicht und vom Profil aus. */
function sperrDialog(e, name) {
  const an = !e.gesperrt;
  return eingriffDialog({
    titel: an ? "Erbauer sperren" : "Erbauer entsperren",
    text: an ? `${name} kann dann keine Level mehr einreichen, bewerten oder melden, und keins seiner Level ist im Markt zu sehen. Spielen geht weiter.`
      : `${name} darf wieder einreichen, bewerten und melden. Seine Level sind wieder zu sehen, außer denen, die einzeln entfernt oder gelöscht wurden.`,
    vorschau: () => [["Markt", an ? "frei" : "gesperrt", an ? "gesperrt" : "frei"], ["Level im Markt", zahl(an ? e.sichtbar : 0), zahl(an ? 0 : e.sichtbar)]],
    hinweis: an ? "Das Kind bekommt keinen Hinweis. Nur beim Einreichen erscheint: „Gerade kannst du keine Level in den Markt schicken. Bauen und Spielen geht weiter!“" : null,
    knopfText: an ? "Sperren" : "Entsperren", gefahr: an,
    absenden: (grund, einmal) => api("/api/aktion", { art: an ? "erbauer-sperren" : "erbauer-entsperren", ziel: e.id, grund, einmal }),
  });
}

async function marktLevelZeigen(id) {
  zustand.abschnitt = "markt";
  leisteZeichnen();
  await laden("Level im Markt", async () => {
    const nav = zustand.nav;
    const l = await api("/api/markt/level", { id });
    if (nav !== zustand.nav) return;
    const neu = () => marktLevelZeigen(id), e = l.erbauer, mit = l.miterbauer, m = l.meldungen;
    const fertig = (r, text) => { if (r) { rueckgaengigAnbieten(r.protokoll, text, neu); void neu(); } };
    const eingriff = (art, grund, einmal, mehr = {}) => api("/api/aktion", { art, ziel: id, grund, einmal, ...mehr });
    // Zu zweit gebaut (ADR 0102): Ist einer der beiden gesperrt, ist das Level nicht zu sehen.
    const gesperrt = e.gesperrt || !!mit?.gesperrt;
    const imMarkt = l.status === "offen" && !gesperrt;
    const entziehbar = l.status === "offen" || l.status === "ausgeblendet";
    const zurueckholbar = l.status === "ausgeblendet" || l.status === "entfernt" || (l.status === "offen" && m.offen > 0);
    const bestaetigung = el("input", { id: "loeschen-name", autocomplete: "off", spellcheck: "false", placeholder: l.titel });
    seite(l.titel,
      el("p", {}, marktStatus(l.status), gesperrt ? [" ", marke(mit ? "ein Erbauer gesperrt" : "Erbauer gesperrt", "rot")] : null, " ",
        el("span", { class: "leise klein" }, imMarkt ? "im Markt zu sehen" : "nicht im Markt zu sehen")),
      el("p", { class: "leise klein" }, `von ${e.name} #${e.nummer}${mit ? ` und ${mit.name} #${mit.nummer} (zu zweit gebaut)` : ""} · eingereicht ${zeit(l.eingereicht)} · ${l.typ === "zuzweit" ? "zu zweit" : "allein"}, ${l.groesse} Kacheln`,
        l.merkmale.length ? ` · ${l.merkmale.join(", ")}` : ""),
      karte("Skizze", l.skizze ? [el("div", { class: "skizze" }, skizzeZeichnen(l.skizze, l.titel)), skizzeLegende(),
          el("p", { class: "leise klein" }, `${zahl(l.skizze.zahlen.baelle)} Bälle · ${zahl(l.skizze.zahlen.gegner)} Gegner · ${zahl(l.skizze.zahlen.pokale)} Pokale`,
            Object.keys(l.skizze.weitere).length ? ` · außerdem ${Object.entries(l.skizze.weitere).map(([k, n]) => `${k} ${n}`).join(", ")}` : "")]
        : el("p", { class: "leise" }, "Der Bauplan lässt sich nicht zeichnen.")),
      karte("Meldungen",
        el("div", { class: "zahlen" }, zahlKachel(zahl(m.offen), "offen"), ...Object.entries(m.gruende).map(([g, n]) => zahlKachel(zahl(n), MELDEGRUND[g] ?? g))),
        m.liste.length ? el("ul", { class: "liste" }, m.liste.map((x) => el("li", {}, el("div", { class: "zeilenkopf" },
            el("span", {}, MELDEGRUND[x.grund] ?? x.grund), el("span", { class: "wert leise klein" }, zeit(x.zeit))),
            x.erledigt ? el("div", { class: "leise klein" }, `erledigt ${zeit(x.erledigt)}`) : null)))
          : el("p", { class: "leise" }, "Keine Meldungen."),
        el("p", { class: "leise klein" }, `${zahl(m.erledigt)} erledigt. Drei offene Meldungen von verschiedenen Profilen blenden ein Level aus. Wer gemeldet hat, steht nirgends im Leitstand.`)),
      karte("Im Markt", el("table", { class: "tabelle" }, el("tbody", {},
        el("tr", {}, el("td", {}, "Stimmen"), el("td", { class: "r" }, l.stimmen ? `${zahl(l.stimmen)} · ⌀ ${zahl(l.schnitt)} Fußbälle` : "keine")),
        el("tr", {}, el("td", {}, "Favoriten"), el("td", { class: "r" }, zahl(l.favoriten))),
        el("tr", {}, el("td", {}, "Vom Erbauer geschafft"), el("td", { class: "r" }, l.erbauerSchaffte ? [medaille(["", "bronze", "silber", "gold", "platin"][l.erbauerSchaffte.rang]),
          ` · ${l.erbauerSchaffte.baelle} B · ${sekunden(l.erbauerSchaffte.zeitMs / 1000)}`] : "–")),
        el("tr", {}, el("td", {}, "Geprüft"), el("td", { class: "r" }, zeit(l.geprueft))),
        l.grund ? el("tr", {}, el("td", {}, "Grund der Prüfung"), el("td", { class: "r" }, l.grund)) : null))),
      karte("Eingreifen",
        el("div", { class: "knopfreihe" },
          zurueckholbar ? knopf("Zurückholen", async () => fertig(await eingriffDialog({
            titel: "Zurückholen", text: "Das Level ist wieder im Markt zu sehen. Die offenen Meldungen gelten als erledigt.",
            vorschau: () => [["Status", marktStatusWort(l.status), "sichtbar"], ["Offene Meldungen", zahl(m.offen), "0"]],
            hinweis: `Ausgeblendet wird es erst wieder nach drei neuen Meldungen.${gesperrt ? " Ein Erbauer ist gesperrt: Zu sehen ist es erst nach dem Entsperren." : ""}`,
            knopfText: "Zurückholen", absenden: (grund, einmal) => eingriff("markt-zurueckholen", grund, einmal) }), "Zurückgeholt."), { klasse: "haupt" }) : null,
          entziehbar ? knopf("Freigabe entziehen", async () => fertig(await eingriffDialog({
            titel: "Freigabe entziehen", text: "Das Level verschwindet aus dem Markt, auch aus Favoriten. Der Erbauer sieht es nicht mehr unter „Meine“. Nichts wird gelöscht.",
            vorschau: () => [["Status", marktStatusWort(l.status), "entfernt"], ["Im Markt zu sehen", imMarkt ? "ja" : "nein", "nein"]],
            knopfText: "Entziehen", gefahr: true, absenden: (grund, einmal) => eingriff("markt-freigabe-entziehen", grund, einmal) }), "Freigabe entzogen."), { klasse: "gefahr" }) : null,
          knopf(e.gesperrt ? "Erbauer entsperren" : "Erbauer sperren", async () => fertig(await sperrDialog(e, `${e.name} #${e.nummer}`), e.gesperrt ? "Entsperrt." : "Gesperrt."),
            { klasse: e.gesperrt ? "" : "gefahr" }),
          mit ? knopf(mit.gesperrt ? "Zweiten Erbauer entsperren" : "Zweiten Erbauer sperren",
            async () => fertig(await sperrDialog(mit, `${mit.name} #${mit.nummer}`), mit.gesperrt ? "Entsperrt." : "Gesperrt."), { klasse: mit.gesperrt ? "" : "gefahr" }) : null,
          knopf("Endgültig löschen", async () => {
            const r = await eingriffDialog({
              titel: "Endgültig löschen", text: "Bauplan, Stimmen, Favoriten und Meldungen sind danach weg. Im Protokoll bleiben nur Name und Zahlen.",
              felder: [el("div", {}, el("label", { for: "loeschen-name" }, `Zur Bestätigung den Namen eintippen: „${l.titel}“`), bestaetigung)],
              vorschau: () => (vergleichbar(bestaetigung.value) === vergleichbar(l.titel) ? [["Level", l.titel, "gelöscht"], ["Stimmen, Favoriten", `${l.stimmen}, ${l.favoriten}`, "weg"]] : null),
              hinweis: "Das lässt sich nicht zurücknehmen. Wer das Level nur aus dem Markt nehmen will: „Freigabe entziehen“.",
              knopfText: "Endgültig löschen", gefahr: true,
              absenden: (grund, einmal) => eingriff("markt-loeschen", grund, einmal, { eingabe: { bestaetigung: bestaetigung.value } }),
            });
            if (r) { await marktZeigen(); $("inhalt").prepend(meldung(`„${l.titel}“ ist gelöscht.`, "gut")); }
          }, { klasse: "gefahr" })),
        el("p", { class: "leise klein" }, "Jeder Eingriff verlangt einen Grund und steht im Protokoll (400 Tage). Alles außer dem Löschen lässt sich zurücknehmen.")),
      karte("Verlauf an diesem Level", marktVerlauf(l.verlauf, neu)),
      ...[[mit ? "Erbauer (hält es)" : "Erbauer", e], ["Zweiter Erbauer", mit]].filter(([, x]) => x).map(([wer, x]) => karte(`${wer}: ${x.name} #${x.nummer}`,
        el("p", {}, x.gesperrt ? marke(`gesperrt seit ${zeit(x.seit)}`, "rot") : marke("nicht gesperrt", "gruen"),
          el("span", { class: "leise klein" }, ` · ${zahl(x.level)} Level im Markt${mit ? " (auch zu zweit gebaute)" : " eingereicht"}, ${zahl(x.sichtbar)} davon sichtbar${x.gesperrt ? " (ohne Sperre)" : ""}`)),
        marktVerlauf(x.verlauf, neu),
        el("div", { class: "knopfreihe" }, el("button", { type: "button", onclick: () => profilZeigen(x.id) }, "Profil öffnen")))),
      el("button", { type: "button", onclick: () => marktZeigen() }, "← Zur Liste"));
  });
}

// --- STEUERUNG ----------------------------------------------------------------------

const ANZEIGEN = { start: startZeigen, statistik: statistikZeigen, profile: profileZeigen, bestenliste: bestenlisteZeigen, markt: marktZeigen,
                   mehr: mehrZeigen, fehler: fehlerZeigen, protokoll: protokollZeigen, passkeys: passkeysZeigen };
const abschnittAusAnker = () => { const a = location.hash.replace(/^#\/?/, ""); return Object.hasOwn(ANZEIGEN, a) ? a : "start"; };

function zeigen(abschnitt, hinweis) {
  if (!zustand.sitzung || abschnitt === "anmelden") {
    zustand.abschnitt = "anmelden";
    leisteZeichnen();
    void anmeldenZeigen(hinweis).catch((f) => seite("Leitstand", meldung(f.message)));
    return;
  }
  zustand.abschnitt = abschnitt;
  zustand.nav++;
  // "Rueckgaengig" gehoert zu der Ansicht, in der eingegriffen wurde; im Protokoll bleibt es erreichbar.
  clearTimeout(leisteUhr);
  $("hinweis-leiste")?.remove();
  leisteZeichnen();
  void ANZEIGEN[abschnitt]();
}

window.addEventListener("hashchange", () => { if (zustand.sitzung) zeigen(abschnittAusAnker()); });

// Nach 15 Minuten ohne Aktion ist die Sitzung auf dem Server vorbei; die Seite raeumt mit auf.
setInterval(() => {
  if (zustand.sitzung && Date.now() - zustand.ablaufUhr > 15 * 60_000) { zustand.sitzung = null; zeigen("anmelden", "Nach 15 Minuten ohne Aktion abgemeldet."); }
}, 30_000);

zeigen("anmelden");
