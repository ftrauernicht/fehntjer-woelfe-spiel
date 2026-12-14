# 0018 — Bälle sind Hindernisse, und der Pokal füllt sich

Angenommen · 14.12.2026 · ersetzt die Wirtschaft aus [0017](0017-baelle-pokale-stadion.md)

## Kontext

Nach 0017 waren Bälle Münzen: Man lief hindurch, ein Zähler ging hoch.
Achtundzwanzig Stück, zwanzig gebraucht. Das Einsammeln war keine
Entscheidung, sondern Wegstrecke, und der Tritt war ein Extra, das man
nie brauchte.

Zwei getrennte Währungen — Bälle fürs Tor, Pokale fürs Endspiel — ließen
sich außerdem nicht an einer Stelle anzeigen.

## Entscheidung

### Ein Ball liegt im Weg

Ein Ball hat einen Körper und ist unverrückbar. Er **hält den Wolf auf**.
Mitnehmen kann man ihn nur, indem man ihn **wegtritt**. Wer nicht tritt,
bleibt hängen.

Damit ist der Tritt keine Nebensache mehr, sondern die Hauptmechanik, und
jeder Ball ist eine Entscheidung: Er kostet Schwung.

### Daraus folgt die Platzierung

Ein Ball auf freiem Feld kostet nichts — stehenbleiben, treten,
weiterlaufen. Teuer wird er da, wo **Stehenbleiben selbst das Risiko
ist**: auf einem Pfahl über dem Wasser, auf dem fahrenden Kahn, auf der
Klappbrücke, die gleich aufgeht, kurz vor einem Absprung.

Deshalb achtzehn statt achtundzwanzig, und kein einziger mehr in der Luft.
Die ersten beiden liegen auf festem Boden — man soll den Tritt lernen,
bevor er etwas kostet.

### Ein getretener Ball verschwindet nicht

Er wird **weggeballert**: mit Streuung, damit keine zwei Tritte gleich
aussehen, mit Drall, und er fliegt, bis er ausblendet. Der Flug ist der
Lohn.

### Der Pokal füllt sich

Es gibt nur noch **eine** Währung. Jeder weggetretene Ball füllt den Pokal
oben links, der sich von unten füllt. Drei Marken am Rand:

| Marke | Bälle |
|---|---|
| Bronze | 6 |
| Silber | 11 |
| Gold | 16 |

Gezeichnet wird in **drei gleich hohen Dritteln** zwischen den Marken,
nicht linear über die Zahlen: So ist jeder Rang gleich weit entfernt.
Sonst sähe der Weg von Silber zu Gold kürzer aus, als er ist.

Ein **versteckter** Pokal im Level füllt auf einen Schlag mit (Bronze 3,
Silber 5, Gold 6). Er ist die Abkürzung zum nächsten Metall und liegt
deshalb dort, wo es weh tut — Gold am Ende der oberen Sprungfolge.

Das **Stadiontor** öffnet, sobald wenigstens Bronze im Pokal steht. Eine
Zahl weniger im Kopf, und das Ziel bleibt erreichbar.

### Gegnerbälle haben eine Quelle

Sie kommen nicht mehr aus dem Nichts. Jeder hat einen **Fuchs**, der ihn
geschossen hat: ein Gegenspieler im blauen Trikot, der auf seinem Stück
hin und her geht und schießt, wenn der Wolf in Sicht ist.

Springt man ihm **auf den Kopf**, hält er sich den Kopf, läuft in die
Kabine und kommt nicht wieder.

### Ein Treffer muss weh tun

Von der Seite — und genauso ein Gegnerball, den man nicht wegtritt —
kostet er **drei Dinge auf einmal**, weil eines zu wenig war:

1. **Fünf Bälle** aus dem Pokal. Das kann einen ganzen Rang kosten.
2. Sie fliegen **sichtbar heraus** und sind weg. Man sieht, was es
   gekostet hat, statt es an einer Zahl ablesen zu müssen.
3. Eine **halbe Sekunde Taumeln**: keine Steuerung, kein Tritt. In einer
   Sprungfolge über Wasser ist das oft das Aus — und genau dort stehen
   die Füchse.

Was es weiter **nicht** kostet: ein Leben. Wer zum ersten Mal hineinläuft,
soll weiterspielen.

**Wo ein Fuchs steht, ist keine Geschmacksfrage:** Jeder steht so, dass
seine Bälle **uferwärts** rollen. Wer getroffen wird, fliegt ins Wasser —
der Rückstoß ist dafür von 260 auf 520 angehoben.

### Ein Ball rollt

Vorher wurde jede Umdrehung auf null gesetzt und die Geschwindigkeit nie
verändert: Der Ball rutschte wie ein Klotz und lief gleich schnell weiter,
egal was unter ihm war. Jetzt hat er Abprall, Rollwiderstand und dreht
sich mit dem Weg, den er wirklich zurücklegt. Ein ausgerollter Ball
verschwindet.

## Konsequenzen

**Der Tritt musste neu gebaut werden,** und dabei kamen zwei Messungen
heraus, die vorher niemand gemacht hatte (siehe `kunst/animationen.mjs`,
`werkzeug/huefte-messen.mjs`): Die Hüfte trägt bis ±82°, nicht nur bis
−46/+40, und **negativ ist vorn** — der erste Entwurf holte nach vorn aus
und traf nach hinten, er lief rückwärts.

**Was 0017 behält:** das Stadion als Ziel, den Pokal als Maß für die Kür,
das Metall als Schwierigkeit des Verstecks, und die zwei Wege durch jeden
Kanal.

**Was 0017 verliert:** die zwei getrennten Währungen und die Punkteskala
mit 60 Punkten fürs Endspiel. Wie sich Level aufsummieren, entscheidet ein
späteres ADR — erst muss ein Level stimmen.
