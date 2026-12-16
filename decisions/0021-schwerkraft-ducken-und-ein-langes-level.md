# 0021 — Schwerkraft für alle, Ducken als Mechanik, und ein Level, das dauert

Angenommen · 16.12.2026 · baut auf [0018](0018-baelle-sind-hindernisse.md),
[0019](0019-eckfahnen-als-rettungspunkte.md), [0020](0020-gegner-schlagen-lohnt-sich.md)

## Kontext

Das Level war in anderthalb Minuten durch, Bälle lagen auf dem Weg herum,
Gegner liefen auf einem Plateau hin und her, nach dem Tor half nur
Neuladen — und Bälle flogen schnurgerade durch die Luft.

## Entscheidung

### Schwerkraft gilt für alle

Die Weltschwerkraft stand auf **null**; der Wolf trug seine selbst, alle
anderen gar nicht. Gemessen:

| | nach 0,48 s | vy |
|---|---|---|
| getretener Ball | steigt von y 325 auf 48 — **steigt immer weiter** | konstant −553 |
| Gegnerball | 413 → 413, kerzengerade | konstant 0 |

`allowGravity: true` erlaubte also etwas, das es nicht gab. Jetzt steht
`world.gravity.y` auf `SCHWERKRAFT`. Die Sprunghöhe bleibt auf den Punkt,
weil der Wolf sie bereits herausrechnet (`g - world.gravity.y`) — diese
Zeile war von Anfang an richtig geschrieben, nur nie gebraucht worden.

### Ein Gegner, der weg ist, wirkt nicht weiter

Jeder Gegnerball kennt seinen Fuchs (`vater`). Wird der Fuchs besiegt,
schrumpfen seine Bälle weg. Vorher trafen sie noch, als er längst in der
Kabine war — und untergruben damit genau die Rechnung aus [0020](0020-gegner-schlagen-lohnt-sich.md).

### Ein Fuchs nimmt Gelände

Er schaut voraus statt zwischen zwei x-Werten zu pendeln:

```
Boden da, auch eine Stufe tiefer  -> weiter
Kante, und darunter nichts        -> umdrehen (Wasser)
Stufe im Weg                      -> hinaufhüpfen
```

von/bis bleiben als **äußere Leine** — sonst steht am Ende das halbe Level
voller Füchse an einer Stelle. Gemessen: Alle acht patrouillieren, alle
bleiben im Revier, und **zwei sind von selbst auf eine Hochmoorkante
gestiegen.**

### Zwei Schüsse, zwei Antworten

**Flachschuss** rollt und will weggetreten werden.
**Flanke** fliegt auf Kopfhöhe und will unterlaufen werden.

Dass die Flanke überhaupt unterlaufbar ist, war die mühsamste Zahl dieses
Tages. Bei 2000 px/s² Schwerkraft ist ein Ball nur **nahe am Scheitel**
flach genug:

| Distanz | stehend | geduckt |
|---|---|---|
| 1,6 Kacheln | getroffen | **vorbei** |
| 2,2 Kacheln | getroffen | **vorbei** |
| 2,8 Kacheln | getroffen | getroffen |
| 3,4 Kacheln | getroffen | getroffen |

Darum schießt der Fuchs die Flanke nur bis **2,4 Kacheln**. Das Fenster
ist schmal, aber es ist ein echtes: Nahkampf heißt ducken, Distanz heißt
wegtreten.

### Ducken ist eine Mechanik, keine Pose

Drei Dinge mussten dafür zusammenkommen, und jedes kam aus einer Messung:

**Eine eigene Animation.** Das Spiel benutzte `hocke` — das ist aber die
*Ansprung*-Hocke, 160 ms Anticipation. Gemessen: `hocke`-Bilder sind
172–193 px hoch, `idle`-Bilder 196–199. Das sind 13 % weniger, der Körper
im Spiel war aber auf 56 % gesetzt. Der Wolf hätte weit über seiner
eigenen Trefferfläche gestanden.

**Ein Körper, der mitschrumpft.** 96 → 70 px, die Sohle bleibt stehen.
Aufstehen nur, wenn über dem Kopf Platz ist — sonst steht man sich durch
die Decke.

**Kriechen dürfen.** Hocken hielt den Wolf vollständig an. Gemessen:
geduckt null Kacheln weit. Unter einem Balken, unter dem man *durch* muss,
ist Stillstand das Ende der Mechanik. Jetzt 130 px/s statt 430.

Tiefer als 73 % geht das Rig nicht, und auch das ist gemessen:
`werkzeug/hocke-messen.mjs` fährt ein Raster aus Hüftsenkung × Kniebeugung
ab. **Die beiden ziehen gegeneinander** — `hub` senkt die Hüfte, die
Kniebeugung hebt den Fuß zur Hüfte hin. Wer beides hochdreht, bekommt
einen Wolf, der die Beine anzieht und in der Luft hockt. Genau das war
passiert, und man sah es erst auf dem Bild.

### Niedrige Balken

Zwei Durchgänge mit **82 px lichter Höhe**: stehend (96) blockiert,
geduckt (70) passt. Darunter liegen Bälle. Erst hierdurch verdient sich
die Abfrage „ist über dem Kopf Platz?" ihr Dasein.

### Durchs Tor ist Schluss — aber nicht für immer

**R** oder **Enter** startet neu, überall, nicht nur am Ziel. Dabei ein
Fallstrick, der ohne Messung teuer geworden wäre: Phaser verwendet beim
Neustart **dieselbe Szeneninstanz** wieder. `create()` läuft noch einmal,
die Feldinitialisierungen der Klasse aber nicht. Ohne ausdrückliches
Zurücksetzen fängt ein Neustart mit dem Punktestand, den Karten und dem
„geschafft" des letzten Laufs an.

### Das Level: 130 → 310 Kacheln

Neu dazwischen: **das Feld** (Heuballen zum Draufspringen), **das
Loregleis** mit dem niedrigen Balken, eine **zweite Hochmoorkante** mit
Silber, eine **härtere zweite Sprungfolge** und die **Fuchsgasse** mit
Gold zwischen zwei Füchsen.

**Bälle liegen nicht mehr auf dem Weg.** Von 38 liegen genau zwei auf
freiem Boden — die ersten beiden, an denen man den Tritt lernt. Alle
anderen liegen auf etwas, auf das man springen muss, unter einem Balken,
durch den man kriechen muss, oder auf einem Tritt über Wasser.

**Die Schwellen wachsen mit:** Bronze 14, Silber 27, Gold 42 (vorher
6/11/16). Pokale zählen 5/9/14 statt 3/5/6.

**Rettungspunkte: drei statt zwei**, und beide Zwischenstopps liegen
*hinter* einer Sprungfolge. Ab Kachel 234 bis ins Stadion gibt es keinen
mehr — die Fuchsgasse und der letzte Kanal sind ein Stück, oder gar nicht.

## Konsequenzen

**Ein beschnittenes Bild meldet seine volle Breite.** Im Gelände riss ein
`setCrop` ein handbreites Loch kurz vor jedem rechten Abschluss — und der
Spaltentest sah lauter dichte Stöße, weil `displayWidth` die Beschneidung
nicht kennt. Gesehen hat es erst die Nahaufnahme. Das letzte Mittelstück
wird jetzt **geschoben statt beschnitten**.

Daraus die Regel: *Was man zur Anzeige beschneidet, ist für jede Messung
unsichtbar.* Lieber überlappen als beschneiden.

**Was offen bleibt:** Die Duckpose hat keinen Kriech-Zyklus — wer sich
unter dem Balken bewegt, schiebt eine stehende Pose vor sich her. Und das
Level ist weiterhin fest im Szenencode verdrahtet; das Schema aus
[ADR 0005](0005-level-als-daten.md) wird mit jeder Kachel dringender.
