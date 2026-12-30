# Rot nur lokal: ein Prüfwerkzeug importiert eine zweite Instanz der Levelliste

Erhoben am 30.12.2026 beim Bau von Level 8. `werkzeug/auswahl-pruefen.mjs` meldete lokal sieben Fehler
im Blättern der Levelauswahl („mit 14 Leveln … zwei Seiten zu 7“ und alles, was darauf aufbaut). In der
CI war derselbe Stand grün. Schon vorher war das lokal bei anderen Zweigen aufgefallen.

## Die Ursache

- **Die Prüfung füllt die Levelliste mit Attrappen auf** und schreibt dafür in die Liste, die das Spiel
  benutzt: `import("/logik/level-liste.ts")` im Browser, dann `LEVEL_LISTE.push(...)`.
- **Der Entwicklungsserver hängt nach einer Änderung `?t=…` an.** Hat Vite eine Datei seit dem Start neu
  geladen (hier: Leveldaten, die während der Arbeit geändert wurden), holt das Spiel nach dem Neuladen
  `/logik/level-liste.ts?t=1798…`. Ein Import ohne diesen Zusatz ist für den Browser eine andere Adresse
  und damit ein zweites Modul mit einer eigenen Liste. Die Attrappen landeten dort, die Auswahl zeigte
  weiter 8 Level statt 14 (nachgesehen: `w.tafeln.length` war 11 mit den drei Koop-Leveln).
- **In der CI startet der Server frisch** und hat nie etwas neu geladen. Dort gibt es nur die eine
  Adresse, und der Import trifft die richtige Instanz. Darum war es nur lokal rot, und nur nach Änderungen.

## Was daraus folgt

- Die Prüfung sucht die Adresse, die das Spiel wirklich geladen hat, wie es `profile-pruefen.mjs`,
  `fern-pruefen.mjs` und die Fanshop-Prüfungen schon tun:
  `performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/logik/level-liste.ts"))`.
- Wer im Browser in ein Modul des Spiels schreibt, braucht immer diese Instanz. Ein bloßer Import mit
  festem Pfad ist nur zum Lesen von Werten sicher, die sich nicht ändern.
- Ein Lerner, der läuft, während Leveldaten geändert werden, bricht ab („hat Leveldaten …, die Datei hier
  …“). Erst die Leveldaten festlegen, dann lernen.
