# Wegwerf-Profile im Temp-Ordner: warum sie liegen blieben, wie man sie sicher löscht

Erhoben am 29.12.2026, nachdem das Laufwerk voll war: knapp 2000 Chrome-Profile der Prüf- und
Messwerkzeuge (`wolf-probe-*` und andere, je um 76 MB, zusammen rund 140 GB) lagen im
Temp-Ordner. Gemessen unter Windows 11 mit Node 25.6.1 und Chrome 159. Was daraus gebaut wurde:
`werkzeug/wegwerf-profil.mjs`, geprüft von `werkzeug/wegwerf-profil-pruefen.mjs` (auch in der CI).

## Warum die Profile liegen blieben

- **rmSync gleich nach `kind.kill()` scheitert unter Windows.** Gemessen: Chrome gestartet,
  `kill()`, sofort `rmSync(…, { recursive: true, force: true })` ergab `EPERM`, 29 Einträge
  blieben stehen. Die Werkzeuge fingen den Fehler mit `catch {}` ab, darum merkte es niemand.
- **`kill()` heißt nicht: schon weg.** Das `exit`-Ereignis des Kindprozesses kam rund 460 ms
  nach `kill()`. Erst auf `exit` warten, dann löschen: Das ging im selben Versuch auf Anhieb.
  Chromes eigene Kindprozesse (Renderer, GPU, Crashpad) leben danach noch kurz weiter.
  Unter Last stand ein mit `Stop-Process -Force` beendetes Chrome länger als fünf Sekunden
  da und hielt Dateien fest.
- **Ein `setTimeout` im `exit`-Handler läuft nie.** Mehrere Werkzeuge löschten per
  `process.on("exit", () => { …; setTimeout(() => rmSync(…), 600) })`. Im `exit`-Handler
  läuft nur noch synchroner Code; das Löschen kam nie an die Reihe.
- **Ein hart beendeter Prozess führt keinen Handler aus** (`taskkill /F`, Abbruch eines
  Agenten nach Zeitlimit). Was dann liegt, kann nur ein späterer Lauf wegräumen.

## Was Node beim Löschen tut und was nicht

- **`rmSync` wartet zwischen seinen Wiederholungen nicht.** Mit `maxRetries: 10,
  retryDelay: 100` kam der Fehler nach 2 ms zurück. Die zehn Versuche liefen sofort
  hintereinander. Synchrones Löschen mit Wartezeit braucht eine eigene Schleife; geschlafen
  wird dort mit `Atomics.wait` auf einem `SharedArrayBuffer`, das geht auch im Hauptthread und
  im `exit`-Handler.
- **`fs.promises.rm` wartet wirklich** (linear: 100, 200, 300 … ms). Nach `kill()` ohne Warten
  auf `exit` war der Ordner nach rund 3 s weg.
- Eine Datei, die Node selbst offen hat, lässt sich unter Windows löschen (Node öffnet mit
  `FILE_SHARE_DELETE`). Daran sieht man also nicht, ob Chrome sie hält.
- **Verweise:** `lstatSync` meldet eine Windows-Junction als `isSymbolicLink()`. `rm` mit
  `recursive` entfernt eine Junction im Ordner, ohne ihr Ziel anzufassen (beides im
  Prüfwerkzeug unter Windows nachgewiesen).

## Kindprozesse sterben unter Windows mit Node

libuv steckt jeden mit `spawn` gestarteten Prozess ohne `detached` in ein eigenes Job-Objekt mit
`JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE`. Stirbt Node, auch mit `taskkill /F` ohne `/T`, beendet
Windows Chrome samt Kindern. Beobachtet: Nach `taskkill /F` auf das Prüfwerkzeug war das
Chrome eine bis zwei Sekunden später weg, sein Profil lag noch da. Unter Linux gilt das nicht.
Dort laufen die Mess-Chromes mit `detached` in eigener Prozessgruppe und überleben einen hart
beendeten Elternprozess.

- https://github.com/libuv/libuv/blob/v1.x/src/win/process.c (`uv__job_create`, Bedingung
  `!(options->flags & UV_PROCESS_DETACHED)`)

## Läuft das Chrome zu einem Profil noch?

- **Windows: die Sperrdatei.** Chrome hält `lockfile` im Profilordner offen. Lesend lässt
  sie sich öffnen, zum Schreiben (`"r+"`) nicht (`EBUSY`). Beim Ende löscht Chrome sie, auch
  nach hartem Ende (das Schließen übernimmt dann das System). Gegengeprüft am 29.12.2026 mit
  den Chromes mehrerer paralleler Agenten: Die Menge der Ordner mit gesperrter Sperrdatei
  war dieselbe wie die der `--user-data-dir` aller laufenden `chrome.exe`. Abweichen konnte
  nur ein Chrome, das gerade startete.
- **Die Befehlszeilen aller Prozesse** über PowerShell (`Get-CimInstance Win32_Process`)
  brauchten unter Last 3 bis 5 s. Zu teuer für jeden Werkzeugstart, darum nur die Sperrdatei.
- **Linux/macOS:** `ps -A -ww -o args=` liefert alle Befehlszeilen in Millisekunden. Dazu
  legt Chrome `SingletonLock` als Verweis auf `<rechner>-<pid>` an, Firefox `lock` auf
  `<ip>:+<pid>`. *Nicht nachgemessen:* Diese beiden Angaben stammen aus dem Wissen über
  Chromium und Firefox. Die CI prüft nur nachgestellte Verweise, kein echtes Linux-Chrome.
- Firefox unter Windows hält `parent.lock` gesperrt. *Nicht nachgemessen.*

## Die Regel in `wegwerf-profil.mjs`

Angelegt wird `<tmpdir>/wolf-<art>-XXXXXX`. Gelöscht wird nach dem Ende des Browsers mit
Wiederholungen; beim Prozessende synchron, ein noch laufender Browser wird vorher beendet
(`taskkill /T /F` zuerst, dann der Starter, sonst findet `/T` die Kinder nicht mehr). Beim
ersten Anlegen in einem Prozess laufen im Hintergrund die Altlasten weg: nur Einträge direkt
im Temp-Ordner, Name `wolf-` plus Buchstaben, Ziffern, `-`, `_`, echter Ordner (kein Verweis),
Änderungszeit älter als zwei Stunden, keine gesperrte Sperrdatei auf der obersten oder der
Ebene darunter, unter Linux/macOS auch in keiner Befehlszeile. Ist das nicht feststellbar
(`ps` fehlt), wird nichts gelöscht. Das Alter zählt nach der Änderungszeit, weil sich die
Erstellungszeit unter Windows nicht zurückstellen lässt und die Prüfung ein altes Profil
sonst nicht nachstellen könnte.
