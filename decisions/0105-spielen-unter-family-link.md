# 0105 — Spielen unter Google Family Link: die Adresse freigeben statt einer Hülle im Play Store

- **Status:** Angenommen (Entscheidung des Betreibers, 01.01.2027)
- **Datum:** 2027-01-01
- **Betrifft:** `docs/family-link.md` (neu), README (Tabelle „Mehr Dokumentation“, „Touch und
  Bildschirm“), `docs/spielen.md` (Als App), `wissen/2027-01-01-family-link-und-web-apps.md` (neu);
  im Spiel `src/spiel/app-dialog.ts` (Knopf und Ansicht „Family Link“), `src/logik/app.ts`
  (`androidErkannt`), `src/spiel/app.ts` (`android()`)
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
- Für: sofort möglich, kein Konto, kein Store, kein Umbau am Spiel, derselbe Spielstand wie bisher.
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

## Entscheidung

1. **A jetzt.** `docs/family-link.md` erklärt Eltern in wenigen Schritten, wie sie unter Family Link
   nur die Adresse des Spiels freigeben und das Spiel als App installieren, dazu kurz iPhone/iPad
   (Bildschirmzeit) und Amazon Kids.
2. **Einmal am echten Gerät mit Kinderkonto durchgehen:** Adresse genehmigen, App installieren,
   offline starten, Weiterspielen, Bestenliste und zu zweit online. Bis dahin nennen Anleitung und
   Hinweis im Spiel die Domain `fehntjer-woelfe` als Ausweg, falls ein Teil nicht lädt.
3. **Der Hinweis steht im Spiel**, im Elternbereich beim Punkt „Als App installieren“ und nur auf
   Android (siehe „Hinweis im Spiel“). Er kommt ohne Link aus und ist offline da; Eltern brauchen
   dafür weder GitHub noch eine andere Seite.
4. **Kein Store-Eintrag als TWA (B).** Er löst das Problem nicht.
5. **C nur, wenn Rückmeldungen zeigen, dass A nicht reicht**, und erst, wenn die
   Datenschutzerklärung ausgeliefert ist. Dann eine WebView-Hülle, keine TWA, mit einem eigenen ADR
   für die Erkennung im Spiel, die Links nach außen und den getrennten Speicher.

## Hinweis im Spiel

Unter Zahnrad → Für Erwachsene (hinter der Elternschranke) öffnet „Als App installieren“ den
Kasten für Eltern (ADR 0079). Auf Android steht darin ein dritter Knopf **„Family Link“** neben
„Zurück“ und „Installieren“; die Wahl bleibt auf „Installieren“. Er öffnet im selben Kasten eine
eigene Ansicht:

- Titel „Mit Google Family Link“, darunter: „Auf Android läuft die App in Chrome. Ist Chrome
  gesperrt, startet auch das Spiel nicht.“
- Drei nummerierte Schritte: „In Family Link bei Ihrem Kind Chrome erlauben.“ · „Unter „Google
  Chrome und Web“ „Nur genehmigte Websites erlauben“ wählen.“ · „games.fehntjer-woelfe.de als
  genehmigte Website hinzufügen.“
- Klein: „Andere Seiten bleiben gesperrt. Geht danach ein Teil des Spiels nicht, statt der Adresse
  nur fehntjer-woelfe eintragen.“
- Ein Bild wie die übrigen Ansichten des Kastens: ein Handy mit drei Wahlmöglichkeiten, die dritte
  gewählt, darunter das Symbol des Spiels mit Haken, daneben der Wolf. Keine Zeichen von Google oder
  Chrome.
- Nur „Zurück“; es führt wie Esc zurück zur Frage, die Wahl steht dann auf „Family Link“.
  Pfeiltasten, Enter und Controller wie im übrigen Kasten.

Regeln:

- **Nur auf Android** (`androidErkannt` in `src/logik/app.ts`): „Android“ in der Kennung oder in
  den Marken-Angaben des Browsers, oder Linux auf ARM mit Touchschirm. Das Letzte fängt Tablets ab,
  auf denen Chrome von sich aus die Desktop-Ansicht zeigt und sich als Linux-Rechner meldet. Ein
  Linux-Rechner mit x86 und ein Chromebook zählen nicht.
- **Nur unter „Für Erwachsene“**, nicht im Angebot, das nach dem ersten Level von selbst kommt: Das
  hält das Gerät meist das Kind.
- **Nicht neben dem Tipp „anderer Browser“** (ADR 0084): Ein Gerät, dessen Browser eine WebView ist
  (etwa LineageOS), hat kein Family Link.
- **Die Elternseite der Ersteinrichtung (0092) bleibt, wie sie ist.** Ihr Punkt „Als App“ öffnet
  denselben Kasten und damit auf Android denselben Knopf. Eine eigene Zeile dort hätte die Seite
  mit vier Zeilen auf dem Handy quer überladen.
- **Kein Verweis auf `docs/family-link.md`** im Spiel: Die Anleitung liegt im Repository, nicht auf
  der Seite des Spiels. Der Hinweis im Spiel enthält das Nötige selbst.
- Die Domain steht so, wie Family Link sie erwartet: ohne Endung, „fehntjer-woelfe“ (Google-Hilfe:
  „eine Domain (z. B. google)“).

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

- Eltern bekommen eine Antwort, die heute funktioniert und nichts kostet, im Spiel selbst und offline.
- Der Hilfetext hängt an den Bezeichnungen in Family Link. Ändert Google sie, sind Anleitung und
  Hinweis im Spiel (`FAMILY_LINK` in `src/spiel/app-dialog.ts`) nachzuziehen.
- Offen bis zur Probe am Gerät: ob Hintergrundanfragen an die Online-Dienste ohne eigene Freigabe
  durchgehen und ob Family Link die Installation der App eigens genehmigen lässt.
- Wird C später nötig, beginnt es mit der Datenschutzerklärung (0070), nicht mit der Hülle.

## Nachtrag 2027-01-02: Datenschutzerklärung ausgeliefert

Die Vorbedingung aus Punkt 5 und den Konsequenzen ist erfüllt: Die Datenschutzerklärung ist geprüft
und wird ausgeliefert (0070, Nachtrag vom 2027-01-02). An der Entscheidung ändert das nichts. C, die
WebView-Hülle, kommt weiter nur, wenn Rückmeldungen zeigen, dass A nicht reicht, und dann mit eigenem
ADR. Die übrigen Anforderungen von Google Play (Angaben zur Datensicherheit, Alterseinstufung,
Families-Richtlinie) bleiben davon unberührt.
