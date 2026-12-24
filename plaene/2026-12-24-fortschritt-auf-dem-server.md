# Plan: Fortschritt auf dem Server, weiterspielen auf jedem Gerät

**Stand:** 24.12.2026. **Status:** Schritte 1 bis 3 lokal gebaut ([ADR 0052](../decisions/0052-weiterspielen-auf-anderen-geraeten.md)):
Dienst in `server/`, Spielerkarte, „Ich spiele schon“, Abgleich im Hintergrund – ohne srv1, ohne echte
Daten. Spiel und Dienst sind für srv1 als Images vorbereitet ([ADR 0054](../decisions/0054-spiel-und-abgleich-auf-srv1.md)):
das Spiel unter `games.fehntjer-woelfe.de`, der Dienst unter `api.fehntjer-woelfe.de` mit eigenem
Postgres-Container – das ersetzt die SQLite-Datei unten. Phase 1 geht ohne Dienst online. Betrieb erst nach
Freigabe des Eigentümers für srv1 **und** nach Klärung der Rechtsfragen unten.
**Baut auf:** [ADR 0004](../decisions/0004-offline-zuerst-backend-spaeter.md) (offline zuerst,
Backend auf srv1), [ADR 0044](../decisions/0044-profile-koop-level-und-fell-im-fanshop.md)
(Namen aus Wortlisten), [ADR 0047](../decisions/0047-profile-auf-dem-geraet.md) (Profile auf dem
Gerät), Stufe 7 im [Plan zu Menü, Profilen, Koop](2026-12-23-menue-profile-koop-shop-touch.md),
[Wissensblatt Datenschutz](../wissen/2026-12-23-menue-profile-datenschutz-touch.md).

## Der Wunsch

Der Eigentümer am 24.12.2026: Den Fortschritt pro Profil auf dem Server speichern, „damit man an
beliebigen Geräten weiter machen kann“. Ein Kind spielt zu Hause am Tablet, beim Training am
Handy des Trainers, in der Schule am Klassenrechner und hat überall seinen Stand.

## Warum der Name nicht der Schlüssel sein kann

- Namen wie „Flinker Wolf 7“ sind **nicht eindeutig** (doppelte sind erlaubt, ADR 0044) und
  **nicht geheim**: Sie stehen auf dem Bildschirm, später in Freundeslisten.
- Wer den Namen eines anderen Kindes kennt, hätte sonst dessen Stand und könnte ihn verändern.
- Der Bildcode aus drei von neun Zeichen (729 Möglichkeiten) schützt vor Verwechslung unter
  Geschwistern, nicht vor Absicht. Als Schlüssel für einen Server ist er zu schwach.

Darum: **Der Server kennt ein Profil nur über eine zufällige, geheime Kennung.** Der Name ist
Anzeige, sonst nichts.

## Wie es sich für das Kind anfühlt

1. **Erstes Gerät, wie heute:** Namen würfeln, losspielen. Nichts verlangt ein Netz.
2. **Spielerkarte:** Im Profil gibt es „Auf anderem Gerät weiterspielen“. Es zeigt einen
   **QR-Code** und denselben Code zum Abtippen als **vier Bildzeichen-Paare** (z. B. Ball-Mühle,
   Stern-Boot …, aus einem größeren Zeichenvorrat als der Bildcode). Eltern oder Trainer können
   die Karte drucken: Wolfsbild, Name, QR, Bildzeichen. Hinter der Elternschranke, damit Kinder
   sie nicht herumzeigen.
3. **Zweites Gerät:** In der Profilwahl „Ich spiele schon“ → QR mit der Kamera scannen oder die
   Zeichen tippen. Das Profil erscheint mit seinem ganzen Stand.
4. **Danach** gleicht jedes Gerät still ab, sobald der Server erreichbar ist. Ohne Netz spielt
   man weiter wie immer; der Abgleich holt nach (ADR 0004: srv1 ist nicht hochverfügbar, das ist
   mit offline zuerst kein Problem).
5. **Karte verloren / Gerät weg:** Solange ein Gerät das Profil noch hat, zeigt es die Karte
   neu. Ist keines mehr da, ist der Stand weg, außer es gibt den Elternweg (siehe unten, offen).
6. **Karte weitergegeben:** Hinter der Elternschranke „Karte erneuern“: Der alte Code gilt nicht
   mehr, alle Geräte mit dem neuen Code bleiben verbunden.

## Technik

### Kennung und Code

- **Profil-ID** (gibt es schon, ADR 0047): zufällig, öffentlich genug für Freundeslisten später.
- **Geheimnis** je Profil: 128 Bit Zufall, vom Gerät erzeugt beim ersten Abgleich. Der Server
  speichert nur einen **Hash** davon. Wer das Geheimnis hat, darf lesen und schreiben.
- **Übertragungscode** = Profil-ID + Geheimnis, als QR und als Zeichenfolge. Damit die
  Tippfassung kurz bleibt, gibt es zwei Wege, zu entscheiden beim Bau:
  - a) Der Server vergibt auf Anfrage einen **kurzlebigen Kopplungscode** (z. B. 8 Bildzeichen,
    10 Minuten gültig, einmal benutzbar, Fehlversuche begrenzt). Das Gerät zeigt ihn nur, solange
    der Bildschirm offen ist. Kurz zum Tippen, sicher durch Ablauf und Sperre.
  - b) Der dauerhafte Code wird gedruckt (QR), getippt wird nur der kurzlebige.
  - Empfehlung: **a) und b) zusammen** – Druckkarte mit QR für Eltern/Trainer, Bildzeichen-Code
    für „schnell mal auf dem Handy daneben“.
- Kein Passwort, keine E-Mail des Kindes, kein Konto im üblichen Sinn.

### Abgleich ohne Konflikte

Der Fortschritt wächst nur. Darum lassen sich zwei Stände desselben Profils immer
zusammenführen, ohne zu fragen, welcher „gewinnt“:

| Teil | Zusammenführen |
|---|---|
| Je Level: bester Rang, meiste Bälle | Maximum |
| Je Level: beste Zeit | Minimum |
| Erfolge, Fanshop-Besitz | Vereinigung |
| Punkte | werden aus Fortschritt und Erfolgen **berechnet**, nicht gespeichert; Ausgaben als Liste der Käufe (Vereinigung) |
| Angelegter Look, Profilfarbe, Name | der jüngste Änderungszeitpunkt gewinnt |

Die reine Funktion „zwei Stände zusammenführen“ baut der Profil-Strang schon jetzt
(`src/logik/`, mit Prüfung). Der Server führt dieselbe Funktion aus, dann rechnen Gerät und
Server garantiert gleich.

Ablauf je Abgleich: Gerät schickt seinen Stand → Server führt mit seinem zusammen, speichert,
schickt das Ergebnis zurück → Gerät übernimmt. Ein Aufruf, kein Zustand dazwischen.

### Auf srv1

- **Dienst:** ein kleiner Node-Dienst (gleiche Sprache wie das Spiel, teilt `src/logik/`),
  Datenbank als **eine SQLite-Datei**. Wird von der bestehenden Sicherung automatisch
  mitgesichert (ADR 0004).
- **Erreichbar** unter `api.fehntjer-woelfe.de`, **nur A-Record, kein AAAA** (ADR 0004), HTTPS
  über den vorhandenen Reverse Proxy bzw. Let's Encrypt.
- **Schnittstelle (klein):**
  - `POST /profil/abgleich` – Stand hin, zusammengeführter Stand zurück (mit Geheimnis)
  - `POST /profil/kopplung` – kurzlebigen Code anfordern (mit Geheimnis)
  - `POST /profil/koppeln` – Code einlösen, Profil-ID + Geheimnis zurück
  - `POST /profil/erneuern` – neues Geheimnis, altes ungültig
  - `DELETE /profil` – alles löschen (Elternschranke)
- **Schutz:** Größenbegrenzung je Stand, Ratenbegrenzung je IP und je Kopplungscode, der
  Schutz des Servers kennt den Dienst, keine Protokollierung von IPs über die Ratenbegrenzung hinaus.
- **Gespeichert** wird: Profil-ID, Hash des Geheimnisses, Name aus der Wortliste, Profilfarbe,
  Fortschritt, Erfolge, Fanshop-Besitz, Zeitpunkt der letzten Änderung. **Nichts sonst**: kein
  Alter, keine Schule, keine IP, kein Gerät.
- **Aufräumen:** Profile ohne Abgleich seit z. B. 18 Monaten werden gelöscht (Frist mit dem
  Anwalt abstimmen).
- **Betrieb:** Container, Überwachung, eigene Doku im Betriebsrepo von srv1. Jede
  Änderung auf srv1 (Pakete, Dienste, /etc, Firewall) nur nach Freigabe des Eigentümers.

### Im Spiel

- Abgleich im Hintergrund: beim Start, nach jedem geschafften Level, beim Profilwechsel. Kein
  Ladebalken, kein Fehler fürs Kind – höchstens ein kleines Wolken-Zeichen „noch nicht
  abgeglichen“.
- **Abschaltbar** in den Einstellungen hinter der Elternschranke („nur auf diesem Gerät“).
  Voreinstellung hängt an der Rechtsgrundlage (siehe unten): bei Einwilligung **aus**, bis ein
  Elternteil es einschaltet.
- `?level=`-Direktstarts und die Messwerkzeuge gleichen nie ab (eigener Schalter, damit Bots
  keine Server-Daten erzeugen).

## Elternweg (offen)

ADR 0004 sieht die E-Mail eines Elternteils als einzige Kontaktangabe vor, nur fürs
Wiederherstellen. Das löst „alle Geräte verloren“, kostet aber eine personenbezogene Angabe,
Bestätigungsmails und mehr Pflichten. **Vorschlag:** erst ohne E-Mail starten (Spielerkarte
genügt), E-Mail-Wiederherstellung nur, wenn es in der Praxis gebraucht wird.

## Was vorher geklärt sein muss

**Rechtlich** (Anwältin/Anwalt, siehe Wissensblatt, Fragen 2, 4, 5):

1. Rechtsgrundlage für Kinder unter 16: Einwilligung der Eltern (Art. 8 DSGVO) oder
   „unbedingt erforderlich für den gewünschten Dienst“ / berechtigtes Interesse? Davon hängt ab,
   ob der Abgleich voreingestellt an oder aus ist und ob es eine Eltern-Bestätigung braucht.
2. Ist die zufällige Kennung mit Spielstand ein personenbezogenes Datum? (Vermutlich ja, als
   Online-Kennung.) Welche Informationen braucht es dann (Datenschutzerklärung,
   Verarbeitungsverzeichnis)?
3. Schule: Wer ist Verantwortlicher, braucht es einen Vertrag zur Auftragsverarbeitung, wenn
   eine Lehrkraft das Spiel im Unterricht nutzt?
4. Impressum und Datenschutzerklärung für Spiel und API.
5. Löschfrist für unbenutzte Profile.

**Technisch / Entscheidungen des Eigentümers:**

1. Freigabe für srv1: Node-Dienst, systemd, Reverse-Proxy-Eintrag, DNS `api.fehntjer-woelfe.de`.
2. Elternweg mit E-Mail ja/nein (Vorschlag: zunächst nein).
3. Druckkarte: Gestaltung (Wolf, Name, QR, Bildzeichen) – Entwurf folgt beim Bau.

## Reihenfolge

| Schritt | Braucht | Ergebnis |
|---|---|---|
| 1 Zusammenführen als reine Logik | – | läuft schon im Profil-Strang (ADR 0047) |
| 2 Dienst lokal bauen und prüfen | 1 | Node-Dienst + SQLite, Prüfskript mit zwei simulierten Geräten |
| 3 Spiel: Spielerkarte, „Ich spiele schon“, Abgleich gegen lokalen Dienst | 2 | vollständig ohne srv1 testbar |
| 4 Rechtsfragen geklärt, Texte geschrieben | – | Datenschutzerklärung, Impressum, ggf. Elternhinweis |
| 5 srv1 einrichten | Freigabe, 4 | Dienst läuft, gesichert, überwacht |
| 6 Freunde (Stufe 7) | 5 | nutzt dieselbe Kennung und denselben Dienst |
| 7 Online-Koop (Stufe 7) | 5, gleiches Rechnen | WebSocket-Relay im selben Dienst |

Schritte 1 bis 3 gehen ohne srv1 und ohne Rechtsklärung, weil nichts davon echte Daten
verarbeitet. Sie können gebaut werden, sobald die Profile stehen.

## Entschieden am 24.12.2026

- **Kein Elternweg per E-Mail zum Start.** Die Spielerkarte (QR + kurzlebiger Bildzeichen-Code)
  genügt. E-Mail-Wiederherstellung kommt nur, wenn sie in der Praxis gebraucht wird.
- Schritte 1 bis 3 (Zusammenführen, Dienst lokal, Spielerkarte im Spiel) werden jetzt gebaut,
  ohne srv1 und ohne echte Daten.
