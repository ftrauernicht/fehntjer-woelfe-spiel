# 0022 — Ein Bohlenweg ist ein Weg

Angenommen · 16.12.2026 · korrigiert einen Teil von
[0021](0021-schwerkraft-ducken-und-ein-langes-level.md)

## Kontext

ADR 0021 hat den niedrigen Balken so begründet:

> Der Körper ist die UNTERKANTE des Balkens und reicht von dort bis über
> den Bildrand: Der Balken ist eine Decke, kein Brett zum Drauftreten —
> wer darauf springen könnte, bräuchte sich nicht zu ducken.

Das Argument klingt sauber und war trotzdem falsch, aus zwei Gründen,
die beide erst im Bild auffielen.

**Es widerspricht der Kulisse.** Das Bild ist ein Bohlenweg. Im Fehn
laufen Bohlenwege quer über das Moor — dafür sind sie da. Wer einen Weg
malt und dann verbietet, darauf zu laufen, belügt den Spieler mit seiner
eigenen Kulisse. Genau so kam die Rückmeldung beim Testspiel: Auf den
Stegen scheint man nicht laufen zu können, man kommt nicht hinauf.

**Es hat eine Plattform gefressen.** Die sechs Kacheln hohe Wand ab der
Unterkante reichte von Zeile 5,3 bis 11,3. Bei Kachel 247 lag darunter
die Hochmoorkante auf Zeile 9 — mitten in der Wand. Gemessen: Der Wolf
lief auf der Kante nach rechts und blieb bei **245,3** stehen, vor einer
unsichtbaren Wand. Kein Sprung half, denn die Wand reichte bis 5,3.

## Entscheidung

**Der Körper ist genau das Brett** — 2,5 Kacheln, die Höhe des Bildes.
Oben begehbar, unten immer noch Decke.

Die Sorge aus 0021 trägt nicht: Die lichte Höhe bleibt gemessene **82 px**
über dem Boden, stehend (96) kommt niemand durch. Wer oben laufen will,
muss erst hinauf — und das ist kein Schlupfloch, sondern die zweite
Route. Unten ducken, oben laufen.

Damit beide Routen etwas taugen:

- **Der erste Steg (155–161) bekommt eine Leiter.** Ein Heuballenstapel
  bei 153,4 trägt auf Zeile 10,6; von dort sind es 1,8 Kacheln hinauf auf
  das Brett. Gemessen: Der Satz landet auf 8,8 bei Kachel 157,3. Ohne ihn
  wäre der Steg sichtbar und unerreichbar — eine Verheißung ohne Weg.
- **Oben liegt ein Ball**, unten liegen zwei. Die hohe Route lohnt sich,
  die tiefe auch.
- **Der zweite Steg (247–252) setzt die Hochmoorkante fort.** Die Kante
  endet jetzt bei 247 statt 256 und liegt bündig auf Zeile 8,8, der
  Oberkante des Bretts. Gold liegt auf dem Steg.

## Konsequenzen

**Was eine Kulisse zeigt, ist ein Versprechen.** Eine Plattform braucht
einen Grund, oben zu sein ([ADR 0015](0015-das-fehn-als-schauplatz.md)) —
umgekehrt gilt genauso: Was wie ein Weg aussieht, muss einer sein. Sonst
sucht der Spieler den Fehler bei sich.

**Zwei Fehler kamen beim Nachmessen mit heraus**, beide älter als dieser
Steg:

Die Torffarbe unter einer Hochkante lief bis zum Bildrand. Unter einer
Kante, die auf einem Boden steht, malte sie einen schwarzen Block über
dessen Gras und über alles, was dort lag — die Fuchsgasse sah aus, als
klaffe ein Loch im Level. Sie füllt jetzt nur bis zur Grasspitze des
Laufs darunter.

Und `FUND_WERT` stand noch auf 3/5/6, während die Schwellen längst auf
14/27/42 gewachsen waren: Ein Goldpokal füllte ein Siebtel statt der
gedachten Abkürzung. Jetzt 5/9/14. **Zahlen, die aufeinander zeigen,
müssen zusammen wachsen** — und man sieht es erst, wenn man den Pokal
wirklich einsammelt und mitzählt, nicht beim Lesen.
