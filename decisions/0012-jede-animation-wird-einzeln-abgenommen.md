# 0012 — Jede Animation wird einzeln abgenommen

- **Status:** akzeptiert
- **Datum:** 2026-12-13
- **Betrifft:** Qualitätssicherung von Bewegung

## Kontext

Der Betreiber hat festgelegt, dass jede einzelne Animation abgenommen wird, bevor sie
verwendet wird, und dazu verlangt, dass eindeutig markiert ist, welche
Animation noch **nicht** fertig und noch **nicht** abgenommen ist.

Der Anlass ist belegt. An einem Tag gingen drei fertig gemeldete Animationen zurück:

- Die Idle-Schleife **blieb zweimal je Zyklus stehen** — falsche Glättungskurve
- Die **Augen blieben stehen**, wenn der Kopf sich neigte
- Der Grundblick war mit 4 px auf 73 px Augenbreite **unsichtbar**

Alle drei galten als fertig. Keiner der Fehler wäre ohne die Prüfung des Betreibers
aufgefallen.

## Entscheidung

Jede Animation trägt einen **Reifegrad** in ihren Daten (`stand`), der in der
Animations-Schau ([ADR 0011](0011-animation-schau-als-verstaendigungswerkzeug.md))
sichtbar ist — als Punkt am Knopf und als Band über der Figur:

| Reifegrad | Bedeutung |
|---|---|
| 🟠 `entwurf` | gebaut, aber nicht fertig. **Nicht verwenden** |
| 🔵 `abnahme` | aus Sicht der Entwicklung fertig, wartet auf den Betreiber |
| 🟢 `abgenommen` | vom Betreiber freigegeben |

Dazu gehört ein Feld `offen` mit dem, was konkret noch aussteht. Es ist **keine
Floskel**: Es nennt den tatsächlichen Zweifel, etwa dass die Flugphase des Rennzyklus
in `wissen/` ausdrücklich als unbelegt vermerkt ist.

**`abnahme` setzt, wer die Animation baut. `abgenommen` gilt nur mit Freigabe des
Betreibers** — eingetragen wird es nach seiner ausdrücklichen Freigabe, nie vorgreifend.

## Begründung

**Ein Reifegrad ohne sichtbare Anzeige ist wertlos.** Er muss dort stehen, wo die
Animation beurteilt wird, nicht in einer Datei.

**Und er zwingt zur Ehrlichkeit.** Ein Feld, das nach dem offenen Punkt fragt, lässt
sich nicht mit „fertig" füllen, wenn die Zeiten geraten sind. Von den dreizehn
Animationen steht heute keine auf `abnahme` — und das ist die richtige Auskunft, nicht
eine schlechte.

## Konsequenzen

**Positiv**

- Niemand hält einen Entwurf versehentlich für fertig
- Was offen ist, steht geschrieben statt im Kopf
- Die Abnahme ist eine Handlung, kein Gefühl

**Negativ**

- Jede Animation braucht einen gepflegten Eintrag mehr
- Der Reifegrad veraltet, wenn er nach Änderungen nicht zurückgesetzt wird. **Eine
  geänderte Animation fällt auf `entwurf` zurück** — auch eine abgenommene

**Stand heute:** alle dreizehn auf `entwurf`. Sie hängen zusätzlich am Rig selbst, das
gerade neu aufgebaut wird; Zeiten lassen sich erst am laufenden Spiel endgültig
einstellen ([ADR 0010](0010-mechanik-vor-grafik-grauklotz-zuerst.md)).
