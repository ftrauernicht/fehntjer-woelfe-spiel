# 0090 — Glatteis und Kloots beim Boßeln: nach der Uhr, sichtbar, ohne Strafe

- **Status:** Angenommen
- **Datum:** 2026-12-30
- **Setzt um:** Level 7 „Boßeln im Winter“ aus dem [Entwurf](../plaene/2026-12-30-bosseln.md), Idee „Glatt und rund“ freigegeben am 30.12.2026
- **Betrifft:** `src/logik/bosseln.ts`, `src/logik/bosseln-zier.ts`, `src/logik/level-bosseln.ts`, `src/logik/level-bosseln-probe.ts`, `src/logik/werte.ts`, `src/spiel/bosseln.ts`, `src/spiel/szene-probe.ts`, Spielstand, `level-liste.ts` (`tipp`, Kulisse `fehnwinter`), `kunst/bosseln-kulisse.mjs`, `kunst/hintergrund.mjs`, `werkzeug/bosseln-pruefen.mjs`

## Kontext

Level 7 spielt an einer Klinkerstraße am Kanal im Fehn, im Winter. Zwei Dinge sollen dort neu sein:
glatte Stellen und die Kugeln (Kloots) einer Boßelgruppe auf der Straße. Beides muss für Kinder von
6 bis 10 Jahren lesbar sein, darf nicht gemein wirken und muss so wiederholbar bleiben, dass Lerner,
Bestenliste und Prüfdienst denselben Lauf zweimal gleich rechnen (ADR 0050). Niemand kommt zu Schaden:
kein Tier, kein Mensch, und auch der Wolf verliert durch eine Kloot nichts.

## Entscheidung

1. **Glatteis ist ein hellblaues Band auf der Straße** (`EIS`, von–bis in Kacheln, Zeile wie das Gelände),
   mit Rand, Glanzlinie, Rissen und kurzem Glitzern. Davor steht ein Schild „Glatt!“ mit Schneeflocke.
   Auf Eis greifen die Pfoten schlechter: Anfahren hat 30 % der Kraft (`EIS_ANLAUF`), Bremsen 12 %
   (`EIS_BREMSE`). Das Höchsttempo bleibt. Aus vollem Lauf rutscht der Wolf knapp vier Kacheln aus,
   statt sofort zu stehen; bis Vollgas braucht er gut eine halbe Sekunde. In der Luft ändert sich nichts,
   ebenso wenig an Bällen, Füchsen und Keilern.
2. **Wer hockend mit Schwung aufs Eis kommt, rutscht weiter.** Das Hocktempo bremst ihn auf Eis nur mit
   der Eisbremse herunter: So schlittert man unter dem niedrigen Steg durch, statt davor zu kriechen.
3. **Eis liegt nie am Wasser.** Jedes Eisband endet mindestens fünf Kacheln vor einer Kanalkante, mehr als
   der Rutschweg. Wer ausrutscht, rutscht auf Klinker. Der Kanal selbst trägt nur am Rand Eisschollen
   zum Ansehen; Wasser bleibt Wasser (kein Bild, das „Eis trägt“ lehrt).
4. **Kloots werden übersprungen, nicht geritten.** Ein Boßler steht am Straßenrand vor dem Wolf, ruft
   „Kloot kommt!“ und holt 0,9 s aus (`KLOOT_AUSHOLEN`). Dann rollt die Kloot dem Wolf entgegen, mit
   8 Kacheln je Sekunde, und wird gleichmäßig langsamer, bis sie am Ende ihrer Bahn liegt (`KLOOT_TEMPO`,
   höchstens 20 Kacheln Bahn, also 5 s Rollen). Sie liegt 1,2 s still und wird geholt; dann der nächste
   Wurf (`takt`). Mitrollen auf einer Kugel wurde verworfen (siehe unten).
5. **Eine Kloot stößt, sie schadet nicht.** Erwischt sie den Wolf am Boden, hüpft er ein Stück in ihre
   Richtung und kann 0,35 s nicht steuern (`KLOOT_STOSS`, `KLOOT_TAUMEL`). Keine Karte, kein Punkt weg,
   kein Zurücksetzen. Eine fast liegende Kloot (unter 1,2 Kacheln je Sekunde) stößt gar nicht mehr. Jeder
   Wurf stößt jeden Wolf höchstens einmal (`BosselnStand.getroffen`, im Spielstand). Weil der Wolf dabei
   taumelt, trägt ihn der Stoß nicht über eine Kante (ADR 0073). Das Ereignis heißt `treffer` mit
   Grund `kloot`, damit der Lerner es im Bericht zeigt.
6. **Beides ist eine Rechnung aus der Spieluhr.** `klootLage(bahn, uhr)` und `aufEis(...)` rechnen nur
   mit `+ − × ÷`, `Math.min`, `max`, `abs` und `floor` (ADR 0050); `src/spiel/bosseln.ts` steht in der
   Liste von `gleich-rechnen-pruefen.mjs`. Andere Level sind unberührt: Ohne `EIS` und `KLOOTS` nimmt
   `bewegen` den alten Weg, Zeile für Zeile.
7. **Bauregeln, die `werkzeug/bosseln-pruefen.mjs` nachrechnet** (läuft in `npm run level:pruefen`):
   Eis auf Gelände und fünf Kacheln vor jedem Wasser; kein Gegner auf Eis oder in einer Kloot-Bahn; jede
   Bahn auf einem durchgehenden Gelände ohne Wasser; der Takt lässt Ausholen, Rollen und Liegen ganz zu
   (es rollt nie mehr als eine Kloot je Bahn); die Kloot wird nie schneller und liegt am Ende still.
8. **Testbühne `bosseln-probe`** (nur im Entwicklungsbau): drei Eisbänder, eins unter einem niedrigen
   Steg, und zwei Kloot-Bahnen auf 120 Kacheln. Dort wurden die Werte zuerst einzeln angesehen.
9. **Winter als eigene Kulisse `fehnwinter`:** blasser Himmel (`himmel-winter`), Raureif auf Wiesen und
   Hecken, kahle Bäume, Häuser mit Schnee auf dem Dach. Die Fehnhäuser, Scheunen, der Bollerwagen mit
   Teekanne, Kluntjeglas und Tassen und die Boßelgruppe am Ziel sind gezeichnet (SVG), nicht generiert.
   Der Werfer ist die vorhandene Boßlerfigur aus dem Dorf.

## Verworfene Alternativen

- **Auf der Kloot mitrollen.** Reizvoll, aber für Sechsjährige schwer zu lesen: Eine Kugel, die einmal
  wegstößt und einmal trägt, verlangt zwei Regeln für dasselbe Ding. Dazu kämen Fragen, die ein Kind nicht
  stellt, aber spürt: Wann rutscht man herunter, rollt man mit in den Kanal? Überspringen ist eine Regel.
- **Kloot als Gegner mit Karte.** Boßler sind Nachbarn beim Wintersport, keine Gegner. Eine Strafe passte
  nicht zum Brauch und nicht zur Vorgabe „keine Gemeinheit“.
- **Kloots von hinten.** Sie kämen ungesehen; ein Kind kann nicht reagieren. Deshalb rollen sie dem Wolf
  entgegen, und der Werfer ist schon zu sehen, bevor er wirft.
- **Zugefrorener Kanal zum Drüberlaufen.** Würde Kindern zeigen, dass Eis auf einem Kanal trägt.
- **Eis auch in der Luft wirken lassen** (weniger Lenken im Sprung): Sprünge sähen gleich aus und fühlten
  sich anders an. Das Eis wirkt nur, wo man es sieht: unter den Pfoten.

## Konsequenzen

- Ein neues Level-Merkmal mit Prüfwerkzeug; neue Level mit Eis oder Kloots bekommen die Regeln von selbst.
- `BosselnStand` gehört in den Spielstand, wie `MeerStand`: nur, wenn das Level Kloots hat.
- Die Bestwege von Level 1 bis 6 und der Schleuse bleiben gleich, weil ihr Weg durch `bewegen` unverändert ist.
- Für eine zweite Figur am Ziel (etwa eine Frau mit Teekanne) fehlt eine generierte Figur; die Gruppe am
  Bollerwagen ist gezeichnet.
