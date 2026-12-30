# Fehler, die nur im gebauten Spiel auftreten

**Stand 30.12.2026.** Anlass: Das gebaute Spiel blieb auf einem Tablet bei „100 %“ stehen, im
Entwicklungsserver lief alles. Hier steht, warum es solche Fehler gibt, wie dieser gefunden wurde
und wie sich ein Fehlercode oder Fehlerbericht auf eine Zeile im Quelltext zurückführen lässt
([ADR 0088](../decisions/0088-fehlerberichte.md)).

## Woher sie kommen

Der Entwicklungsserver und der Bau führen nicht denselben Code aus. Es gibt Weichen nach
`import.meta.env.DEV` und `PROD`, und einiges, was nur der Bau hat:

| Weiche | im Entwicklungsserver | im Bau |
|---|---|---|
| `vorholen()` in `src/spiel/laden.ts` | kehrt sofort zurück (ohne Fingerabdruck nichts zu holen) | ruft die `preload`-Arbeit der nächsten Szene gegen einen **Mitschreiber** auf, der nur `atlas`, `image` und `json` kennt |
| `swAnmelden()` in `src/spiel/app.ts` | kein Service Worker | Service Worker mit Liste aller Dateien, Dateien aus seinem Speicher |
| `laden.ts`, fehlende Kulisse | meldet fehlende Dateien in der Konsole | holt Dateien mit Fingerabdruck im Namen |
| `messhaken`, `gleichRechnen`, Debug-Menü | da | weg |
| Minifizieren | lesbare Namen | kurze Namen (`e.load.addFile`), andere Reihenfolge der Module |
| Fehlerberichte | nicht gesendet (außer mit `?fehlerberichte=senden`) | gesendet, wenn der Bau die Dienstadresse hat |

Dazu kommt, was die Messwerkzeuge alle gemeinsam haben: Sie starten mit `?level=` direkt ins Level
oder mit einem frischen Profil. Ein Fehler, der nur im Menü mit einem bestimmten Profil auftritt,
fällt dann keinem auf.

## Der Fall vom 30.12.2026

Das Menü holt im Hintergrund das erste Level vor. `vorholen()` lässt dafür die `preload`-Arbeit
des Levels gegen den Mitschreiber laufen, um die Dateinamen zu erfahren. Seit der Fanshop eigene
Karten für Fell, Trikot, Schuhe, Muster und Augen lädt, ruft diese Arbeit für ein Profil mit
eigenem Look `karteLaden()` in `src/spiel/wolf-look.ts` auf, und das ruft
`szene.load.addFile(new KartenDatei(…))`. Der Mitschreiber hat kein `addFile`; die Ausnahme riss
die Menüszene mit, die Ladeanzeige blieb bei 100 % stehen.

Im Entwicklungsserver kehrt `vorholen()` vorher zurück. Die Messwerkzeuge laufen ohne eigenen
Look oder im Entwicklungsserver. Sichtbar wurde der Fehler erst durch den Fehlercode der
Startwache (Nachtrag zu ADR 0056), abfotografiert vom Tablet:

```
TypeError: e.load.addFile is not a function @index-….js:4001:7854 · menue · WebGL1 16384 · …
```

Nachgestellt im Bau vor der Korrektur, mit einem Profil, das braunes Fell trägt (Fanshop-Stand
`hat:fell-braun:…` und `trage:fellfarbe:…:fell-braun`):

```
$ node werkzeug/fehler-aufloesen.mjs "TypeError: e.load.addFile is not a function @index-DQ5-Rz_Q.js:4001:7854 · menue · …"
index-DQ5-Rz_Q.js:4001:7854
  -> src/spiel/wolf-look.ts:78:14  in karteLaden
       szene.load.addFile(new KartenDatei(szene.load, key, datei, cache));
```

Die Korrektur gibt `karteLaden()` eine Weiche für Lader ohne `addFile` und fängt in `vorholen()`
jeden Fehler ab: Vorausholen darf die startende Szene nie mitreißen.

## Was daraus folgt

- **Kür fängt ihre Fehler selbst.** Was nur nebenbei läuft (Vorausholen, Vorschau, Messen), läuft
  in `try`/`catch`, damit es den eigentlichen Ablauf nicht mitnimmt.
- **Ein Ersatzobjekt kennt nur, was es kennen muss, bis jemand mehr braucht.** Wer gegen einen
  Mitschreiber, einen Prüf-Lader oder einen anderen Stellvertreter arbeitet, prüft vor dem Aufruf,
  ob es die Methode gibt, oder der Stellvertreter wird mitgezogen.
- **Im Bau prüfen, nicht nur im Entwicklungsserver**, und mit einem Profil, das etwas trägt. Die
  Prüfungen `app-pruefen` und `fehlerbericht-pruefen` laufen gegen den gebauten Stand.
- **Fehler kommen jetzt von selbst an.** Die Startwache schickt sie als Fehlerbericht an den
  Abgleich-Dienst (ADR 0088). `GET /fehler/uebersicht` zeigt sie gesammelt, mit Stelle, Stand und
  Browser (Lesen: `docs/spielen.md`, „Fehlerberichte“).

## Eine Stelle auflösen

Eine Stelle im gebauten Code (`index-<fingerabdruck>.js:Zeile:Spalte`) passt nur zu den
Quellkarten **desselben** Baus. Die liegen:

- im eigenen Bau unter `ausgabe/quellkarten/assets/` (Vite baut sie `hidden`, das Plugin
  `werkzeug/quellkarten-vite.mjs` legt sie neben den Bau);
- für das ausgelieferte Spiel im Artefakt `quellkarten-<tag>` des Image-Laufs (`images.yml`),
  90 Tage. Der Tag steht als `bau` im Fehlerbericht und im Image.

```bash
node werkzeug/fehler-aufloesen.mjs "<Fehlercode oder Stelle>"                 # lokaler Bau
node werkzeug/fehler-aufloesen.mjs "index-AbC.js:17:117839" --karten <Ordner>  # entpacktes Artefakt
node werkzeug/fehler-aufloesen.mjs "<…>" --json                                # für Skripte
```

Ganze Fehlercodes, einzelne Stellen und die Liste `stapel` aus der Übersicht gehen gleichermaßen.
Fehlt die Karte, sagt das Werkzeug, welche Datei es gesucht hat; dann ist es ein anderer Bau.
Phaser-Stellen zeigen auf `node_modules/phaser/dist/phaser.esm.js`; die eigene Stelle steht dann
meist weiter unten im Stapel.
