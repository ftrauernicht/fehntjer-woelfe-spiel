# 0108 — Quellkarten für den Leitstand: ein eigenes Image in GHCR, vom Server ausgepackt

- **Status:** Angenommen
- **Datum:** 2027-01-02
- **Ergänzt:** [0088](0088-fehlerberichte.md) (Quellkarten als Artefakt), [0096](0096-leitstand.md)
  (Leitstand, `LEITSTAND_QUELLKARTEN`)
- **Hält fest an:** [0088](0088-fehlerberichte.md) (Karten nie im Image des Spiels, nie von
  `games` ausgeliefert), [0062](0062-betrieb-folgt-main.md) (`:betrieb` nur über den Job
  „freigeben“), [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) (Images aus GHCR)
- **Betrifft:** `.github/workflows/images.yml`, `deploy/spiel.Dockerfile` (Kommentar),
  `deploy/leitstand.Dockerfile` (Kommentar), `server/quellkarten.mjs` (`kartenStand`),
  `server/leitstand-dienst.mjs` (Startzeile), `werkzeug/leitstand-pruefen.mjs` (Teil 21c),
  `werkzeug/fehler-aufloesen.mjs`, `werkzeug/quellkarten-vite.mjs` (Kommentare), README

## Kontext

Der Leitstand kann die Stellen eines Fehlerberichts mit den Quellkarten des Baus auflösen
(Stufe 2 von 0096): Ist `LEITSTAND_QUELLKARTEN` gesetzt, zeigt jeder Bericht Quelldatei, Zeile
und Funktion statt `index-….js:1:84213`. Im Betrieb war die Variable nicht gesetzt, weil die
Karten nur als GitHub-Actions-Artefakt `quellkarten-<tag>` existierten (0088). Ein Artefakt lässt
sich nur mit einem GitHub-Token laden, das Actions lesen darf. Der Server hat nur ein Lesetoken
für Pakete (`read:packages`), mit dem er die Images aus GHCR zieht. Ein zweites Token auf dem
Server sollte es nicht geben.

Wie der Leitstand eine Stelle einem Bau zuordnet, steht in `server/quellkarten.mjs`: Der
Dateiname im gebauten Code trägt einen Fingerabdruck (`index-Ab12.js`). Gesucht wird die Karte
`index-Ab12.js.map` irgendwo im Ordner, bis vier Ebenen tief. Der Fehlerbericht selbst muss den
Bau also nicht nennen; Karten mehrerer Baue können nebeneinander liegen. Das Verzeichnis des
Ordners gilt fünf Minuten, danach sieht der Dienst neue Karten ohne Neustart.

## Entscheidung

1. **Ein eigenes Paket in GHCR: `ghcr.io/ftrauernicht/fehntjer-woelfe-quellkarten`.** Der Job
   „Image spiel“ in `images.yml` baut den schon vorhandenen Abschnitt `quellkarten` von
   `deploy/spiel.Dockerfile` (`FROM scratch`, nur `/assets/*.js.map`) aus demselben Bau wie das
   Spiel-Image und veröffentlicht ihn unter demselben Tag wie alle Images (`<commit>`, montags
   `<commit>-<datum>`). Labels: `revision` = Commit, `version` = Tag. Das Image wird nie
   gestartet, es ist nur ein Behälter.
2. **`:betrieb` wie die anderen.** Der Job „freigeben“ setzt `:betrieb` der Quellkarten mit den
   übrigen Images. Fehlt für einen Tag das Quellkarten-Image (ein Stand von vor dieser ADR, beim
   Zurücksetzen von Hand), bleibt dessen `:betrieb`, wie es ist (wie beim Leitstand).
3. **Die Prüfung „Quellkarten passen zum Image“ prüft das veröffentlichte Image.** Sie zieht
   `fehntjer-woelfe-quellkarten:<tag>`, prüft die beiden Labels, packt es mit `docker create` und
   `docker cp` aus, genau wie der Server, und vergleicht die Karten mit den Code-Dateien in
   `/srv/assets` des Spiel-Images. Dazu: nichts außer `*.js.map` im Image. Aus dem Ausgepackten
   entsteht weiter das Artefakt `quellkarten-<tag>` (90 Tage) für `werkzeug/fehler-aufloesen.mjs`.
4. **Ablage auf dem Server: ein Unterordner je Bau**, benannt nach dem Tag:
   `<ordner>/<tag>/assets/*.js.map`. Das passt zur Zuordnung über den Fingerabdruck (Ebene 2 von
   höchstens 4) und macht Aufräumen einfach: Ein Bau ist ein Ordner. Der Server packt die Karten
   des laufenden Spielbaus aus, nachdem er die Images aktualisiert hat, prüft dabei selbst noch
   einmal, dass zu jeder Code-Datei des laufenden Spiel-Containers eine Karte da ist, und behält
   die zuletzt gebrauchten Baue. Der Ordner ist im Leitstand nur lesend eingehängt; `games`
   sieht ihn nicht. Wie das auf dem Server aussieht, beschreibt das Betriebs-Repo (dort
   Runbook 32), nicht dieses.
5. **Die Startzeile des Leitstands sagt, was er vorfand:** `Quellkarten: ja (4 Karten, 3 Baue)`,
   `Quellkarten: ja (Ordner leer oder nicht lesbar)` oder `Quellkarten: nein`. Ohne Pfad. So
   zeigt das Log nach dem Einrichten, ob der Ordner ankommt.

## Begründung

- **GHCR ist schon der Weg zum Server.** Der Server zieht seine Images jede Nacht von dort, mit
  dem vorhandenen Lesetoken. Ein weiteres Image braucht kein neues Token, keine neue Adresse in
  der Firewall und kein neues Werkzeug auf dem Server: `docker pull`, `docker create`,
  `docker cp`.
- **Eigenes Paket statt eines Tags im Paket des Spiels.** Ein Tag `quellkarten-<tag>` in
  `fehntjer-woelfe-spiel` wäre ein Image, das sich versehentlich als Spiel starten ließe, und
  mischte zwei Arten von Tags in einer Liste, die der Server und `freigeben` lesen. Ein eigenes
  Paket ist eindeutig und bekommt sein eigenes `:betrieb`.
- **Derselbe Bau.** Die Karten kommen aus denselben Schichten wie das Spiel-Image (Zwischenspeicher
  des Builders). Nur dann passen Dateinamen und Stellen; die Prüfung belegt es bei jedem Lauf.
- **Öffentlich ist unkritisch.** Die Karten enthalten den Quelltext, und der ist öffentlich
  (0055). 0088 schließt aus, dass sie mit dem Spiel ausgeliefert werden, weil jedes Gerät sie
  sonst mit den Entwicklerwerkzeugen lädt. Das bleibt so: Sie liegen in einem anderen Image, in
  keinem Container, den `games` erreicht.
- **Ein Ordner je Bau statt alles in einem.** Kinder spielen oft einen älteren Stand, bis der
  Service Worker den neuen holt. Mit mehreren Bauen nebeneinander lösen auch deren Berichte auf,
  und der Fingerabdruck verhindert Verwechslungen.

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| Artefakt über die GitHub-API laden | Braucht auf dem Server ein Token mit Lesezugriff auf Actions; das vorhandene darf nur Pakete lesen |
| Karten als Anhang eines GitHub-Release je Bau | Ein Release je Push auf `main`, Schreibrecht auf Inhalte für die CI, `curl` und `unzip` auf dem Server, keine Prüfsumme über das Image |
| Tag `quellkarten-<tag>` im Paket des Spiels | Ließe sich als Spiel starten; zwei Arten von Tags in einem Paket |
| Karten im Leitstand-Image | Anderer Bau (eigener Job); hätte nur die Karten genau eines Spielbaus, und ein neues Spiel ohne neuen Leitstand fände keine |
| Karten im Spiel-Image außerhalb von `/srv` | Widerspricht 0088 (nicht im Image des Spiels); der Leitstand käme nicht an das Dateisystem eines anderen Containers |
| OCI-Artefakt mit ORAS statt eines Images | Braucht `oras` auf dem Server; ein Image aus `scratch` leistet dasselbe mit Docker allein |
| Der Leitstand holt die Karten selbst aus GHCR | Der Leitstand hängt nur in internen Netzen ohne Weg hinaus; das soll so bleiben |

## Konsequenzen

- Jeder Lauf von `images.yml` mit Bau legt ein Image mehr in GHCR an, etwa 15 MB, vier Dateien.
  Wie bei den anderen Paketen wird nichts automatisch gelöscht.
- Das Paket ist angelegt (erster Lauf auf einem Arbeitszweig) und lässt sich ohne Anmeldung
  ziehen; es hat die Sichtbarkeit des Repos übernommen. Der Server zieht es ohnehin mit seinem
  Lesetoken, auch falls der Eigentümer es auf privat stellt. `:betrieb` bekommt es mit dem
  ersten Lauf auf `main`.
- Karten gibt es nur für Baue ab dieser ADR. Für den Bau, der beim Einrichten läuft, fehlt das
  Image; dessen Karten lassen sich einmal von Hand aus dem Artefakt nachtragen.
- Im Betrieb nötig (Betriebs-Repo, Runbook 32): Ordner anlegen, im Leitstand einhängen und
  `LEITSTAND_QUELLKARTEN` setzen, die nächtliche Aktualisierung packt das Image aus.
- `werkzeug/fehler-aufloesen.mjs` nimmt weiter das Artefakt oder den ausgepackten Inhalt des
  Images (Aufruf im Kopf der Datei).
