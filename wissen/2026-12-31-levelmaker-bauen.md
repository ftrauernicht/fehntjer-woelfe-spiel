# Levelmaker: Bauen mit dem Finger, was dabei auffiel

Erhoben am 31.12.2026 beim Bau von Stufe 2 mit Chrome 159, Phaser 4.3 und Node 25.
Entscheidung: [ADR 0094, Nachtrag Stufe 2](../decisions/0094-levelmaker-und-markt.md#nachtrag-31122026-stufe-2-levelmaker-allein),
Plan: [Levelmaker und Markt](../plaene/2026-12-31-levelmaker.md).

## Steg ist nicht gleich Steg

`NIEDRIG` sieht aus wie ein Steg, ist in der Physik aber ein fester Block: Der Körper deckt das ganze
Bohlenbild ab, 120 px hoch, also 2,5 Kacheln. Wer darunter springt, stößt sich den Kopf. Für einen Steg,
den Kinder bauen, taugt das nicht. Das Einweg-Brett (`EINWEG`, Körper mit `nurVonOben`) gibt es seit dem
Dorf; der Levelmaker legt es mit der Art `bohlensteg` an und zeichnet Bohlen auf Pfählen darüber. Die Art
`steg` war schon vom Timmeler Meer belegt. Am Spiel ändert sich nichts, die Bestwege bleiben bitgleich.

## Teile rutschen auf die Narbe

Die Grasnarbe trägt nicht an jeder Stelle (ADR 0094, Auflage). Ein angetippter Ball landet darum nicht
genau unter dem Finger: Bei Kachel 10 steht er bei 9,65, bei 16 bei 15,9. Der Levelmaker probiert für
Dinge ein paar Versätze und nimmt den ersten, an dem die ganze Platzierung keinen Verstoß hat. Kommazahlen
entstehen dabei mit Rest (2,6500000001); `runden` schneidet auf drei Stellen ab, sonst sind zwei gleiche
Entwürfe nicht gleich.

## Drei Kameras statt zwei

Erste Fassung: eine verkleinerte Weltkamera über der Hauptkamera. Dann malte die Weltkamera über alles,
was die Hauptkamera in ihrem Ausschnitt zeigte, und die Regelanzeige, die Pfeile und der Hinweis in der
Sicht waren weg. Phaser malt Kameras in der Reihenfolge, in der sie angelegt sind. Jetzt malt `main` nur
den Himmel, `welt` das Level und eine dritte Kamera `oben` die Knöpfe. Was zur Welt gehört, ignorieren
`main` und `oben`; den Knopf-Container ignorieren `main` und `welt`.

## Menü und Pause rücken, der Levelmaker nicht

Auf dem Handy quer (844 × 390) ist das Spielbild breiter als 1280 (`bildBreite`). Menü und Pause sind für
1280 gelegt und rücken mit der Kamera in die Mitte (`spiel/buehne.ts`); ihre Knopf-Koordinaten sind darum
nicht die auf dem Bild. Der Levelmaker legt sich nach `scale.width` und nutzt die Breite. Wer im Test auf
Knöpfe tippt, rechnet mit `scale.width` und zieht `cameras.main.scrollX` der jeweiligen Szene ab.

## Was ein Chunk mitnimmt

Die Szene ist ein eigener Chunk (57 KB, 18 KB gzip) und wird erst beim Öffnen geladen. Trotzdem wuchs der
Hauptchunk um 23 KB (8 KB gzip). Rollup legt ein Modul, das beide Chunks brauchen, in den Hauptchunk, und
zwar mit allem, was irgendein Chunk daraus nutzt. `bauplan.ts` (Leser), `koop-stellen.ts` (Koop-Regeln),
`schiri.ts` und `levelnamen.ts` waren vorher nur zum Teil im Hauptchunk und sind es jetzt ganz. Ermittelt
über die Quellkarten (Bytes je Quelle, alter gegen neuen Bau). Gemessen änderte es nichts: „Menü
bedienbar“ 1,71 bis 1,74 s gegen 1,68 bis 1,74 s auf fast4g (`ladezeit-pruefen.mjs`, je drei Läufe).
Wer das später drücken will, legt den strengen Leser in ein eigenes Modul, das nur Levelmaker und
Prüfseite laden.

## Eine feste Folge für ein angetipptes Level

Das Beispiellevel (klein, zwei Gräben von 4 und 5 Kacheln, Plattform, Steg, Fuchs, Torf, sechs Bälle) kommt
mit der Folge „20 Bilder rechts, 4 rechts und treten, 16 rechts und springen“ ins Stadion: 1547 Bilder,
Silber. Nur laufen und springen reicht nicht: Ohne Treten füllt sich der Pokal nicht, und das Tor bleibt
zu („fertig“ nach 4800 Bildern). Im Levelmaker gespielt (`laufAbspielen` in der Szene des Probelaufs) und
zweimal über die Prüfseite: dieselbe Endprüfsumme.

## Drei Bälle und eine Zeile mehr für Erwachsene

Mit weniger als drei Bällen meldete die Anzeige erst zwei Sätze zugleich: den alten aus den gemeinsamen
Grenzregeln („Leg mindestens zwei Bälle hin“) und den neuen aus `marktRegeln`. Unterhalb von
`MINDEST_BAELLE` schweigt der Levelmaker darum zu allem, was an der Ballzahl hängt (Pokalgrenzen, „Das Tor
verlangt“); ein Satz reicht. Die Grenzregeln selbst blieben unverändert, weil die eingebauten Level sie
mit nutzen.

Die Zeile „Levelmaker“ unter „Für Erwachsene“ steht im Entwicklungsserver immer da. Prüfungen, die dort
die Zeilen zählen, laufen gegen den Entwicklungsserver und sehen sie also: `menue-pruefen.mjs` und
`fehlerbericht-pruefen.mjs` erwarten die Zeile jetzt mit (dort sind es sechs Zeilen und „Zurück“). Auf 844 × 390 passen auch sieben
Knöpfe (mit „Profile“) ohne Überlauf.
