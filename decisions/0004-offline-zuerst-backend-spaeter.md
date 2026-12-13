# 0004 — Offline zuerst, Backend später auf eigener Hardware

- **Status:** akzeptiert; der Vercel-Teil ersetzt durch [0054](0054-spiel-und-abgleich-auf-srv1.md)
  (das Spiel kommt ebenfalls auf srv1)
- **Datum:** 2026-12-13
- **Betrifft:** Datenhaltung, Synchronisierung, Hosting

## Kontext

Das Spiel soll später Konten, Profile und geräteübergreifenden Fortschritt bieten, und
es soll als APK laufen. Zugleich gilt: Die Spieler sind Kinder, und die Daten sind
entsprechend heikel.

Für das Backend steht ein eigener Server des Betreibers in Deutschland bereit, im
Folgenden *srv1*. Sein Betrieb – Sicherung mit Rücklese- und Wiederherstellungsprobe,
Schutz, Überwachung, Sicherheitsupdates – ist in einem privaten Betriebsrepo dokumentiert
und geprüft. Dieser geprüfte Zustand ist der eigentliche Grund für diese Entscheidung.
Die dortige Sicherung schließt nur aus, was ausdrücklich ausgeschlossen ist; ein neues
Datenverzeichnis wird also automatisch mitgesichert.

## Entscheidung

**Phase 1 kommt ohne Backend aus.** Aller Fortschritt liegt lokal. Das Spiel ist
spaßig oder nicht — dafür braucht es keine Datenbank.

**Das Spiel wird von Anfang an offline-fähig gebaut.** Gespielt wird lokal, geschrieben
wird lokal, synchronisiert wird, *wenn* ein Backend erreichbar ist. Ist es das nicht,
merkt der Spieler nichts.

**Phase 2, wenn der vertikale Schnitt überzeugt:** API und Datenbank auf srv1, nicht bei
einem US-Anbieter. Das Spiel-Bündel selbst bleibt auf Vercel — was vom CDN profitiert,
kommt aufs CDN; was von Datenhoheit profitiert, auf eigenes Blech. Die API bekommt
`api.fehntjer-woelfe.de`, **nur A-Record, kein AAAA**: srv1 ist bewusst nur über IPv4
erreichbar. Diese Eigenschaft wird nicht beiläufig aufgegeben.

**Datenmodell so klein wie möglich:** Konto (E-Mail des Elternteils), Profil
(Anzeigename, Aussehen), Spielstand, Freischaltungen. Kein Geburtsdatum, kein Klarname
des Kindes, keine Adresse.

## Begründung

Offline-First ist für die APK ohnehin Pflicht und nachträglich nicht zu haben — es ist
eine Umschreibung, kein Zusatz.

srv1 ist ausdrücklich **nicht hochverfügbar**, und seine Neustarts sind unregelmäßig
(gemessen: 20.11., dann 07./08./10./11.12.). Mit Offline-First wird daraus ein
Nicht-Problem: Eine Stunde Ausfall heißt eine Stunde später synchronisiert.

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
| Auch das Spiel-Bündel auf srv1 | Verzichtet auf CDN und auf Preview-URLs je Push, die zum Testen am echten Handy gebraucht werden |
| Online-Pflicht mit Serverautorität | Bei einem nicht hochverfügbaren Server wäre jeder Ausfall ein Spielausfall |

## Konsequenzen

**Positiv**

- Phase 1 hat keine Betriebslast und keine Datenschutzfläche
- Ausfälle des Backends sind für Spieler unsichtbar
- Kinderdaten verlassen Deutschland nicht

**Negativ**

- Synchronisierung muss Konflikte auflösen (zwei Geräte, zwei Stände). Das ist die
  bekannte Schwierigkeit dieses Ansatzes und gehört früh durchdacht
- Betriebsverantwortung für srv1 liegt beim Betreiber, bezahlt in Zeit statt in Euro

**Danach zu tun**

- Vor dem ersten Byte auf srv1: ein ADR im Betriebsrepo, das das Öffnen von 80/443
  begründet (erledigt: ADR 0014 dort, siehe [0054](0054-spiel-und-abgleich-auf-srv1.md))
- Konfliktauflösung beim Synchronisieren festlegen, bevor es zwei Geräte gibt
