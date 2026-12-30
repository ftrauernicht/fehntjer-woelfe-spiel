# Fehler, die nur im gebauten Spiel auftreten

**Stand 30.12.2026.** Anlass: Das gebaute Spiel blieb auf einem Tablet bei „100 %“ stehen, im
Entwicklungsserver lief alles. Ursache, verworfene Verdachte und die Prüfung dagegen stehen in
[`2026-12-30-start-haengt-nur-im-bau.md`](2026-12-30-start-haengt-nur-im-bau.md). Hier steht,
warum es solche Fehler überhaupt gibt, wie sie jetzt von selbst ankommen und wie sich ein
Fehlercode oder Fehlerbericht auf eine Zeile im Quelltext zurückführen lässt
([ADR 0088](../decisions/0088-fehlerberichte.md)).

## Woher sie kommen

Der Entwicklungsserver und der Bau führen nicht denselben Code aus. Es gibt Weichen nach
`import.meta.env.DEV` und `PROD`, und einiges, was nur der Bau hat:

| Weiche | im Entwicklungsserver | im Bau |
|---|---|---|
| `vorholen()` in `src/spiel/laden.ts` | bis zum 30.12.2026 sofort zurück; seitdem läuft der Bedarf gegen den Mitschreiber und wirft laut, nur das Holen fehlt | Bedarf der nächsten Szene gegen einen **Mitschreiber** statt eines Laders, dann Holen in den Zwischenspeicher; ein Fehler überspringt nur das Vorausholen |
| `swAnmelden()` in `src/spiel/app.ts` | kein Service Worker | Service Worker mit Liste aller Dateien, Dateien aus seinem Speicher |
| `laden.ts`, fehlende Kulisse | meldet fehlende Dateien in der Konsole | holt Dateien mit Fingerabdruck im Namen |
| `messhaken`, `gleichRechnen`, Debug-Menü | da | weg |
| Minifizieren | lesbare Namen | kurze Namen (`e.load.addFile`), andere Reihenfolge der Module |
| Fehlerberichte | nicht gesendet (außer mit `?fehlerberichte=senden`) | gesendet, wenn der Bau die Dienstadresse hat |

Dazu kommt, was die Messwerkzeuge alle gemeinsam haben: Sie starten mit `?level=` direkt ins Level
oder mit einem frischen Profil. Ein Fehler, der nur im Menü mit einem bestimmten Profil auftritt,
fällt dann keinem auf.

## Der Fall vom 30.12.2026, aufgelöst

Der Fehlercode vom Tablet lautete `TypeError: e.load.addFile is not a function @index-….js:4000:7853
· menue · …`. Nachgestellt im Bau vor der Korrektur (#53), mit einem Profil, das braunes Fell
trägt (Fanshop-Stand `hat:fell-braun:…` und `trage:fellfarbe:…:fell-braun`), kommt derselbe Fehler
an einer Stelle desselben Baus, und die Quellkarte dieses Baus führt ihn auf die Zeile zurück:

```
$ node werkzeug/fehler-aufloesen.mjs "TypeError: e.load.addFile is not a function @index-DQ5-Rz_Q.js:4001:7854 · menue · …"
index-DQ5-Rz_Q.js:4001:7854
  -> src/spiel/wolf-look.ts:78:14  in karteLaden
       szene.load.addFile(new KartenDatei(szene.load, key, datei, cache));
```

Die Stelle aus dem Foto (`4000:7853`) gehört zu einem anderen Bau; ohne dessen Quellkarte lässt
sie sich nicht auflösen. Darum bewahrt der Image-Lauf die Karten jedes ausgelieferten Baus auf.

## Was daraus folgt

- **Fehler kommen jetzt von selbst an.** Die Startwache schickt jeden unbehandelten Fehler als
  Fehlerbericht an den Abgleich-Dienst, nicht nur beim Start (ADR 0088). `GET /fehler/uebersicht`
  zeigt sie gesammelt, mit Stelle, Stapel, Stand und Browser (Lesen: `docs/spielen.md`,
  „Fehlerberichte“). Ein Fehler, den `vorholen` im Bau abfängt, erscheint dort nicht; er steht nur
  in der Konsole.
- **Im Bau prüfen, nicht nur im Entwicklungsserver.** `app-pruefen` und `fehlerbericht-pruefen`
  laufen gegen den gebauten Stand, `app-pruefen` auch mit einem Profil, das etwas trägt.
- **Stellen gehören zu genau einem Bau.** Den Bau nennt der Bericht (`stand`, `bau`); die passenden
  Karten liegen unter demselben Tag.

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
