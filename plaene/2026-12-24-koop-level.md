# Plan: Das erste Koop-Level

*Entwurf vom 24.12.2026. **Freigegeben und gebaut am 24.12.2026**, alle neun Fragen wie
empfohlen: `src/logik/level-schleuse.ts`, `?level=schleuse&spieler=2`. Was beim Bauen anders
wurde, steht unter „Gebaut“ am Ende. Entscheidungen: ADR 0053, Nachtrag.
Mechaniken: [ADR 0053](../decisions/0053-koop-stellen-und-leveltyp.md), ausprobieren unter
`?level=koop-probe&spieler=2`. Fakten zum Ort:
[Schleuse Westgroßefehn](../wissen/2026-12-24-schleuse-westgrossefehn.md).
Regel aus CLAUDE.md, „Was die Level verlangen“: Leute aus der Gegend sollen sich wiederfinden.*

## Drei Orte zur Wahl

| | Ort | warum zu zweit | was dagegen spricht |
|---|---|---|---|
| **A** | **An der Schleuse**, Westgroßefehn: Schleuse I am Großefehnkanal, Fehnmuseum Eiland, Wiesen am Fehntjer Tief | Eine Schleuse hat zwei Tore, und es ist **immer nur eins offen**. Das ist „zwei Platten“ aus dem echten Leben. Der Ort liegt in der Gemeinde, der Fluss heißt wie die Mannschaft | „Die Schleuse“ steht in der Zwölf-Level-Liste schon als Einzellevel (Wasser als Aufzug) |
| B | Die Kleinbahn: Bahnhof Großefehn der Kleinbahn Leer–Aurich (bis 1967/69) | Eine Draisine pumpt man zu zweit, einer stellt die Weiche, der andere fährt | Von der Bahn ist kaum etwas zu sehen; Kinder kennen sie nicht mehr. Fahrzeuge zu zweit sind eine eigene, große Mechanik |
| C | Im Moor: Torfstich, Bohlenweg, Nebel | Torfwände sind wie gemacht für die Räuberleiter | Moor ist im Gemeindegebiet fast verschwunden (44 ha). Nebel und weicher Boden sind schon die Idee des Einzellevels „Im Moor“ |

**Empfehlung: A, an der Schleuse.** Das Wallheckenland wäre ein guter zweiter Koop-Ort:
Über die hohen Wälle kommt man nur mit Räuberleiter.

## Die eine Idee

**Die Schleuse lässt nur zu zweit durch.** Am oberen Tor hält einer die Platte, der andere
steht in der Kammer. Ist das obere Tor zu, sinkt das Wasser, und die Kammer fährt mit beiden
hinunter wie ein Aufzug. Unten öffnen beide das untere Tor.

Neu ist dabei nur der **Kammerboden, der fährt, wenn beide drin sind** („Alle an Bord!“).
Das wäre die vierte Koop-Mechanik und ist eine Frage an den Eigentümer. Ohne sie geht der
Ablauf auch: Dann ist die Kammer eine trockene Grube mit Treppe.

## Vier Abschnitte

| | Ort | was man spielt | Koop-Stelle |
|---|---|---|---|
| 1 | **Am Kanal entlang:** Klinkerweg, alte Laternen, hinten die weiße Klappbrücke | Zu zweit warm werden. Am Haus des Schleusenwärters (Backstein, Uhr im Giebel) steht eine Gartenmauer | **Räuberleiter**, niedrig und mit viel Platz, dahinter die Pforte |
| 2 | **Die Schleuse:** Kammer aus rotem Klinker, zwei Holztore mit Steg, grauem Geländer und weißem Hebelbalken, Häupter aus Klinker | Oberes Tor mit zwei Platten. Hinein, die Kammer fährt, unten wieder zwei Platten. Oben über die Stege geht ein Weg für Bälle | **Zwei Platten**, zweimal, dazu die fahrende Kammer (falls gewollt) |
| 3 | **Am Museum:** rote Scheune mit grünen Toren, Hafenbecken mit einem Torfschiff, Torfkarren, Torfstapel | Über Schiff und Stapel. Vor dem Scheunentor steht ein Fußballtor | **Doppelpass:** Zwei Pässe öffnen das Scheunentor, drinnen geht es weiter. Eine Räuberleiter auf den Mast führt zu einem Versteck |
| 4 | **Hinaus ans Fehntjer Tief:** Holzstege über Gräben, weite Wiesen, Kiebitze, der Aussichtsturm | Über die Stege zum Stadion, alle drei Stellen noch einmal, etwas schwerer | Räuberleiter auf den Turm (Pokal), zuletzt Doppelpass über einen Graben |

Länge wie die anderen: rund 450 Kacheln, geübt 1,5 bis 2 Minuten.

## Regeln für jede Koop-Stelle

- **Klar angekündigt:** ein Schild mit Bild 3 bis 4 Kacheln vorher. Die erste Stelle jeder Art
  ist leicht und hat Platz, erst Abschnitt 4 verlangt mehr.
- **Ein Rettungspunkt** steht vor jeder Stelle, damit ein Fehlversuch nichts kostet.
- **An einer Koop-Stelle greift nichts an.** Ein Fuchs steht nie zwischen Schild und Tor.
- **Nichts schließt auf einem Wolf,** und ein Tor, durch das beide sind, bleibt offen. So ist
  es seit ADR 0053.
- **Nie mehr als ein geschlossenes Tor zwischen den beiden.** Wer zurückläuft, um einen Ball zu
  holen, findet den Weg offen.
- **Keinem Tier geschieht etwas.** Kiebitze fliegen auf und setzen sich wieder.
- Bälle und Pokale zählen für beide. Das Stadiontor verlangt Bronze und Torbälle wie sonst.
  Ergebnisse werden noch nicht gespeichert, bis es die Bestenliste zu zweit gibt.

## Zum Suchen

- **Oben auf dem Steg des unteren Tors:** Wer nicht hinunterfährt, sondern mit Räuberleiter auf
  den Steg kommt, findet Bälle.
- **Im Torfschiff:** eine offene Luke, darunter ein Pokal.
- **Auf dem Aussichtsturm:** der letzte Pokal, nur zu zweit erreichbar.

## Wie das Level bewiesen wird

Der Lerner spielt nur allein. Bis er zu zweit spielen kann, beweist **eine feste Tastenfolge für
beide Spieler**, dass das Level geht, auch mit allen Bällen. Dafür müssen Folgen und Mitschnitt
(M) die Tasten von Spieler 2 mitschreiben. Heute kennen sie nur einen Spieler; das wird vor dem
Level gebaut.

## Fragen an den Eigentümer

1. **Ort:** die Schleuse in Westgroßefehn, mit Museum und Fehntjer Tief? Oder Kleinbahn oder Moor?
2. **Zusätzlich oder statt:** Steht das Koop-Level neben den zwölf, wie der Gallimarkt, oder nimmt
   es den Platz von „Die Schleuse“ ein?
3. **Die fahrende Kammer** als vierte Mechanik, oder erst einmal nur die drei, die es gibt?
4. **Echte Namen:** darf „Fehnmuseum Eiland“ zu sehen sein, oder nur „Museum“? Im Hafen gab es
   keine echten Namen.
5. **Bälle auf Platten:** sollen auch Bälle eine Platte drücken? Dann ginge die Stelle allein.
6. **Passzeit:** 3 s je Pass, oder großzügiger?
7. **Gegner:** wenige Füchse wie im ersten Level, oder gar keine?
8. **Titel:** „An der Schleuse“, „Am Verlaat“ (so heißt die Schleuse auf den Fehnen) oder ein
   anderer?

## Reihenfolge nach Freigabe

1. Graue Klötze, der Eigentümer spielt mit einem Kind
2. Feste Tastenfolge zu zweit: durchkommen, dann alle Bälle, Länge messen
3. Grafik: Schleuse, Haus, Scheune, Turm, Hintergrund mit Wiesen und Fluss
4. Zusammenführen

## Gebaut (24.12.2026)

- **Länge 470 Kacheln.** Die feste Folge zu zweit braucht 92 s
  (`probe/schleuse-zuzweit.json`). Sie holt 28 von 42 Bällen und alle drei Pokale, das reicht
  für Silber.
- **Abschnitt 1:** Die Klappbrücke führt über die Wieke. Am Haus am Verlaat steht die
  Gartenmauer mit Pforte, darauf der Bronze-Pokal. Den holt, wer per Räuberleiter hinüberkommt.
  Dahinter liegt ein Graben mit Bülte.
- **Abschnitt 2:** Eine Torfstufe führt hinauf aufs obere Ufer (Zeile 10). Dort liegen die Platten
  bei 123 und 128, die Kammer reicht von 135 bis 147, drei Kacheln hinunter. Gleich unterhalb liegt
  Klappbrücke III.
- **Abschnitt 3:** Über das Torfschiff im Hafenbecken geht es zum Doppelpass vor dem grünen
  Scheunentor. Das Museum ist aufgeschnitten, mit Torfkarren, Spaten und Schiffsmodell. Der
  Silber-Pokal hängt unterm Dach und ist nur mit Räuberleiter zu holen.
- **Abschnitt 4:** In den Gräben liegen Bülten statt Holzstegen, denn freie Bohlen würden
  schweben. Der Aussichtsturm trägt den Gold-Pokal. Am Siel liegen zwei Platten, vor dem
  Stadion der letzte Doppelpass, mit 11 Kacheln bis zum Tor.
- **Füchse:** fünf, alle zwischen den Stellen.
- **Fahnen:** Vor jeder Stelle steht eine Fahne. Die Stellen sind so verschoben, dass Fahne und
  Schild sich nicht verdecken.

