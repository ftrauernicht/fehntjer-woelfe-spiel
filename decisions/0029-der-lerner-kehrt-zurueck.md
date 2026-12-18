# 0029 — Der Lerner kehrt zurück, statt von vorn zu spielen

**Stand:** angenommen · 18.12.2026

## Lage

Der Bot aus [0028](0028-der-bot-spielt-selbst.md) spielt jeden Versuch vom
Levelanfang. Wer bei Kachel 200 scheitert, spielt für den nächsten Versuch
zweihundert Kacheln nach, die er schon kann — und lernt dort nichts. Darum
kam er nicht stetig voran und lieferte keine Erkenntnisse, die sich über
Sitzungen hinweg ansammeln.

## Entscheidung

**Go-Explore: ein Archiv von Zellen, zu denen der Lerner per Spielstand
zurückkehrt und von dort ein Stück weit erkundet.** (`werkzeug/lerner.mjs`)

- **Zelle** = Kachel, halbe Zeile, Boden/Luft — und für die Persona
  `durchkommer` die **Füllstufe** des Pokals. Das Stadiontor öffnet erst bei
  26; ohne die Stufe im Schlüssel verdrängt ein schneller Weg mit leerem
  Pokal den langsamen, der durchkommt.
- **Im Archiv steht die Tastenfolge, nie der Spielstand.** Ein Stand ist
  rund 165 KB, gehört zu genau einem Bau und wird nach einer Codeänderung
  stillschweigend falsch. Die Folge ist der Beweis: Vom Levelanfang
  nachgespielt, landet sie in ihrer Zelle oder nicht. Stände leben nur im
  Speicher des Laufs.
- **Jeder Start prüft nach.** Weicht ein Weg ab, wird die erste Abweichung
  von der beim Finden geltenden Lage (Ort, Pokal, Karten, Zufallszustand)
  als `veraendert` eingetragen, die Zellen dahinter fliegen raus und werden
  neu erschlossen.
- Der Wolf bleibt verwundbar. Kein Lernmodus macht ihn unverwundbar.

## Verworfene Alternativen

- **Stände ins Archiv schreiben:** schneller beim Start, aber nach jeder
  Änderung an Szene oder Physik still falsch — genau dann, wenn man den
  Lerner braucht.
- **Veränderung am Zellschlüssel erkennen:** Der Schlüssel ist grob. Beim
  ersten echten Fall (Bälle fahren auf Klappe und Kahn mit, Kachel 55–68)
  meldete er Stellen bei 145 und 193, weil ein Ball mehr erst an der nächsten
  Füllstufe sichtbar wird. Die genaue Lage nennt 55.
- **Lernen mit Gewichten (RL):** braucht viel mehr Versuche, ist nicht
  nachspielbar und erklärt nicht, *wo* es hakt.

## Konsequenzen

- Ein neuer Lauf beginnt dort, wo der letzte aufhörte (Sitzung 2 hatte das
  Ziel nach 26 s statt 80–120 s frisch).
- Nach Änderungen am Level oder an der Physik ist ein Teil des Archivs
  ungültig. Das ist gewollt und kein Fehler; es zeigt, *wo* die Änderung
  wirkt.
- Die volle Nachprüfung kostet Zeit (11 000 Zellen: rund 15 min mit 3
  Arbeitern). Ohne `--pruefen-alle` prüft ein Start nur Stichproben und den
  Rest beim ersten Gebrauch.
