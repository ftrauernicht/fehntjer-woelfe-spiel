# 0045 — Ein Hauptmenü vor der Levelauswahl, Einstellungen an einer Stelle, Elternschranke

- **Status:** Angenommen
- **Datum:** 2026-12-23
- **Ersetzt:** Punkt 1 von [0034](0034-levelauswahl-und-fortschritt.md) („Das Spiel beginnt mit der Levelauswahl“)
- **Punkt 3 ersetzt durch:** [0047](0047-profile-auf-dem-geraet.md) („Neues Spiel“ gibt es nicht mehr; von vorn heißt neues Profil)
- **Punkt 7 geändert durch:** [0065](0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md) (Schalter für Erwachsene unter dem Zahnrad, Spenden unter „i“)
- **Punkt 7 weiter geändert durch:** [0066](0066-ein-schalter-online.md) (ein Schalter „Online“ statt „Weiterspielen“ und „Online“)
- **Setzt um:** [0043](0043-menue-editor-fanshop-teilen-vorgemerkt.md) Regel 2, [0044](0044-profile-koop-level-und-fell-im-fanshop.md) Punkt 4 und 5, Stufe 3 des [Plans](../plaene/2026-12-23-menue-profile-koop-shop-touch.md)
- **Betrifft:** Spielstart, Tasten, Speicher im Browser, Spendenwege

## Entscheidung

1. **Das Spiel beginnt mit dem Hauptmenü** (`src/spiel/szene-menue.ts`): große Kacheln mit
   Bild und einem Wort. „Weiter“ geht ins nächste offene Level, ohne Fortschritt heißt die
   Kachel „Los!“. „Level“ führt zur Levelauswahl, „Neues Spiel“ fragt mit Bild nach.
   `?level=<name>` führt weiter direkt ins Level, an Menü und Auswahl vorbei.
2. **Esc geht eine Ebene zurück:** im Level zur Levelauswahl, dort ins Menü, im Menü eine Seite
   zurück. Die Levelauswahl hat dafür auch einen Knopf, damit es ohne Tastatur geht.
3. **„Neues Spiel“ fragt nur, wenn etwas verloren ginge.** „Nein“ ist vorgewählt. Gelöscht wird
   an einer Stelle (`erfolgeLoeschen` in `erfolge-ablage.ts`). Hat eine neuere Fassung
   geschrieben, bleibt ihr Speicher unberührt, wie ADR 0034 es verlangt.
4. **Alle Einstellungen liegen unter einem Schlüssel** (`fehntjer-woelfe:einstellungen`), gelesen
   und geschrieben nur über `src/spiel/einstellungen.ts`. Taste H geht denselben Weg. Der alte
   Landschafts-Merker wird gelesen, solange es den neuen Schlüssel nicht gibt. Die Merker des
   Entwicklungsbaus (Einblendung ^, Debug-Menü F2) bleiben, wo sie sind.
5. **Touch „Auto / An / Aus“ steht in den Einstellungen.** Die Touch-Knöpfe
   (`src/spiel/touch-knoepfe.ts`) lesen `einstellungen().touch`.
6. **Die Elternschranke ist eine Aufgabe zweistellig mal einstellig** (12–19 × 3–9; vom
   Betreiber am 23.12.2026 so bestätigt), mit
   großen Zifferntasten. Eine falsche Antwort führt zurück und zieht beim nächsten Mal eine neue
   Aufgabe. Es wird nichts gemerkt: Wer wieder hinein will, rechnet wieder.
7. **Hinter der Schranke stehen zwei getrennt beschriftete Spendenwege und der Quellcode**, alle
   drei als „kommt bald“, ohne Link. Keiner der drei Wege ist entschieden; eine erfundene Adresse
   wäre schlimmer als keine. Sonst steht nirgends im Spiel ein Spendenhinweis.
8. **Was das Menü entscheidet, steht ohne Phaser** in `src/logik/menue.ts`: was „Weiter“ startet,
   ob „Neues Spiel“ fragt, die Aufgabe und ihre Prüfung, und wohin eine Pfeiltaste springt.

## Begründung

- **Aufgabe aus dem großen Einmaleins reicht nicht.** Das Beispiel im Plan war „7 × 8“. Das
  rechnen viele Kinder ab der dritten Klasse, die Zielgruppe reicht bis zwölf. Zweistellig mal
  einstellig rechnet ein Erwachsener im Kopf, ein Kind bis etwa neun nicht.
- **Ausgeblendet statt ausgegraut.** „Zu zweit“, „Fanshop“ und „Freunde“ stehen in der
  Kachelliste mit `da: false` und sind gar nicht zu sehen. Eine graue Kachel, die nichts tut, ist
  für ein Kind ein kaputter Knopf. Das Raster richtet sich nach der Zahl der sichtbaren Kacheln.
- **Pfeiltasten nach dem Ort auf dem Bildschirm**, nicht nach einer Reihenfolge: Jede Seite ist
  damit ohne eigene Tabelle mit Pfeilen bedienbar. Nur was innerhalb von 45 Grad in Pfeilrichtung
  liegt, zählt. Sonst sprang „rechts“ von der letzten Kachel schräg hoch aufs Zahnrad.
- **Auslösen beim Loslassen**, und nur auf dem Knopf, auf dem der Finger herunterging. So trifft
  der Druck, der eine Seite öffnet, dort nicht gleich den nächsten Knopf. Wer sich vertippt, kann
  den Finger noch wegziehen.
- **Der Fokus ist ein Ring mit Abstand**, kein Rahmen auf dem Knopf: Auf dem rot gefüllten
  Knopf einer An/Aus-Wahl war ein roter Rahmen unsichtbar.

## Verworfen

- **Menü als HTML über dem Spiel.** Hätte die Phaser-Skalierung, die Tastenwege und die
  Bilder aus dem Atlas doppelt gebraucht.
- **Die Elternschranke merkt sich, dass sie offen war.** Dann stünde sie dem nächsten Kind offen,
  das das Gerät bekommt.

## Folgen

- `werkzeug/menue-pruefen.mjs` prüft Regel und Bedienung mit echten Tasten und Mausklicks.
- `werkzeug/mess-chrome.mjs` wartet ohne `?level=` auf das Menü; `auswahl-pruefen.mjs` geht vom
  Menü mit echten Tasten in die Auswahl.
- Das Debug-Menü (F2) startet ein Level aus der Szene, die gerade läuft, also auch aus dem Menü.
- Die Version im „Über“-Bereich kommt beim Bauen aus `package.json` (`__SPIEL_VERSION__`).
