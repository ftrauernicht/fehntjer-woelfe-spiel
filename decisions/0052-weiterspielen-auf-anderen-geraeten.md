# 0052 — Weiterspielen auf anderen Geräten: Abgleich-Dienst, Spielerkarte, Kurzcode

- **Status:** Angenommen für den lokalen Bau (Schritte 1 bis 3 des
  [Plans](../plaene/2026-12-24-fortschritt-auf-dem-server.md)). Betrieb auf srv1 erst nach
  Freigabe des Eigentümers und Klärung der Rechtsfragen (Plan, „Was vorher geklärt sein muss“).
- **Datum:** 2026-12-24
- **Setzt um:** [Plan Fortschritt auf dem Server](../plaene/2026-12-24-fortschritt-auf-dem-server.md),
  dort „Entschieden am 24.12.2026“; [0047](0047-profile-auf-dem-geraet.md) Punkt 13
- **Ergänzt:** [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst, Backend später),
  [0047](0047-profile-auf-dem-geraet.md) (Profile auf dem Gerät)
- **Betrifft:** `server/`, `src/logik/kopplung.ts`, `src/logik/qr.ts`, `src/spiel/abgleich-ablage.ts`,
  Hauptmenü, Einstellungen

## Kontext

Ein Kind spielt zu Hause am Tablet, beim Training am Handy des Trainers, in der Schule am
Klassenrechner, und soll überall seinen Stand haben. Der Name kann dafür nicht der Schlüssel
sein: Er ist weder eindeutig noch geheim. Das Spiel muss ohne Netz genauso laufen wie vorher
(0004), und solange die Rechtsfrage offen ist, darf ohne Zutun eines Erwachsenen nichts das Gerät
verlassen. Gebaut wird jetzt ohne srv1 und ohne echte Daten.

## Entscheidung

1. **Ein kleiner Node-Dienst im Repo** (`server/abgleich-dienst.mjs`, `npm run abgleich-dienst`),
   Datenbank mit dem eingebauten `node:sqlite`, **kein neues npm-Paket**. Er führt mit
   **derselben Funktion** zusammen wie das Spiel (`src/logik/abgleich.ts`) und prüft, was kommt,
   mit derselben Funktion wie das Spiel (`standPruefen` in `src/logik/kopplung.ts`).
2. **Ein Profil ist beim Dienst nur ID + Geheimnis.** Das Geheimnis (128 Bit) erzeugt das Gerät
   beim ersten Abgleich; der Dienst speichert nur seinen SHA-256-Hash. Gespeichert werden je
   Profil: ID, Hash, der Stand (Name aus der Wortliste, Farbe, Bildcode, Fortschritt,
   Fanshop-Besitz) und der Zeitpunkt des letzten Abgleichs. Keine IP, kein Gerät, kein Alter. Das
   Geheimnis liegt auf dem Gerät im Teil `abgleich` des Profils und reist nie mit (`LOKALE_TEILE`).
3. **Schnittstelle:** `POST /profil/abgleich` (Stand hin, zusammengeführt zurück; legt beim ersten
   Mal an), `POST /profil/kopplung` (Kurzcode), `POST /profil/koppeln` (Kurzcode einlösen),
   `POST /profil/erneuern` (neues Geheimnis, altes ungültig), `DELETE /profil`.
4. **Zwei Wege aufs neue Gerät:**
   - **Spielerkarte:** ein Link `…#koppeln=<id>.<geheimnis>` als QR-Code. Hinter `#`, damit das
     Geheimnis nie an einen Webserver geht; das Spiel nimmt es sofort aus der Adresszeile. Er gilt,
     bis die Karte erneuert wird. Druckbar über eine eigene HTML-Druckansicht.
   - **Kurzcode:** acht Bildzeichen aus sechzehn (32 Bit), vom Dienst vergeben, **10 Minuten**
     gültig, **einmal** einlösbar, je Profil gilt nur der jüngste. Der Dienst speichert nur den
     Hash des Codes; das Geheimnis liegt bis zum Einlösen mit einem Schlüssel aus dem Code
     verschlüsselt (AES-256-GCM).
5. **Der QR-Code ist selbst gebaut** (`src/logik/qr.ts`): nur Byte-Modus, nur Fehlerkorrektur M,
   Version 1 bis 6. Geprüft von einem eigenen Leser, der die Norm von der anderen Seite liest
   (`werkzeug/qr-pruefen.mjs`), dazu feste Werte aus der Literatur.
6. **Schutz:** höchstens 64 KB je Stand (größer: 413, ohne zu lesen), höchstens 32 Teile, Namen
   der Teile in fester Form; 120 Anfragen je IP und Minute; 10 Einlöseversuche je IP in
   10 Minuten, 200 Fehlversuche aller zusammen in 10 Minuten. IPs nur im Speicher und nur für ihr
   Zeitfenster. `secure_delete`: Gelöschtes wird überschrieben. Profile ohne Abgleich seit
   18 Monaten werden gelöscht (Frist mit dem Anwalt abstimmen). Ein gelöschtes Profil hinterlässt
   nur den Hash seiner ID, damit ein zweites Gerät es nicht beim nächsten Abgleich wieder anlegt.
7. **Im Spiel drei Riegel:** Ohne Dienstadresse beim Bauen (`VITE_ABGLEICH_DIENST`) gibt es die
   Funktion nicht, nicht einmal ihre Knöpfe, und das Spiel fragt nie ein Netz. Mit `?level=` (alle
   Messwerkzeuge und Bots) gleicht es nie ab. Und der **Schalter „Weiterspielen“ liegt hinter der
   Elternschranke und steht zuerst auf Aus**; er gilt für das Gerät, nicht für ein Profil.
8. **Abgleich still im Hintergrund:** beim Öffnen des Menüs, nach jedem gemerkten Erfolg, beim
   Profilwechsel. Kein Ladebalken, keine Fehlermeldung fürs Kind – nur eine kleine **Wolke** am
   Profilschild, solange etwas noch nicht beim Dienst ist.
9. **Bedienung:** „Ich spiele schon“ steht bei „Wer spielt?“ und auf einem frischen Gerät auf der
   Namensseite. Ist der Schalter dort noch aus, führt der Weg über die Elternschranke direkt zum
   Schalter. Die Karte mit der Kamera lesen geht nur, wo der Browser QR-Codes selbst erkennt
   (`BarcodeDetector`); sonst tippt man die Bilder. Spielerkarte, „Karte erneuern“ (Nein
   vorgewählt) und Löschen beim Dienst liegen hinter der Elternschranke. Löschen eines Profils
   löscht es auch beim Dienst; andere Geräte behalten ihre Kopie, gleichen aber nicht mehr ab.

## Verworfene Alternativen

- **Name + Bildcode als Schlüssel:** weder eindeutig noch geheim, 729 Möglichkeiten.
- **Ein QR-Paket aus npm:** Für einen Link von gut 80 Zeichen genügt ein kleiner, prüfbarer
  Ausschnitt der Norm; jedes Paket wäre eine Abhängigkeit mehr in einem Kinderspiel.
- **Dauerhafter Code zum Abtippen:** 26 Zeichen Geheimnis tippt kein Kind. Darum ein kurzer Code,
  der durch Ablauf, Einmaligkeit und Sperre sicher ist, und der lange nur als QR.
- **E-Mail-Wiederherstellung:** am 24.12.2026 verworfen, bis sie in der Praxis gebraucht wird.
- **Schalter je Profil:** Die Einwilligung gibt ein Erwachsener für ein Gerät; je Profil hätte jedes
  Kind sie geben können.
- **Löschen auf allen Geräten:** Ein Gerät löscht nichts auf einem anderen; es verliert nur die
  Verbindung. Lieber ein Stand zu viel als einer, den jemand anderes weggenommen hat.

## Konsequenzen

- `npm run abgleich-dienst` startet den Dienst auf `http://127.0.0.1:5290`; mit
  `VITE_ABGLEICH_DIENST=http://127.0.0.1:5290` vor `vite` kennt das Spiel ihn. Der gebaute
  Stand ohne diese Angabe enthält die Funktion nicht.
- Geprüft wird mit `npm run dienst:pruefen` (Dienst mit zwei simulierten Geräten, QR) und
  `werkzeug/weiterspielen-pruefen.mjs` (drei Browser als drei Geräte, über die Knöpfe).
- Ein neuer Teil eines Profils, der nur wächst, gehört in `TEIL_ART` (`abgleich.ts`); sonst gilt
  der jüngere Stand. Was auf dem Gerät bleiben muss, gehört in `LOKALE_TEILE` (`kopplung.ts`).
- Offen vor dem Betrieb: Rechtsgrundlage und Texte (Plan, Schritt 4), srv1 mit HTTPS und Reverse
  Proxy (Schritt 5). Hinter einem Proxy sieht der Dienst dessen IP; die Ratenbegrenzung muss dann
  die weitergereichte Adresse nehmen.
