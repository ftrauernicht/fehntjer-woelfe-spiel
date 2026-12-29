# 0079 — Als App auf Tablet und Handy: eigener Service Worker, Angebot an Eltern nach dem ersten geschafften Level

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/sw-vorlage.js`, `werkzeug/app-vite.mjs`, `vite.config.ts`, `src/logik/app.ts`,
  `src/logik/einstellungen.ts`, `src/spiel/app.ts`, `src/spiel/app-dialog.ts`, `src/spiel/vollbild.ts`,
  `src/haupt.ts`, `src/spiel/szene-menue.ts` (ein Aufruf, eine Kachel), `werkzeug/symbol.mjs`,
  `werkzeug/app-pruefen.mjs`, `werkzeug/menue-pruefen.mjs`, `werkzeug/auslieferung-pruefen.mjs`,
  `.github/workflows/ci.yml`
- **Ändert:** den Punkt „Service Worker“ unter den verworfenen Alternativen von
  [0056](0056-laden-in-paketen-webp-fingerabdruck.md). Das erste Laden bleibt, wie 0056 es löst.
- **Ergänzt:** [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst),
  [0046](0046-vollbild-und-breites-bild-auf-dem-handy.md) (Manifest, App-Symbol, Vollbild),
  [0065](0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md) und
  [0074](0074-elternschranke-zahl-als-wort.md) (Für Erwachsene)
- **Hält fest an:** [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) (Kopfzeilen im Caddyfile),
  [0062](0062-betrieb-folgt-main.md) (was auf main liegt, geht in Betrieb)

## Kontext

Kinder spielen am Tablet der Familie, oft im Auto oder im Urlaub ohne Netz. Das Spiel läuft
schon jetzt ohne Konto und ohne Dienst (0004), aber nur, solange der Browser seine Dateien noch hat.
Ohne Netz und mit leerem Browser-Zwischenspeicher startet es nicht.

Seit 0046 gibt es ein Manifest und ein App-Symbol. Wer es weiß, legt das Spiel am iPhone über
„Teilen → Zum Home-Bildschirm“ ab. Chrome und Edge auf Android bieten die Installation aber nur an,
wenn ein Service Worker da ist, und kaum ein Elternteil sucht danach.

0056 hat einen Service Worker verworfen, weil er das erste Laden nicht schneller macht und
veraltete Stände als eigene Fehlerklasse mitbringt. Das erste gilt weiter. Das zweite ist lösbar,
wenn der Service Worker klein bleibt und `index.html` online immer frisch holt.

## Entscheidung

1. **Ein eigener Service Worker**, gut hundert Zeilen (`src/sw-vorlage.js`), ohne Bibliothek.
   `werkzeug/app-vite.mjs` schreibt beim Bauen `sw.js` daneben. Davor stehen der Stand (ein
   Fingerabdruck über Namen und Inhalt aller Dateien) und die Liste aller ausgelieferten Dateien
   außer `sw.js` und `link-vorschau.png`. Im Bau sind das 262 Dateien mit zusammen 7,0 MB.
   - `assets/…` tragen einen Fingerabdruck (0056) und kommen aus dem Vorrat.
   - `index.html`, Impressum, Datenschutz, Manifest und Symbole kommen zuerst aus dem Netz. Antwortet
     es nicht oder nach mehr als drei Sekunden nicht, gilt der Vorrat. Jede Navigation im Spiel ist
     `index.html`, auch mit `?level=…`.
   - Alles andere lässt der Service Worker in Ruhe: andere Hosts (Abgleich-Dienst, Bestenliste),
     `/api/`, alles außer GET. Den Treff sieht er nie, WebSockets gehen an ihm vorbei.
2. **Ein neuer Stand wird beim nächsten Start aktiv.** Kein `skipWaiting`. Der neue Stand lädt im
   Hintergrund und wartet, bis keine Seite mit dem alten mehr offen ist. Beim Aktivieren löscht er
   die alten Vorräte und übernimmt mit `clients.claim()` die Seite, die ihn zuerst angemeldet hat.
   Dateien mit gleichem Fingerabdruck legt er aus dem alten Vorrat um, ein Update lädt also nur, was
   sich geändert hat. Beim Start meldet das Spiel den Service Worker mit `updateViaCache: "none"` an
   und fragt online nach einem neuen Stand.
3. **Angemeldet wird erst zwei Sekunden nach dem Laden** und nur im Bau. Der Entwicklungsserver
   bekommt keinen Service Worker, die Browserprüfungen dort laufen wie vorher.
4. **Das Angebot an die Eltern** ist ein Kasten über dem Menü (`src/spiel/app-dialog.ts`), oben
   „Für Eltern“, links der Wolf neben einem Tablet mit dem Symbol des Spiels auf dem Home-Bildschirm.
   Text: „Als App auf diesem Gerät? Startet schneller, auch ohne Internet, ohne Browser.“
   Knöpfe „Nicht jetzt“ und „Installieren“. Es kommt von selbst nur, wenn alles zutrifft:
   - das Gerät wird mit dem Finger bedient (`pointer: coarse`),
   - das Spiel läuft noch nicht als App,
   - auf der Startseite des Menüs, nachdem das aktive Profil sein erstes Level geschafft hat,
   - der Service Worker ist bereit, das Spiel geht also schon offline,
   - der Browser kann installieren: Chrome und Edge über ihre Meldung (`beforeinstallprompt`),
     Safari auf iPhone und iPad über die Bildanleitung,
   - es wurde auf diesem Gerät noch nie beantwortet.
5. **Jede Antwort zählt.** Nach „Nicht jetzt“, „Installieren“ oder Esc fragt das Spiel nie wieder von
   selbst. Gemerkt wird das in den Einstellungen als `appGefragt`. Ältere Fassungen behalten das
   Feld, eine neue Version der Einstellungen braucht es nicht.
6. **Die Wege je Browser** (`src/logik/app.ts`, ohne Phaser):
   - Chrome und Edge: „Installieren“ ruft die Installation des Browsers auf. Angenommen zeigt
     „Fertig!“, abgelehnt schließt den Kasten.
   - Safari auf iPhone und iPad: „Installieren“ zeigt eine Bildanleitung, „Teilen“ (iPhone unten,
     iPad oben rechts) und dann „Zum Home-Bildschirm“. Dazu ein Satz, dass die App einen eigenen
     Speicher hat. Ist ein Dienst eingebaut, nennt er die Karte zum Weiterspielen.
   - Chrome oder eine App-Ansicht auf dem iPhone: ein Hinweis auf Safari.
   - Andere Browser und das eingebettete Spiel: kein Angebot. Die Kachel zeigt einen kurzen Hinweis.
7. **Unter „Für Erwachsene“ die Kachel „Als App installieren“**, solange das Spiel nicht als App
   läuft. Sie öffnet denselben Kasten. Darin steht ein Satz, wie das Gerät beim Spiel bleibt: am iPad
   „Geführter Zugriff“, auf Android „App anheften“. Weiter verspricht der Satz nichts.
8. **Als App gibt es kein Vollbild-Umschalten.** Gestartet vom Home-Bildschirm ist das Spiel schon
   ohne Browserleiste. Der Knopf oben links fehlt, das erste Tippen schaltet nichts. „Quer halten“
   bleibt. Als App gilt, was beim Start `display-mode: standalone` oder `fullscreen` meldet, ohne dass
   gerade eine Webseite im Vollbild ist, oder `navigator.standalone`.
9. **Das Manifest bekommt `id: "./"`**, damit Chrome eine spätere Änderung an `start_url` nicht als
   zweite App ansieht.

## Begründung

- **Erst nach dem ersten geschafften Level:** Das Kind will spielen. Ein Kasten vor dem ersten Lauf
  hält es auf und wird weggetippt. Wer ein Level geschafft hat, kommt wieder. Bis dahin ist auch der
  Service Worker fertig, und „auch ohne Internet“ stimmt schon, wenn der Kasten es sagt.
- **Ein Kasten in HTML über dem Spiel:** Die Schrift ist auch am Handy scharf, und der Kasten braucht
  nichts aus dem Menü, das gerade an anderer Stelle umgebaut wird. Die Prüfungen fragen ihn im Bau
  über das DOM ab. Solange er offen ist, sind Maus, Finger und Tasten des Menüs gesperrt. Die ersten
  400 ms zählt kein Tipp, damit der Tipp, der ihn geöffnet hat, nichts darin auslöst.
- **Kein skipWaiting:** Das laufende Spiel lädt das nächste Level nach. Ein neuer Stand, der sofort
  übernimmt, würde den alten Vorrat löschen, während auf dem Server nach dem nächtlichen Update (0062)
  nur noch die neuen Dateien liegen. Das Level fände seine Bilder nicht mehr.
- **index.html zuerst aus dem Netz:** So bekommt online jeder Start den neuesten Stand, auch wenn der
  neue Service Worker noch wartet. Ein alter Stand bleibt nicht hängen. Die drei Sekunden Frist
  halten den Start bei schlechtem Netz kurz.
- **Ohne `Vary`:** `vite preview` und manche Proxys schicken `Vary: Origin`. Das Modul-Skript wird mit
  Origin geladen, der Vorrat ohne. Mit `Vary` passte der Eintrag offline nicht, und das Spiel startete
  nicht. Eine Adresse mit Fingerabdruck hat immer denselben Inhalt.
- **Das Merkzeichen in den Einstellungen:** Es gilt für das ganze Gerät, für jedes Profil darauf.
  `src/spiel/spielstand.ts` ist trotz des Namens der Stand für die Bots.

## Verworfene Alternativen

- **vite-plugin-pwa mit Workbox:** viel Code für drei Regeln, eigene Fehler, ein neues Paket in der
  Lieferkette. Die Liste der Dateien kennt der Bau ohnehin.
- **skipWaiting und Neuladen beim Update:** Ein Kind verliert mitten im Level seinen Lauf.
- **Das Angebot beim ersten Start:** hält das erste Spielen auf, und offline geht dann noch nichts.
- **Ein Banner, das immer wiederkommt:** Kinder tippen es weg. Wer „Nicht jetzt“ sagt, meint es.
- **Ein Knopf „Installieren“ in jedem Browser:** Wo der Browser nichts meldet, täte er nichts.

## Konsequenzen

- Nach dem ersten Besuch lädt der Service Worker gut 7 MB im Hintergrund. Das meiste davon lädt das
  Spiel beim Spielen ohnehin.
- Auf iPhone und iPad hat die App einen eigenen Speicher. Profile und Fanshop beginnen dort neu,
  außer sie kommen über Online und die Karte zum Weiterspielen mit. Das steht in der Anleitung.
- Der Betrieb muss `sw.js`, `index.html` und das Manifest mit `no-cache` ausliefern. Das Caddyfile im
  Repo tut das für alles außerhalb von `assets/`. Ein Proxy davor darf diese Kopfzeilen nicht ändern,
  sonst bleibt ein alter Stand länger liegen.
- Die CSP erlaubt den Service Worker schon (`worker-src 'self' blob:`).
- `werkzeug/app-pruefen.mjs` läuft in der CI nach dem Bau. Es prüft die Liste gegen den Bau, startet
  offline bis ins Menü, spielt das Angebot auf Tablet, iPhone und iPad durch und zeigt, dass ein
  neuer Stand wartet, bis keine Seite mit dem alten mehr offen ist. `auslieferung-pruefen.mjs` prüft
  `sw.js` hinter dem echten Caddyfile und unter der CSP.
- Ein Kind kann „Nicht jetzt“ tippen. Dann bleibt die Kachel unter „Für Erwachsene“.

## Nachtrag vom 29.12.2026 — „Später“, eine Zeile für das Kind, die Vorteile für die Eltern

**Anlass:** Das Angebot richtet sich an die Eltern, aber das Gerät hält das Kind. Es tippt „Nicht
jetzt“, und das Spiel fragt nie wieder von selbst. Der Betreiber hat entschieden: Der Hinweis soll
sagen, dass man bei Unklarheit die Eltern fragt, und für die Eltern soll klar sein, dass die App nur
Vorteile bringt.

**Geändert** (`src/spiel/app-dialog.ts`, `src/logik/app.ts`, `src/logik/einstellungen.ts`):

1. **Eine Zeile für das Kind** links neben den Knöpfen, so groß wie die Knopfschrift: „Nicht sicher?
   Frag deine Eltern.“ Nur im Angebot, das von selbst kommt. Unter „Für Erwachsene“ fragt schon ein
   Erwachsener.
2. **Was gleich bleibt, für die Eltern**, unter dem Satz „Startet schneller, auch ohne Internet, ohne
   Browser.“:
   - Chrome, Edge, Samsung Internet: „Dasselbe Spiel mit demselben Spielstand, kostenlos und ohne
     Werbung. Als App sendet es nichts zusätzlich.“ Browser und App teilen dort denselben Speicher.
   - Safari auf iPad und iPhone: „Dasselbe Spiel, kostenlos und ohne Werbung. Als App sendet es nichts
     zusätzlich.“ Dazu klein: „Die App hat einen eigenen Speicher und beginnt mit einem neuen
     Spielstand. Der Spielstand in Safari bleibt.“ Das steht damit schon vor „Installieren“, die
     Anleitung sagt es wie bisher noch einmal, mit dem Weg über die Karte zum Weiterspielen.
   Unter „Für Erwachsene“ steht der erste Satz auch, der Satz zum Speicher kommt dort in der Anleitung.
3. **„Später“ statt „Nicht jetzt“.** Beim ersten „Später“ (oder Esc) merkt sich das Spiel in den
   Einstellungen als `appSpaeter`, bei wie vielen geschafften Leveln das war. Sind zwei weitere
   geschafft, kommt das Angebot genau einmal wieder, nach dem ersten Level also mit dem dritten,
   auch in derselben Sitzung. Dort heißt der Knopf „Nein, danke“. Diese zweite Antwort ist
   endgültig, wie „Installieren“ beim ersten Mal (`appGefragt`).

**Warum das zweite Angebot:** Die Zeile „Frag deine Eltern“ hilft nur, wenn die Eltern das Angebot
auch zu sehen bekommen. Ein Kind, das allein spielt, tippt „Später“, weil gerade niemand da ist.
Zwei Level später ist eine neue Gelegenheit, und mehr als zwei Angebote bleiben es nicht, damit es
kein Banner wird, das immer wiederkommt (verworfene Alternative oben). Die Kachel unter „Für
Erwachsene“ bleibt der Weg für alle späteren Fälle. Gezählt wird mit dem Stand beim „Später“, nicht
mit einer festen Zahl: Ein Profil, das schon fünf Level mitbringt, bekommt sonst das zweite Angebot
gleich beim nächsten Aufbau des Menüs.

**„Später“ statt „Später (Eltern fragen)“:** Die Spieltexte erklären nichts in Klammern, und der
Knopf muss auf dem Handy quer neben „Installieren“ passen. Das „Eltern fragen“ steht in der Zeile
daneben. „Später“ stimmt, weil das Angebot wirklich noch einmal kommt; beim zweiten Mal stimmt es
nicht mehr, darum „Nein, danke“.

**Ein Feld mehr in den Einstellungen, ohne neue Version**, wie `appGefragt`: Fehlt es oder ist es
Unsinn, gilt 0 (nie verschoben). Ein älterer Bau lässt es beim nächsten Schreiben weg; nach einem
Zurückrollen käme das Angebot höchstens noch einmal.

**Geprüft:** `werkzeug/app-pruefen.mjs` prüft die Regel ohne Browser (wann das zweite Angebot kommt,
das neue Feld) und im Bau auf einem Tablet 1280 × 800: „Später“, Neuladen ohne neues Level, drei
geschaffte Level, „Nein, danke“, danach nichts mehr. Auf Tablet, iPhone quer und iPad passt der
Kasten mit der Zeile für das Kind ganz auf den Schirm; auf iPad und iPhone steht kein „demselben
Spielstand“, dafür der eigene Speicher.
