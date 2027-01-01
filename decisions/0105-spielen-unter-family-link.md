# 0105 — Spielen unter Google Family Link: die Adresse freigeben statt einer Hülle im Play Store

- **Status:** Vorgeschlagen (Abnahme durch den Betreiber im Pull Request)
- **Datum:** 2027-01-01
- **Betrifft:** `docs/family-link.md` (neu), README (Tabelle „Mehr Dokumentation“),
  `wissen/2027-01-01-family-link-und-web-apps.md` (neu). Am Spiel ändert sich nichts.
- **Ergänzt:** [0079](0079-als-app-auf-tablet-und-handy.md) (Als App, Service Worker),
  [0084](0084-tipp-anderer-browser.md) (Tipp „anderer Browser“, Erkennung einer WebView)
- **Hält fest an:** [0003](0003-keine-werbung-sondern-spenden.md) (keine Werbung, keine Käufe),
  [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst),
  [0070](0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md) (Impressum und Datenschutz)

## Kontext

Viele Kinder spielen auf einem Android-Gerät, das die Eltern mit Google Family Link betreuen. Dort
erscheint das als App installierte Spiel in der Liste der Apps, startet aber nur, wenn Chrome für das
Kind erlaubt ist. Viele Eltern sperren Chrome ganz, damit das Kind nicht frei im Netz unterwegs ist.

Der Grund liegt in der Bauart. Chrome legt eine installierte Web-App auf Android als WebAPK an: ein
eigenes Paket, das die Seite in Chrome öffnet und Chromes Speicher nutzt. Ist Chrome gesperrt,
startet auch die WebAPK nicht. Family Link bietet keinen Weg, eine einzelne Seite zu öffnen, während
Chrome gesperrt ist. Die Freigabe einzelner Seiten ist eine Einstellung von Chrome.

Family Link kann Chrome aber auf genehmigte Seiten beschränken („Nur genehmigte Websites erlauben“).
Dann öffnet Chrome nur, was die Eltern eingetragen haben. Die Einzelheiten und Quellen stehen in
[`wissen/2027-01-01-family-link-und-web-apps.md`](../wissen/2027-01-01-family-link-und-web-apps.md).

## Optionen

**A. Eine Anleitung für Eltern: Chrome nur für die Adresse des Spiels.** In Family Link unter
„Google Chrome und Web“ die Stufe „Nur genehmigte Websites erlauben“ wählen und
`games.fehntjer-woelfe.de` genehmigen. Chrome darf unter den App-Limits nicht gesperrt sein. Danach
öffnet Chrome nur diese Seite und die installierte App läuft, auch offline.
- Für: sofort möglich, kein Konto, kein Store, keine Änderung am Spiel, derselbe Spielstand wie bisher.
  Die Eltern behalten die Kontrolle über jede weitere Seite.
- Gegen: Chrome ist für das Kind als App erlaubt, wenn auch nur für genehmigte Seiten. Eltern, die
  Chrome grundsätzlich nicht erlauben wollen, überzeugt das nicht. Die Bezeichnungen in Family Link
  ändern sich gelegentlich.

**B. Trusted Web Activity im Play Store** (Bubblewrap oder PWABuilder, Digital Asset Links unter
`/.well-known/assetlinks.json`). Eine TWA ist eine App im Store, deren Inhalt der Browser des Geräts
zeigt, auf diesen Geräten also Chrome.
- Für: ein Eintrag im Play Store, den Eltern über Family Link freigeben können.
- Gegen: Sie hängt an Chrome wie die WebAPK. Mit erlaubtem Chrome gelten Chromes Zeitlimit und
  Website-Filter; dann genügt schon A. Mit gesperrtem Chrome öffnet sie je nach Einstellung einen
  Custom Tab (ebenfalls Chrome, gesperrt) oder fällt auf eine WebView zurück. Im zweiten Fall hat
  dieselbe App zwei verschiedene Speicher, je nachdem, ob Chrome gerade erlaubt ist, und der
  Spielstand wechselt mit. Dazu der Aufwand eines Store-Eintrags (siehe C).

**C. Eine eigene WebView-Hülle im Play Store.** Eine kleine Android-App, die das Spiel in der Android
System WebView zeigt, ohne Chrome.
- Für: läuft auch mit gesperrtem Chrome. Family Link zeigt sie als eigene App mit eigenem Zeitlimit.
  Die WebView kennt Service Worker, das Spiel startet auch offline.
- Gegen:
  - Die App hat einen eigenen Speicher. Profile und Fanshop beginnen neu und kommen nur über „Online“
    und die Karte zum Weiterspielen mit, wie bei der App auf iPhone und iPad (0079).
  - Das Spiel muss die Hülle erkennen. Sonst ordnet 0084 die WebView als schwachen Browser ein und
    zeigt den Tipp „anderer Browser“, und „Als App installieren“ steht sinnlos unter „Für Erwachsene“.
    Links zu anderen Seiten (Spenden, Website des Vereins) führen bei gesperrtem Chrome ins Leere.
  - Google Play verlangt für Spiele mit Kindern als Zielgruppe die Einhaltung der Families-Richtlinie:
    eine veröffentlichte Datenschutzerklärung (die nach 0070 noch nicht ausgeliefert wird), genaue
    Angaben zur Datensicherheit, eine Alterseinstufung. Die Richtlinie verbietet Apps, die nur eine
    Webansicht einer Seite zeigen; ob ein Prüfer das Spiel so einordnet, ist offen. Notfalls kommen die
    Dateien des Spiels in die App.
  - Die Android System WebView wendet Webfilter von Family Link ab Fassung 139 an. Ob dann auch die
    Liste der genehmigten Seiten für die Hülle gilt, ist nicht dokumentiert.
  - Ein Entwicklerkonto des Betreibers mit Identitätsprüfung, für neue Konten eine Testphase mit
    Testern vor der Veröffentlichung, danach jährliche Pflicht-Updates der Hülle.

**D. Eine APK zum Herunterladen, ohne Store.** Auf betreuten Geräten müssen die Eltern dafür erst die
Installation aus unbekannten Quellen erlauben, und ab 2027 verlangt Android weltweit, dass Apps von
verifizierten Entwicklern stammen. Für Eltern kein gangbarer Weg.

**E. Nichts tun.** Eltern mit gesperrtem Chrome bleiben ohne Spiel und ohne Erklärung.

## Entscheidung (vorgeschlagen)

1. **A jetzt.** `docs/family-link.md` erklärt Eltern in wenigen Schritten, wie sie unter Family Link
   nur die Adresse des Spiels freigeben und das Spiel als App installieren, dazu kurz iPhone/iPad
   (Bildschirmzeit) und Amazon Kids.
2. **Vor dem Verlinken im Spiel einmal am echten Gerät mit Kinderkonto durchgehen:** Adresse
   genehmigen, App installieren, offline starten, Weiterspielen, Bestenliste und zu zweit online.
   Fehlt etwas, nennt die Anleitung statt der Adresse die Domain.
3. **Ob und wo das Spiel auf die Anleitung verweist, entscheidet der Betreiber** in einem eigenen
   Schritt. Dieses ADR ändert das Spiel nicht.
4. **Kein Store-Eintrag als TWA (B).** Er löst das Problem nicht.
5. **C nur, wenn Rückmeldungen zeigen, dass A nicht reicht**, und erst, wenn Impressum und
   Datenschutzerklärung ausgeliefert sind. Dann eine WebView-Hülle, keine TWA, mit einem eigenen ADR
   für die Erkennung im Spiel, die Links nach außen und den getrennten Speicher.

## Begründung

- **A nutzt, was Family Link vorsieht.** Google nennt die Liste genehmigter Seiten als Weg für
  einzelne Seiten. Die Eltern entscheiden über jede Seite selbst, und das Spiel bleibt eine Website
  ohne zweite Fassung.
- **B ist Aufwand ohne Nutzen für genau diesen Fall.** Was eine TWA unter Family Link zulässt, lässt
  auch A zu.
- **C ist der einzige Weg ohne Chrome, aber teuer in der Pflege.** Eine zweite Auslieferung, ein
  getrennter Speicher und eine Richtlinie, die sich regelmäßig ändert. Das lohnt erst, wenn klar ist,
  dass genug Familien daran hängen.

## Verworfene Alternativen

Siehe B, D und E unter „Optionen“.

## Konsequenzen

- Eltern bekommen eine Antwort, die heute funktioniert und nichts kostet.
- Der Hilfetext hängt an den Bezeichnungen in Family Link. Ändert Google sie, ist er nachzuziehen.
- Offen bis zur Probe am Gerät: ob Hintergrundanfragen an die Online-Dienste ohne eigene Freigabe
  durchgehen und ob Family Link die Installation der App eigens genehmigen lässt.
- Wird C später nötig, beginnt es mit der Datenschutzerklärung (0070), nicht mit der Hülle.
