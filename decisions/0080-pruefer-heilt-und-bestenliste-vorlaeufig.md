# 0080 — Der Prüfer verwirft bei technischen Fehlern keinen Lauf, und bis zur Prüfung steht ein Lauf vorläufig in der Bestenliste

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Setzt um:** Entscheidung des Betreibers vom 29.12.2026 („Reparieren + vorläufig“)
- **Ändert:** [0060](0060-weltweite-bestenliste.md) Punkt 5 (was geschieht, wenn das Nachspielen
  scheitert) und Punkt 8 (was die Liste zeigt)
- **Betrifft:** `server/pruefer/chromium.mjs`, `server/pruefer/arbeiter.mjs`,
  `server/pruefer/gesund.mjs` (neu), `server/bestenliste.mjs`, `server/datenbank.mjs`
  (Migration 3), `src/logik/bestenliste.ts`, `src/spiel/lauf-ablage.ts`,
  `src/spiel/szene-bestenliste.ts`, `deploy/pruefer.Dockerfile`, `src/datenschutz.html`

## Kontext

Im Betrieb konnte der Prüf-Arbeiter keinen Browser starten. Der Container läuft schreibgeschützt
unter einer fremden User-ID, und sein HOME war nicht beschreibbar. Chromium schreibt aber nicht nur
ins Profil, sondern auch nach `$HOME` (`~/.config`, `~/.cache`, `~/.local`) und startet einen
Absturzmelder mit eigener Ablage. Es brach gleich nach dem Start ab. Der Arbeiter sah davon nur
„Chromium auf Port 9520 kam nicht hoch“, denn stderr ging ins Leere.

Nach 0060 Punkt 5 ging ein Lauf, dessen Nachspielen scheitert, zurück in die Warteschlange und galt
nach drei Versuchen als nicht anerkannt, ohne Unterschied, ob der Lauf oder der Arbeiter schuld war.
So wurden die ersten echten Läufe eines Kindes mit „pruefung-gescheitert“ abgelehnt und ihre Eingaben
gelöscht. In der Liste stand nichts, im Spiel stand „Diese Zeit zählt leider nicht.“ Diese Läufe
lassen sich nicht wiederherstellen: Weder der Dienst noch das Gerät haben die Eingaben noch.

Dazu kommt, dass ein Kind seine Zeit erst nach der Prüfung in der Liste sah, auch wenn alles lief.
Fällt der Prüfer aus, sieht es sie gar nicht.

## Entscheidung

1. **Chromium startet in einer eigenen, beschreibbaren Umgebung.** `chromium.mjs` legt je Start einen
   Wegwerf-Ordner unter `os.tmpdir()` an und gibt dem Kindprozess darin `HOME`, `XDG_CONFIG_HOME`,
   `XDG_CACHE_HOME`, `XDG_DATA_HOME`, `XDG_STATE_HOME` und `XDG_RUNTIME_DIR` (0700), gleich was der
   Betrieb setzt. Der Absturzmelder bleibt aus (`--disable-breakpad`, `--disable-crash-reporter`,
   `--crash-dumps-dir` im Wegwerf-Ordner). stderr wird gelesen; beendet sich Chromium vor dem
   Debug-Port mit Fehler, scheitert der Start sofort statt nach der vollen Frist, und die ersten acht
   Zeilen von stderr stehen in der Meldung. Ein Start, der nicht bis zur geladenen Prüfseite kommt,
   wirft einen `StartFehler`. Vor dem Start wartet er, bis der alte Browser beendet und der
   Debug-Port frei ist: In der Prüfung hielt nach einer überschrittenen Frist der alte Browser den
   Port noch, der neue kam ohne Debug-Port hoch, und der Arbeiter hielt sich für kaputt.

2. **Selbsttest und Gesundheitsauskunft.** Beim Start prüft sich der Arbeiter: Die Datenbank
   antwortet, ein Browser mit der Prüfseite kommt hoch. Scheitert das, meldet er es laut (mit
   stderr), versucht es alle 60 s wieder (`PRUEFER_WIEDERHOLEN_MS`) und fasst bis dahin keinen Lauf
   an. Ohne Läufe prüft er sich alle fünf Minuten (`PRUEFER_SELBSTTEST_MS`); ein offener Browser muss
   dann nur antworten. Den Stand schreibt er in eine kleine Datei im Temp-Ordner
   (`server/pruefer/gesund.mjs`): gesund, Zeit des letzten Erfolgs, letzter Fehler. Dasselbe Programm
   liest sie für Docker (`HEALTHCHECK` im `deploy/pruefer.Dockerfile`): Exitcode 0, wenn der letzte
   Versuch geklappt hat und der letzte Erfolg höchstens 15 Minuten her ist.

3. **Technische Fehler verwerfen nie einen Lauf.** Der Arbeiter unterscheidet:

   | Was geschah | Folge |
   |---|---|
   | Der Browser kommt für einen Lauf nicht hoch (`StartFehler`) | Lauf zurück nach „wartet“, der Versuch zählt nicht; der Arbeiter gilt als kaputt (Punkt 2) |
   | Das Nachspielen scheitert mittendrin, und der Selbsttest gleich danach scheitert auch | wie oben |
   | Das Nachspielen scheitert mittendrin, der Selbsttest danach gelingt | der Lauf war schuld: Der Versuch zählt, zurück mit Rückoff; nach drei Versuchen nicht anerkannt, Grund `zeit` (Frist überschritten) oder `absturz` |
   | Ein Arbeiter stirbt während der Prüfung (Neustart, Speicher, Ausrollen) | nach der doppelten Frist zurück nach „wartet“, der Versuch zählt nicht, nie abgelehnt |
   | Leveldaten, nicht ins Ziel, Tor nicht im letzten Bild | unverändert nicht anerkannt (0060 Punkt 5) |

   Ein Lauf, über dem ein Arbeiter immer wieder stirbt, darf die Schlange nicht verstopfen: Er wartet
   nach jedem Mal doppelt so lange, bevor er wieder drankommt (`nicht_vor`, ab einer Minute, höchstens
   sechs Stunden; Zähler `haenger`). Abgelehnt wird er dafür nicht. Den Grund
   `pruefung-gescheitert` vergibt der Dienst nicht mehr; ältere Zeilen behalten ihren Satz.

4. **Vorläufig in der Liste.** Das Gerät schickt seit 0060 mit jedem Lauf, was es gezählt hat
   (`geraet`: Pokal, Bälle, Zeit). Der Dienst prüft diese Werte beim Einreichen auf Möglichkeit
   (`vorabWerte` in `src/logik/bestenliste.ts`): nicht mehr Bälle, als das Level hat; Platin nur mit
   allen; die Zeit nicht unter dem 0,7-Fachen von „Abstand bis zum Stadion durch Höchsttempo“ (die
   gelernten Bestwege brauchen das 1,7- bis 2,6-Fache dieser Untergrenze). Die Zeit selbst kommt aus
   den Bildlängen des Laufs, genau die Zahl, die nach der Prüfung in der Liste steht. Mögliche Werte
   speichert er in `vorab_rang`, `vorab_baelle`, `vorab_zeit_ms` (Migration 3), höchstens für zwei
   wartende Läufe je Profil zugleich; weitere warten unsichtbar. Nach dem Urteil löscht er sie.

   In der Liste steht je Profil genau ein Eintrag: der beste aus dem eingetragenen Lauf und den
   wartenden mit Vorab-Werten, nach derselben Rangfolge (0060 Punkt 6). Ist der vorläufige besser,
   steht er da, als `vorlaeufig` markiert; wird er verworfen, gilt wieder der eingetragene; wird er
   bestätigt, stehen die Werte aus dem Nachspielen da. Platz, Gesamtzahl und eigener Platz zählen
   so, über alle Profile einmal.

5. **Im Spiel.** Vorläufige Zeilen sind etwas blasser und haben vor dem Pokal eine kleine
   gezeichnete Sanduhr. Unter der Tafel erklärt sie sich selbst („wird noch geprüft“), sobald eine zu
   sehen ist. Steht der eigene Lauf vorläufig drin, lautet der Status „Deine Zeit steht schon drin
   und wird noch geprüft.“ statt „Deine Zeit wird geprüft.“.

## Begründung

- Die Ursache war eine Umgebung, die der Arbeiter nicht beeinflusst. Setzt er sie für sein Kind
  selbst, hängt die Bestenliste nicht mehr an einer Zeile in der Compose-Datei des Betriebs.
- Ein Lauf ist nach dem Ablehnen unwiederbringlich weg, ein wartender kostet nur eine Zeile in der
  Datenbank. Im Zweifel warten ist also billig und fair; die Ablehnung bleibt den Fällen, in denen
  ein gesunder Browser zeigt, dass der Lauf selbst nicht taugt.
- Der Selbsttest nach einem Fehler mittendrin ist die einfachste Unterscheidung, die ohne Raten
  auskommt: Startet ein frischer Browser und lädt die Prüfseite, lag es nicht am Arbeiter.
- Vorläufig zeigen ist für ein Kind der Unterschied zwischen „ich stehe drin“ und „es ist nichts
  passiert“. Die Plausibilität hält erfundene Werte heraus, die sofort auffielen (eine Zeit von
  wenigen Sekunden, 99 Bälle); die Prüfung räumt den Rest in Minuten weg.
- „Ein Profil, sein bester Lauf“ gilt vorläufig wie endgültig: keine neue Regel, nur früher.

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| Nur `HOME=/tmp` in der Compose-Datei des Betriebs | Behebt den einen Fall, nicht die Klasse; der nächste Betrieb vergisst es wieder. Als Behelf im Betrieb bleibt es harmlos. |
| Versuche weiter zählen, nur höher (etwa zehn) | Ein Ausfall über Nacht verwirft trotzdem jeden Lauf. |
| Läufe nach einem technischen Fehler nie wieder anfassen (manuell) | Verlangt einen Menschen am Server; das Kind wartet Tage. |
| Vorläufig ohne Plausibilität | Jede erfundene Zeit stünde bis zur Prüfung oben, bei einem Ausfall stundenlang. |
| Vorläufige Einträge in einer eigenen Liste | Zwei Listen verstehen Kinder nicht; „Wo stehe ich?“ hat eine Antwort. |
| Sanduhr als Zeichen aus der Schrift (⌛) | Nicht jede Schrift hat es, kopflos gar keine; gezeichnet sieht sie überall gleich aus. |
| HTTP-Gesundheitsweg im Arbeiter | Der Arbeiter nimmt bewusst keine Verbindungen an (0060); eine Datei reicht Docker und einer Überwachung. |

## Konsequenzen

- Ein kaputter Prüfer hält Läufe an, verliert sie aber nicht; sobald er heilt, arbeitet er die
  Schlange ab. Docker zeigt ihn als „unhealthy“, solange kein Browser hochkommt.
- Fällt der Prüfer länger aus, stehen bis zu zwei vorläufige Einträge je Profil mit möglichen, aber
  ungeprüften Werten in der Liste. Ein Fälscher mit plausiblen Werten steht so lange oben, bis die
  Prüfung läuft. Das ist der Preis dafür, dass ehrliche Kinder sich sofort sehen.
- Neu öffentlich sichtbar ist nur, ob ein Eintrag noch geprüft wird, und dass ein Ergebnis des
  Geräts bis zur Prüfung zu sehen ist; neue Daten überträgt das Gerät nicht (`geraet` gab es schon).
  Die Datenschutzseite sagt das.
- Prüfungen: `werkzeug/bestenliste-einheit.mjs` (Vorab-Werte, Untergrenze gegen alle Bestwege,
  Texte), `werkzeug/bestenliste-pruefen.mjs` Abschnitt 9 (Browser kaputt, Gesundheitsauskunft,
  vorläufig, hängender Lauf, Heilung, Frist bei gesundem Browser), `werkzeug/bestenliste-spiel-pruefen.mjs`
  (vorläufig mit Sanduhr im Spiel, gemischte Liste).
- Für den Betrieb: Ein Behelf über HOME ist nicht mehr nötig, schadet aber nicht. `/tmp` muss
  beschreibbar bleiben (tmpfs). Eine Überwachung kann `node server/pruefer/gesund.mjs` im Container
  ausführen oder den Gesundheitsstatus von Docker lesen; dazu lohnt eine Warnung, wenn Läufe lange
  „wartet“ bleiben.
