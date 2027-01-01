# Plan: Leitstand für den Betreiber

*Vom 31.12.2026, mit den Entscheidungen des Betreibers vom selben Tag. Der Betreiber hat den Plan am
31.12.2026 abgenommen und alle Fragen am Ende beantwortet. Die Entscheidungen stehen in
[ADR 0096](../decisions/0096-leitstand.md) (angenommen). Er baut auf Punkt 10 von [ADR 0094](../decisions/0094-levelmaker-und-markt.md) und dem
Abschnitt „Leitstand“ im [Plan zum Levelmaker](2026-12-31-levelmaker.md) auf und ändert dort einiges, mit
Begründung in ADR 0096.*

## Worum es geht

Der Leitstand ist der Verwaltungsbereich des Betreibers, und nur des Betreibers. Er ist eine eigene
Webseite unter **`https://leitstand.fehntjer-woelfe.de`**, getrennt von `games.` und `api.`, nicht in der
App und ohne Knopf im Spiel. Er muss vom Handy aus gut zu bedienen sein, denn manches soll nicht bis zum
Abend warten.

Darin, nach den Entscheidungen des Betreibers:

| | Inhalt | Stufe |
|---|---|---|
| a | **Statistik**, nur Summen: aktive Online-Profile, je Level geschafft, Medaillen, Bälle und Zeiten, Spielversionen; Fanshop gekauft gegen getragen, beliebteste Artikel. Gruppen unter 5 bleiben unsichtbar | 1 (Spielversionen 3) |
| b | **Fehlerberichte** lesbar (Daten aus ADR 0088) | 1 |
| c | **Punkte** jedes Online-Profils ansehen und ändern, als Gutschrift oder Abzug über den Abgleich | ansehen 1, ändern 2 |
| d | **Namen** jedes Spielers ändern, als Freitext; gilt in Bestenliste, später Markt und Treff, bis der Betreiber ihn freigibt | 2 (Treff 3) |
| e | **Levelfortschritt** ansehen, setzen und bearbeiten (geschafft, Medaille, Bälle, Bestzeit, Freischaltungen einschließlich Levelmaker); gesenkt bleibt gesenkt; nicht automatisch in der Bestenliste | ansehen 1, ändern 2 |
| f | **Bestenliste korrigieren**: ungültig, gelöscht, geändert; gekennzeichnet mit Grund, Original wiederherstellbar | 2 |
| g | **Markt-Moderation** (Freigabe entziehen, löschen, Bauer sperren, Gemeldetes zurückholen) | Schnittstelle 2, gebaut mit dem Markt |
| h | **Neue anonyme Zähler**: Tode je Levelabschnitt als Wärmekarte, Abbruchquote, Treff-Räume je Tag; erhoben nur mit „Online“ | 3 |

Für alle Teile gilt: Jede Aktion steht im Protokoll (wer, was, wann, vorher, nachher, Grund) und lässt sich
rückgängig machen.

Der Leitstand sieht nur **Online-Profile**, also Profile, deren Stand für den Abgleich ohnehin beim Dienst
liegt (ADR 0052, 0066). Ein Profil, das nie online war, existiert für ihn nicht und lässt sich nicht
ändern. Das Spiel braucht den Leitstand nie: Offline zuerst ([ADR 0004](../decisions/0004-offline-zuerst-backend-spaeter.md)) bleibt, wie es ist.

## Stufen

| Stufe | Inhalt | Für Spieler sichtbar |
|---|---|---|
| 1 | **Grundgerüst, nur lesen.** Eigener Dienst und eigenes Image, Schema und Datenbankrolle, Passkey-Anmeldung mit Einrichtungscode, Sitzungen, Schutz gegen fremde Formulare, CSP, Protokoll. Ansichten: Statistik aus vorhandenen Daten, Fehlerberichte, Profil suchen und ansehen, Bestenliste ansehen, Protokoll. Gesundheit und Zählung für Icinga | nein |
| 2 | **Eingriffe.** Punkte, Namen, Levelfortschritt, Freischaltungen und Bestenliste ändern, alles mit Grund, Protokoll und Rückgängig. Der Abgleich liefert den neuen Teil `betreiber` aus; das Spiel wendet ihn an. Schnittstelle für die Markt-Moderation | ja, sobald der Betreiber etwas ändert |
| 3 | **Neue Zähler.** Das Spiel schickt anonyme Summen (Tode je Abschnitt, angefangen und geschafft, Spielversion), der Treff zählt Räume; Wärmekarte und Abbruchquote im Leitstand. Betreibernamen auch im Treff | nein (nur der Datenschutztext) |

Jede Stufe ist ein eigener Pull Request. Stufe 1 ändert am Spiel nichts. Stufe 2 berührt das Spiel in
wenigen Ablagedateien und wartet darum auf PR #65 (Levelmaker, Menü), damit sich nichts überkreuzt. Den
Fanshop-Katalog (`fanshop-katalog.ts`) berührt keine Stufe.

## Architektur

### Ein eigener Dienst

Der Leitstand ist ein **eigener Node-Dienst in einem eigenen Container**, nicht Teil des Abgleich-Dienstes.

- **Getrennte Angriffsfläche.** Der Abgleich nimmt Anfragen von jedem Gerät der Welt an (Abgleich,
  Bestenliste, Fehlerberichte). Ein Fehler dort soll nicht in die Nähe von Sitzungen und Passkeys kommen.
  Umgekehrt braucht der Abgleich keine WebAuthn-Bibliothek.
- **Eigene Herkunft.** `leitstand.fehntjer-woelfe.de` liefert Seite und Schnittstelle selbst aus. Damit gilt
  für beides dieselbe Herkunft: Cookies mit `SameSite=Strict`, keine CORS-Kopfzeilen, CSP mit `'self'`.
- **Einzeln abschaltbar.** Der Container lässt sich stoppen, ohne dass das Spiel etwas merkt.

Er nutzt dieselbe Datenbankschicht wie der Abgleich (`server/datenbank.mjs`: Postgres im Betrieb, PGlite in
den Prüfungen) und rechnet mit denselben Dateien wie das Spiel (`src/logik/fanshop.ts`, `erfolge.ts`,
`abgleich.ts`, `bestenliste.ts`), wie der Abgleich auch. Node 26 entfernt die TypeScript-Typen selbst.

Das Image entsteht aus einem eigenen Dockerfile (`deploy/leitstand.Dockerfile`), gebaut aus dem
Wurzelordner wie das des Abgleichs: `server/` (nur Datenbank und Leitstand), `src/logik/` und die Seite.
Abhängigkeiten in Produktion: `pg` und `@simplewebauthn/server`. Eine eigene Prüfung der WebAuthn-Antworten
(CBOR, COSE-Schlüssel, Signaturformate) wäre machbar, ist aber genau die Art Code, in der kleine Fehler
große Folgen haben; die Bibliothek ist verbreitet, klein und wird von Dependabot mitgepflegt.

### Eigenes Schema, eigene Rolle

Heute gehört das ganze Schema der Rolle des Abgleichs; sie legt beim Start die Tabellen an
(`einrichten` in `datenbank.mjs`). Der Leitstand bekommt

- eine **eigene Rolle** `leitstand` (Anmeldung mit eigenem Passwort aus einer Geheimdatei) und
- ein **eigenes Schema** `leitstand`, das dieser Rolle gehört. Seine Migrationen haben eine eigene
  Sperrnummer und eine eigene Migrationstabelle, nach demselben Muster wie `einrichten` (wer sie ausführt,
  steht weiter unten).

So kann ein Fehler im öffentlich erreichbaren Abgleich keinen Passkey anlegen, keine Sitzung fälschen und
kein Protokoll ändern: Die Rolle des Abgleichs hat auf diese Tabellen keine Schreibrechte.

| Rolle | darf |
|---|---|
| `leitstand` | eigenes Schema: alles. Öffentliche Tabellen: `SELECT (id, stand, abgleich)` auf `abgleich_profil` (nicht den Hash des Geheimnisses), `SELECT` auf `bestenliste_lauf` und `fehler_bericht`, `UPDATE (status, rang, baelle, zeit_ms, korrigiert, geaendert)` auf `bestenliste_lauf` (Stufe 2), `SELECT` auf `abgleich_migration` |
| Abgleich (wie heute) | öffentliches Schema wie heute. Im Schema `leitstand` nur `SELECT` auf `aenderung` und `profil_stand` und `UPDATE (zugestellt_nr, zugestellt_zeit)` auf `profil_stand` (Stufe 2) |

Das **Protokoll ist nur anfügbar**. Besitzer und Laufzeit sind dafür zwei Rollen:

- `leitstand` besitzt das Schema und führt die Migrationen aus, in einem **eigenen, kurzen Lauf** desselben
  Images (`node server/leitstand/einrichten.mjs migrieren`, im Betrieb ein Compose-Dienst, der bei jedem
  Start einmal läuft und endet). Nur dieser Lauf kennt das Passwort des Besitzers.
- `leitstand_dienst` ist die Rolle, mit der sich der laufende Dienst anmeldet. Sie hat auf `protokoll` nur
  `INSERT` und `SELECT`, kein `UPDATE` und kein `DELETE`. Gelöscht wird nur über eine Funktion
  `protokoll_aufraeumen()` mit `SECURITY DEFINER`, die ausschließlich Einträge jenseits der Frist löscht.

Ein Wechsel mit `SET ROLE` innerhalb einer Verbindung ginge einfacher, ließe sich aber mit `RESET ROLE`
zurückdrehen. So kann auch ein Fehler im laufenden Dienst, etwa eingeschleustes SQL, das Protokoll nicht
ändern. Der Dienst wartet beim Start, bis die Migrationen den Stand haben, den er braucht.

In der Tabelle oben steht `leitstand` für die Rollen des Leitstands. Seit der Sicherheitsprüfung (Abschnitt
„Nach der Sicherheitsprüfung“) liest keine Rolle mit Anmeldung die öffentlichen Tabellen selbst: Die
Leserechte bekommt die Rolle `leitstand_leser` (ohne Anmeldung), und ihr gehören die Funktionen, über die
der Dienst liest.

Die Rechte auf die öffentlichen Tabellen vergibt der Abgleich bei jedem Start (`GRANT` ist wiederholbar),
nur wenn die Rolle `leitstand_leser` existiert; hat der Abgleich eine eigene Besitzerrolle, tut es ihr
Migrationslauf. So ist die Reihenfolge der Bereitstellung egal: Ohne Leitstand
läuft der Abgleich wie heute, und er fragt `to_regclass('leitstand.aenderung')`, bevor er einen Teil
`betreiber` bauen will.

### Tabellen

Zeiten in Millisekunden (`bigint`), wie im Bestand.

```sql
-- Stufe 1: Zugang
leitstand.zugang       (id serial PK, credential_id text UNIQUE, schluessel bytea,   -- öffentlicher Schlüssel (COSE)
                        zaehler bigint, transporte text, bezeichnung text,             -- "Handy", vom Betreiber vergeben
                        angelegt bigint, zuletzt bigint, gesperrt bigint NULL)
leitstand.einrichtung  (code_hash text PK, ablauf bigint, versuche int DEFAULT 0, verbraucht bigint NULL)
leitstand.sitzung      (token_hash text PK, zugang int, schutz_hash text,             -- Hash des Tokens gegen fremde Formulare
                        angelegt bigint, letzte_aktion bigint, bestaetigt bigint)       -- bestaetigt: letzte frische Passkey-Bestätigung
leitstand.sperre       (wer text PK, fehlversuche int, fenster_ab bigint, gesperrt_bis bigint)   -- "alle": Bremse; "einrichtung": nur fenster_ab = letzte Freigabe
leitstand.protokoll    (nr bigserial PK, zeit bigint, zugang int NULL, aktion text, ziel_art text, ziel text,
                        vorher jsonb, nachher jsonb, grund text, bezug bigint NULL,    -- bezug: welcher Eintrag zurückgenommen wurde
                        ergebnis text)                                                  -- ok | abgelehnt
leitstand.stat_tag     (tag date, art text, schluessel text, wert bigint, PRIMARY KEY (tag, art, schluessel))
                        -- Tagesstände der Summen (aktive Profile 1/7/30 Tage, Profile gesamt); keine Profil-ID

-- Stufe 2: Eingriffe
leitstand.aenderung    (nr bigserial PK, profil text, art text,                         -- punkte | name | level | frei
                        inhalt jsonb, signatur text NULL, zeit bigint, zugang int,
                        aktiv boolean, ersetzt bigint NULL,                             -- welche frühere Änderung sie ablöst
                        protokoll bigint, beendet bigint NULL, beendet_protokoll bigint NULL,
                        einmal text UNIQUE)                                             -- Schlüssel gegen doppeltes Absenden
leitstand.profil_stand (profil text PK, nr bigint, geaendert bigint,                    -- steigt mit jeder Änderung und Rücknahme
                        zugestellt_nr bigint NULL, zugestellt_zeit bigint NULL)          -- schreibt der Abgleich
leitstand.bestenliste_korrektur
                       (nr bigserial PK, kennung text, art text,                        -- ungueltig | geloescht | geaendert
                        grund text NOT NULL, vorher jsonb, nachher jsonb,               -- je Zeile: status, rang, baelle, zeit_ms
                        zeit bigint, zugang int, aktiv boolean, protokoll bigint)
-- im öffentlichen Schema, Migration des Abgleichs:
ALTER TABLE bestenliste_lauf ADD COLUMN korrigiert boolean NOT NULL DEFAULT false;
-- neue Werte für status: 'ungueltig', 'geloescht'

-- Stufe 3: anonyme Zähler, ohne Profil, ohne IP
leitstand.stat_level   (tag date, level text, level_summe text, kategorie text, angefangen int, geschafft int,
                        PRIMARY KEY (tag, level, level_summe, kategorie))
leitstand.stat_tod     (tag date, level text, level_summe text, abschnitt smallint, anzahl int,
                        PRIMARY KEY (tag, level, level_summe, abschnitt))               -- abschnitt = Kachel / 10
leitstand.stat_bau     (tag date, bau text, meldungen int, PRIMARY KEY (tag, bau))
leitstand.stat_treff   (tag date, raeume int, PRIMARY KEY (tag))
```

Die Tabelle `stat_level` usw. schreibt der Abgleich, weil die Summen dort ankommen; dafür bekommt seine
Rolle in Stufe 3 `INSERT` und `UPDATE` auf genau diese vier Tabellen.

Gegenüber dem Plan zum Levelmaker fällt `stat_aktiv` (je Profil ein Hash mit Wochensalz) weg. Aktive Profile
lassen sich aus `abgleich_profil.abgleich` zählen, das es schon gibt; der Leitstand schreibt einmal am Tag
die Zahlen für 1, 7 und 30 Tage nach `stat_tag`. Ein neuer Wert je Profil entsteht dafür nicht.

## Anmelden und Sicherheit

### Passkey als einziger Zugang

- **WebAuthn**, geprüft nur auf dem Server. `rpID` ist genau `leitstand.fehntjer-woelfe.de`, nicht die
  Hauptdomain: Ein Passkey für die Hauptdomain ließe sich von jeder Unterdomain aus benutzen, also auch aus
  dem Spiel, wenn dort einmal ein Fehler Skripte einschleust. Erwartete Herkunft genau
  `https://leitstand.fehntjer-woelfe.de`.
- `userVerification: "required"` (Fingerabdruck, Gesicht oder Geräte-PIN bei jeder Anmeldung),
  `residentKey: "required"` (kein Benutzername), `attestation: "none"`, Verfahren EdDSA, ES256 und RS256.
  Der Signaturzähler wird geprüft, wo das Gerät einen führt; synchronisierte Passkeys melden 0, das ist
  erlaubt.
- Herausforderungen (32 Byte) liegen nur im Speicher, einmal gültig, fünf Minuten lang.

### Der erste Passkey

Der erste Passkey braucht einen **Einrichtungscode**. Der Betreiber erzeugt ihn auf dem Server, mit
Zugang zur Kommandozeile:

```text
docker compose exec leitstand node server/leitstand/einrichten.mjs code
```

Das Programm erzeugt 160 Bit Zufall, zeigt sie einmal als acht Gruppen zu vier Zeichen an und speichert nur
den Hash, eine Stunde gültig. Auf der Seite `Einrichten` gibt der Betreiber den Code ein (POST, nie in der
Adresse), danach legt das Gerät den Passkey an. Der Code ist dann verbraucht. Nach fünf falschen
Eingaben von einer IP (IPv6: einem /64-Netz) ruht das Einrichten **für diese IP** bis zu einer Stunde. Kein
Code wird dabei verworfen: Sonst könnte jeder mit fünf falschen Eingaben das Einrichten für alle anhalten.
Ein neuer Code (`einrichten.mjs code`) oder `einrichten.mjs entsperren` hebt die Ruhe sofort auf.

Ein Code in einer Geheimdatei, die der Dienst beim Start liest, ginge auch. Er läge dann aber dauerhaft auf
der Platte; der Weg über die Kommandozeile hinterlässt nichts. Wer auf dem Server Befehle ausführen kann,
hat ohnehin alles; das ist die Wurzel des Vertrauens.

### Weitere Passkeys, Verlust, Notfall

- **Weitere Passkeys** (zweites Handy, Laptop, Sicherheitsschlüssel für die Schublade) legt nur ein
  angemeldeter Betreiber an, und nur mit einer **frischen Bestätigung**: Wer länger als fünf Minuten nicht
  mit dem Passkey bestätigt hat, wird erneut gefragt. Dasselbe gilt für das Sperren eines Passkeys.
- **Empfehlung:** mindestens zwei Passkeys auf verschiedenen Geräten. Synchronisierte Passkeys (Schlüsselbund
  des Handy-Herstellers) überstehen den Verlust eines Handys von selbst.
- **Handy verloren oder gestohlen:** Mit einem anderen Passkey anmelden, den des Handys sperren,
  „Überall abmelden“. Ist kein anderer Passkey da:
  `einrichten.mjs sperren --alle` (sperrt alle Passkeys und beendet alle Sitzungen), dann ein neuer Code.
- **Notschalter:** `LEITSTAND_AUS=an` in der Umgebung, dann antwortet der Dienst nur noch auf `/gesund`.

### Sitzungen

- Cookie `__Host-leitstand` mit `Secure`, `HttpOnly`, `SameSite=Strict`, `Path=/`, ohne `Domain`. Das
  Präfix `__Host-` verhindert, dass eine andere Unterdomain ein Cookie für den Leitstand setzt.
- 256 Bit Zufall; in der Datenbank steht nur der Hash. Neu bei jeder Anmeldung.
- Ungültig nach **15 Minuten ohne Aktion** und spätestens nach **2 Stunden** (ADR 0094).
- „Überall abmelden“ löscht alle Sitzungen. Sitzungen eines gesperrten Passkeys enden sofort.

### Fremde Formulare (CSRF)

Drei Riegel, jeder für sich reicht schon fast:

1. `SameSite=Strict`: Ein Aufruf von fremder Seite trägt das Cookie nicht.
2. Jede Änderung ist ein `POST` mit `Content-Type: application/json`, und der Kopf `Origin` muss genau die
   eigene Herkunft sein. Der Dienst setzt keine CORS-Kopfzeilen.
3. Ein zweites Token (`X-Leitstand-Schutz`), das die Seite nach der Anmeldung in einer JSON-Antwort bekommt
   und nur im Speicher hält; der Dienst vergleicht es mit dem Hash in der Sitzung.

### Gegen Durchprobieren

Einen Passkey kann man nicht erraten. Die Bremsen schützen vor Lärm und vor dem Einrichtungscode-Raten:

- je IP höchstens 60 Anfragen in der Minute und 10 Anmeldeversuche in 10 Minuten, **nur im Speicher**
  (wie beim Abgleich);
- für alle zusammen: nach 10 Fehlschlägen in 10 Minuten werden 15 Minuten lang **Fehlschläge** gebremst
  (Antwort 429 statt 401; `sperre` in der Datenbank, damit ein Neustart sie nicht aufhebt). Eine gültige
  Anmeldung oder Bestätigung kommt immer durch;
- Einrichtungscode siehe oben.

Mitgezählt wird nur, was eine offene, vom Server ausgegebene Herausforderung trägt **und** einen bekannten
Passkey nennt. Herausforderung, Art und Herkunft liest der Dienst selbst aus `clientDataJSON`, bevor er die
Bibliothek ruft. Antworten ohne offene Herausforderung werden verworfen: kein Protokoll, keine Bremse, nur
gezählt (`verworfen1h` für Icinga). Ein unbekannter Passkey steht im Protokoll, zählt aber nicht, denn
Credential-IDs kann jeder erfinden. Ins Protokoll kommt nur ein fester Grund (`unbekannt`, `signatur`,
`herkunft` …), nie der Fehlertext der Bibliothek. Offene Herausforderungen: höchstens 256, die älteste fällt
weg. Die Bremsen je IP fassen IPv6 je /64 zusammen.

`einrichten.mjs entsperren` hebt Bremse und Einrichtungsruhe sofort auf.

### Kopfzeilen und CSP

Der Dienst setzt sie selbst, wie das Spiel seine im eigenen Caddy (der vorgeschaltete Proxy setzt keine):

```text
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self';
  connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none';
  require-trusted-types-for 'script'; trusted-types 'none'
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
X-Robots-Tag: noindex, nofollow
Cache-Control: no-store                     (Antworten der Schnittstelle)
```

`require-trusted-types-for 'script'` mit `trusted-types 'none'` verbietet in Chromium jedes `innerHTML`. Die
Seite baut alles mit `textContent` und `createElement`; die Prüfung stellt sicher, dass keine Verletzung der
CSP auftritt.

### Protokoll

Jede Aktion erzeugt einen Eintrag: Anmeldung, Fehlversuch, Abmeldung, Passkey angelegt oder gesperrt,
Einrichtungscode benutzt, **Profil angesehen**, jede Änderung und jede Rücknahme. Mit `vorher` und
`nachher` als JSON und dem Grund. Ein Eingriff ohne Grund wird abgelehnt (3 bis 200 Zeichen).

Dass auch das Ansehen eines Profils im Protokoll steht, kostet nichts und macht nachvollziehbar, wann auf die
Daten eines Kindes geschaut wurde.

## Eingriffe als Aktionen

Alles, was ändert, läuft durch ein **Register von Aktionen** (`server/leitstand/aktionen.mjs`). Eine Aktion
beschreibt

```text
art            "punkte" | "name" | "name-frei" | "level" | "frei" | "lauf-korrigieren" | ...
pruefen(e)     Eingabe streng prüfen, sonst 400
ausfuehren(q)  in einer Transaktion: Zustand lesen (vorher), ändern, Zustand lesen (nachher)
zuruecknehmen(q, eintrag)   den Zustand vor dem Eintrag wiederherstellen
```

Der Rahmen schreibt Protokoll, prüft Sitzung, Schutz-Token und Grund und führt alles in **einer**
Transaktion aus: Entweder stehen Änderung und Protokolleintrag beide da oder keiner. Rückgängig ist für
jede Aktion derselbe Knopf: eine neue Aktion „zurücknehmen“ mit Bezug auf den Eintrag. Auch eine
Rücknahme lässt sich zurücknehmen.

**Gleichzeitig an zwei Geräten:** Jede Änderung an einem Profil nennt die Nummer `profil_stand.nr`, die der
Betreiber gesehen hat. Ist sie inzwischen gestiegen, antwortet der Dienst 409 („inzwischen geändert, neu
laden“). Doppeltes Absenden fängt der Schlüssel `einmal` ab, den die Seite je Formular erzeugt.

Der Markt (Stufe 3 im Plan zum Levelmaker) meldet seine Aktionen später in dasselbe Register an:
`markt-zurueckholen`, `markt-loeschen`, `markt-freigabe-entziehen`, `bauer-sperren`, `bauer-entsperren`.
Damit haben sie Protokoll, Grund und Rückgängig ohne eigenen Code. Löschen heißt auch dort: Status, kein
`DELETE`, solange es zurückgenommen werden kann.

## Wie Änderungen ins Spiel kommen

### Warum nicht einfach überschreiben

Der Abgleich führt zwei Stände zusammen (`profilZusammen` in `src/logik/abgleich.ts`): je Level das Bessere,
Mengen vereinigt, Name nach dem jüngeren Zeitstempel. Überschriebe der Leitstand den Stand in der
Datenbank, brächte das nächste Gerät den alten Wert zurück. Punkte sind außerdem kein gespeicherter Zähler,
sondern ergeben sich aus Fortschritt, Bonusrunden und Gekauftem (`kontostand` in `fanshop.ts`).

### Der Teil `betreiber`: vom Dienst geschrieben, nie vom Gerät

Statt Ereignissen in Mengen, die jedes Gerät mitschreiben könnte (so der Plan zum Levelmaker), gibt es
einen Teil, den **nur der Dienst** schreibt:

```json
"betreiber": {
  "version": 1,
  "nr": 17,
  "geaendert": 1767225600000,
  "punkte": 250,
  "name": { "text": "Kapitän Lotte", "seit": 1767225600000, "schluessel": 1, "signatur": "…" },
  "level": {
    "erfolge":  { "wieke": { "rang": "silber", "baelle": 2, "zeit": 101.4 }, "dorf": null },
    "zusammen": { }
  },
  "frei": { "saison": ["hafen"], "zusammen": [], "levelmaker": true }
}
```

- `punkte`: Summe aller gültigen Gutschriften minus Abzüge. Kein Grund, keine Einzelheiten: Das Gerät
  braucht nur die Zahl.
- `name`: der gültige Betreibername, sonst fehlt das Feld.
- `level`: gesetzte Werte je Teil und Level; `null` heißt „nicht geschafft“.
- `frei`: Freischaltungen.
- `nr` steigt mit jeder Änderung und jeder Rücknahme; `geaendert` ist die Serverzeit dazu.

**Der Abgleich ist die einzige Quelle.** Bei jedem `POST /profil/abgleich` und `POST /profil/koppeln`
verwirft der Dienst, was das Gerät als `betreiber` schickt, führt den Rest wie heute zusammen, speichert
den Stand **ohne** diesen Teil und hängt ihn an die Antwort an, gebaut aus `leitstand.aenderung`. Ein
Gerät kann darum nichts fälschen und nichts verlieren, und es gibt keinen Konflikt: Das Gerät hält nur eine
Kopie. Neu in `TEIL_ART` (`abgleich.ts`): `betreiber: "dienst"`, zusammengeführt nach der höheren `nr`.

Ältere Baue kennen den Teil nicht und führen ihn nach `juengerer` zusammen. Weil nur der Dienst ihn schreibt
und `geaendert` mit jeder Änderung steigt, gewinnt dabei immer die Fassung des Dienstes. Ein älterer Bau
zeigt die Änderung nur noch nicht an, bis der Service Worker beim nächsten Start den neuen Bau lädt
(ADR 0079).

**Zugestellt:** Schickt ein Gerät beim Abgleich einen Teil `betreiber` mit `nr`, die mindestens der
aktuellen entspricht, hat es die Änderung bekommen. Der Abgleich schreibt das in
`profil_stand.zugestellt_nr`. Der Leitstand zeigt je Änderung „angekommen“ oder „wartet auf das Gerät,
letzter Abgleich vor 12 Tagen“.

**Offline und abgeschaltet:** Ist „Online“ aus oder das Gerät ohne Netz, wartet die Änderung. Sie kommt mit
dem nächsten Abgleich, auch nach Wochen. Wird das Profil vorher gelöscht, verfällt sie (der Leitstand räumt
stündlich Änderungen zu Profilen auf, die es nicht mehr gibt).

### Punkte (c)

Eine Gutschrift oder ein Abzug ist eine Zeile in `aenderung` (`art = 'punkte'`, `inhalt = {wert: +500}`),
höchstens ±10 000 je Eingriff. Das Spiel rechnet

```text
kontostand = max(0, verdient + bonus + betreiber.punkte - ausgegeben)
```

`fanshop.ts` bleibt dabei unverändert; `fanshop-ablage.ts` gibt `betreiber.punkte` mit in `kontostand`
(neuer Parameter mit Vorgabe 0). Ein Abzug unter null zeigt 0, wie heute schon, wenn zwei Geräte zugleich
kaufen. Gekauftes bleibt gekauft. Die Tagesgrenze des Quiz gilt für diese Punkte nicht.

Im Leitstand steht der Kontostand aufgeschlüsselt: Medaillen, Meilensteine, Abschlüsse, Bonus, Betreiber,
ausgegeben. Vor dem Speichern zeigt der Dialog „vorher → nachher“.

### Name (d)

- **Freitext**, geprüft auf dem Server und noch einmal auf dem Gerät mit derselben Regel
  (`betreiberNameGilt` in `src/logik/betreiber.ts`): Unicode NFC, 2 bis 24 Zeichen, nur Buchstaben des
  lateinischen Alphabets mit Umlauten und Akzenten, Ziffern, Leerzeichen, Bindestrich, Punkt und
  Apostroph; kein Leerzeichen am Anfang oder Ende, keine zwei hintereinander. Damit sind
  Steuerzeichen, Schreibrichtungswechsel, unsichtbare Zeichen, spitze Klammern und Emojis ausgeschlossen.
  24 Zeichen passen in zwei Zeilen einer Profilkachel.
- **Sicher anzeigen:** Ein Name kommt im Spiel nur über Text-Objekte von Phaser (Zeichnung auf dem Canvas)
  oder `textContent` auf den Bildschirm, nie über `innerHTML`. Ein Name, der die Regel auf dem Gerät nicht
  besteht, wird nicht gezeigt; dann gilt der Name aus der Wortliste. Die Schrift ist `system-ui`; die
  erlaubten Zeichen hat jede Systemschrift.
- **Der Profilname selbst bleibt**, wie er ist (aus den Wortlisten). Der Betreibername liegt darüber. Gibt der
  Betreiber ihn frei (Aktion `name-frei`), heißt das Kind wieder wie vorher.
- **Solange ein Betreibername gilt, ist die Namenswahl im Profil gesperrt** (Entscheidung: der Name bleibt,
  bis der Betreiber ihn freigibt). Statt „Neu würfeln“ steht dort ein Schloss.
- **Wo er gilt:**

| Wo | wie |
|---|---|
| Auf dem Gerät | überall, wo der eigene Name steht (Kachel, Profilwahl, Bestenliste „Du“, über dem Wolf zu zweit) |
| Bestenliste | der Dienst liest den Namen aus `leitstand.aenderung` selbst (`namenVon` in `bestenliste.mjs`); ohne Nummer dahinter, weil er nicht doppelt vorkommt. Signatur unnötig, der Dienst kennt seine Daten |
| Markt (später) | wie die Bestenliste: Erbauername aus der Datenbank |
| Treff (Stufe 3) | das Gerät schickt im `hallo` den Namen mit Signatur; das andere Gerät prüft sie und zeigt sonst den Namen aus der Wortliste |

- **Signatur:** ECDSA mit P-256 und SHA-256 über `fw-name|1|<schluessel>|<seit>|<text>`. Den privaten
  Schlüssel hat nur der Leitstand (Geheimdatei); der öffentliche steht im Spiel (`src/logik/betreiber.ts`),
  mit Nummer, damit ein Schlüsselwechsel möglich ist. ADR 0094 nannte Ed25519; Ed25519 fehlt aber in Web
  Crypto älterer Browser (Safari vor 17, Chrome vor 137), und gerade alte Tablets sollen mitspielen. P-256
  kann jeder Browser mit Web Crypto. Gebraucht wird die Prüfung im Browser erst im Treff (Stufe 3);
  signiert wird ab Stufe 2, damit jeder Name sie schon hat.
- Die Signatur bindet den Namen nicht an ein Profil, denn im Treff kennt das andere Gerät die Profil-ID nicht
  und soll sie nicht kennen. Ein Kind könnte also den signierten Namen eines anderen Profils zeigen, wenn es
  ihn aus dessen Speicher holt. Das braucht das fremde Gerät in der Hand und schadet wenig; es bleibt so.
- **Kein Klarname eines Kindes.** Die Wortlisten gibt es, damit kein Klarname eines Kindes öffentlich wird
  (ADR 0044). Ein Betreibername ist öffentlich sichtbar. Das Formular sagt das über dem Feld, und es liegt in
  der Verantwortung des Betreibers.

### Levelfortschritt und Freischaltungen (e)

Je Teil (`erfolge`, `zusammen`) und Level setzt der Betreiber einen Wert: Rang, Bälle, Bestzeit, oder „nicht
geschafft“. Dazu Freischaltungen: ein Saison-Level, ein Zusammen-Level, den Levelmaker.

Das Spiel liest seine Erfolge wie bisher und legt die gesetzten Werte **beim Lesen** darüber
(`wirksam(erfolge, betreiber, teil)` in `src/logik/betreiber.ts`, angewendet in `erfolge-ablage.ts`, also
für Anzeige, Freischaltung und Punkte zugleich). Gespeichert wird weiter, was gespielt wurde. So bringt
kein Abgleich den alten Wert zurück: **gesenkt bleibt gesenkt**.

Hochsetzen allein ginge auch ohne diese Schicht, Senken nicht. Darum gilt für beides dieselbe Schicht.

**Was ein neuer, wirklich gespielter Lauf danach bewirkt,** hat der Betreiber entschieden (Frage 1 unten):
Ein Lauf, der **nach** dem Setzen gespielt wird, zählt wieder, wenn er besser ist als der gesetzte Wert. Das
Gerät merkt sich solche Läufe in einem eigenen Teil `nachgespielt` (je Kennung der Änderung ein Erfolg,
zusammengeführt wie `erfolge`). Der wirksame Wert ist dann `bester(gesetzt, nachgespielt)`. Ein Abgleich
bringt den alten Stand trotzdem nie zurück; nur neues Spielen hebt ihn. Ohne diesen Teil bliebe ein
gesenktes Level auch nach einem echten Gold-Lauf gesenkt, bis der Betreiber es freigibt.

Folgen, die der Dialog vorher zeigt:

- **Punkte** ändern sich mit (Medaillen und Meilensteine rechnen aus dem wirksamen Stand).
- **Spätere Level** können sich wieder sperren, wenn ein Level als „nicht geschafft“ gesetzt wird. Der Dialog
  nennt sie („Danach gesperrt: Level 4 bis 8“) und bietet an, sie freizuschalten.
- Die Levelmaker-Freischaltung kommt mit PR #65; `frei.levelmaker` hängt sich an dessen Prüfung.

**Nicht in der Bestenliste.** In die Bestenliste kommt nur, was der Prüfer nachgespielt hat (ADR 0060). Ein
gesetzter Wert hat keinen Lauf; er erscheint dort nie.

### Bestenliste korrigieren (f)

Der Leitstand ändert die Zeile in `bestenliste_lauf` und schreibt vorher eine Korrektur mit Grund:

| Aktion | in `bestenliste_lauf` | Rückgängig |
|---|---|---|
| ungültig | `status = 'ungueltig'`, `korrigiert = true` | alter Status aus `vorher` |
| gelöscht | `status = 'geloescht'`, `korrigiert = true`; den Lauf selbst löscht das Aufräumen nach 90 Tagen | alter Status; danach ohne Lauf |
| geändert | `rang`, `baelle`, `zeit_ms` neu, `korrigiert = true` | alte Werte aus `vorher` |

- Ein Eintrag zu zweit sind mehrere Zeilen mit derselben Kennung (ADR 0086). Die Korrektur gilt darum je
  **Kennung**, für alle Zeilen auf einmal.
- Die bestehenden Abfragen (`status = 'eingetragen'`) lassen ungültige und gelöschte Zeilen von selbst weg.
  Das Aufräumen löscht nur `abgelehnt` und `ueberholt`; korrigierte Zeilen bleiben.
- **Nachprüfung:** Prüft der Prüfer nach einer neuen Spielfassung eingetragene Läufe nach (ADR 0080),
  überschreibt er bei `korrigiert` die Werte nicht, er bestätigt nur, dass der Lauf noch gültig ist. Das
  ändert `abschliessen` in `bestenliste.mjs`.
- Ein neuer, besserer Lauf desselben Profils verdrängt einen geänderten Eintrag wie jeden anderen.
- Öffentlich sichtbar ist von der Korrektur nichts, nur ihr Ergebnis (Frage 3 unten). Der Grund bleibt im
  Leitstand.

### Markt-Moderation (g)

Gebaut, siehe „Umgesetzt: Markt-Moderation“ und [ADR 0101](../decisions/0101-markt-moderation-im-leitstand.md).
Der ursprüngliche Entwurf:
Nicht in diesen Stufen gebaut. Vorgesehen sind das Register der Aktionen (oben), die Ansicht „Gemeldet“ als
Platz auf der Übersicht und die Zählung `gemeldet` für Icinga. Die Tabellen des Markts (Level, Meldungen,
Sperre der Erbauer) legt der Markt selbst an; der Leitstand bekommt dann `SELECT` und `UPDATE` auf die
Statusspalten, wie bei der Bestenliste.

## Statistik (a, h)

### Stufe 1: aus dem, was schon da ist

Der Leitstand liest die gespeicherten Stände aller Online-Profile (`abgleich_profil.stand`) und rechnet mit
denselben Dateien wie das Spiel. Ergebnisse bleiben zehn Minuten im Speicher.

- **Aktive Online-Profile:** letzter Abgleich in den letzten 1, 7 und 30 Tagen; dazu der Verlauf aus
  `stat_tag` ab dem Tag, an dem der Leitstand läuft.
- **Je Level** (allein und zusammen): wie viele Profile es geschafft haben, Verteilung der Medaillen, Bälle
  (Mittel), Bestzeit und mittlere Zeit (Median). Aus den Ständen, nicht aus der Bestenliste: Dort steht nur,
  was eingereicht wurde.
- **Fanshop:** je Artikel gekauft (`hat:`) und getragen (die jüngste `trage:`-Wahl je Platz), die zehn
  beliebtesten.
- **Fehlerberichte:** Zählung wie `GET /fehler/uebersicht?nur=zaehlung`.

**Gruppen unter 5:** Jede Zahl, die weniger als 5 Profile zusammenfasst, steht als „unter 5“, und
Mittelwerte und Zeiten dazu fehlen. Das gilt für jede Zelle: ein Level, einen Artikel, eine Version, einen
Abschnitt der Wärmekarte. Ehrlich gesagt: Der Betreiber kann einzelne Profile ohnehin ansehen (c, e). Die
Schwelle sorgt dafür, dass die Statistik selbst keine Einzelnen verrät, etwa auf einem Bildschirmfoto, das
an den Verein geht.

### Stufe 3: neue anonyme Zähler

Nur mit eingeschaltetem „Online“; ohne entsteht kein Eintrag, auch nicht später.

- Das Spiel zählt auf dem Gerät je Tag und Level: angefangen, geschafft, Tode je Abschnitt (Kachel / 10).
  Es schickt die Summen gebündelt, höchstens einmal am Tag, an einen **eigenen Weg ohne Profil**
  (`POST /statistik` beim Abgleich-Dienst, mit dem Bau). Nicht im Abgleich selbst: Der ist mit der
  Profil-ID angemeldet, und die Zähler sollen sich keinem Profil zuordnen lassen.
- Der Dienst addiert in die Tagessummen und vergisst die Anfrage. Ratenbremse wie bei den Fehlerberichten
  (Hash mit Tagessalz nur im Speicher), Werte gedeckelt (höchstens 50 Level, 200 Abschnitte, 1000 je Zahl).
- **Treff-Räume:** Der Treff zählt geöffnete Räume je Tag im Speicher und gibt die Zahl intern unter
  `/zaehlung` heraus (nicht über den Proxy erreichbar). Der Leitstand holt sie kurz vor Mitternacht ab.
- **Spielversionen:** aus `stat_bau` (gemeldet mit den Zählern).
- Rohdaten (die Tagestabellen) bleiben 90 Tage; danach verdichtet der Leitstand sie zu Wochensummen in
  `stat_tag`. *Umgesetzt anders:* Der Abgleich verdichtet in eigene Wochentabellen (`stat_*_woche`),
  Wochensummen bleiben zwei Jahre ([ADR 0103](../decisions/0103-leitstand-stufe-3.md), Nachtrag: Wochensummen).

Wärmekarte: je Level ein Streifen über die Länge, Abschnitte nach Toden eingefärbt, darüber die
Abbruchquote (1 − geschafft / angefangen).

## Endpunkte

Alles unter `https://leitstand.fehntjer-woelfe.de`. Die Seite: `GET /`, `/leitstand.js`, `/stil.css`,
`/symbol.svg`, `/manifest.webmanifest`. Die Schnittstelle: **nur POST mit JSON**, auch zum Lesen, damit keine
Profil-ID und kein Suchbegriff in einer Adresse und damit in einem Zugriffsprotokoll landet.

| Weg | Inhalt | Stufe |
|---|---|---|
| `POST /api/sitzung` | angemeldet?, Passkey, Ablauf, Schutz-Token | 1 |
| `POST /api/anmelden/optionen`, `/api/anmelden` | Anmeldung mit Passkey | 1 |
| `POST /api/abmelden`, `/api/ueberall-abmelden` | | 1 |
| `POST /api/einrichten/code`, `/api/einrichten/passkey` | erster Passkey mit Code | 1 |
| `POST /api/bestaetigen/optionen`, `/api/bestaetigen` | frische Bestätigung | 1 |
| `POST /api/passkeys`, `/api/passkey/neu/optionen`, `/api/passkey/neu`, `/api/passkey/sperren` | Passkeys verwalten | 1 |
| `POST /api/statistik` | Summen (`{bereich}`) | 1, 3 |
| `POST /api/fehler`, `/api/fehler/eintrag` | Fehlerberichte, einer mit Stapel | 1 |
| `POST /api/profile/suchen` | `{name?, zahl?, nummer?}`, höchstens 20 Treffer | 1 |
| `POST /api/profil` | `{id}`: Name, Nummer, letzter Abgleich, Punkte aufgeschlüsselt, Level roh und wirksam, Fanshop, Änderungen, Zustellung | 1 |
| `POST /api/bestenliste` | `{level, kategorie}` mit ungültigen, gelöschten und korrigierten Einträgen | 1 |
| `POST /api/protokoll` | `{vor?, ziel?, aktion?}`, seitenweise | 1 |
| `POST /api/aktion` | `{art, ziel, eingabe, grund, stand_nr, einmal}` | 2 |
| `POST /api/zuruecknehmen` | `{protokoll, grund, einmal}` | 2 |
| `GET /gesund` | `{ok}`, 503 ohne Datenbank; ohne Anmeldung | 1 |
| `GET /gesund/zaehlung` | mit `Authorization: Bearer`: Anmeldungen und Fehlversuche (1 h, 24 h), verworfene Antworten (1 h), neue Passkeys (24 h), Bremse aktiv, IPs mit ruhendem Einrichten, später gemeldete Level | 1 |

Nummer meint die vierstellige Unterscheidungsnummer aus der Bestenliste (`unterscheidung` in
`bestenliste.ts`). Mit Name, Zahl und Nummer („Flinker Wolf 7 · 4821“) findet der Betreiber ein Profil, wenn
Eltern sich melden, ohne nach Karte oder Geheimnis zu fragen.

Neu beim **Abgleich-Dienst**: Stufe 2 den Teil `betreiber` in den Antworten und die Betreibernamen in der
Bestenliste; Stufe 3 `POST /statistik`. Die öffentlichen Wege bleiben sonst, wie sie sind. `GET
/fehler/uebersicht` mit Bearer bleibt für Icinga.

## Die Seite

- **Ohne Rahmenwerk und ohne Bau-Schritt:** eine HTML-Datei, ein ES-Modul in JavaScript mit
  `// @ts-check` (von `tsc` mitgeprüft, eigene kleine `tsconfig`), eine CSS-Datei. Zusammen unter 60 KB.
  Kein Service Worker: Verwaltungsdaten sollen nicht offline im Speicher liegen. Ein Manifest erlaubt „Zum
  Home-Bildschirm“.
- **Zuerst fürs Handy:** eine Spalte, Schaltflächen mindestens 44 px hoch, unten eine Leiste mit
  **Übersicht**, **Profile**, **Bestenliste**, **Fehler**, **Protokoll**. Auf breiten Schirmen zwei Spalten.
- **Übersicht:** die wichtigsten Zahlen, neue Fehler seit gestern, später gemeldete Level, letzte Aktionen.
- **Ändern:** Jeder Eingriff öffnet einen Dialog mit „vorher → nachher“, Pflichtfeld Grund und dem Knopf
  „Ändern“. Danach 30 Sekunden ein Hinweis mit „Rückgängig“; dauerhaft im Protokoll.
- **Sprache:** Deutsch, sachlich und kurz, wie die Texte für Eltern im Spiel. Farben der Marke
  (`#BF0B02` für Handlungen, `#18181B`, `#8A9099`), hell und dunkel nach Systemeinstellung.
- Alles, was von Geräten kommt (Fehlertexte, Artikel- und Levelnamen im Stand, Namen), ist Text und wird nur
  als Text gesetzt.

## Bedrohungsmodell

| Bedrohung | Schutz | Was bleibt |
|---|---|---|
| **Gestohlenes Handy** | Passkey braucht Entsperren und Fingerabdruck oder PIN; Sitzung höchstens 15 Minuten ohne Aktion; frische Bestätigung für Passkeys; Sperren vom zweiten Passkey oder per Kommandozeile | Mit einem entsperrten Handy und offener Sitzung bis zu 15 Minuten Eingriffe. Jeder steht im Protokoll und lässt sich zurücknehmen |
| **Phishing** | WebAuthn bindet an die Herkunft; eine nachgemachte Seite bekommt keine gültige Antwort. Es gibt kein Passwort. Der Einrichtungscode gilt eine Stunde, einmal, und entsteht nur auf dem Server | Wer den Betreiber dazu bringt, einen frischen Code auf einer falschen Seite einzugeben, legt dort nichts an: Auch das Einrichten prüft die Herkunft |
| **XSS** | CSP ohne Inline-Skript und ohne `eval`, Trusted Types, nur `textContent`, kein fremder Code. Fehlertexte kann jeder an `POST /fehler` schicken; sie sind die wichtigste Eingabe von außen und werden nur als Text gezeigt. Cookie `HttpOnly` | Ein Fehler, der dennoch Skript einschleust, handelt in der Sitzung. Darum die strenge CSP |
| **CSRF** | `SameSite=Strict`, `Origin` genau geprüft, nur JSON, Schutz-Token | – |
| **Clickjacking** | `frame-ancestors 'none'` | – |
| **Andere Unterdomain übernommen** (etwa ein Fehler im Spiel) | `__Host-`-Cookie, `rpID` genau der Leitstand, keine CORS-Freigabe | – |
| **Durchprobieren** | Passkeys sind nicht zu erraten; Code mit 160 Bit und fünf Versuchen je IP; Bremsen je IP und für alle | Die Bremse für alle lässt sich auslösen; sie hält dann nur Fehlschläge auf, nie den richtigen Passkey |
| **Aussperren** (erfundene Antworten, falsche Codes) | Gezählt wird nur mit offener Herausforderung und bekanntem Passkey; gültige Anmeldung und Bestätigung gehen immer durch; Einrichtungsruhe nur je IP, kein Code verworfen; `entsperren` | – |
| **Fehler im Abgleich-Dienst** | eigenes Schema; die Rolle des Abgleichs kann weder Passkeys noch Sitzungen noch Protokoll schreiben. Er kann auch keinen Code als Rolle des Leitstands ausführen lassen: Der Leitstand liest seine Tabellen nur über Funktionen einer Rolle ohne Anmeldung und Rechte, mit `row_security = off` und festem `search_path`; mit eigener Besitzerrolle des Abgleichs kann dessen Laufzeitrolle auch keine Zeilenrichtlinie mehr setzen | Der Abgleich kann wie heute jeden Spielstand schreiben |
| **Fehler im Leitstand will Spuren löschen** (etwa eingeschleustes SQL) | Die Rolle des laufenden Dienstes kann das Protokoll nur ergänzen; die Besitzerrolle kennt nur der kurze Migrationslauf | – |
| **Innentäter** | Es gibt nur den Betreiber. Protokoll, Icinga-Meldung bei Anmeldung und neuem Passkey | Wer Root auf dem Server hat, hat alles |
| **Abhängigkeiten** | zwei Pakete in Produktion, Lockfile, Dependabot, CodeQL | – |

## Datensparsamkeit

Die Nutzer sind Kinder. Darum:

- **Stufe 1 erhebt nichts Neues über Kinder.** Der Leitstand liest, was für Abgleich, Bestenliste und
  Fehlerberichte ohnehin da ist: zufällige ID, Name aus der Wortliste, Fortschritt, Fanshop.
- **Stufe 2 speichert die Eingriffe:** Profil-ID, Werte, Grund, Zeit. Nötig für Rückgängig und
  Nachvollziehbarkeit. Sie verschwinden mit dem Profil. Im Protokoll ersetzt der Leitstand die Profil-ID
  eines gelöschten Profils durch „gelöscht“ und leert `vorher` und `nachher`; das Protokoll selbst bleibt
  400 Tage (Frage 5 unten).
- **Der Grund** soll beschreiben, was passiert ist, nicht wer das Kind ist. Das Formular sagt das.
- **Stufe 3 zählt anonym:** keine ID, keine IP, nur Tag, Level, Abschnitt und Bau. Nur mit „Online“. Rohdaten
  90 Tage. Gruppen unter 5 unsichtbar.
- **Keine IP, keine Gerätekennung** in irgendeiner Tabelle. IPs nur im Speicher für die Bremsen, wie
  im Abgleich. Auch fehlgeschlagene Anmeldungen werden nur gezählt.
- **Über den Betreiber** steht da: öffentliche Schlüssel seiner Passkeys, die Bezeichnung, die er ihnen gibt,
  Zeiten der Anmeldungen.
- **Freitextnamen** sind öffentlich. Keine Klarnamen von Kindern.

**Datenschutzerklärung** (`src/datenschutz.html`), jeweils vor dem Einschalten, im selben Pull Request:

- Stufe 1, neuer Abschnitt unter „Die Online-Funktionen“: Der Betreiber kann den Spielstand jedes
  Online-Profils einsehen, um bei Fehlern zu helfen und die Bestenliste sauber zu halten. Jedes Ansehen wird
  protokolliert.
- Stufe 2: Er kann den Spielstand ändern (Punkte, Fortschritt, Freischaltungen) und einen Namen geben, der
  in der Bestenliste erscheint; Einträge der Bestenliste kann er korrigieren. Was gespeichert wird und wie
  lange.
- Stufe 3: die anonymen Zähler, nur mit „Online“, 90 Tage.

## Prüfungen

Alles läuft in der CI, ohne Docker und ohne echtes Postgres, außer der Rechteprüfung.

- **`werkzeug/leitstand-pruefen.mjs`** (Node, PGlite im Speicher, wie `dienst-pruefen.mjs`; auch mit
  `--pg-draht`): Abgleich-Dienst und Leitstand auf derselben Datenbank, Uhr von außen gestellt.
  - Migrationen beider Schemas, mehrfach gestartet.
  - Einrichtungscode: einmal gültig, verfällt nach einer Stunde, fünf Fehlversuche je IP.
  - Passkeys mit einem **Software-Authenticator** (`werkzeug/passkey-attrappe.mjs`: ES256, Attestierung
    „none“, Zähler): anlegen, anmelden, falsche Herkunft, falsche `rpID`, falsche Signatur, wiederholte
    Herausforderung, gesperrter Passkey.
  - Sitzung: 15 Minuten, 2 Stunden, Abmelden, überall abmelden; Cookie-Attribute.
  - CSRF: ohne Token, mit falschem Token, falscher `Origin`, falscher `Content-Type` → 403.
  - Kopfzeilen: CSP, HSTS und die übrigen auf jeder Antwort.
  - Bremsen; gültige Anmeldung während der Bremse; kein Aussperren mit erfundenen Antworten (Teil 16).
  - Rollen: eingeschleuste Zeilenrichtlinie, Tabelle gegen Sicht getauscht, Schema namens
    `leitstand_dienst` (Teil 17); Abgleich mit eigener Besitzerrolle (Teil 18).
  - Jede Aktion: Protokoll mit `vorher`, `nachher`, Grund; ohne Grund abgelehnt; Rückgängig stellt her;
    Rücknahme der Rücknahme; 409 bei veraltetem `stand_nr`; doppeltes Absenden.
  - **Mit simulierten Geräten** (dieselbe Zusammenführung wie das Spiel): Gutschrift kommt beim nächsten
    Abgleich an, bei zwei Geräten genau einmal; ein Gerät mit altem Stand bringt nichts zurück; ein
    gefälschter Teil `betreiber` vom Gerät wird verworfen; ein älterer Bau (Zusammenführung nach
    `juengerer`) verliert nichts; gesenkter Fortschritt bleibt gesenkt; gelöschtes Profil (410); Koppeln
    liefert den Teil mit; „zugestellt“.
  - Bestenliste: ungültig, gelöscht, geändert, je Kennung bei Paaren, Wiederherstellen, Nachprüfung lässt
    korrigierte Werte stehen, Betreibername in der Liste.
  - Statistik: Schwelle 5 in jeder Zelle.
  - Keine IP-ähnliche Zeichenfolge in irgendeiner Spalte nach dem Lauf.
- **Rechte:** gegen echtes Postgres 18 im Lauf von `images.yml` (wie `dienst-pruefen.mjs` dort): Rollen
  anlegen, mit `SET ROLE` prüfen, dass der Abgleich nicht in `leitstand.zugang` schreiben und die
  Laufzeitrolle kein Protokoll ändern kann. In PGlite, soweit es Rollen kann.
- **`werkzeug/leitstand-seite-pruefen.mjs`** (kopfloses Chrome über CDP, eigener Port): **virtueller
  Authenticator** (`WebAuthn.enable`, `WebAuthn.addVirtualAuthenticator` mit ctap2, intern, mit
  Benutzerprüfung). Einrichten mit Code, abmelden, anmelden, Profil suchen, Gutschrift mit Grund,
  Rückgängig, Protokoll. Auf 390 × 844 und 1280 × 800: kein waagrechter Überlauf, keine Verletzung der CSP,
  keine Fehler in der Konsole; Bildschirmfotos der Ansichten.
- **`werkzeug/betreiber-pruefen.mjs`** (Node): der Leser des Teils `betreiber` mit bösen Eingaben, Namensregel
  (Steuerzeichen, Schreibrichtung, Nullbreite, `<`, Emoji, zu lang), Wirkung auf Erfolge, Punkte,
  Freischaltung, Signatur mit dem öffentlichen Schlüssel.
- **Spiel (Stufe 2):** `profile-pruefen.mjs` und `fanshop-laden-pruefen.mjs` bekommen Fälle mit einem Teil
  `betreiber` (Name auf der Kachel, Namenswahl gesperrt, Punkte mit Gutschrift, gesperrtes und
  freigeschaltetes Level). `menue-pruefen`, `auswahl-pruefen` und die Bestwege bleiben grün; an Physik und
  Ablauf ändert sich nichts.

## Betrieb

Was im Betrieb einzurichten ist (dort, nicht in diesem Repository):

- **DNS:** `leitstand.fehntjer-woelfe.de` auf denselben Eingang wie `api.`.
- **Proxy:** eine eigene Seite für den Host, TLS automatisch, Weiterleitung an den Container, keine eigene
  CSP (die setzt der Dienst), Körper höchstens 64 KB. Zugriffsprotokoll für diesen Host aus oder ohne
  IP-Adressen. `ABGLEICH_VERTRAUTER_PROXY` entsprechend als `LEITSTAND_VERTRAUTER_PROXY`.
- **Zwei Compose-Dienste aus demselben Image**
  `ghcr.io/ftrauernicht/fehntjer-woelfe-leitstand:betrieb`, beide `read_only`, eigener unprivilegierter
  Benutzer, keine Capabilities, nur im Netz der Datenbank (der zweite auch in dem des Proxys):
  - `leitstand-migration`: `node server/leitstand/einrichten.mjs migrieren`, mit `PGUSER=leitstand` und
    dessen Passwortdatei, dazu `LEITSTAND_ABGLEICH_ROLLE=<Rolle des Abgleichs>` (sie darf danach nur
    `protokoll_geloeschte()` aufrufen); `LEITSTAND_LESER_ROLLE` und `LEITSTAND_LOESCHER_ROLLE` nur, wenn die
    Rollen anders heißen als `leitstand_leser` und `leitstand_loescher`. Läuft bei jedem Start einmal und endet.
  - `leitstand`: der Dienst, `depends_on` mit `service_completed_successfully` auf die Migration,
    Speichergrenze 256 MB. Umgebung:

```text
LEITSTAND_HERKUNFT=https://leitstand.fehntjer-woelfe.de     (Origin, WebAuthn-Herkunft, rpID daraus)
PGHOST, PGPORT, PGDATABASE, PGUSER=leitstand_dienst, LEITSTAND_DB_PASSWORT_DATEI
LEITSTAND_SIGNATUR_DATEI                                     (privater Schlüssel, Stufe 2)
LEITSTAND_ZAEHLUNG_TOKEN_DATEI                               (Bearer für Icinga)
LEITSTAND_VERTRAUTER_PROXY
LEITSTAND_TREFF=<interne Adresse des Treffs>                 (Stufe 3)
```

- **Datenbank:** Rollen `leitstand` (Besitzer des Schemas, `CREATE` in der Datenbank), `leitstand_dienst`
  (mit Anmeldung, sonst nichts), `leitstand_leser` und `leitstand_loescher` (beide ohne Anmeldung)
  einmal anlegen; `leitstand` ist Mitglied von Leser und Löscher, damit die Migration ihnen ihre
  Funktionen übergeben kann. Für `leitstand` und `leitstand_dienst`: `search_path = pg_catalog, pg_temp`
  und `row_security = off` (Abschnitt „Nach der Sicherheitsprüfung“). Die Rechte vergeben Migration und
  Abgleich selbst. Empfohlen: eigene Besitzerrolle für den Abgleich (ebenda).
- **Geheimnisse:** Passwörter beider Rollen; privater Signaturschlüssel (erzeugt mit
  `einrichten.mjs schluessel`, der öffentliche Teil kommt per Pull Request ins Spiel); Bearer für Icinga.
- **Icinga:** HTTP-Prüfung auf `/gesund` mit Zertifikatsablauf; Prüfung auf `/gesund/zaehlung`: Warnung ab 3
  Fehlversuchen in der Stunde, kritisch ab 10 oder bei aktiver Bremse; Warnung bei vielen verworfenen
  Antworten (`verworfen1h`, etwa ab 50) oder ruhendem Einrichten (`sperre.einrichtenIps` > 0); Meldung bei
  jeder Anmeldung und jedem neuen Passkey. Später gemeldete Level.
- **Sicherung:** Das Schema `leitstand` liegt in derselben Datenbank und ist in der bestehenden Sicherung
  enthalten; der Wiederherstellungstest muss es einschließen. Der Signaturschlüssel gehört in die
  Sicherung der Geheimnisse. Ist er verloren: neuen Schlüssel erzeugen, öffentlichen Teil mit neuer Nummer
  ins Spiel, der Leitstand signiert alle gültigen Namen neu.
- **CI:** `images.yml` baut das Image mit (Matrix wie Abgleich, Spiel, Treff, Prüfer) und setzt `:betrieb`
  mit den anderen (ADR 0062).

Bis der Betrieb steht, ist der Leitstand nur gebaut und geprüft; das Spiel merkt davon nichts.

## Umgesetzt in Stufe 1

Gebaut wie oben, mit diesen Abweichungen und Ergänzungen:

- **Dateien:** Statt einzelner Dateien für Statistik, Fehler und Profile liegt alles Lesende in
  `server/leitstand/ansichten.mjs`; Protokoll, Sperren und Hashes teilen sich `server/leitstand/gemeinsam.mjs`.
  `aktionen` kommt mit Stufe 2.
- **Die Seite** ist ohne `// @ts-check`: Die Typen der WebAuthn-Objekte im Browser hätten mehr Umwandlungen
  als Nutzen gebracht. Geprüft wird sie stattdessen im Browser (`leitstand-seite-pruefen.mjs`), mit CSP,
  Trusted Types und Konsole.
- **Gemeinsame `server/package.json`:** `@simplewebauthn/server` steht neben `pg`. Das Image des Abgleichs
  bekommt das Paket damit auch mit, benutzt es aber nicht. Eine eigene Paketdatei für zwei Dateien wäre mehr
  Pflege als Nutzen.
- **`server/netz.mjs`:** Bremse je IP und vertrauter Proxy, bisher in `abgleich-dienst.mjs`, jetzt für beide
  Dienste. Das Image des Abgleichs kopiert die Datei mit.
- **Abgleich:** vergibt beim Start die Leserechte (`leitstandRechte` in `datenbank.mjs`; Leserolle über
  `ABGLEICH_LEITSTAND_LESER`, Schema `ABGLEICH_LEITSTAND_SCHEMA`, Vorgaben `leitstand_leser` und
  `leitstand`) und ruft nach dem Löschen eines Profils und nach dem Aufräumen
  `leitstand.protokoll_geloeschte()` auf. Ohne Leitstand passiert dabei nichts.
- **Gold und Platin zusammen** zeigt die Statistik nur, wenn auch der Rest des Levels 0 oder mindestens 5
  Profile umfasst; sonst ließe sich eine kleine Gruppe aus der Differenz ablesen.
- **Ohne Datenbank** (nur Entwicklung) läuft der Dienst auf PGlite im Speicher und schreibt den
  Einrichtungscode gleich in die Ausgabe, weil die Kommandozeile diese Datenbank nicht erreicht.
- **CI:** ein eigener Job `leitstand` in `ci.yml` (PGlite, über den Draht, Postgres 18 mit echten Rollen,
  dann die Seite in Chrome); `images.yml` prüft gegen Postgres 18 mit und baut das Image. Für ältere Stände
  ohne Leitstand-Image lässt „freigeben“ dessen `:betrieb` stehen.

## Umgesetzt in Stufe 2

Eingriffe an Profilen und an der Bestenliste, der Teil `betreiber` im Spiel. Gebaut wie oben, mit diesen
Abweichungen und Ergänzungen:

- **Dateien:** `server/leitstand/aktionen.mjs` (Register, Wege `/api/aktion` und `/api/zuruecknehmen`),
  `server/leitstand/signatur.mjs` (P-256), `server/leitstand/stand.mjs` (Stand lesen, für Ansichten und
  Aktionen), `server/betreiber-teil.mjs` (der Abgleich baut den Teil und vermerkt die Zustellung),
  `server/quellkarten.mjs` (Auflösen der Stellen, auch für `werkzeug/fehler-aufloesen.mjs`),
  `src/logik/betreiber.ts` (Regeln, Lesen, Bauen, Overlay), `src/spiel/betreiber-ablage.ts`.
- **Aktionen:** `punkte`, `name`, `name-frei`, `level`, `level-zurueck`, `frei`, `frei-weg` für Profile,
  `lauf-ungueltig`, `lauf-loeschen`, `lauf-aendern` für die Bestenliste. Jede braucht einen Grund (3 bis 200
  Zeichen, ohne Steuer- und Formatzeichen) und eine Kennung `einmal` (Unique-Index im Protokoll). Eine
  Aktion, die nichts ändern würde (derselbe Name, derselbe Wert), antwortet 409. Höchstens 10.000 Punkte je
  Eingriff, als Summe zwischen −10.000.000 und 10.000.000.
- **Rückgängig:** Der Protokolleintrag hält in `nachher.wirkung` fest, welche Zeilen in
  `leitstand.aenderung` er ein- und ausgeschaltet hat (bei Läufen `nachher.zeilen`). Zurückgenommen wird nur,
  wenn der Zustand noch genau dem `nachher` entspricht; sonst 409 mit dem Hinweis, erst den neueren Eingriff
  zurückzunehmen. Eine Rücknahme ist selbst ein Eingriff und lässt sich zurücknehmen. Die Seite bietet
  „Rückgängig“ 30 Sekunden in einer Leiste an, danach im Profil, in der Bestenliste und im Protokoll.
- **Bestenliste:** Korrekturen laufen über zwei Funktionen der neuen Rolle `leitstand_korrektor` (ohne
  Anmeldung): `lauf_zeilen(nr)` sperrt alle Zeilen derselben Kennung und desselben Levels,
  `lauf_setzen(…)` ändert Status, Rang, Bälle, Zeit und `korrigiert`. Der Korrektor darf auf
  `bestenliste_lauf` nur diese Spalten lesen und schreiben; eine Zeile anlegen oder löschen kann er nicht.
  Öffentlich und auf dem Gerät erscheint ein ungültiger oder gelöschter Lauf als „abgelehnt“, ohne Grund.
  Reicht ein zweites Gerät einen schon korrigierten Lauf zu zweit nach, bekommt seine Zeile denselben
  Status. Das Aufräumen nach sieben Tagen lässt korrigierte Zeilen stehen; sie gehen nach 400 Tagen.
- **Abgleich-Migration `betreiber-1`:** eine benannte Migration in eigener Tabelle
  `abgleich_migration_teil` statt der nächsten Nummer, damit parallele Migrationen anderer Teile (Markt)
  nicht kollidieren. Sie fügt nur `bestenliste_lauf.korrigiert` hinzu.
- **Leitstand-Migration 3:** `aenderung`, `profil_stand`, `bestenliste_korrektur`, `protokoll.einmal`, die
  Funktionen `bestenliste_eintraege` (Leser), `lauf_zeilen` und `lauf_setzen` (Korrektor). Das Aufräumen
  löscht beendete Eingriffe und inaktive Korrekturen nach 400 Tagen; ein gelöschtes Profil nimmt seine
  Eingriffe sofort mit.
- **Spiel:** Der Abgleich verwirft den Teil `betreiber` vom Gerät und hängt den frischen an die Antwort,
  auch beim Koppeln. Fehler beim Lesen der Eingriffe brechen den Abgleich nie ab (Rechte werden vorher
  geprüft, dazu ein Sicherungspunkt). Im Spiel gelten Name, Punkte, gesetzte Levelwerte und
  Freischaltungen beim Lesen; gespeichert bleibt das Gespielte, offline gilt der zuletzt empfangene Teil.
  Der Name wird nur beim Anlegen eines Profils gewürfelt; eine spätere Namenswahl, die gesperrt werden
  müsste, gibt es nicht.
- **Signatur:** `einrichten.mjs schluessel <datei>` erzeugt den privaten Schlüssel (Datei 0600) und gibt den
  öffentlichen aus. Ohne `LEITSTAND_SIGNATUR_DATEI` gehen Namen unsigniert hinaus; das Spiel braucht die
  Signatur erst im Treff (Stufe 3). Der öffentliche Schlüssel kommt mit Stufe 3 nach
  `BETREIBER_SCHLUESSEL` in `src/logik/betreiber.ts`.
- **Quellkarten:** `LEITSTAND_QUELLKARTEN` zeigt auf einen Ordner (nur lesen) mit den Artefakten
  `quellkarten-<tag>` der Baue, gern je Bau ein Unterordner. Der Fehlerbericht zeigt dann bis zu 20 Stellen
  im Quelltext; Fehlermeldungen nennen keine Pfade des Servers.
- **Prüfungen:** `leitstand-pruefen.mjs` Teile 19 bis 21c (Eingriffe, Rechte, Bestenliste, gelöschtes
  Profil, Signatur, Quellkarten) und das Nachziehen eines Schemas aus Stufe 1 und eines Abgleichs ohne
  `betreiber-1`; `leitstand-seite-pruefen.mjs` mit Gutschrift, Umbenennen, Level, Korrektur und je
  Rückgängig auf Handy und Desktop; `betreiber-pruefen.mjs` (neu, ohne Browser); `profile-pruefen.mjs`
  Teil 6 (Kachel, Punkte, Overlay im Spiel).

### Umstellung im Betrieb für Stufe 2

Einmalig, als Superuser:

```sql
CREATE ROLE leitstand_korrektor NOLOGIN;
GRANT leitstand_korrektor TO leitstand;
```

Dann in dieser Reihenfolge, wie bisher je ein Lauf, der endet:

1. `abgleich-migration` (oder der Abgleich selbst, wenn er noch migriert): legt `abgleich_migration_teil`
   an, führt `betreiber-1` aus und gibt dem Korrektor seine Spalten (`ABGLEICH_LEITSTAND_KORREKTOR`, Vorgabe
   `leitstand_korrektor`).
2. `abgleich` und `pruefer` mit dem neuen Image (es enthält `server/betreiber-teil.mjs`).
3. `leitstand-migration`: Migration 3; `LEITSTAND_ABGLEICH_ROLLE` muss gesetzt sein, sonst kann der
   Abgleich den Teil nicht lesen (der Lauf weist darauf hin), `LEITSTAND_KORREKTOR_ROLLE` nur bei anderem
   Namen.
4. `leitstand` mit, falls gewünscht, `LEITSTAND_SIGNATUR_DATEI` (Geheimnis, nur lesbar für den Dienst) und
   `LEITSTAND_QUELLKARTEN` (Volume, nur lesen).

Fehlt die Rolle `leitstand_korrektor`, bricht die Leitstand-Migration mit dem passenden `CREATE ROLE` ab.

## Umgesetzt: Markt-Moderation

Nach den Entscheidungen des Betreibers vom 01.01.2027, beschrieben in
[ADR 0101](../decisions/0101-markt-moderation-im-leitstand.md). Abweichend vom Entwurf oben:

- **Löschen ist endgültig** (DELETE, Stimmen, Favoriten und Meldungen mit), nur mit eingetipptem Namen des
  Levels und ohne Rückgängig. Den Status `entfernt` setzt „Freigabe entziehen“.
- **Rechte:** nicht `SELECT` und `UPDATE` für den Dienst, sondern eine eigene Rolle ohne Anmeldung,
  `leitstand_moderator`, mit zehn Funktionen (Leitstand-Migration 4) und Spaltenrechten vom Abgleich
  (`MODERATOR_SPALTEN`). Wer gemeldet, bewertet oder gemerkt hat, kann sie nicht lesen.
- **Sperre der Erbauer** als eigene Tabelle `markt_sperre` des Markts (Migration `moderation-1`), als Filter
  beim Lesen; der Status der Level bleibt.
- **Meldungen** bekommen `erledigt`; das Zurückholen schließt sie, Rückgängig öffnet genau diese wieder.
- **Dateien:** `server/leitstand/markt.mjs` (Wege `/api/markt/liste`, `/api/markt/level`,
  `/api/markt/erbauer`, die fünf Aktionen im Register von `aktionen.mjs`), `server/leitstand/markt-bild.mjs`
  (Skizze), Reiter „Markt“ auf der Seite, Karte „Markt“ auf der Übersicht und im Profil,
  `/gesund/zaehlung` mit `marktGemeldet`.
- **Prüfungen:** `leitstand-pruefen.mjs` Teil 24 und die Rechte des Moderators in Teil 1 und 18 (PGlite, über
  den Draht, Postgres 18), `leitstand-seite-pruefen.mjs` mit Zurückholen, Rückgängig, Sperren, Entsperren und
  Löschen auf Handy und Desktop, `levelmarkt-pruefen.mjs` (gesperrte Erbauer, erledigte Meldungen),
  `betreiber-pruefen.mjs` (Skizze).

### Umstellung im Betrieb für die Markt-Moderation

Einmalig, als Superuser (`leitstand` steht für die Besitzerrolle des Leitstands):

```sql
CREATE ROLE leitstand_moderator NOLOGIN;
GRANT leitstand_moderator TO leitstand;
```

Dann in dieser Reihenfolge:

1. `abgleich-migration` (oder der Abgleich selbst, wenn er noch migriert): führt die Markt-Migration
   `moderation-1` aus und gibt dem Moderator seine Spalten (`ABGLEICH_LEITSTAND_MODERATOR`, Vorgabe
   `leitstand_moderator`). Fehlt die Rolle noch, läuft er trotzdem und warnt.
2. `abgleich` und `pruefer` mit dem neuen Image.
3. `leitstand-migration`: Migration 4 (`LEITSTAND_MODERATOR_ROLLE` nur bei anderem Namen). Fehlt die Rolle,
   bricht sie mit dem passenden `CREATE ROLE` ab.
4. `leitstand`.

Wird die Rolle erst nach Schritt 1 angelegt, vergibt der nächste Start des Abgleichs (oder von
`abgleich-migration`) die Rechte. Bis dahin antwortet der Reiter „Markt“ mit einem Hinweis; der Rest des
Leitstands läuft.

## Umgesetzt in Stufe 3

Beschrieben in [ADR 0103](../decisions/0103-leitstand-stufe-3.md). Abweichend vom Entwurf oben:

- **Tabellen beim Abgleich, nicht `leitstand.stat_*`:** Der Abgleich nimmt die Meldungen an und besitzt die
  Tabellen `stat_level`, `stat_tod`, `stat_bau` (benannte Migration `statistik-1`); der Leitstand liest sie über
  drei Funktionen des Lesers, schon über den Zeitraum zusammengezählt (Leitstand-Migration `zaehler-1`, benannt
  wie beim Abgleich in `leitstand.migration_teil`). Nur `stat_treff` liegt im Schema des Leitstands.
- **„Gruppe“ heißt Meldung:** jede Zelle trägt `meldungen` (Geräte an Tagen). Unter 5 zeigt der Leitstand nichts.
- **Keine Verdichtung zu Wochensummen:** Die Tagessummen werden nach 90 Tagen gelöscht. Verdichten kommt, wenn
  längere Zeiträume gebraucht werden.
- **Treff über einen eigenen Port** (`TREFF_ZAEHLUNG_PORT`), stündlich abgeholt (`LEITSTAND_TREFF`); gezählt werden
  geöffnete Räume und Räume mit zwei Kindern. Tode zu zweit kommen aus dem Spiel selbst (Teil „zusammen“).
- **Namen im Treff noch nicht:** Der Treff trägt weiter nur den gewürfelten Namen; die Prüfung im Spiel
  (`nameGilt`) ist bereit, gebaut wird es nach dem Umbau des Treffs für den Levelmaker zu zweit.
- **Rückfragenummer** (Antwort 11): neun Ziffern mit Damm-Prüfziffer, als Teil `rueckfrage` des Profils; Suche unter
  „Profile“ im Leitstand, gebremst (10 je 10 Minuten) und protokolliert.
- **Signatur im Spiel:** Repository-Variable `BETREIBER_SCHLUESSEL` → Build-Argument `VITE_BETREIBER_SCHLUESSEL`.
  Der Leitstand signiert vorher alle geltenden Namen nach (Funktion `name_signieren` des Besitzers, Protokoll
  `namen-signiert`), die Übersicht zeigt „Namen vom Betreiber“: gesetzt, signiert, auf dem Gerät angekommen.
- **Dateien:** `src/logik/statistik.ts`, `src/logik/rueckfrage.ts`, `src/spiel/statistik-ablage.ts`,
  `src/spiel/rueckfrage-ablage.ts`, `server/statistik.mjs`, `server/leitstand/zaehler.mjs`,
  `server/leitstand/namen.mjs`; Bereich „Anonyme Zähler“ unter „Statistik“, Suche „Nummer suchen“ unter „Profile“,
  Karte „Namen vom Betreiber“ auf der Übersicht, `/gesund/zaehlung` mit `rueckfragen1h`.
- **Prüfungen:** `statistik-pruefen.mjs` (Weg, Grenzen, Bremse, Aufräumen; PGlite und über den Draht),
  `leitstand-pruefen.mjs` Teil 25 (Rückfragenummer) und 26 (Zähler, Treff), Teil 21c (Nachsignieren),
  `leitstand-seite-pruefen.mjs` (Wärmekarte, Abbruch, Treff, Versionen, Nummer suchen), `treff-pruefen.mjs`
  Teil 9, `betreiber-pruefen.mjs` (Schlüssel aus dem Bau), `rueckfrage-spiel-pruefen.mjs` (Elternbereich,
  gültige und gefälschte Signatur, Nummer beim Dienst, ohne Online).

### Umstellung im Betrieb für Stufe 3

Keine neue Rolle. In dieser Reihenfolge, damit nie ein Name verschwindet:

1. `abgleich-migration` (oder der Abgleich selbst): Migration `statistik-1`, Spaltenrechte des Lesers auf die
   drei Tabellen. Dann `abgleich` mit dem neuen Image; ab jetzt nimmt er `POST /statistik` an. Der Proxy leitet
   den Weg weiter wie die anderen Wege des Dienstes.
2. `leitstand-migration`: Migration `zaehler-1`. Dann `leitstand`; bis dahin zeigt „Anonyme Zähler“ nur einen
   Hinweis.
3. Treff: `TREFF_ZAEHLUNG_PORT` (etwa 8798) mit `TREFF_ZAEHLUNG_HOST=0.0.0.0` im Container, den Port nicht
   veröffentlichen und nicht über den Proxy; Leitstand: `LEITSTAND_TREFF=http://treff:8798` (beide im selben
   internen Netz).
4. Schlüssel erzeugen, falls noch keiner da ist, mit dem Leitstand-Image in einen Ordner für Geheimnisse:
   `docker run --rm --user 10001:10001 -v <ordner>:/aus <leitstand-image> node server/leitstand/einrichten.mjs schluessel /aus/leitstand-signatur.jwk`.
   Die Datei ist danach nur für 10001 lesbar (0600); die ausgegebene JSON-Zeile aufheben.
5. Die Datei als Geheimnis nur in `leitstand` einbinden (etwa `/run/secrets/leitstand-signatur`) und
   `LEITSTAND_SIGNATUR_DATEI` darauf setzen; `leitstand` neu starten. Er signiert beim Start alle Namen nach.
6. Warten, bis die Übersicht unter „Namen vom Betreiber“ alle als angekommen zeigt (Geräte, die lange nicht
   online waren, holen die Signatur beim nächsten Abgleich).
7. Erst dann die Repository-Variable `BETREIBER_SCHLUESSEL` auf die JSON-Zeile setzen und das Spiel neu bauen
   lassen (nächster Push auf `main` oder Images-Lauf von Hand).

Wird der Schlüssel gewechselt, dasselbe in dieser Reihenfolge mit neuer Nummer: neue Datei, Leitstand neu
starten, warten, dann die Variable. Die Variable enthält dabei beide Schlüssel, bis alle Namen neu signiert
angekommen sind.

## Nach der Sicherheitsprüfung

Eine unabhängige Prüfung vor dem Livegang fand zwei hohe Befunde, beide mit Nachweis. Beide sind behoben,
die Nachweise laufen als Teile 16 bis 18 in `werkzeug/leitstand-pruefen.mjs` mit: vor der Änderung rot,
danach grün.

### H1: Der Abgleich konnte Code als Rolle des Leitstands ausführen lassen

Wem eine Tabelle gehört, der kann eine Zeilenrichtlinie mit eigener Funktion auf sie setzen oder sie durch
eine Sicht ersetzen. Liest eine andere Rolle die Tabelle, läuft diese Funktion **als die lesende Rolle**.
Der Abgleich besitzt seine Tabellen. Mit eingeschleustem Code im öffentlichen Abgleich hätte er so über
`protokoll_geloeschte()` (als Besitzer des Schemas `leitstand`) oder über die Lesezugriffe des Dienstes
einen eigenen Passkey in `zugang` schreiben können. Das stündliche Aufräumen hätte es ausgelöst. Ein
Schema namens `leitstand_dienst` hätte über den `search_path` (`"$user"` steht vorn) Tabellen ohne
Schema-Präfix umgeleitet.

Jetzt:

- **Keine Rolle mit Rechten im Leitstand liest Tabellen des Abgleichs.** Gelesen wird über Funktionen im
  Schema `leitstand` (`abgleich_profile`, `abgleich_zaehlung`, `bestenliste_laeufe`, `fehler_berichte`,
  `profile_vorhanden`), `SECURITY DEFINER`, Besitzer `leitstand_leser`: ohne Anmeldung, mit `SELECT` nur auf
  die angezeigten Spalten (in der Bestenliste nicht mehr den ganzen Lauf, Befund N3), sonst nichts. Läuft
  dort fremder Code, kann er nichts schreiben und nichts vom Leitstand lesen.
- **`protokoll_geloeschte()` gehört `leitstand_loescher`** (ohne Anmeldung): `SELECT` und `UPDATE` nur auf
  `ziel_art, ziel, vorher, nachher` von `protokoll` und `EXECUTE` auf `profile_vorhanden`. Sie fasst keine
  Tabelle des Abgleichs selbst an.
- **Jede Funktion** hat `SET search_path = pg_catalog, pg_temp` und `SET row_security = off`: Eine
  Zeilenrichtlinie führt dann zu einem Fehler statt zu fremdem Code.
- **Dienst und Kommandozeile** stellen in jeder Transaktion `search_path` und `row_security` genauso ein
  (`abgeschirmt` in `gemeinsam.mjs`) und nennen jede Tabelle mit Schema. Im Betrieb zusätzlich
  `ALTER ROLE … SET`, siehe unten.
- **Optional: eigene Besitzerrolle für den Abgleich.** Dann besitzt die Laufzeitrolle nichts mehr und darf
  nichts anlegen; sie kann keine Zeilenrichtlinie setzen und keine Tabelle tauschen. Migrationen laufen in
  einem eigenen, kurzen Lauf (`node server/abgleich-einrichten.mjs migrieren`, gleiches Image wie der
  Abgleich). Ohne diese Umstellung läuft alles wie bisher; der Abgleich startet auch ohne `CREATE`-Recht,
  wenn keine Migration aussteht (`einrichten` ändert dann nichts am Schema).

### H2: Aussperren ohne Anmeldung von einer IP

Eine erfundene Credential-ID zählte als Fehlversuch für alle, bevor irgendeine Herausforderung geprüft
war. Elf solche Anfragen hielten die Anmeldung 15 Minuten an, beliebig wiederholbar. Fünf falsche
Einrichtungscodes hielten das Einrichten für alle eine Stunde an und verwarfen den gültigen Code. Auch die
Bestätigung in einer laufenden Sitzung scheiterte während der Sperre.

Jetzt (Abschnitt „Gegen Durchprobieren“): Eine gültige Signatur geht immer durch, die Bremse hält nur
Fehlschläge auf. Gezählt wird nur mit offener Herausforderung und bekanntem Passkey. Die Einrichtungsruhe
gilt nur je IP, kein Code wird verworfen; `einrichten.mjs code` hebt sie auf, `einrichten.mjs entsperren`
hebt Bremse und Ruhe auf.

**Antwort 7 des Betreibers** („Sperre nach 10 Fehlversuchen“) bleibt als Bremse: Nach 10 Fehlschlägen in 10
Minuten antwortet der Dienst 15 Minuten lang auf jeden weiteren Fehlschlag mit 429, Icinga meldet es. Sie
sperrt aber den richtigen Passkey nicht aus. Raten verhindert ein Passkey ohnehin; eine Sperre, die auch die
gültige Anmeldung anhält, hätte nur Angreifern genützt, die den Betreiber aussperren wollen.

### Niedrige Befunde

- **N1:** Ins Protokoll kommen nur feste Gründe (`GRUENDE` in `gemeinsam.mjs`), nie der Fehlertext der
  Bibliothek. Die Konsole bekommt bei Datenbankfehlern nur Code und Meldung, keine Werte.
- **N2:** höchstens 256 offene Herausforderungen, Abgelaufenes fällt beim Anlegen weg; die Bremsen je IP
  und der vertraute Proxy kennen IPv6 (Bündelung je /64, CIDR in `LEITSTAND_VERTRAUTER_PROXY`).
- **N3:** siehe H1, Spaltenrechte auf `bestenliste_lauf`.
- Außerdem: `supportedAlgorithmIDs` auch beim Anlegen eines Passkeys; `/api/bestenliste` ohne volle
  Profil-ID; `LEITSTAND_SCHEMA` wird geprüft.

### Umstellung im Betrieb

Einmalig, als Superuser (`psql`), Rollennamen wie im Plan; `abgleich` steht für die heutige Rolle des
Abgleichs, `<db>` für die Datenbank.

**1. Rollen des Leitstands** (neu oder ergänzt):

```sql
CREATE ROLE leitstand_leser NOLOGIN;
CREATE ROLE leitstand_loescher NOLOGIN;
GRANT leitstand_leser, leitstand_loescher TO leitstand;
ALTER ROLE leitstand        SET search_path = pg_catalog, pg_temp;
ALTER ROLE leitstand        SET row_security = off;
ALTER ROLE leitstand_dienst SET search_path = pg_catalog, pg_temp;
ALTER ROLE leitstand_dienst SET row_security = off;
```

**2. Eigene Besitzerrolle des Abgleichs** (empfohlen, in einer Transaktion):

```sql
BEGIN;
CREATE ROLE abgleich_besitzer LOGIN PASSWORD '…';           -- Passwort als eigenes Geheimnis
ALTER TABLE public.abgleich_migration OWNER TO abgleich_besitzer;
ALTER TABLE public.abgleich_profil    OWNER TO abgleich_besitzer;
ALTER TABLE public.abgleich_kopplung  OWNER TO abgleich_besitzer;
ALTER TABLE public.abgleich_geloescht OWNER TO abgleich_besitzer;
ALTER TABLE public.bestenliste_lauf   OWNER TO abgleich_besitzer;   -- die Folge bestenliste_lauf_nr_seq zieht mit
ALTER TABLE public.fehler_bericht     OWNER TO abgleich_besitzer;
-- damit der laufende Abgleich bis zum ersten Migrationslauf weiterarbeitet (der vergibt dasselbe)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.abgleich_profil, public.abgleich_kopplung,
  public.abgleich_geloescht, public.bestenliste_lauf, public.fehler_bericht TO abgleich;
GRANT SELECT ON public.abgleich_migration TO abgleich;
GRANT USAGE, SELECT ON SEQUENCE public.bestenliste_lauf_nr_seq TO abgleich;
GRANT USAGE, CREATE ON SCHEMA public TO abgleich_besitzer;
REVOKE CREATE ON SCHEMA public FROM abgleich, PUBLIC;
REVOKE CREATE ON DATABASE <db> FROM abgleich, PUBLIC;
COMMIT;
```

Gehört der Rolle `abgleich` die Datenbank oder das Schema `public`, zuerst
`ALTER DATABASE <db> OWNER TO abgleich_besitzer;` und `ALTER SCHEMA public OWNER TO abgleich_besitzer;` –
Besitzer dürfen immer anlegen. Prüfen (alles muss `f` sein):

```sql
SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname = 'abgleich';
SELECT pg_has_role('abgleich', d.datdba, 'USAGE') FROM pg_database d WHERE datname = current_database();
SELECT has_schema_privilege('abgleich', 'public', 'CREATE');
SELECT pg_has_role('abgleich', c.relowner, 'USAGE') FROM pg_class c WHERE c.oid = 'public.abgleich_profil'::regclass;
```

Der Migrationslauf prüft dasselbe und bricht sonst ab. Die Umstellung ist gegen ein echtes Postgres
nachgespielt: Abgleich startet vor und nach jedem Schritt, seine Laufzeitrolle kann danach weder eine
Zeilenrichtlinie setzen noch eine Tabelle anlegen, umbenennen oder ein Schema anlegen.

**3. Reihenfolge der Dienste**, jeder neue Lauf vor dem, der von ihm abhängt (`depends_on` mit
`service_completed_successfully`):

1. `abgleich-migration` (neu, Image des Abgleichs): `node server/abgleich-einrichten.mjs migrieren`,
   `PGUSER=abgleich_besitzer` mit dessen Passwortdatei in `ABGLEICH_DB_PASSWORT_DATEI`,
   `ABGLEICH_DIENST_ROLLEN=abgleich` (mit Komma die Rolle des Prüfers, falls er eine eigene hat),
   `ABGLEICH_LEITSTAND_LESER=leitstand_leser`. Läuft bei jedem Start einmal und endet.
2. `abgleich` und `pruefer` wie bisher, nach der Migration.
3. `leitstand-migration` wie bisher (übergibt die Funktionen an Leser und Löscher).
4. `leitstand`.

Ohne Schritt 2 und ohne `abgleich-migration` funktioniert Schritt 1 auch: Dann vergibt der Abgleich die
Leserechte beim Start selbst. Ein Release mit neuer Migration des Abgleichs braucht nach der Umstellung den
Migrationslauf; ohne ihn bricht der Abgleich mit einer klaren Meldung ab.

**Rückweg** (falls nötig):

```sql
BEGIN;
ALTER TABLE public.abgleich_migration OWNER TO abgleich;    -- ebenso die anderen fünf Tabellen
GRANT CREATE ON SCHEMA public TO abgleich;
COMMIT;
```

Dann den Dienst `abgleich-migration` aus der Compose-Datei nehmen; der Abgleich migriert und vergibt wieder
selbst. `abgleich_besitzer` kann bleiben oder mit `DROP OWNED BY abgleich_besitzer; DROP ROLE
abgleich_besitzer;` gehen (erst nach dem Übertragen der Tabellen). Die Rollen des Leitstands aus Schritt 1
bleiben in jedem Fall.

## Umfang

Grobe Schätzung, ohne Gewähr:

| Stufe | Neu | Geändert | Zeilen (mit Prüfungen) | CI |
|---|---|---|---|---|
| 1 | `server/leitstand-dienst.mjs`, `server/leitstand/` (schema, anmeldung, aktionen, statistik, fehler, profile, einrichten), `server/leitstand/seite/`, `deploy/leitstand.Dockerfile`, zwei Prüfungen, Attrappe | `datenbank.mjs` (Rechte), `abgleich-dienst.mjs` (Rechte beim Start), `server/package.json`, `ci.yml`, `images.yml`, `datenschutz.html`, `docs/dateien.md` | etwa 2 500 | etwa 1 Minute mehr |
| 2 | `src/logik/betreiber.ts`, `server/leitstand/signatur.mjs`, `betreiber-pruefen.mjs` | `abgleich.ts` (`TEIL_ART`), `abgleich-dienst.mjs`, `bestenliste.mjs` (Namen, Nachprüfung), `datenbank.mjs` (Migration), `erfolge-ablage.ts`, `fanshop-ablage.ts`, `profil-ablage.ts`, Namenswahl im Menü, Seite, Prüfungen, `datenschutz.html`, `docs/spielen.md` | etwa 2 000 | wenige Sekunden |
| 3 | Zähler im Spiel, `POST /statistik`, Wärmekarte | `treff.mjs`, `fern-protokoll.ts` (`hallo` Fassung 4 mit Namen), `fern-spiel.ts`, Seite, `datenschutz.html` | etwa 1 200 | wenige Sekunden |

Laufend: ein Container mehr (unter 100 MB Speicher im Leerlauf), zwei Pakete mehr unter Pflege, keine
fremden Dienste.

## Risiken

- **Viel Macht an einer Stelle.** Schreibrechte auf alle Online-Profile machen den Leitstand zum lohnenden
  Ziel. Dagegen stehen Passkey, getrenntes Schema, Protokoll und Icinga. Ein Fehler in der Seite wiegt
  schwerer als im Spiel; die CSP ist darum streng und geprüft.
- **Ältere Baue** zeigen Änderungen erst nach dem nächsten Start. Das ist kurz, aber sichtbar: Ein Kind sieht
  für einen Start die alten Punkte.
- **Wirkung auf Freischaltungen.** Ein gesenktes Level kann spätere sperren. Der Dialog sagt es vorher.
- **Gleichzeitig PR #65.** Die Namenswahl und die Freischaltung des Levelmakers liegen in dessen Bereich.
  Stufe 2 kommt danach.
- **PGlite und Rollen** (geklärt zu Beginn von Stufe 1): PGlite 0.6 kann `CREATE ROLE`, `SET ROLE`, Rechte
  auf einzelne Spalten und verweigert `UPDATE`, `DELETE` und `CREATE` wie Postgres. Die Prüfungen laufen
  darum schon in der CI mit echten Rollen; der Lauf gegen Postgres 18 prüft es noch einmal.
- **`__Host-` auf `localhost`** (geklärt zu Beginn von Stufe 1): Chrome behandelt `http://localhost` und
  `http://127.0.0.1` als sicheren Kontext, nimmt dort `__Host-`-Cookies mit `Secure` an und schickt sie
  zurück. Auch der virtuelle Authenticator legt dort Passkeys an (`rpID` `localhost`). Es braucht keinen
  anderen Cookie-Namen für Prüfungen.

## Fragen an den Betreiber und seine Antworten

Am 31.12.2026 hat der Betreiber alle zwölf Fragen so beantwortet, wie empfohlen. Das gilt jetzt:

1. **„Gesenkt bleibt gesenkt“ und neues Spielen:** Ein Lauf, den das Kind **nach** der Änderung wirklich
   besser spielt, zählt wieder (Teil `nachgespielt`). Der Abgleich bringt den alten Wert nie zurück.
2. **Hinweis an das Kind:** vorerst keiner, auch nicht bei Punkten vom Betreiber.
3. **Korrekturen in der Bestenliste** werden öffentlich nicht gekennzeichnet. Der Grund bleibt im Leitstand.
4. **Betreibernamen:** 2 bis 24 Zeichen nach der Regel oben, ohne Nummer dahinter, ohne besonderes Zeichen
   in der Liste. Keine Klarnamen von Kindern.
5. **Protokoll:** 400 Tage. Einträge zu gelöschten Profilen verlieren sofort Profil-ID und Werte.
6. **Einrichtungscode** über die Kommandozeile.
7. **Sperre für alle:** 15 Minuten nach 10 Fehlversuchen in 10 Minuten, mit Meldung an Icinga. Umgesetzt als
   Bremse für Fehlschläge: Der richtige Passkey kommt auch dann durch (Abschnitt „Nach der Sicherheitsprüfung“).
8. **Frische Bestätigung** nur für Passkeys anlegen und sperren.
9. **Profile ansehen** wird protokolliert.
10. **Stellen in Fehlerberichten auflösen** mit den Quellkarten des Baus, in Stufe 2.
11. **Rückfragenummer im Elternbereich** (Name, Zahl und Nummer), mit Stufe 3.
12. **Statistik** nur für den Betreiber, keine Ausfuhr.

## Nicht in diesem Plan

- Der Markt selbst und seine Tabellen (Plan zum Levelmaker, Stufe 3).
- Ein zweiter Benutzer oder Rollen im Leitstand. Es gibt nur den Betreiber.
- Daten von Profilen, die nie online waren.
- Eine Ausfuhr einzelner Profile.
