# 0084 — Tipp „anderer Browser“: einmal an Eltern, wo der Browser eine WebView ist

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/logik/browser.ts`, `src/logik/bildrate.ts` (Dauerrate), `src/logik/einstellungen.ts`,
  `src/spiel/app.ts`, `src/spiel/app-dialog.ts`, `src/spiel/aufloesung.ts`, `werkzeug/app-pruefen.mjs`,
  `werkzeug/menue-pruefen.mjs`
- **Ergänzt:** [0079](0079-als-app-auf-tablet-und-handy.md) (Angebot „Als App“, Kachel unter „Für Erwachsene“),
  [0063](0063-zeichenstufe-nach-bildrate.md) (Bildrate)
- **Hält fest an:** [0003](0003-keine-werbung-sondern-spenden.md) (keine Werbung),
  [0004](0004-offline-zuerst-backend-spaeter.md) (nichts verlässt das Gerät ohne Grund)

## Kontext

Ein Testgerät ist ein Galaxy Tab A von 2016 mit LineageOS. Dessen Standardbrowser Jelly ist eine dünne
Hülle um die Android System WebView. Das Spiel ruckelt dort, und eine Installation als App gibt es nicht:
Eine WebView meldet nie `beforeinstallprompt`. Chrome oder Firefox auf demselben Gerät können beides
besser. Das wissen viele Eltern nicht.

Der Betreiber hat entschieden: Wo das Spiel eine Empfehlung hat, schlägt es sie den Eltern vor, ähnlich
wie das App-Angebot und als reine Information.

Jelly ist am UA nicht zu erkennen. Es streicht `; wv` und `Version/4.0` aus der Kennung der WebView
(`WebViewExt.kt` im Quelltext von Jelly), danach sieht sie aus wie Chrome. Was übrig bleibt: Ein echtes
Chrome hat seit Fassung 90 auf einer sicheren Seite `navigator.userAgentData` mit der Marke
„Google Chrome“. Setzt eine App die Kennung selbst, fehlen die Marken (Chrome liefert dann eine leere
Liste; geprüft mit einer UA-Überschreibung per CDP). Eine WebView, die ihre Kennung behält, nennt sich
dort „Android WebView“.

## Entscheidung

1. **Die Erkennung** (`src/logik/browser.ts`, ohne Phaser) ordnet den Browser in vier Arten:
   - `apple`: iPhone und iPad, auch ein iPad, das sich als Mac mit Touch meldet. Dort nutzt jeder Browser
     WebKit, ein Browser-Tipp hilft nicht. Den Weg zur App über Safari zeigt schon 0079.
   - `gut`: Firefox, Samsung Internet, Edge, Opera, Yandex am Namen in der Kennung; Chrome und andere
     Chromium-Browser an einer Marke mit eigenem Namen; Safari am Mac.
   - `schwach`: `; wv)` oder `Version/x Chrome/` in der Kennung, die Marke „Android WebView“, oder eine
     Kennung wie Chrome ab Fassung 90 auf sicherer Seite ganz ohne Marken (Jelly). Dazu der alte
     Android-Browser vor Chrome.
   - `unklar`: alles andere, auch ein sehr altes Chrome und Chromium-Ableger, die nur „Chromium“ nennen.
2. **Der Tipp passt** bei `schwach` immer und bei `unklar` nur mit einem Befund: Phaser zeichnet ohne
   WebGL, es gibt keine Service Worker, oder das Spiel lief eine Minute Spielzeit im Level im Mittel
   unter 45 Bildern je Sekunde (`Dauerrate`, gemessen nur im Level, Pausen ausgenommen, nur die letzte
   Minute). Er passt nie bei `gut` oder `apple`, nie als App und nie, wenn es einen Weg zur App gibt
   (Weg nicht `menue`, also auch nicht im Rahmen einer anderen Seite).
3. **Von selbst kommt er** wie das App-Angebot nur am Finger-Gerät, nach dem ersten geschafften Level,
   auf der Startseite des Menüs, einmal. Vorher wartet das Spiel 45 Sekunden seit dem Start auf die
   Meldung des Browsers, dass er installieren kann; Chrome meldet sich, wenn die Seite 30 Sekunden zu
   sehen war. Kommt die Meldung, gilt das App-Angebot. Beide kommen nie in derselben Sitzung.
4. **Die Anzeige** ist derselbe Kasten wie das App-Angebot (`app-dialog.ts`, Ansicht `tipp`): oben
   „Für Eltern“, links der Wolf neben einem Tablet mit einem Browserfenster (Adressleiste mit Globus,
   kein echtes Browserzeichen), darin ein Stück Spiel mit dem Symbol des Spiels. Titel „Tipp zum
   Browser“, Text: „In Chrome oder Firefox läuft das Spiel auf diesem Gerät oft flüssiger und lässt sich
   als App installieren.“ Darunter klein, dass der Spielstand in diesem Browser bleibt. Im Bau mit Dienst
   sagt der Satz, wie er mitkommt: „Mit der Karte zum Weiterspielen nehmen Sie ihn mit“, bei
   ausgeschaltetem Online mit dem Hinweis auf „Online“. Ohne Dienst gibt es keine Karte; dann steht nur
   die Tatsache da, kein „beginnt neu“. Ein Knopf „Verstanden“. Keine Links, kein App-Store.
5. **Gemerkt** wird in den Einstellungen als `browserTippGezeigt`, sobald der Tipp zu sehen ist. Ein Feld
   mehr ohne neue Version, wie `appGefragt`.
6. **Unter „Für Erwachsene“** steht der Tipp dauerhaft, solange er passt: Im Kasten von „Als App
   installieren“ ersetzt der Abschnitt „Anderer Browser“ den Hinweis aufs Menü des Browsers. Die Kachel
   fehlt nur, wenn das Spiel als App auf dem Gerät liegt, und dann passt der Tipp nie.
7. **Daten:** Kennung, Marken, Fähigkeiten und Bildrate liest das Spiel im Browser und wertet sie dort
   aus. Nichts davon wird gespeichert außer dem einen Merker, nichts wird gesendet. Die
   Datenschutzerklärung bleibt, wie sie ist.

## Begründung

- **Konservativ:** Ein falscher Tipp schickt Eltern ohne Grund in einen anderen Browser, und der
  Spielstand bleibt dabei zurück. Darum zählt eine unsichere Einordnung nur mit Befund, und ein guter
  Browser bekommt nie einen Tipp, auch wenn das Gerät langsam ist: Dann gäbe es nichts zu tun.
- **Die Marken statt der Kennung:** Jelly ist an der Kennung nicht von Chrome zu unterscheiden. Das
  Fehlen der Marken ist bei einem echten Chrome ab Fassung 90 auf einer sicheren Seite nicht zu erwarten.
- **Ein sehr altes Chrome ist `unklar`, nicht `schwach`:** Dort hilft ein Update, und der Text spricht
  davon nicht. Geräte, die bei Chrome unter 90 stehen bleiben, bekommen meist auch kein aktuelles
  Firefox mehr.
- **Nach dem ersten geschafften Level:** wie beim App-Angebot (0079). Vor dem ersten Spielen steht
  nichts im Weg, und bis dahin ist die Wartezeit auf die Meldung des Browsers sicher um.
- **Dieselbe Seite wie das App-Angebot:** kein neues Aussehen, dieselben Knöpfe, dieselbe Sperre gegen
  den Tipp, der den Kasten öffnete. Der Tipp ersetzt das Angebot dort, wo es keins gibt.

## Verworfene Alternativen

- **Nur die Kennung lesen:** verfehlt Jelly, den Anlass.
- **Ein Hinweis „Das Gerät ist für das Spiel etwas langsam“:** keine Handlungsmöglichkeit, verunsichert nur.
- **Links zu Chrome oder Firefox im Store:** Kinder tippen darauf. Eltern finden beide Browser selbst.
- **Den Tipp bei jedem Start:** Wer ihn gelesen hat, braucht ihn nicht wieder; unter „Für Erwachsene“
  bleibt er zu finden.
- **Messwerte an einen Dienst schicken, um die Liste der Browser zu verbessern:** widerspricht 0004 und
  braucht einen Dienst, den das Spiel nicht braucht.

## Konsequenzen

- Eine WebView-Hülle, die künftig eigene Marken mit Namen meldet, gilt als `gut` und bekommt keinen Tipp.
  Das ist die vorsichtige Richtung.
- Chromium-Browser ohne eigene Marke (etwa Vivaldi, Kiwi) melden meist `beforeinstallprompt`; dann
  kommt das App-Angebot. Sonst bekommen sie den Tipp nur mit Befund.
- `werkzeug/app-pruefen.mjs` prüft die Erkennung mit Kennungen von Jelly, WebView, Chrome, Firefox,
  Samsung Internet, Edge, iPad und iPhone. `werkzeug/menue-pruefen.mjs` spielt den Tipp im Browser durch:
  WebView-Kennung per CDP, Finger, keine Meldung des Browsers. Der Tipp kommt einmal, nach dem Neuladen
  nicht wieder, und steht unter „Für Erwachsene“. Mit Chrome-Kennung und Meldung kommt das App-Angebot.
