# 0096 — Leitstand: eigener Dienst unter eigener Adresse, Passkey als einziger Zugang, Eingriffe als Teil `betreiber`, den nur der Dienst schreibt

- **Status:** angenommen (Abnahme durch den Betreiber am 31.12.2026); Stufe 1 und 2 gebaut; Markt-Moderation in [0101](0101-markt-moderation-im-leitstand.md); Stufe 3 in [0103](0103-leitstand-stufe-3.md)
- **Datum:** 2026-12-31
- **Plan:** [Leitstand für den Betreiber](../plaene/2026-12-31-leitstand.md), Entscheidungen des Betreibers vom 31.12.2026
- **Ergänzt und ändert:** [0094](0094-levelmaker-und-markt.md) Punkt 10 (Leitstand)
- **Berührt:** [0047](0047-profile-auf-dem-geraet.md) und [0052](0052-weiterspielen-auf-anderen-geraeten.md) (Zusammenführen), [0060](0060-weltweite-bestenliste.md) und [0080](0080-pruefer-heilt-und-bestenliste-vorlaeufig.md) (Bestenliste), [0044](0044-profile-koop-level-und-fell-im-fanshop.md) (Namen nur aus Wortlisten), [0088](0088-fehlerberichte.md) (Fehlerberichte), [0066](0066-ein-schalter-online.md) und [0070](0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md) (Datenschutz)
- **Betrifft:** neu `server/leitstand-dienst.mjs`, `server/leitstand/`, `deploy/leitstand.Dockerfile`, `src/logik/betreiber.ts`; geändert `server/datenbank.mjs`, `abgleich-dienst.mjs`, `bestenliste.mjs`, `src/logik/abgleich.ts`, `src/spiel/erfolge-ablage.ts`, `fanshop-ablage.ts`, `profil-ablage.ts`, `src/datenschutz.html`, CI; mit Stufe 2 neu `server/betreiber-teil.mjs`,
  `server/quellkarten.mjs`, `server/leitstand/aktionen.mjs`, `signatur.mjs`, `stand.mjs`, `src/spiel/betreiber-ablage.ts`

## Kontext

ADR 0094 hat einen Leitstand für den Betreiber beschlossen: eine eigene Webseite, vom Handy bedienbar, mit
Statistik, Fehlerberichten, Markt-Moderation und Schreibzugriff auf jedes Online-Profil. Am 31.12.2026 hat
der Betreiber die Inhalte genauer festgelegt (Plan, Abschnitt „Worum es geht“):

- Adresse `leitstand.fehntjer-woelfe.de`, getrennt von `games.` und `api.`, nicht in der App.
- Anmeldung mit Passkey, Schutz gegen Raten, kurze Sitzungen, Schutz gegen fremde Formulare, strenge CSP,
  sichere Ersteinrichtung.
- Jede Aktion protokolliert und rückgängig zu machen.
- Punkte und Fortschritt jedes Online-Profils ansehen und ändern, über den Abgleich und ohne dass der
  nächste Abgleich es zurückdreht. Gesenkter Fortschritt bleibt gesenkt; bearbeiteter Fortschritt kommt
  nicht in die Bestenliste.
- Freitextnamen, die überall gelten, bis der Betreiber sie freigibt.
- Bestenliste korrigieren mit Grund und wiederherstellbarem Original.
- Neue anonyme Zähler (Tode je Abschnitt, Abbruchquote, Treff-Räume) als spätere Stufe, nur mit „Online“.
- Keine IPs und Gerätekennungen, Gruppen unter 5 unsichtbar, Rohdaten 90 Tage, Datenschutzerklärung
  erweitert.

Der Abgleich führt Stände konfliktfrei zusammen (`profilZusammen`): je Level das Bessere, Mengen vereinigt,
der Profileintrag nach dem jüngeren Zeitstempel. Punkte sind kein Zähler, sondern ergeben sich aus
Fortschritt, Bonus und Gekauftem. Ein Überschreiben des gespeicherten Standes käme beim nächsten Abgleich
zurück. Namen kommen heute nur aus Wortlisten; die Bestenliste nimmt keinen anderen an, der Treff
überträgt sie als Nummer.

## Entscheidung

1. **Eigener Dienst, eigenes Image, eigene Herkunft.** Der Leitstand ist ein Node-Dienst in eigenem
   Container (`deploy/leitstand.Dockerfile`) und liefert unter `https://leitstand.fehntjer-woelfe.de` Seite
   und Schnittstelle selbst aus. Er teilt die Datenbankschicht mit dem Abgleich und rechnet mit denselben
   Dateien aus `src/logik/` wie das Spiel. Abhängigkeiten in Produktion: `pg`, `@simplewebauthn/server`.

2. **Eigenes Schema `leitstand`, zwei eigene Rollen.** Die Rolle `leitstand` besitzt das Schema und führt
   dessen Migrationen in einem kurzen, eigenen Lauf aus. Der laufende Dienst meldet sich als
   `leitstand_dienst` an, auf das Protokoll nur `INSERT` und `SELECT`. Tabellen des Abgleichs liest keine
   dieser Rollen selbst, sondern nur über Funktionen, die der Rolle `leitstand_leser` gehören (ohne
   Anmeldung, nur die nötigen Spalten: `abgleich_profil` ohne den Hash des Geheimnisses); Protokolleinträge
   gelöschter Profile leert eine Funktion der Rolle `leitstand_loescher`. Alle mit festem `search_path` und
   `row_security = off`. Die Rolle des Abgleichs darf im Schema `leitstand` nur lesen, was sie für den Teil
   `betreiber` braucht, und die Zustellung vermerken. Rechte vergeben Migration und Abgleich selbst,
   wiederholbar; ohne Leitstand läuft der Abgleich wie heute. Optional bekommt der Abgleich eine eigene
   Besitzerrolle für Migrationen, seine Laufzeitrolle dann nur Datenrechte.

3. **Passkey als einziger Zugang.** WebAuthn mit `rpID` genau `leitstand.fehntjer-woelfe.de` (nicht die
   Hauptdomain), Benutzerprüfung Pflicht, auffindbare Schlüssel, ohne Attestierung. Den ersten Passkey
   richtet ein **Einrichtungscode** ein, den ein Befehl auf dem Server erzeugt (160 Bit, eine Stunde, einmal,
   fünf Versuche je IP). Weitere Passkeys und das Sperren brauchen eine frische Bestätigung (höchstens fünf
   Minuten alt). Notfall: alle Passkeys per Befehl sperren und neu einrichten; Notschalter `LEITSTAND_AUS`.

4. **Sitzungen und Schutz.** Cookie `__Host-leitstand` (`Secure`, `HttpOnly`, `SameSite=Strict`), in der
   Datenbank nur als Hash, 15 Minuten ohne Aktion, höchstens 2 Stunden. Gegen fremde Formulare: `SameSite`,
   genau geprüfter `Origin`, nur JSON, ein zweites Token im Kopf. Die Schnittstelle nimmt **nur POST**,
   auch zum Lesen, damit keine Profil-ID in einer Adresse steht. Bremsen je IP nur im Speicher, eine Bremse
   für alle nach 10 Fehlschlägen in 10 Minuten, die nur Fehlschläge aufhält: Eine gültige Anmeldung kommt
   immer durch, und gezählt wird nur mit offener Herausforderung und bekanntem Passkey. CSP ohne Inline-Skript mit Trusted Types; die Seite setzt
   alles als Text.

5. **Protokoll und Rückgängig für alles.** Jede Aktion (auch Anmeldung, Fehlversuch, Passkey, das Ansehen
   eines Profils) steht mit Zeit, Passkey, Ziel, `vorher`, `nachher` und Grund im Protokoll. Eingriffe ohne
   Grund werden abgelehnt. Alle Eingriffe laufen durch ein Register von Aktionen mit `pruefen`,
   `ausfuehren` und `zuruecknehmen`, je in einer Transaktion mit ihrem Protokolleintrag. Rückgängig ist eine
   neue Aktion mit Bezug. Der Markt meldet seine Moderation später in dasselbe Register an.

6. **Der Teil `betreiber`: vom Dienst geschrieben, nie vom Gerät.** Gutschriften und Abzüge, der
   Betreibername, gesetzte Levelwerte und Freischaltungen stehen als Zeilen in `leitstand.aenderung`. Der
   Abgleich verwirft bei jedem Abgleich und Koppeln, was das Gerät als `betreiber` schickt, speichert den
   Stand ohne diesen Teil und hängt an die Antwort einen frisch gebauten an: `{version, nr, geaendert,
   punkte, name, level, frei}`. `nr` steigt mit jeder Änderung und Rücknahme. In `TEIL_ART` geht er nach der
   höheren `nr` zusammen; ältere Baue nehmen nach `geaendert` ebenfalls die Fassung des Dienstes. Ein
   Gerät, das den Teil mit aktueller `nr` zurückschickt, hat ihn erhalten; der Leitstand zeigt das als
   „angekommen“.

7. **Wirkung im Spiel.** `kontostand` bekommt `betreiber.punkte` dazu (nie unter null, wie bisher). Gesetzte
   Levelwerte legt `erfolge-ablage.ts` beim Lesen über die gespeicherten Erfolge, für Anzeige,
   Freischaltung und Punkte zugleich; gespeichert bleibt, was gespielt wurde. Darum bringt kein Abgleich
   einen gesenkten Wert zurück. Ein Lauf, der nach dem Setzen wirklich besser gespielt wird, zählt wieder
   (Teil `nachgespielt`). Das Kind bekommt vorerst keinen Hinweis auf Änderungen. Gesetzte Werte haben
   keinen Lauf und erscheinen nie in der Bestenliste.

8. **Freitextnamen.** 2 bis 24 Zeichen nach NFC, nur lateinische Buchstaben mit Umlauten und Akzenten,
   Ziffern, Leerzeichen, Bindestrich, Punkt, Apostroph; dieselbe Regel auf Dienst und Gerät. Angezeigt nur als
   Text (Phaser-Text oder `textContent`); was die Regel nicht besteht, fällt auf den Namen aus der Wortliste
   zurück. Der Profilname aus der Wortliste bleibt darunter erhalten; solange ein Betreibername gilt, ist die
   Namenswahl gesperrt. Die Bestenliste und später der Markt lesen den Namen aus der Datenbank. Für den Treff
   (Stufe 3) signiert der Leitstand jeden Namen mit **ECDSA P-256**; der öffentliche Schlüssel steht mit
   Nummer im Spiel. Freitextnamen sind öffentlich und liegen in der Verantwortung des Betreibers; Klarnamen
   von Kindern gehören nicht hinein.

9. **Bestenliste korrigieren** über den Status in `bestenliste_lauf` (`ungueltig`, `geloescht`) oder neue
   Werte, mit `korrigiert = true` und einer Korrektur (Grund, `vorher`, `nachher`) im Schema `leitstand`. Je
   Kennung, also für beide Zeilen eines Laufs zu zweit. Die Nachprüfung des Prüfers überschreibt korrigierte
   Werte nicht. Öffentlich sichtbar ist nur das Ergebnis.

10. **Statistik.** Stufe 1 rechnet aus vorhandenen Daten: aktive Profile aus dem Zeitpunkt des letzten
    Abgleichs (einmal am Tag als Summe festgehalten), Level und Fanshop aus den gespeicherten Ständen.
    Stufe 3 bringt anonyme Tagessummen vom Spiel an einen eigenen Weg ohne Profil (`POST /statistik`),
    nur mit „Online“, und einen Zähler der Treff-Räume. Jede Zelle mit weniger als 5 Profilen steht als
    „unter 5“. Rohdaten 90 Tage. Keine IP und keine Gerätekennung in irgendeiner Tabelle.

11. **Drei Stufen, je ein Pull Request.** 1: Grundgerüst und Lesen, für Spieler unsichtbar. 2: Eingriffe und
    der Teil `betreiber` im Spiel, nach PR #65. 3: neue Zähler, Betreibernamen im Treff. Die
    Datenschutzerklärung wird in jeder Stufe vor dem Einschalten ergänzt.

## Begründung

- **Eigener Dienst statt Wege im Abgleich.** Der Abgleich ist für jedes Gerät erreichbar und nimmt Eingaben
  von überall an. Sitzungen, Passkeys und Schreibrechte auf alle Profile gehören nicht in denselben Prozess.
  Die eigene Herkunft erlaubt `SameSite=Strict`, `__Host-`-Cookies und eine CSP mit `'self'` ohne
  Ausnahmen.
- **Eigenes Schema statt Tabellen im öffentlichen.** Sonst könnte ein Fehler im Abgleich, dessen Rolle heute
  alles besitzt, einen Passkey eintragen. Mit dem eigenen Schema ist das ausgeschlossen, und das Protokoll
  bleibt auch bei einem Fehler im Leitstand selbst unverändert.
- **Lesen über eine Rolle ohne Rechte.** Wer eine Tabelle besitzt, kann eine Zeilenrichtlinie oder eine Sicht
  mit eigener Funktion unterschieben, und die läuft als die Rolle, die liest. Die Sicherheitsprüfung vor dem
  Livegang hat gezeigt, dass der Abgleich so einen Passkey hätte eintragen können (Plan, Abschnitt „Nach der
  Sicherheitsprüfung“). Darum liest nur eine Rolle, die außer den angezeigten Spalten nichts darf, und
  `row_security = off` macht aus einer untergeschobenen Richtlinie einen Fehler.
- **Bremse statt Sperre.** Eine Sperre, die auch den richtigen Passkey anhält, ließ sich von jedem mit
  erfundenen Antworten auslösen und hielt den Betreiber dauerhaft draußen. Raten verhindert der Passkey
  selbst; die Bremse hält nur Lärm auf, Icinga meldet ihn (Antwort 7 des Betreibers so umgesetzt).
- **Ein Teil, den nur der Dienst schreibt, statt Ereignissen in Mengen (Plan zum Levelmaker).** Einträge wie
  `gutschrift:…` in der Menge des Fanshops könnte jedes Gerät selbst erzeugen und nie wieder loswerden.
  Mit der Quelle allein beim Dienst gibt es weder Fälschung noch Konflikt, das Gerät braucht keine Regeln
  zum Zusammenführen von Ereignissen, und Gründe und Verlauf bleiben im Leitstand statt auf jedem Gerät.
  `fanshop.ts` bleibt unverändert.
- **Overlay beim Lesen.** Nur so kann ein Wert sinken, obwohl die Zusammenführung je Level das Bessere
  nimmt, und nur so bleibt der echte Spielverlauf erhalten, falls der Betreiber den Eingriff zurücknimmt.
- **P-256 statt Ed25519.** Ed25519 fehlt in Web Crypto älterer Browser (Safari vor 17, Chrome vor 137). Alte
  Tablets sollen mitspielen und im Treff die Signatur des anderen prüfen können. P-256 kann jeder Browser mit
  Web Crypto, Node ohnehin.
- **Namen in der Bestenliste aus der Datenbank.** Der Dienst kennt seine Daten; eine Signatur braucht nur,
  wo der Name zwischen Geräten reist.
- **Statistik aus vorhandenen Daten zuerst.** Die meisten gewünschten Zahlen liegen schon beim Dienst. Neue
  Erhebung erst, wo es nicht anders geht, und dann ohne Bezug zu einem Profil.

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| Wege im Abgleich-Dienst unter `api.` | gemeinsame Angriffsfläche mit allen Geräten; CORS und Cookies mit dem Spiel vermischt |
| Passwort, auch mit zweitem Faktor | lässt sich abfischen; Passkeys sind an die Herkunft gebunden |
| `rpID` = Hauptdomain | ein Passkey ließe sich aus jeder Unterdomain benutzen, auch aus dem Spiel |
| Lese-Token wie bei den Fehlerberichten | ein langlebiges Geheimnis, das kopiert werden kann; kein Schutz für Schreibzugriff |
| Einrichtungscode aus einer Geheimdatei | liegt dauerhaft auf der Platte; der Befehl hinterlässt nichts |
| Stand in der Datenbank überschreiben | der nächste Abgleich brächte den alten Stand zurück |
| Ereignisse in Mengen (`gutschrift:` im Fanshop, `name:` und `setze:` im Teil `betreiber`, ADR 0094) | vom Gerät fälschbar und nicht mehr zu entfernen; jede Rücknahme ein weiteres Ereignis auf allen Geräten |
| Rücknahme durch Löschen | eine Zeile mit `aktiv = false` erhält den Verlauf und macht auch die Rücknahme umkehrbar |
| Ed25519 für Namen | in Web Crypto älterer Browser nicht vorhanden |
| `stat_aktiv` mit Hash je Profil und Wochensalz (Plan zum Levelmaker) | neuer Wert je Profil, obwohl der Zeitpunkt des letzten Abgleichs schon reicht |
| Zähler im Abgleich mitschicken | der Abgleich ist mit der Profil-ID angemeldet; die Zähler wären einem Profil zuzuordnen |
| Seite mit Rahmenwerk und Bau-Schritt | mehr Abhängigkeiten und mehr Code im Browser des Betreibers als nötig |
| Sperre für alle, auch für gültige Anmeldungen | von außen beliebig oft auszulösen; sperrt nur den Betreiber aus, nie einen Angreifer |
| Lesen der Tabellen des Abgleichs mit der Rolle des Dienstes | der Besitzer dieser Tabellen könnte Code als Dienst ausführen lassen |

## Konsequenzen

- ADR 0094 Punkt 10 gilt mit diesen Änderungen: Eingriffe im Teil `betreiber` aus dem Dienst statt als
  Ereignisse in Mengen, P-256 statt Ed25519, Zählung aktiver Profile ohne neuen Wert je Profil. Die offenen
  Fragen 1 und 2 für Stufe 3 im Plan zum Levelmaker sind entschieden: Der Betreibername gilt, bis der
  Betreiber ihn freigibt; gesenkter Fortschritt bleibt gesenkt.
- ADR 0044 gilt weiter für alles, was Spieler wählen. Freitext gibt es nur vom Betreiber.
- Der Abgleich bekommt eine Aufgabe dazu: den Teil `betreiber` bauen und verwerfen. Ohne Leitstand ändert
  sich für ihn nichts.
- Im Betrieb sind nötig: DNS, eine Seite im Proxy, zwei Compose-Dienste, vier Datenbankrollen (zwei mit
  Anmeldung), empfohlen eine Besitzerrolle und ein Migrationslauf für den Abgleich, Geheimnisse
  (Passwörter, Signaturschlüssel, Bearer für Icinga), Icinga-Prüfungen, das Schema in Sicherung und
  Wiederherstellungstest. Einzelheiten im Plan, Abschnitt „Betrieb“.
- Die Datenschutzerklärung nennt, dass der Betreiber Online-Profile einsehen (Stufe 1) und ändern (Stufe 2)
  kann, und die neuen Zähler (Stufe 3).
- Die Antworten des Betreibers auf die zwölf Fragen (Plan, letzter Abschnitt) gelten wie hier beschrieben:
  Protokoll 400 Tage, Einträge zu gelöschten Profilen sofort ohne Profil-ID und Werte; frische Bestätigung
  nur für Passkeys; Quellkarten in Stufe 2; Rückfragenummer im Elternbereich mit Stufe 3; Statistik ohne
  Ausfuhr.
- Stufe 1 (anmelden und lesen) ist gebaut: `server/leitstand-dienst.mjs`, `server/leitstand/`,
  `deploy/leitstand.Dockerfile`, Prüfungen `werkzeug/leitstand-pruefen.mjs` (Schnittstelle, Rollen, Passkey in
  Software) und `werkzeug/leitstand-seite-pruefen.mjs` (Chrome mit virtuellem Authenticator). Abweichungen
  vom Plan stehen dort im Abschnitt „Umgesetzt in Stufe 1“. Für Spieler ändert sich nichts: kein Knopf, keine
  Adresse im Spiel.
- Stufe 2 (Eingriffe) ist gebaut: Punkte, Name, Levelfortschritt und Freischaltungen je Profil, Korrekturen
  der Bestenliste, je mit Grund, Protokoll und Rückgängig; der Teil `betreiber` im Spiel; Quellkarten im
  Fehlerbericht. Abweichungen und Ergänzungen stehen im Plan im Abschnitt „Umgesetzt in Stufe 2“, darunter:
  - Eine dritte Rolle ohne Anmeldung, `leitstand_korrektor`, besitzt die beiden Funktionen, mit denen der
    Leitstand Läufe der Bestenliste liest und ändert. Sie darf nur Status und Werte einzelner Spalten
    ändern, keine Zeile anlegen oder löschen. So ändert der Leitstand weiterhin keine Tabelle des Abgleichs
    mit eigenen Rechten (Befund H1 bleibt geschlossen), und Einträge erfinden ist technisch ausgeschlossen.
  - Die Spalte `bestenliste_lauf.korrigiert` kommt als benannte Abgleich-Migration `betreiber-1` (Tabelle
    `abgleich_migration_teil`), nicht als nächste Nummer, damit Migrationen anderer Teile daneben bestehen.
  - Rückgängig nur, solange der Zustand dem `nachher` des Eintrags entspricht; sonst zuerst den neueren
    Eingriff zurücknehmen (409). Eine Korrektur, die nichts ändert, wird abgelehnt.
  - Öffentlich und auf dem Gerät heißt ein ungültiger oder gelöschter Lauf „abgelehnt“, ohne Grund und ohne
    Hinweis auf den Betreiber.
  - Den Namen wählt ein Kind nur beim Anlegen des Profils (gewürfelt). Eine Sperre der Namenswahl, solange ein
    Betreibername gilt (Punkt 8), ist darum nicht nötig.
  - Die Markt-Moderation (Plan, Punkt g) ist gebaut und steht in [ADR 0101](0101-markt-moderation-im-leitstand.md):
    eine vierte Rolle ohne Anmeldung, `leitstand_moderator`, fünf weitere Aktionen im selben Register,
    Leitstand-Migration 4. Abweichend vom Plan löscht „endgültig löschen“ die Zeile (Entscheidung des
    Betreibers); „Freigabe entziehen“ setzt den Status `entfernt`.
  - Namen werden signiert, sobald `LEITSTAND_SIGNATUR_DATEI` gesetzt ist. Den öffentlichen Schlüssel prüft
    das Spiel erst mit Stufe 3 (Treff); bis dahin gilt der Name auf dem Gerät auch ohne Signatur, weil er nur
    vom eigenen Abgleich kommt.
