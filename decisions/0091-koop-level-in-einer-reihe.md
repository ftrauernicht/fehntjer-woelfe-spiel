# 0091 — Koop-Level stehen in einer Reihe: das nächste öffnet sich, wenn das davor zusammen geschafft ist

- **Status:** Angenommen
- **Datum:** 2026-12-30
- **Betrifft:** `src/logik/level-liste.ts` (`naechstesLevel`, `vorigesLevel`, `KOOP_LEVEL`),
  `src/logik/level-wallhecken.ts` (neu), `src/logik/koop-stellen.ts` (Bildarten `art`),
  `src/spiel/szene-auswahl.ts`, `src/spiel/fern-spiel.ts`, `src/spiel/koop-stellen.ts`,
  `src/spiel/koop-bauten.ts`, `werkzeug/auswahl-pruefen.mjs`, `werkzeug/bestenliste-einheit.mjs`,
  `werkzeug/browser-gleich.mjs`, `werkzeug/regie/wallhecken.mjs` (neu), `.github/workflows/ci.yml`
- **Ändert:** aus [0053](0053-koop-stellen-und-leveltyp.md) die eigene Reihe (Punkt 2 der Entscheidungen zum
  Plan): Dort war zu zweit jedes Koop-Level gleich offen, jetzt öffnen sie sich nacheinander
- **Hält fest an:** Koop-Level nur zu zweit und unter dem Reiter „Zusammen“ (0053), dem Teil
  „zusammen“ je Profil (0078), „zu zweit Geschafftes öffnet das nächste Level“ (0083), der Bestenliste
  nur aus nachgespielten Läufen (0060)

## Kontext

Bis heute gab es ein Koop-Level, „An der Schleuse“. Zu zweit war es gleich offen, und am Ziel stand
„Das war das letzte Level!“, weil `naechstesLevel` nur die Saison kannte. Mit „Im Wallheckenland“
kommt ein zweites dazu, eine Mühle und das Moor sollen folgen. Der Betreiber hat die Reihenfolge
festgelegt: Schleuse, Wallhecken, Mühle, Moor, jedes schwerer als das davor.

Wären alle Koop-Level gleich offen, fingen Kinder mit dem schwersten an, und „weiter“ am Ziel führte
nirgendwohin. In der Saison gilt längst: Das erste ist offen, jedes weitere, sobald das davor geschafft
ist; zu zweit Geschafftes zählt dabei mit (0083).

## Entscheidung

1. **Die Koop-Level bilden eine eigene Reihe** in der Reihenfolge von `KOOP_LEVEL`. Das erste ist zu
   zweit offen, jedes weitere, sobald das davor zusammen geschafft ist. Gerechnet wird wie in der
   Saison mit `offen(geschafft(), reihe, name)` aus `logik/erfolge.ts`; `geschafft()` vereint schon
   „erfolge“ und „zusammen“ (0083). Ein selbst geschafftes Level bleibt offen, auch wenn später eines
   davor eingeschoben wird.
2. **Allein bleibt jedes Koop-Level zu** und sagt wie bisher „Geht nur zu zweit“. Zu zweit sagt eine
   verschlossene Kachel „Erst „An der Schleuse“ zusammen schaffen“, das Band darunter „Dieses Level ist
   noch zu.“
3. **„Weiter“ am Ziel bleibt in der Reihe.** `naechstesLevel` sucht in der Saison und in der
   Koop-Reihe: Nach der Schleuse kommt „Im Wallheckenland“, nach dem letzten Saison-Level kommt
   nichts (ein Koop-Level ginge allein nicht los). Online gilt dasselbe für beide Geräte. Spielt nach
   einem Abriss nur noch einer allein weiter, führt „weiter“ statt in ein Koop-Level zur Auswahl.
4. **Koop-Stellen bekommen Bildarten.** `art` an Räuberleiter, Platten, Doppelpass und Turm wählt nur
   das Bild (Wallhecke mit Hecktor, Weidegatter, Tür im Gulfhof, Heuboden, Baumhaus, Strohmiete). Maße,
   Körper und Regeln bleiben die aus 0053; ohne `art` sieht alles aus wie an der Schleuse. Neue Bauten
   (Glockenhaus, Gulfhof, Kuh, Weidezaun) sind reiner Schmuck.
5. **Der Nachweis läuft auch in der CI im Browser.** Der Bestweg-Job spielt für jedes Level mit einer
   festen Folge zu zweit (`probe/<level>-zuzweit.json`) diese dreimal nach, statt den Lerner zu fragen,
   der nur allein spielt. Bisher prüfte die CI die Folge der Schleuse nur ohne Browser.

## Konsequenzen

- Ein neues Koop-Level wird an seinen Platz in `KOOP_LEVEL` gestellt; Auswahl, „weiter“ und
  Vorabladen folgen von selbst. Die Bestenliste bekommt seine Liste ohne Zutun, weil Dienst und Prüfer
  `LISTEN_LEVEL` aus `level-liste.ts` rechnen; nur die Zahl in `bestenliste-einheit.mjs` ist
  nachzuziehen.
- Wer bisher zu zweit nur die Schleuse gespielt hat, findet das zweite Level gleich offen, sobald die
  Schleuse einmal geschafft ist. Wer sie nie geschafft hat, sieht es grau.
- Für Testbühnen ändert sich nichts: Sie stehen nicht in der Reihe und sind zu zweit offen.
- Der Bestweg-Job hat zwei Läufe mehr, je unter zwei Minuten.
