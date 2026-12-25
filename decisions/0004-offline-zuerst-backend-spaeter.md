# 0004 — Offline zuerst, Backend später auf eigener Hardware

- **Status:** akzeptiert; der Vercel-Teil ersetzt durch [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md)
  (das Spiel kommt ebenfalls auf den eigenen Server)
- **Datum:** 2026-12-13
- **Betrifft:** Datenhaltung, Synchronisierung, Hosting

## Kontext

Das Spiel soll später Konten, Profile und geräteübergreifenden Fortschritt bieten, und
es soll als APK laufen. Zugleich gilt: Die Spieler sind Kinder, und die Daten sind
entsprechend heikel.

Für das Backend steht ein eigener Server des Betreibers in Deutschland bereit. Sein
Betrieb ist außerhalb dieses Repos dokumentiert und geprüft. Dieser geprüfte Zustand ist
der eigentliche Grund für diese Entscheidung.

## Entscheidung

**Phase 1 kommt ohne Backend aus.** Aller Fortschritt liegt lokal. Das Spiel ist
spaßig oder nicht — dafür braucht es keine Datenbank.

**Das Spiel wird von Anfang an offline-fähig gebaut.** Gespielt wird lokal, geschrieben
wird lokal, synchronisiert wird, *wenn* ein Backend erreichbar ist. Ist es das nicht,
merkt der Spieler nichts.

**Phase 2, wenn der vertikale Schnitt überzeugt:** API und Datenbank auf dem eigenen
Server, nicht bei
einem US-Anbieter. Das Spiel-Bündel selbst bleibt auf Vercel — was vom CDN profitiert,
kommt aufs CDN; was von Datenhoheit profitiert, auf eigenes Blech. Die API bekommt
den eigenen Host `api.fehntjer-woelfe.de`.

**Datenmodell so klein wie möglich:** Konto (E-Mail des Elternteils), Profil
(Anzeigename, Aussehen), Spielstand, Freischaltungen. Kein Geburtsdatum, kein Klarname
des Kindes, keine Adresse.

## Begründung

Offline-First ist für die APK ohnehin Pflicht und nachträglich nicht zu haben — es ist
eine Umschreibung, kein Zusatz.

Der Server ist ausdrücklich **nicht hochverfügbar**, Neustarts kommen vor. Mit
Offline-First wird daraus ein Nicht-Problem: Eine Stunde Ausfall heißt eine Stunde später synchronisiert.

Daten auf eigenem Server in Deutschland statt bei Vercel und einem US-Datenbankanbieter erspart die
Auftragsverarbeitungs-Kette, Standardvertragsklauseln und eine
Unterauftragnehmer-Liste, die sich ändert, ohne dass es jemand merkt. Das ist der
Unterschied zwischen einer Datenschutzerklärung, die man an einem Nachmittag schreibt,
und einer, über die man nachdenken muss.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Backend sofort, vor dem Spiel | Infrastruktur für etwas, von dem niemand weiß, ob es Spaß macht. Und die API ließe sich nur raten statt ableiten |
| Datenbank bei Vercel/Neon | Zwei US-Verarbeiter in der Kette für Kinderdaten, ohne Gegenwert — eine Spielstand-API braucht keine Edge-Latenz |
| Auch das Spiel-Bündel auf den eigenen Server | Verzichtet auf CDN und auf Preview-URLs je Push, die zum Testen am echten Handy gebraucht werden |
| Online-Pflicht mit Serverautorität | Bei einem nicht hochverfügbaren Server wäre jeder Ausfall ein Spielausfall |

## Konsequenzen

**Positiv**

- Phase 1 hat keine Betriebslast und keine Datenschutzfläche
- Ausfälle des Backends sind für Spieler unsichtbar
- Kinderdaten verlassen Deutschland nicht

**Negativ**

- Synchronisierung muss Konflikte auflösen (zwei Geräte, zwei Stände). Das ist die
  bekannte Schwierigkeit dieses Ansatzes und gehört früh durchdacht
- Betriebsverantwortung für den Server liegt beim Betreiber, bezahlt in Zeit statt in Euro

**Danach zu tun**

- Vor dem ersten Byte auf dem Server: den Betrieb dort eigens festlegen und begründen
  (erledigt, siehe [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md))
- Konfliktauflösung beim Synchronisieren festlegen, bevor es zwei Geräte gibt
