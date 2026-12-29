# 0064 — Online-Funktionen als Proof of Concept im Betrieb, bevor Rechtsgrundlage und Texte stehen

- **Status:** Angenommen, umgesetzt am 25.12.2026
- **Datum:** 2026-12-25
- **Punkt 4, erster Spiegelstrich, geändert durch:** [0066](0066-ein-schalter-online.md) (ein Schalter „Online“ statt drei, weiterhin zuerst aus)
- **Ändert:** die Bedingung „Betrieb erst nach Klärung der Rechtsfragen“ in
  [0052](0052-weiterspielen-auf-anderen-geraeten.md) (Weiterspielen),
  [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) (Phase 2),
  [0058](0058-online-koop-eingabe-gleichlauf.md) (Online zu zweit, Stufe C6) und
  [0060](0060-weltweite-bestenliste.md) (weltweite Bestenliste). Für die Dauer des PoC gilt sie
  nicht als Voraussetzung, sondern als Bedingung für sein Ende.
- **Hält fest an:** [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst),
  [0047](0047-profile-auf-dem-geraet.md) (Namen nur aus Wortlisten), den Schaltern hinter der
  Elternschranke aus 0052, 0058 und 0060
- **Betrifft:** Repository-Variablen `ABGLEICH_DIENST`, `TREFF_DIENST`, `BESTENLISTE`
  (`.github/workflows/images.yml`), `deploy/Caddyfile` (`SPIEL_DIENST`), den Betrieb auf
  `api.fehntjer-woelfe.de`

## Kontext

Weiterspielen auf anderen Geräten (0052), Online zu zweit (0058) und die weltweite Bestenliste
(0060) sind gebaut und lokal wie in der CI geprüft. Alle drei verarbeiten Daten auf dem Server:
pseudonyme Spielstände unter einer zufälligen Kennung, Läufe mit Tasten und Bildlängen,
Verbindungen zum Treff. Jedes dieser ADRs band den Betrieb deshalb an die Klärung der
Rechtsfragen: Rechtsgrundlage, Datenschutzerklärung, Einwilligung der Eltern.

Seit 0062 geht jeder Stand auf `main` am nächsten Morgen in Betrieb. Was online sein soll, hängt
damit nur noch daran, ob das Spiel mit den Dienstadressen gebaut wird. Die Images aller vier
Teile (Spiel, Abgleich, Treff, Prüfer) entstehen in der CI (PR #9).

Am 25.12.2026 hat der Betreiber entschieden, die drei Funktionen als **Proof of Concept** in
Betrieb zu nehmen, **bevor** Rechtsgrundlage und Texte stehen. Die Absprachen folgen am Ende des
PoC.

## Entscheidung

1. **In Betrieb sind seit dem 25.12.2026:**
   - unter `https://api.fehntjer-woelfe.de` der Abgleich-Dienst (Weiterspielen) und die Wege der
     Bestenliste;
   - unter `wss://api.fehntjer-woelfe.de/treff` der Treff für Online zu zweit, als WebSocket
     unter demselben Host. **Kein eigener Host**, also kein neuer DNS-Eintrag;
   - der Prüfer, der eingereichte Läufe in kopflosem Chromium nachspielt. Er nimmt keine
     Verbindungen an und ist von außen nicht erreichbar.
2. **Das Spiel wird mit den drei Adressen gebaut**, über die Repository-Variablen
   `ABGLEICH_DIENST=https://api.fehntjer-woelfe.de`,
   `TREFF_DIENST=wss://api.fehntjer-woelfe.de/treff` und `BESTENLISTE=an`. Jeder Push auf
   `main` baut es so und setzt `:betrieb` (0062).
3. **Die CSP des Spiels** erlaubt Verbindungen zu `api` über `https` und `wss`:
   `connect-src 'self' https://api.fehntjer-woelfe.de wss://api.fehntjer-woelfe.de data: blob:`.
   Gesetzt wird das im Betrieb über `SPIEL_DIENST` (0054), nicht im Image.
4. **Unverändert gilt:**
   - Die Schalter „Weiterspielen“, „Online zu zweit“ und „Bestenliste“ liegen hinter der
     Elternschranke und stehen **zuerst auf Aus**.
   - Es werden **keine IP-Adressen gespeichert**: kein Zugriffsprotokoll, keine IP in der
     Datenbank; Dienst und Treff halten Adressen nur flüchtig im Speicher, für ihre Grenzen.
   - **Namen nur aus Wortlisten**, keine freie Eingabe (0047, 0060).
   - **Offline zuerst** (0004): Das Spiel läuft ohne Netz vollständig; fällt ein Dienst aus,
     wartet nur der Abgleich, die Liste oder der Raum.

## Begründung

Die drei Funktionen lassen sich nur im Betrieb wirklich prüfen: an echten Geräten, über echte
Netze, mit Läufen aus verschiedenen Browsern (0060, „Vor dem Betrieb zu klären“). Der Betreiber
will diese Erfahrung jetzt sammeln und die Absprachen danach auf dem gemessenen Stand treffen,
statt auf einem angenommenen.

Das Risiko bleibt begrenzt, weil die Schutzmaßnahmen, die für den Dauerbetrieb vorgesehen waren,
schon greifen: Schalter zuerst aus, keine freien Namen, keine gespeicherten IPs, und ein Rückweg,
der nur einen Push braucht.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Treff auf einem eigenen Host, etwa `treff.fehntjer-woelfe.de` | braucht einen neuen DNS-Eintrag, ein eigenes Zertifikat und eine eigene Überwachung, ohne etwas zu gewinnen: Treff und Dienst laufen auf demselben Server hinter derselben Kante |
| Erst die Rechtsklärung abwarten | so in 0052, 0058 und 0060 vorgesehen. Der Betreiber will den PoC jetzt; die Klärung wird nachgeholt, nicht ersetzt |

## Konsequenzen

- **Vor dem Ende des PoC** stehen Rechtsgrundlage, Datenschutzerklärung und Einwilligung der
  Eltern. Ohne sie geht der PoC nicht in einen Dauerbetrieb über.
- **Rückweg:** Die Repository-Variablen `ABGLEICH_DIENST`, `TREFF_DIENST` und `BESTENLISTE`
  leeren; der nächste Push auf `main` baut das Spiel ohne Adressen, und am nächsten Morgen läuft
  wieder ein Spiel ohne Knöpfe dafür und ohne Anfragen ins Netz. Sofort geht es über „Run
  workflow“ mit einem älteren Stand (0062).
- **Die Dienste lassen sich abschalten, ohne dass das Spiel leidet:** Ohne Abgleich, Treff oder
  Prüfer läuft das Spiel offline weiter; Abgleich und Liste warten, ein Raum kommt nicht zustande.
- Profile und Läufe, die während des PoC entstehen, liegen auf dem Server und in dessen
  Sicherungen. Was mit ihnen am Ende des PoC geschieht, gehört zu den Absprachen.
- Noch offen im Betrieb: die Überwachung von Dienst und Treff von außen und der erste
  Rücksicherungstest der Datenbank.
