# 0015 — Das Spiel spielt auf dem Fehn, und eine Plattform braucht einen Grund

Angenommen · 14.12.2026

## Kontext

Der erste lauffaehige Schnitt hatte ein Level aus Holzplattformen auf
Pfosten. Sie waren sauber gezeichnet, richtig gross und ordentlich
eingebunden. Trotzdem war das Level falsch, und die Frage, die es
umgeworfen hat, war eine einzige:

> Warum sollte ein Fussballwolf ueber solche schwebenden Tische und Baenke
> springen?

Darauf gibt es keine Antwort. Die Dinger hatten Beine und standen auf
nichts. Das ist kein Stilfehler, den man weglackieren kann — es ist ein
Logikbruch, und Kinder sehen so etwas sofort.

## Entscheidung

### Der Grundsatz

**Eine Plattform braucht einen Grund, oben zu sein.** Es gibt genau drei
ehrliche, und jedes Teil im Spiel muss sich einem zuordnen lassen:

1. **Sie steht auf dem Boden.** Stapel, Container, Anhaenger, Kisten.
   Reicht von unten herauf.
2. **Sie spannt, haengt oder schwimmt.** Querlatte zwischen zwei Pfosten,
   Bruecke, Bohlenweg auf Pfaehlen, Boot.
3. **Sie IST der Boden.** Gelaende auf verschiedenen Hoehen: Deich,
   Boeschung, Torfstich, Stufe.

Den Grossteil eines Levels traegt (3). (1) und (2) sind Akzente. Ein Level,
das ueberwiegend aus (1) und (2) besteht, sieht aus wie ein Moebellager.

### Der Schauplatz

Das Spiel spielt auf dem **Fehn** — dem Kanal- und Moorland um Grossefehn.
Nicht auf dem Sportplatz.

Der Sportplatz ist die Heimat des Vereins, aber ein ebener Rasen ist als
Jump'n'Run-Gelaende das Schwierigste, was man sich aussuchen kann: Er hat
von Natur aus keine Hoehen. Das Fehn hat sie — und es bringt seine Mechanik
gleich mit:

| Teil | Grund, oben zu sein |
|---|---|
| Hochmoorkante, Torfstich | ist der Boden |
| Torfsodenstapel | steht auf dem Boden |
| Bohlenweg auf Pfaehlen | spannt ueber das Wasser |
| Klappbruecke | haengt am Bock, kann sich heben |
| Torfkahn | schwimmt |

Dazu kommt, dass niemand sonst dieses Spiel bauen kann. Ein Sportplatz
sieht ueberall gleich aus; ein Fehnkanal nicht.

## Konsequenzen

**Die Sportplatz-Teile bleiben liegen, sie sind nicht verloren.** Tor,
Ballfangzaun, Reifenstapel, Huerden und Kisten gehoeren zu einer spaeteren
Staffel. Die drei Holzplattformen sind in Wahrheit Bohlenwege: Auf Pfaehlen
im Wasser schwebt daran nichts.

**Ein Gelaendelauf braucht mindestens 11,4 Kacheln.** Linker und rechter
Abschluss sind zusammen so breit. Kuerzere Stufen muessen anders gebaut
werden — oder aus Torfsoden bestehen.

**Der Boden wird gespiegelt aneinandergereiht.** Siehe SPIEGELN in
regeln-kulisse.mjs: Jedes zweite Stueck gespiegelt, dann treffen immer zwei
gleiche Kanten aufeinander und die Naht verschwindet. Der Preis ist eine
Symmetrie alle zwei Stuecke, und der ist weit geringer als ein senkrechter
Strich alle 246 px.

**Die Grafik bestimmt die Breite, nicht das Raster.** Ein gezeichnetes
Brett auf ein Kachelmass zu zerren hiesse, das Raster ueber das Bild zu
stellen. Das Level waehlt aus den vorhandenen Breiten und setzt sie an
Kachelgrenzen; die Erreichbarkeit wird gegen die ECHTEN Koerper geprueft,
nicht gegen die Tabelle.

**Was dieses ADR nicht entscheidet:** ob die Klappbruecke sich wirklich
bewegt, ob der Kahn treibt, und was der Wolf auf dem Fehn eigentlich will.
Das sind Mechanik- und Erzaehlfragen und kommen, wenn das Gelaende steht.
