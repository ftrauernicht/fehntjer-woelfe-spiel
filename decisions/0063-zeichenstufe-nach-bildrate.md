# 0063 — Zeichenstufe nach Bildrate: messen, und auf langsamen Geräten weniger Bildpunkte zeichnen

- **Status:** Angenommen; Punkte 2 und 3 ergänzt durch [0077](0077-online-zu-zweit-fluessig.md)
  (lange Bilder zählen gekappt, unter 25 Bildern je Sekunde gleich auf 1, höchstens 2 GB Speicher
  zeichnet mit 1; online wird gemessen)
- **Datum:** 2026-12-25
- **Ergänzt:** [0057](0057-zeichnen-in-geraeteaufloesung.md) (Zeichnen in Geräteauflösung),
  [0041](0041-sechzig-schritte-und-zwischenbilder.md) (sechzig Rechenschritte, Zwischenbilder)
- **Betrifft:** `src/logik/bildrate.ts`, `src/spiel/aufloesung.ts`, `src/spiel/szene-probe.ts`
  (Debugzeilen), `werkzeug/bildrate-pruefen.mjs`

## Kontext

Rückmeldung beim Spielen auf dem Handy: Das Spiel wirkt dort träge und nicht so flüssig wie am
Rechner. Seit [0057](0057-zeichnen-in-geraeteaufloesung.md) zeichnet es auf Geräten mit hoher
Pixeldichte mit bis zu doppelter Auflösung, also bis zu 2560 × 1440 Bildpunkten in mehreren
Kulissenebenen, sechzigmal je Sekunde. Schafft ein Grafikchip das nicht, holt die Spielschleife
in einem Bild zwei Rechenschritte nach, damit die Zeit stimmt ([0041](0041-sechzig-schritte-und-zwischenbilder.md)).
Das sieht man als Ruck.

Gemessen wurde bis dahin nur am Rechner, und das Spiel hatte keine Anzeige der Bildrate. Ob ein
Gerät ruckelt, ließ sich also nicht feststellen, ohne Entwicklerwerkzeuge anzuschließen.

## Entscheidung

1. **Die Debugzeilen messen die Bildrate:** Bilder in der letzten Sekunde, mittlere und längste
   Bilddauer, Aussetzer (Bilder über 25 ms, also mit mindestens einem nachgeholten Rechenschritt)
   und die Zeichenstufe. Sie gehen mit `?debug` auch auf Handy und Tablet an. Sichtbar werden die
   Zeilen viermal je Sekunde neu geschrieben statt in jedem Schritt; jedes Neuschreiben lädt eine
   Textur hoch und verfälschte sonst die Messung.
2. **Zu langsam heißt:** über ein volles Fenster von drei Sekunden im Mittel länger als 20 ms je
   Bild, also unter 50 Bildern je Sekunde. Pausen über 250 ms (Tab im Hintergrund, Laden) zählen
   nicht.
3. **Dann sinkt die Stufe um eins:** 2 → 1,75 → 1,5 → 1,25 → 1. Nach jedem Schritt wird wieder
   ein volles Fenster gemessen. Angehoben wird bis zum Neuladen nicht, damit die Schärfe nicht
   hin- und herspringt.
4. **`?zeichnen=<stufe>`** setzt die Stufe fest (1 bis 3) und schaltet das Senken ab. Damit lässt
   sich auf einem Gerät vergleichen, ob es an der Auflösung liegt.
5. **Nur die Anzeige ändert sich.** Die Physik rechnet weiter fest 60 Schritte je Sekunde, Kameras
   und Spielkoordinaten bleiben, wie sie sind ([0057](0057-zeichnen-in-geraeteaufloesung.md)).
   Fährt ein Bot, steht die Spielschleife, und es wird nichts gemessen.

## Geprüft

- `werkzeug/bildrate-pruefen.mjs` ohne Browser: 60 und 120 Hz senken nie, 40 Bilder je Sekunde
  nach drei Sekunden, Pausen und einzelne Ruckler nie, nach einem Wechsel erst wieder nach vollem
  Fenster; die Stufenfolge und die Zeile stimmen.
- Kopfloses Chrome mit Pixeldichte 3: ungedrosselt 120 Bilder je Sekunde mit Stufe 2, Puffer
  2912 × 1440. Mit achtfach gedrosselter CPU sinkt die Stufe nach je drei Sekunden über 1,75 und
  1,5 auf 1,25. Dort liegt die Last beim Rechnen, nicht beim Zeichnen; auf einem Handy mit
  schwachem Grafikchip hilft die kleinere Stufe, auf einem mit schwacher CPU nicht.
- Die Bestwege von probe, wieke und meer laufen für Durchkommer und Sammler weiter bitgleich ins
  Ziel, `stand-treue`, `menue-pruefen` und `zuzweit-pruefen` sind grün.

## Verworfene Alternativen

- **Immer mit Stufe 1 zeichnen:** wieder weich auf allen Geräten, die die volle Auflösung
  schaffen ([0057](0057-zeichnen-in-geraeteaufloesung.md)).
- **Eine Einstellung „Grafik: scharf / flüssig“:** Kinder und Eltern wissen nicht, woran das
  Ruckeln liegt; die Messung weiß es.
- **Wieder anheben, wenn es flüssig läuft:** Mit kleinerer Stufe läuft es ja gerade deshalb
  flüssig. Das Ergebnis wäre ein Wechsel alle paar Sekunden.
- **Weniger Rechenschritte auf langsamen Geräten:** ändert das Spiel selbst, und die Bestwege
  gälten dort nicht mehr.

## Konsequenzen

- Texte, die vor dem Senken entstanden sind, behalten ihre höhere Auflösung; das kostet etwas
  Speicher, sieht aber nicht schlechter aus.
- Liegt die Last beim Rechnen (schwache CPU, Stromsparmodus mit 30 Bildern je Sekunde), sinkt die
  Stufe bis 1, ohne dass es flüssiger wird. Was dann noch ruckelt, zeigen die Debugzeilen; der
  nächste Schritt wäre, die Kulissenebenen oder die Zahl der Objekte anzusehen.
