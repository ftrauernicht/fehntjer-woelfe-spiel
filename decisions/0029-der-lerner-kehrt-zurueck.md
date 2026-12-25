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

## Nachtrag 19.12.2026: Der Sammler kehrt um

**Befund.** Nach 60.528 Versuchen meldete der Sammler „lückenlos bis Kachel 249". In jedem
von 44 nachgespielten Wegen fehlte aber der Ball unter dem Steg bei 157. Er verglich nur
Zahlen: Ein Ball, den er schon *vor* sich getreten hatte, glich den liegen gelassenen aus.
Beide Bälle am Steg hatte in 1378 nachgespielten Wegen keiner geholt.

**Ursache war der Bot, nicht das Level.** Eine Suche mit gespiegelten Bausteinen fand
zwischen 149 und 164 mit drei Saaten in 5 bis 17 Sekunden einen Weg zu beiden.

**Entscheidung.** Jede Zelle merkt sich, *welche* Bälle getreten sind (`baelle`), und ob
schon einer verloren ist (`platin`). Liegt einer höchstens sieben Kacheln hinter ihm, beginnt
die halbe Erkundung mit gespiegelten Bausteinen. Gewichtet wird nach der Zahl der liegen
gelassenen Bälle, nicht mehr nach dem Anteil. Nichts davon kennt das Level.

**Messung**, frisch, 8 Minuten, 2 Arbeiter, je rund 11.000 Versuche, nachgespielt geprüft:

| | vorher | nachher (Saat 11 / 23) |
|---|---|---|
| wirklich lückenlos bis | unter 152 | 183 / 184 |
| meiste Bälle | 17 | 20 / 20 |

**Verallgemeinert:** Ein Maß, das nur zählt, lässt sich ausgleichen. Wer „vollständig"
behauptet, muss sagen können, *was* fehlt.

## Nachtrag: Maßstäbe aus dem Arbeitsplan

Der Arbeitsplan zum Lerner ist nach der Umsetzung entfallen. Seine Maßstäbe
gelten weiter:

- **Ein Lauf ist erst ein Befund, wenn er wiederholbar ist.** Zufall mit
  Startwert (`src/logik/zufall.ts`), Gleichlauf-Prüfung mit Gegnerkontakt
  vor jedem Lernlauf.
- **Jeder Tod und jedes Steckenbleiben hat Grund und Ort** (Ereignisbuch der
  Szene). Die Gründe ermittelt das Spiel dort, wo es sie ohnehin kennt
  (Treffer, Sturzerkennung, `blocked`), nicht von außen geraten.
- **Ein vergessenes Feld macht einen Spielstand still falsch.** Darum läuft
  vor dem Umschalten von „nachspielen“ auf „Stand laden“ die Treue-Prüfung:
  bis t1 spielen, sichern, bis t2 weiter; laden, bis t2 weiter; beide
  Prüfsummen müssen gleich sein.
- **Ein Exploit ist ein Befund, kein Fehler.** Wege, die kein Mensch nehmen
  würde (Erfolgsquote unter Ungenauigkeit nahe 0), kennzeichnet der Bericht.
- **Werkzeuge werden erst zusammengelegt, wenn eine A/B-Messung zeigt, dass
  der Lerner mindestens dasselbe findet.**
