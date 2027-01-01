# Family Link und Web-Apps: WebAPK, Trusted Web Activity, WebView

Erhoben am 01.01.2027 aus Dokumentation von Google und Chrome, ohne eigenes Gerät mit Kinderkonto.
Entscheidung: [ADR 0105](../decisions/0105-spielen-unter-family-link.md).

## Wer zeigt die Seite, wessen Speicher

| Art | Paket auf dem Gerät | zeigt die Seite | Speicher | Chrome in Family Link gesperrt |
|---|---|---|---|---|
| installierte Web-App (WebAPK) | eigenes Paket, in Family Link als App gelistet | Chrome | derselbe wie Chrome | startet nicht |
| Trusted Web Activity (Store) | eigenes Paket | Browser des Geräts, also Chrome | wie Chrome | Custom Tab (auch Chrome) oder WebView, je nach `fallbackType` |
| WebView-Hülle (Store) | eigenes Paket | Android System WebView im App-Prozess | eigener | läuft |

- WebAPK: Die Seite öffnet sich „in the version of Chrome the user added the site from“, Chrome
  speichert im aktuellen Profil, „it will not be segregated away“.
  <https://web.dev/articles/webapks>
- TWA: Inhalte sind „rendered by the user's browser“. Ohne TWA-fähigen Browser „Chrome will fall back to
  a simple toolbar using a Custom Tab“.
  <https://developer.chrome.com/docs/android/trusted-web-activity/overview>
- Bubblewrap: `fallbackType` ist `'customtabs'` (Vorgabe) oder `'webview'`, „used when a browser that
  supports Trusted Web Activity is not available“. Die Verknüpfung mit der Seite braucht
  `/.well-known/assetlinks.json` mit den Fingerabdrücken von Upload- und Store-Signierschlüssel; fehlt
  einer, öffnet die App mit Adressleiste.
  <https://github.com/GoogleChromeLabs/bubblewrap/blob/main/packages/cli/README.md>,
  <https://developer.chrome.com/docs/android/trusted-web-activity/android-for-web-devs>
- Beobachtung aus einem anderen Projekt (Dezember 2026): Mit erlaubtem Chrome zählte Family Link eine
  TWA als Chrome, „Chrome sperren“ sperrte sie mit; mit gesperrtem Chrome fiel sie auf die WebView
  zurück und zählte als eigene App. Ohne Messwerte.
  <https://github.com/angelod1as/kids-screen-tracker/issues/143>
- WebView und Service Worker: `ServiceWorkerController` seit API 24.
  <https://developer.android.com/reference/android/webkit/ServiceWorkerController>

## Website-Filter in Family Link

Aus „Chrome und das Google-Konto Ihres Kindes“,
<https://support.google.com/families/answer/7087030?hl=de>:

- Unter „Google Chrome und Web“ drei Stufen: „Alle Websites zulassen“, „Versuchen, anstößige Websites
  zu blockieren“, „Nur genehmigte Websites erlauben“.
- „Websites verwalten“ → „Genehmigte Websites“ → „Website hinzufügen“. Eine Website gilt genau für
  diese Adresse, eine Domain (etwa `google`) für alle Subdomains. Eingetragene Seiten gelten unabhängig
  von den übrigen Chrome-Einstellungen.
- Bei einer gesperrten Seite kann das Kind „Per Nachricht anfragen“ oder auf Android „Persönlich
  fragen“ (mit dem Passwort der Eltern).
- Auf Android gelten die Filter „in Chrome und in einigen Android-Apps“.

Eine Seite lässt sich nicht freigeben, während Chrome unter den App-Limits gesperrt ist: Die Liste ist
eine Einstellung von Chrome. Apps sperren und erlauben: <https://support.google.com/googleplay/answer/7103028?hl=de>.

Die Jugendschutz-Einstellungen von Android selbst (Gerätefilter „anstößige Websites blockieren“)
wirken in Chrome ab 140 und in der Android System WebView ab 139.
<https://support.google.com/android/answer/16766047?hl=de>. Ob die Liste „Nur genehmigte Websites“
aus Family Link auch in einer WebView-Hülle gilt, sagt keine der Seiten.

## Google Play: was für eine App mit Kindern als Zielgruppe gilt

Families-Richtlinie, <https://support.google.com/googleplay/android-developer/answer/9893335?hl=de>:

- Zielgruppe vor dem Veröffentlichen angeben; kindgerechte Gestaltung zählt auch ohne Angabe.
- Eine Datenschutzerklärung, die die Verarbeitung genau beschreibt. Fragebögen zu Zielgruppe,
  Datensicherheit und Alterseinstufung (IARC) genau beantworten.
- Keine Werbe-Kennungen, kein genauer Standort, nur für Kinder zugelassene SDKs.
- Soziale Funktionen: Sicherheitshinweis und Handlung eines Erwachsenen, bevor Kinder Freitext
  austauschen; Einstufungsbogen angeben.
- „Your app must not merely provide a webview of a website or have a primary purpose of driving
  affiliate traffic to a website without permission from the website owner or administrator.“

Neue private Entwicklerkonten brauchen vor der ersten Veröffentlichung einen geschlossenen Test über
mehrere Wochen: <https://support.google.com/googleplay/android-developer/answer/14151465?hl=de>.

## Ohne Store

Android verlangt ab 2027 weltweit, dass Apps auf zertifizierten Geräten von verifizierten Entwicklern
registriert sind; sonst nur über ADB oder einen „erweiterten Ablauf“.
<https://developer.android.com/blog/posts/android-developer-verification-rolling-out-to-all-developers-on-play-console-and-android-developer-console>

## Andere Geräte

- iPhone und iPad: Bildschirmzeit → Inhaltsbeschränkungen → Webinhalte → „Nur erlaubte Websites“.
  <https://support.apple.com/guide/child-safety/jymj24zqwaek>; seit iOS 27 zusätzlich „Ask to Browse“,
  <https://support.apple.com/127512>.
- Amazon Fire mit Amazon Kids: Browser im Eltern-Dashboard auf genehmigte und selbst hinzugefügte
  Seiten stellen.
  <https://www.aboutamazon.com/news/devices/amazon-explains-web-browsing-controls-on-fire-kids-tablets>
- Ein Hobby-Projekt baut für genau diesen Fall WebView-Hüllen je freigegebener Seite, damit Chrome
  gesperrt bleiben kann: <https://github.com/kkalass/family-appifier>.
