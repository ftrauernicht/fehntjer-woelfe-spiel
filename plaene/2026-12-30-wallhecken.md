# Plan: Im Wallheckenland (zu zweit)

*Entwurf vom 30.12.2026. Freigegeben hat der Betreiber am selben Tag die Idee von der Ideenseite
(„nur Bekanntes, neu gemischt“), die Reihenfolge der neuen Level (dieses zuerst) und den Ort
„typisches Wallheckenland der Geest um Aurich und Großefehn“. Alles andere ist Empfehlung; die
offenen Fragen stehen unten, gebaut wird mit der Empfehlung. Fakten zum Ort:
[Strackholt und die Wallhecken](../wissen/2026-12-30-wallhecken-strackholt.md). Vorbild für Ablauf
und Regeln ist das erste Koop-Level ([Plan](2026-12-24-koop-level.md), [ADR 0053](../decisions/0053-koop-stellen-und-leveltyp.md)).*

## Der Ort

**Strackholt**, im Süden der Gemeinde Großefehn auf der Geest. Hier ist das Land höher und sandig,
die Weiden sind von Wallhecken umgeben: Erdwälle, etwa einen Meter hoch, mit Eichen, Birken und
Gebüsch darauf, daneben ein Graben. Am Ortsrand stehen Gulfhöfe aus rotem Klinker mit großem Dach,
im Dorf die Barbara-Kirche von 1240 mit dem frei stehenden Glockenhaus: drei Glocken zwischen
Backsteinpfeilern unter einem grauen Dach. Wer aus Großefehn kommt, kennt das von der Fahrt nach
Wiesmoor oder Bagband.

Kein echter Hof, kein Name eines Betriebs. Der Gulfhof im Level ist ein typischer, neu gezeichnet.

## Die eine Idee

**Nichts Neues, alles zusammen.** Die drei Koop-Stellen der Schleuse kommen hier dorthin, wo sie auf
dem Land hingehören:

| Stelle | im Wallheckenland |
|---|---|
| **Räuberleiter** | Über eine hohe Wallhecke kommt keiner allein. Drüben schiebt der Obere den Riegel am **Hecktor** auf, einem Holzgatter im Wall |
| **Zwei Platten** | Das **Weidegatter** sitzt in einer dichten Wallhecke. Es geht nur auf, wenn auf beiden Platten einer steht |
| **Doppelpass** | Auf der Weide steht ein Fußballtor. Ein Doppelpass öffnet die **große Tür des Gulfhofs** |
| **Turm** | Der **Heuboden** in der Scheune, und in Abschnitt 4 das **Baumhaus** in einer alten Eiche auf dem Wall. Beide nur mit Räuberleiter |

Neu gebaut werden nur Bilder: die Wallhecke statt der Klinkermauer, das Gatter statt des
Schleusentors, die Tür des Gulfhofs, Heuboden und Baumhaus statt des Aussichtsturms, dazu Kühe,
Gulfhof und Glockenhaus und eine eigene Landschaft dahinter. Die Regeln der Stellen bleiben, wie
ADR 0053 sie festlegt; die Bilder hängen an einem neuen Feld `art` in den Leveldaten.

## Vier Abschnitte, jeder etwas schwerer

| | Ort | was man spielt | Koop-Stelle |
|---|---|---|---|
| 1 | **Am Glockenhaus**: Dorfrand, Graben mit Bülte, Heuballen | Zu zweit warm werden | **Räuberleiter** über eine niedrige Wallhecke mit viel Platz davor; obendrauf der Bronze-Pokal |
| 2 | **Auf dem Esch**: das höher gelegene alte Ackerland, dann die Weide mit Kühen hinterm Zaun | Hinauf auf den Esch (zweite Ebene), wieder hinunter, Trecker mit Heuwagen als Weg nach oben | **Zwei Platten** am Weidegatter, Platten nah beieinander |
| 3 | **Am Hof**: Weide mit Fußballtor, der Gulfhof aufgeschnitten | Doppelpass auf der Weide, drinnen in der Scheune Heuballen und der Heuboden | **Doppelpass** ins Tor, dann die Tür auf; **Heuboden** mit dem Silber-Pokal |
| 4 | **Durchs Wallheckenland zum Sportplatz** | Gräben, eine hohe Wallhecke direkt hinter einem Graben, die alte Eiche, zuletzt das zweite Gatter und der lange Doppelpass | **Räuberleiter** höher und mit wenig Anlauf; **Baumhaus** mit dem Gold-Pokal; **Zwei Platten** weit auseinander; **Doppelpass** mit langem Weg zum Tor |

Länge wie die anderen: rund 460 Kacheln, geübt 1,5 bis 2 Minuten. Zwei Ebenen: der Esch und die
Wälle oben, Weiden und Wege unten.

## Regeln

Wie im Plan der Schleuse, unverändert:

- **Klar angekündigt:** ein Schild mit Bild 3,5 Kacheln vor jeder Stelle.
- **Ein Rettungspunkt** (Eckfahne) vor jeder Stelle.
- **Kein Fuchs an einer Koop-Stelle**, vom Schild bis hinter das Tor. Im ganzen Level wenige Füchse.
- **Nichts schließt auf einem Wolf**, und ein Tor, durch das beide sind, bleibt offen.
- **Keinem Tier geschieht etwas.** Die Kühe stehen hinter dem Zaun und schauen zu; die Kiebitze
  fliegen auf und setzen sich wieder.
- **Nur Gräben als Wasser.** Die Geest hat keinen Kanal; wer in einen Graben fällt, setzt an der
  letzten Eckfahne wieder ein.

## Zum Suchen, nur zu zweit

- **Auf der ersten Wallhecke:** der Bronze-Pokal.
- **Auf dem Heuboden:** der Silber-Pokal.
- **Im Baumhaus:** der Gold-Pokal.
- **Auf dem zweiten Wall:** eine Reihe Bälle oben auf der Krone, die nur hat, wer per Räuberleiter
  hinaufkommt und oben entlangläuft.

## In welcher Reihe

Das Level steht in `KOOP_LEVEL` direkt nach „An der Schleuse“. Zu zweit Geschafftes öffnet das
nächste Level (ADR 0083). Für die Saison gilt das schon; für die Koop-Reihe galt bisher „alle offen“,
weil es nur eines gab. Mit zwei Koop-Leveln wird die Reihe wie die Saison: Das erste ist offen, jedes
weitere öffnet sich, wenn das davor zusammen geschafft ist. Am Ziel der Schleuse heißt es dann
„weiter zu Im Wallheckenland“. Das ist eine Entscheidung mit Folgen: [ADR 0091](../decisions/0091-koop-level-in-einer-reihe.md).

## Wie das Level bewiesen wird

Wie bei der Schleuse: eine **feste Tastenfolge für beide Spieler**
(`probe/wallhecken-zuzweit.json`, geschrieben von `werkzeug/regie/wallhecken.mjs`), mit allen drei
Pokalen und mindestens Silber. `npm run level:pruefen` verlangt, dass sie zu den Leveldaten gehört
und das Ziel erreicht; ihre Dauer muss zwischen 90 und 120 s liegen. In der CI spielt der Bestweg-Job
die Folgen beider Koop-Level zusätzlich im Browser nach (`folge-zuzweit.mjs --pruefen`). Die
Bestenliste nimmt Läufe des Levels an, weil Dienst und Prüfer ihre Levelliste aus `level-liste.ts`
lesen; `bestenliste-einheit.mjs` prüft das mit der neuen Folge.

## Fragen an den Betreiber

1. **Ort:** Strackholt mit Barbara-Kirche und Glockenhaus, oder lieber ein anderes Geestdorf (Holtrop,
   Bagband, Aurich-Oldendorf)?
2. **Titel:** „Im Wallheckenland“ oder „In Strackholt“?
3. **Reihe:** Soll das zweite Koop-Level erst nach der Schleuse aufgehen (empfohlen, wie in der Saison),
   oder sollen Koop-Level immer alle offen sein?
4. **Baumhaus:** Ist ein Baumhaus in der Wallhecken-Eiche in Ordnung? Echte Wallhecken stehen unter
   Schutz; ein Baumhaus würde dort niemand bauen.
5. **Kühe:** schwarzbunt, wie man sie dort sieht, oder lieber rotbunt?
