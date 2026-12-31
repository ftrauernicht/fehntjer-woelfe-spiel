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
  for (const k of kinder.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k));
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

const zustand = { sitzung: null, abschnitt: "start", ablaufUhr: 0 };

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
  { id: "mehr", name: "Mehr", zeichen: "≡" },
];
const UNTER = { fehler: "mehr", protokoll: "mehr", passkeys: "mehr" };

function leisteZeichnen() {
  const l = $("leiste");
  l.hidden = !zustand.sitzung;
  l.replaceChildren(...ABSCHNITTE.map((a) => el("button", {
    type: "button", "aria-current": (UNTER[zustand.abschnitt] ?? zustand.abschnitt) === a.id ? "page" : null,
    onclick: () => { location.hash = `#/${a.id}`; },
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
  seite(titel, el("p", { class: "leise" }, "Lädt …"));
  try { await tun(); }
  catch (f) {
    if (f instanceof ApiFehler && f.status === 401) return;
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
      karte("Zuletzt im Protokoll", protokollListe(u.letzte),
        el("div", { class: "knopfreihe" }, el("button", { type: "button", onclick: () => { location.hash = "#/protokoll"; } }, "Ganzes Protokoll"))));
  });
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
      el("div", { class: "raster zwei" }, fan("Fanshop: am häufigsten gekauft", s.fanshop.gekauft), fan("Fanshop: am häufigsten getragen", s.fanshop.getragen)));
    zeichnen();
  });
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
            el("div", { class: "zeilenkopf" }, el("strong", {}, `${t.name} ${t.zahl}`), el("span", { class: "wert leise" }, `#${t.nummer}`)),
            el("div", { class: "leise klein" }, `zuletzt abgeglichen ${vorWann(t.letzterAbgleich)}`))),
          r.mehr ? el("p", { class: "leise klein" }, "Mehr als 20 Treffer - bitte genauer suchen.") : null)
        : el("p", { class: "leise" }, "Kein Profil gefunden."));
    } catch (f) { if (!(f instanceof ApiFehler && f.status === 401)) ergebnis.replaceChildren(meldung(f.message)); }
  };
  form.addEventListener("submit", (ev) => { ev.preventDefault(); void suchen(); });
  seite("Profile", karte(null, el("p", { class: "leise klein" }, "Nur Profile mit Weiterspielen sind hier. Jede geöffnete Profilansicht steht im Protokoll."), form), ergebnis);
  if (letzteSuche.text || letzteSuche.nummer) void suchen(); else text.focus();
}

async function profilZeigen(id) {
  zustand.abschnitt = "profile";
  await laden("Profil", async () => {
    const p = await api("/api/profil", { id });
    const zurueck = el("button", { type: "button", onclick: () => profileZeigen() }, "← Zur Suche");
    const pk = p.punkte;
    seite(`${p.name} ${p.zahl}`,
      el("p", { class: "leise" }, `#${p.nummer} · zuletzt abgeglichen ${zeit(p.letzterAbgleich)}${p.bildcode ? " · mit Bildcode" : ""}`,
        p.inListe ? null : " · ", p.inListe ? null : marke("erscheint nicht in der Bestenliste")),
      karte("Punkte", pk
        ? el("table", { class: "tabelle" }, el("tbody", {},
            el("tr", {}, el("td", {}, "Medaillen"), el("td", { class: "r" }, zahl(pk.raenge))),
            el("tr", {}, el("td", {}, "Meilensteine"), el("td", { class: "r" }, zahl(pk.meilensteine))),
            el("tr", {}, el("td", {}, "Geschaffte Läufe"), el("td", { class: "r" }, zahl(pk.abschluesse))),
            el("tr", {}, el("td", {}, "Bonus"), el("td", { class: "r" }, zahl(pk.bonus))),
            el("tr", {}, el("td", {}, "Im Fanshop ausgegeben"), el("td", { class: "r" }, `− ${zahl(pk.ausgegeben)}`)),
            el("tr", {}, el("td", {}, el("strong", {}, "Kontostand")), el("td", { class: "r" }, el("strong", {}, zahl(pk.kontostand))))))
        : el("p", { class: "leise" }, "Kein Fanshop-Stand.")),
      karte("Level", el("table", { class: "tabelle" },
        el("thead", {}, el("tr", {}, el("th", {}, "Level"), el("th", {}, "Allein"), el("th", {}, "Zu zweit"))),
        el("tbody", {}, p.level.map((l) => el("tr", {}, el("td", {}, l.titel),
          el("td", {}, l.art === "koop" ? "" : laufZelle(l.allein)), el("td", {}, laufZelle(l.zusammen))))))),
      karte("Fanshop", p.fanshop
        ? el("div", {}, el("h3", {}, "Getragen"), p.fanshop.getragen.length ? el("p", {}, p.fanshop.getragen.map((g) => g.name).join(", ")) : el("p", { class: "leise" }, "Grundausstattung"),
            el("h3", {}, `Besitz (${p.fanshop.besitz.length})`),
            p.fanshop.besitz.length ? el("ul", { class: "liste" }, p.fanshop.besitz.map((b) => el("li", {}, el("div", { class: "zeilenkopf" }, el("span", {}, b.name), el("span", { class: "wert leise" }, `${zahl(b.preis)} P`)))))
              : el("p", { class: "leise" }, "Noch nichts gekauft."))
        : el("p", { class: "leise" }, "Kein Fanshop-Stand.")),
      el("p", { class: "leise klein" }, `Gespeicherte Teile: ${p.teile.join(", ") || "keine"}. Ändern kommt mit Stufe 2.`),
      zurueck);
  });
}
const laufZelle = (x) => (x ? el("span", {}, medaille(x.rang), el("span", { class: "leise klein" }, ` · ${x.baelle} B · ${sekunden(x.zeit)}`)) : el("span", { class: "leise" }, "–"));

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
            e.grund ? el("span", { class: "leise klein" }, ` ${e.grund}`) : null))))
          : el("p", { class: "leise" }, "Noch keine Einträge."));
      } catch (f) { if (!(f instanceof ApiFehler && f.status === 401)) liste.replaceChildren(meldung(f.message)); }
    };
    seite("Bestenliste", karte(null, el("label", { for: "liste-level" }, "Level"), wahl, umschalter,
      el("p", { class: "leise klein" }, "Alle Läufe mit Status, auch abgelehnte. Korrigieren kommt mit Stufe 2.")), liste);
    await neu();
  });
}
const STATUS = { eingetragen: ["eingetragen", "gruen"], wartet: ["wartet", "gelb"], pruefen: ["wird geprüft", "gelb"], ueberholt: ["überholt", ""], abgelehnt: ["abgelehnt", "rot"] };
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
};

function protokollListe(eintraege) {
  if (!eintraege.length) return el("p", { class: "leise" }, "Noch keine Einträge.");
  return el("ul", { class: "liste" }, eintraege.map((e) => el("li", {},
    el("div", { class: "zeilenkopf" }, el("span", {}, AKTION[e.aktion] ?? e.aktion, e.ergebnis === "abgelehnt" ? [" ", marke("abgelehnt", "rot")] : null),
      el("span", { class: "wert leise klein" }, zeit(e.zeit))),
    el("div", { class: "leise klein" },
      e.passkey ? `mit „${e.passkey}“` : "ohne Anmeldung",
      e.ziel_art === "profil" && e.zielName ? ` · ${e.zielName} #${e.zielNummer}` : "",
      e.ziel_art === "profil-geloescht" ? " · Profil inzwischen gelöscht" : "",
      e.grund ? ` · ${Object.hasOwn(GRUND, e.grund) ? GRUND[e.grund] : e.grund}` : ""))));
}

async function protokollZeigen() {
  await laden("Protokoll", async () => {
    const liste = el("div"), mehr = el("div");
    const holen = async (vor) => {
      const r = await api("/api/protokoll", vor ? { vor } : {});
      liste.append(protokollListe(r.eintraege));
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
    el("p", { class: "leise klein" }, "Fehntjer Wölfe · Leitstand Stufe 1 (nur lesen)"));
}

// --- STEUERUNG ----------------------------------------------------------------------

const ANZEIGEN = { start: startZeigen, statistik: statistikZeigen, profile: profileZeigen, bestenliste: bestenlisteZeigen,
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
  leisteZeichnen();
  void ANZEIGEN[abschnitt]();
}

window.addEventListener("hashchange", () => { if (zustand.sitzung) zeigen(abschnittAusAnker()); });

// Nach 15 Minuten ohne Aktion ist die Sitzung auf dem Server vorbei; die Seite raeumt mit auf.
setInterval(() => {
  if (zustand.sitzung && Date.now() - zustand.ablaufUhr > 15 * 60_000) { zustand.sitzung = null; zeigen("anmelden", "Nach 15 Minuten ohne Aktion abgemeldet."); }
}, 30_000);

zeigen("anmelden");
