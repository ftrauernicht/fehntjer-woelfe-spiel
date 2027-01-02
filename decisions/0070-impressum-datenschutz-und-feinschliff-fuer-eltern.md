# 0070 — Impressum und Datenschutz als eigene Seiten, ausgeliefert erst mit echten Angaben; das Spiel zeigt nichts Unfertiges

- **Status:** Angenommen
- **Datum:** 2026-12-28
- **Ändert:** Punkt 2 von [0065](0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md) (die Spendenseite
  zeigt nicht mehr „kommt bald“; den Knopf „Spenden“ gibt es nur mit einem eingerichteten Spendenweg)
- **Hält fest an:** den zwei getrennten Spendenwegen aus [0003](0003-keine-werbung-sondern-spenden.md),
  der Rechenaufgabe vor den Spenden aus 0065, [0062](0062-betrieb-folgt-main.md) (was auf main liegt,
  geht in Betrieb), dem PoC aus [0064](0064-online-funktionen-als-poc-im-betrieb.md)
- **Betrifft:** `src/impressum.html`, `src/datenschutz.html`, `src/rechtliches.css`,
  `deploy/betreiber.json`, `werkzeug/rechtliches-vite.mjs`, `werkzeug/rechtliches-pruefen.mjs`,
  `src/spiel/fuer-eltern.ts`, `src/logik/spenden.ts`, `src/spiel/szene-menue.ts` (Seiten `ueber`,
  `spenden`), `src/index.html`, `src/haupt.ts`, `src/spiel/szene-probe.ts`, `src/spiel/aufloesung.ts`,
  `vite.config.ts`, `deploy/spiel.Dockerfile`, `.github/workflows/images.yml`, `.github/workflows/ci.yml`

## Kontext

Eltern haben das Spiel ausprobiert, bevor sie es ihren Kindern geben. Ihre Befunde:

- Es gibt kein Impressum, keine Datenschutzerklärung und keinen Ansprechpartner. Gefragt wurde:
  „Wer ist der Macher? Ist der Verein offiziell dabei?“
- Das Spiel wirkt unfertig: Der Tab heißt „Fehntjer Wölfe — Probelauf“, unter „i“ steht
  „Version 0.0.1“, die Spendenseite zeigt dreimal „kommt bald“.
- In der Konsole der ausgelieferten Seite stehen Meldungen der Entwicklung („Auflage-Regel: …“).

Dazu kommt, was 0064 offen lässt: Die Online-Funktionen laufen als PoC, bevor
Datenschutzerklärung und Rechtsgrundlage stehen.

Der Betreiber hat entschieden:

- Verantwortlich im Impressum ist er als **Privatperson**.
- Der Verein wird als **„Fanprojekt mit Wissen des Vereins“** genannt.
- Die Datenschutzerklärung wird hier **entworfen**, aus dem, was der Code wirklich tut. Geprüft
  wird sie außerhalb.

Die persönlichen Angaben (Name, Anschrift, E-Mail) liegen dem Repository nicht vor und werden
nicht erfunden. Eltern prüfen solche Seiten meist am Handy.

## Entscheidung

1. **Impressum und Datenschutz sind gewöhnliche HTML-Seiten neben dem Spiel**,
   `/impressum.html` und `/datenschutz.html`, mit einem gemeinsamen Stylesheet, zuerst fürs Handy
   gesetzt. Vite baut sie als weitere Einstiegsseiten mit. Sie brauchen kein Skript, also hält die
   CSP aus `deploy/Caddyfile` sie ohne Änderung aus. Ausgeliefert werden sie wie `index.html`
   mit `no-cache`.
2. **Die Angaben des Betreibers stehen an einer Stelle:** in `deploy/betreiber.json`, oder,
   wenn gesetzt, in der Bauvariable `SPIEL_BETREIBER` (dasselbe JSON). Im Repository stehen dort
   Platzhalter „[BITTE EINSETZEN: …]“. `werkzeug/rechtliches-vite.mjs` setzt die Angaben beim
   Bauen in beide Seiten ein, HTML-maskiert, die E-Mail als `mailto`-Link.
3. **Solange ein Platzhalter drin ist, wird nichts davon ausgeliefert.** Der Bau lässt dann beide
   Seiten weg, und das Spiel zeigt keinen Knopf dafür (`__RECHTLICHES__`). Er bricht dabei nicht
   ab, sondern warnt laut im Bauprotokoll. Der Grund ist 0062: Sonst stünde jeder andere Stand
   auf main still, bis die Angaben da sind. Rutscht doch ein Platzhalter in eine ausgelieferte
   Datei, bricht der Bau ab. Das ist die letzte Sicherung. `werkzeug/rechtliches-pruefen.mjs
   --bau ausgabe/spiel` prüft dasselbe in der CI noch einmal am fertigen Ordner.
4. **Die Datenschutzerklärung ist ein Entwurf**, gekennzeichnet durch den Kommentar
   `<!-- ENTWURF` am Kopf von `src/datenschutz.html`. Ungeklärte Stellen sind im Text als
   „[offen: …]“ markiert. Solange eines davon drinsteht, wird sie auch mit vollständigen Angaben
   nicht ausgeliefert. Nach der Prüfung werden alle offenen Stellen geklärt und der Kommentar von
   Hand gelöscht. Ein Kind oder ein Elternteil sieht den Entwurf nie. Das Impressum verweist erst
   auf die Datenschutzerklärung, wenn sie mit ausgeliefert wird.
5. **Im Entwicklungsserver** erscheinen beide Seiten immer: Platzhalter gelb markiert, darüber
   ein Banner, was zum Ausliefern noch fehlt. Dort werden sie gelesen und geprüft.
6. **Unter „i“** („Über das Spiel“) stehen:
   - „Ein Spiel von Eltern und Fans für die Jugend des SV Großefehn, mit Wissen des Vereins.“
   - der Dank an die Kinder;
   - „Stand TT.MM.JJJJ“, der Tag des Baus;
   - die Knöpfe „Impressum“ und „Datenschutz“, jeweils nur, wenn der Bau die Seite hat.

   Die Knöpfe öffnen die Seite in einem eigenen Fenster, das Spiel bleibt stehen. Sie liegen
   **nicht** hinter der Rechenaufgabe: Ein Impressum muss ohne Hürde erreichbar sein, und dort
   steht nichts, was ein Kind nicht sehen darf. „Zurück“ ist vorgewählt. Den Kontakt nennt das
   Impressum.
7. **Spenden nur mit echtem Ziel.** Die Spendenwege kommen beim Bauen aus
   `VITE_SPENDE_ENTWICKLUNG` und `VITE_SPENDE_VEREIN`. Zählen nur vollständige `https`-Adressen,
   in der CI aus den Repository-Variablen `SPENDE_ENTWICKLUNG` und `SPENDE_VEREIN`.
   - Ohne beide gibt es unter „i“ **keinen Knopf „Spenden“**.
   - Mit mindestens einer zeigt die Seite hinter der Rechenaufgabe die eingerichteten Wege und
     den Quellcode, jeder mit „Öffnen“.
   - Die Karte „kommt bald“ gibt es nicht mehr.
   - Der Quellcode allein ist kein Grund für eine Seite namens „Spenden“; der Link steht dann im
     Impressum.
8. **Kein Wort „Probelauf“, keine Versionsnummer.** Der Tab heißt „Fehntjer Wölfe“. Statt
   „Version 0.0.1“ zeigt „Über das Spiel“ den Stand (`__SPIEL_STAND__`, gesetzt in
   `vite.config.ts`). Die Version in `package.json` bleibt; sie steckt weiter in der Bau-Kennung
   für Online zu zweit (0058).
9. **Die Konsole der ausgelieferten Seite bleibt leer.**
   - Die Meldungen der Auflage-Regel kommen nur noch im Entwicklungsbau, ebenso die beiden
     Meldungen der Zeichenauflösung.
   - Phasers Startbanner ist im Bau aus (`banner`).
   - Was vorher schon nur im Entwicklungsbau lief (Mitschnitt, fehlende Kulissenteile), bleibt so.

## Begründung

- **HTML statt Canvas.** Im Canvas lässt sich Text weder vergrößern noch markieren noch
  kopieren, eine E-Mail-Adresse nicht antippen. Eine eigene Seite kann jedes Handy, auch ein
  Vorleseprogramm. Und sie ist unter einer festen Adresse zu finden, auch ohne das Spiel zu laden.
- **Nichts ausliefern statt Platzhalter zeigen.** Ein Impressum mit „[BITTE EINSETZEN]“ wäre
  schlimmer als keines: Es sähe genau nach dem unfertigen Spiel aus, das die Eltern bemängelt
  haben. Ohne Impressum ist der Stand derselbe wie vorher.
- **Warnen statt abbrechen.** Ein Bau, der ohne die persönlichen Angaben scheitert, hielte alle
  anderen Arbeiten an, bis der Betreiber entschieden hat, wo die Angaben liegen sollen.
- **Der Entwurf sperrt sich selbst.** Eine Datenschutzerklärung, die mit dem Einsetzen des Namens
  automatisch live ginge, wäre ungeprüft live. Die Sperre im Text selbst macht die Freigabe zu
  einem bewussten Schritt.
- **Keine Hürde vor dem Impressum.** Die Rechenaufgabe schützt vor Zahlwegen und Schaltern. Das
  Impressum ist weder das eine noch das andere.
- **Keine toten Karten.** „Kommt bald“ dreimal auf einer Seite liest sich wie eine Baustelle. Ein
  Knopf, der zu nichts führt, ist für Kinder wie Eltern ein Fehler.
- **Stand statt Version.** „0.0.1“ sagt Eltern nur „unfertig“. Ein Datum sagt, wie alt das ist,
  was sie gerade sehen.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Impressum und Datenschutz als Seiten im Canvas | am Handy schlecht lesbar, nicht vergrößerbar, E-Mail nicht antippbar; ohne Spiel nicht erreichbar |
| Bau scheitern lassen, solange ein Platzhalter drin ist | hält jeden anderen Stand auf main an (0062), bis die Angaben da sind |
| Angaben erst im Betrieb einsetzen (Caddy-Vorlage, Datei auf dem Server) | Das Spiel wüsste beim Bauen nicht, ob die Seiten gefüllt sind, und zeigte womöglich Knöpfe zu leeren Seiten. Dieselbe Trennung vom Repository leistet die Bauvariable `SPIEL_BETREIBER` als Repository-Variable |
| Impressum hinter der Rechenaufgabe | Ein Impressum muss unmittelbar erreichbar sein; dort steht nichts Gefährliches |
| Spendenseite mit nur dem Quellcode zeigen | Eine Seite „Spenden“ ohne Spendenweg ist irreführend |
| Versionsnummer hochzählen (etwa 1.0.0) | Eine Nummer ohne Bedeutung ändert nichts daran, dass sie Eltern nichts sagt; gepflegt werden müsste sie trotzdem |
| Konsolenmeldungen im Bau behalten, weil sie bei Fehlersuche helfen | Wer Fehler sucht, sucht im Entwicklungsbau, und dort kommen sie zuerst |

## Konsequenzen

- **Live ist danach: kein Probelauf, kein 0.0.1, keine toten Karten, eine leere Konsole.**
  Impressum und Datenschutz erscheinen **noch nicht**: Die Angaben fehlen, die Erklärung ist ein
  Entwurf.
- **Zu entscheiden hat der Betreiber,** wo seine Angaben liegen:
  - in `deploy/betreiber.json`, also öffentlich im Repository und in dessen Geschichte;
  - oder als Repository-Variable `SPIEL_BETREIBER`, dann stehen sie nicht im Repository, sondern
    nur im gebauten Image und auf der Seite selbst.

  Öffentlich ist ein Impressum in beiden Fällen.
- **Vor der Freigabe der Datenschutzerklärung** sind die offenen Stellen zu klären:
  - Protokolle des vorgeschalteten Reverse Proxys;
  - Ort und Rolle des Servers (Rechenzentrum, Hoster);
  - die Löschfrist von 548 Tagen und die Frist der Datensicherungen;
  - Rechtsgrundlagen, besonders die Einwilligung der Eltern nach Art. 8 DSGVO und ob der Schalter
    hinter der Rechenaufgabe dafür reicht;
  - wie der Betreiber ein Profil zu einer Anfrage findet;
  - die zuständige Aufsichtsbehörde.

  Das deckt sich mit dem Ende des PoC aus 0064.
- **Wer ändert, was das Spiel mit Daten tut,** ändert `src/datenschutz.html` mit. Die Belege
  stehen im Kopfkommentar der Datei.
- **Spenden gibt es erst, wenn ein Weg eingerichtet ist.** Den Vereins-Spendenweg erfragt der
  Betreiber beim Verein (0003). Die Repository-Variable genügt, eine Codeänderung braucht es
  nicht.
- Der „Stand“ ist der Tag des Baus. Baut die CI montags ohne Zwischenspeicher neu (images.yml),
  springt er dann auch ohne Änderung weiter.
- Die Prüfungen: `menue-pruefen.mjs` geht „Über“ mit und ohne Impressum und Spendenwege durch.
  Was ein Bau zeigen würde, stellt dort der Prüfhaken `fuerElternZurProbe` ein, den es nur im
  Entwicklungsbau gibt. `rechtliches-pruefen.mjs` prüft die Regel und den gebauten Ordner.

## Nachtrag 2027-01-02: Datenschutzerklärung geprüft, überarbeitet und freigegeben

- **Betrifft:** `src/datenschutz.html`, `src/rechtliches.css`, `README.md`

Der Entwurf wurde fachlich (Art. 13 DSGVO, § 25 TDDDG) und aus Sicht von Eltern geprüft und danach
überarbeitet. Der Betreiber hat die Veröffentlichung freigegeben: Der Kommentar `<!-- ENTWURF` ist
entfernt, es gibt keine „[offen: …]“-Stelle mehr. Mit eingesetzten Angaben des Betreibers liefert der
Bau `datenschutz.html` jetzt aus, und „Über das Spiel“ zeigt den Knopf „Datenschutz“ (Punkt 4 und 6).
Der Kopfkommentar der Datei nennt weiter die Belege.

1. **Aufbau.** Oben „Das Wichtigste in 30 Sekunden“ (acht Punkte), ein Kasten „Für Kinder erklärt“
   und ein Inhaltsverzeichnis. Danach je Datenart Zweck, Rechtsgrundlage und Speicherdauer, ein
   eigener Abschnitt „Rechtsgrundlagen“, Empfänger und Drittländer, Sicherungen, E-Mail, Links nach
   außen und die Betroffenenrechte mit hervorgehobenem Widerspruchsrecht (Art. 21 Abs. 4), Widerruf,
   Pflicht zur Bereitstellung und der Aussage zu automatisierten Entscheidungen. Schlüsselnamen des
   Browsers stehen nur noch in einer Tabelle am Ende.
2. **Entscheidungen und Angaben des Betreibers, so beschrieben:**
   - Fehlerberichte bleiben ab Werk an, gestützt auf Art. 6 Abs. 1 lit. f DSGVO und § 25 Abs. 2
     Nr. 2 TDDDG, mit Hinweis auf den Widerspruch und den Schalter.
   - „Level im Markt teilen“ bleibt ab Werk an; die Erklärung sagt, was öffentlich ist, für wen, wie
     man ausschaltet und was mit schon geteilten Leveln geschieht.
   - Der Hoster des Servers in Deutschland ist als Auftragsverarbeiter genannt.
   - Die Datenbank ist Teil der nächtlichen, verschlüsselten Sicherung des Servers bei Google Drive,
     ohne Schlüssel bei Google, mit gestaffelter Aufbewahrung bis etwa zwei Jahre.
   - E-Mails an die Kontaktadresse liegen bei Microsoft und werden spätestens nach sechs Monaten
     gelöscht. Für Google und Microsoft ist die Übermittlung in die USA über das EU-US Data Privacy
     Framework eingeordnet.
   - Die Kante schreibt keine Zugriffsprotokolle; Protokolle der Dienste sind je Dienst auf
     3 × 10 MB begrenzt und werden rotiert. Zugang zum Leitstand hat nur der Betreiber.
   - Aufsichtsbehörde ist der Landesbeauftragte für den Datenschutz Niedersachsen (Bezeichnung und
     Anschrift am 02.01.2027 auf lfd.niedersachsen.de nachgesehen).
3. **Beschrieben ist der Stand mit den Datenschutz-Korrekturen im Code**, die zusammen mit dieser
   Fassung ausgerollt werden: Löschen mit Warteschlange, „Nur ausschalten“ oder „Ausschalten und
   online löschen“, die Online-Seite als Einwilligung mit Fassung und Zeitpunkt nur auf dem Gerät,
   herausgenommene Markt-Level nach 90 Tagen gelöscht, Einreichzeit öffentlich nur tagesgenau,
   Bestenlisten-Korrekturen mit dem Profil gelöscht, Schwelle im Leitstand je Gerät und Tag.
