# Fingertipps in Phaser: was verloren gehen kann und wie man es prüft

Nachgemessen am 24.12.2026, als `werkzeug/fanshop-laden-pruefen.mjs` in jedem zweiten Lauf
„Finger tippt die Mütze an“ verfehlte. Phaser 4.3, Chrome über CDP (`mess-chrome.mjs`).
Quellen: der Phaser-Quelltext in `node_modules/phaser/src/input/` (Stellen unten genannt).

## Warum das Prüfwerkzeug wackelte

- **Phaser hört Berührungen nur auf einem Touch-Gerät.** Ob es eines ist, entscheidet
  `device/Input.js` beim Start: `'ontouchstart' in document.documentElement` oder
  `navigator.maxTouchPoints >= 1`. Das Chrome der Messwerkzeuge ist ein Desktop ohne Touch:
  Phaser legt dann keine Touch-Zuhörer an.
- **Der „Finger“ war darum eine Maus.** Ein `Input.dispatchTouchEvent` erreicht die Seite
  als `touchstart`/`touchend`, Phaser übergeht ihn, und erst die Maus-Ereignisse, die der
  Browser nach einem Tipp nachmacht, kommen an (rund 15 ms nach `touchend`).
- **Der erste Fingertipp schaltet ins Vollbild** (`spiel/vollbild.ts`, beim ersten
  `pointerup` eines Fingers). Kam die Größenänderung vor den nachgemachten
  Maus-Ereignissen, trafen diese eine andere Stelle: Im Protokoll landete der Tipp auf die
  Mütze (768, 252) bei Phaser als Maus bei (597, 57), auf dem Reiter darüber. Ein Rennen
  zwischen Vollbild und nachgemachter Maus – also ein Fehler des Prüfaufbaus.
- **Auf einem echten Tablet gibt es dieses Rennen nicht:** Dort liest Phaser `touchstart`
  und `touchend` selbst und verhindert die nachgemachten Maus-Ereignisse
  (`touch/TouchManager.js`, `preventDefault` auf dem Canvas). Beide kommen vor der
  Größenänderung an.

Behoben im Werkzeug: `Emulation.setTouchEmulationEnabled({ enabled: true, maxTouchPoints: 5 })`
vor dem Laden – dann gilt die Seite als Touch-Gerät, wie das Tablet – und nach jedem Tipp
warten, bis Fenstergröße und Vollbild sich nicht mehr ändern.

## Was auf dem Tablet wirklich verloren ging

Mit echten Touch-Ereignissen zeigten sich zwei Fälle, beide mit Gegenprobe (alter Code ROT,
neuer GRÜN):

1. **Phaser kennt von sich aus nur einen Finger** (`input.activePointers`, Vorgabe 1). Lag
   der Handballen schon auf dem Bildschirm, gehörte ihm der einzige Zeiger, und der Tipp
   des Fingers kam gar nicht an. Die Touch-Knöpfe im Level legten weitere Zeiger erst dort an
   (`addPointer(3)`), also nach dem ersten Level. Jetzt: `input: { activePointers: 4 }` in
   `src/haupt.ts`, von Anfang an.
2. **Ein Merker für alle Finger:** Menü und Laden merkten sich EINEN gedrückten Knopf und
   löschten ihn bei jedem `pointerup` irgendwo. Tippte ein zweiter Finger kurz woanders,
   während der erste noch lag, war der Tipp des ersten weg. Jetzt je Zeiger
   (`Map<pointer.id, Knopf>`) in `szene-menue.ts` und `szene-fanshop.ts`.

Die Reihenfolge in Phaser ist dabei in Ordnung: Erst bekommt das Objekt sein `pointerup`,
dann die Szene (`InputPlugin.processUpEvents`). Ein `pointerup` der Szene kommt immer,
auch wenn kein Objekt getroffen ist.

## CDP: Finger einzeln heben

`Input.dispatchTouchEvent` mit `type: "touchEnd"` nennt in `touchPoints` den Finger, der
**abhebt**, nicht die, die liegen bleiben: Nach `touchStart [A]`, `touchStart [A, B]` ließ
`touchEnd [A]` den Finger A los. (Die Doku spricht von „aktiven“ Punkten; nachgemessen ist
es so.) Dazu die DOM-Ereignisse mitschreiben (`changedTouches[].identifier`), wenn es
darauf ankommt.
