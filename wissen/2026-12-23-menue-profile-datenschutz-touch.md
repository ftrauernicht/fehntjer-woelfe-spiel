# Menü, Profile, Datenschutz und Touch für ein Kinderspiel

Recherchiert am 23.12.2026 ([Plan](../plaene/2026-12-23-menue-profile-koop-shop-touch.md)). Hier stehen
nur Fakten mit Quelle. **Das ist keine Rechtsberatung.** Die offenen Rechtsfragen stehen am Ende.

## Menü und Elternschranke

- **Toca Boca** kommt fast ohne Text aus, damit auch Kinder spielen können, die noch nicht lesen.
  - https://gamesbeat.com/how-toca-boca-got-100m-mobile-downloads-by-putting-kids-first/
- **Apple, Elternschranke (Parental Gate):**
  - Eine Aufgabe auf Erwachsenenniveau, etwa Rechnen, steht vor Käufen und vor Links nach außen.
  - In der Kids-Kategorie sind Links nach außen und Kaufangebote nur hinter so einer Schranke erlaubt.
  - https://developer.apple.com/app-store/parental-gates/
  - https://developer.apple.com/app-store/review/guidelines/
- **Nintendo Switch:** Die Elterneinstellungen sind mit einer PIN gesperrt.
  - https://www.nintendo.com/us/switch/parental-controls/

## Profile ohne Passwort

- **Code.org:**
  - Kinder von 4 bis 8 melden sich mit einem Bildpasswort an, Kinder von 9 bis 12 mit einem geheimen Wort.
  - Vorher gibt es einen Klassencode.
  - https://support.code.org/hc/en-us/articles/22047054952973
- **LEGO Life:**
  - Kinder wählen nur aus erzeugten Namen aus drei Wörtern, etwa „DukeCharmingShrimp“.
  - Statt eines Fotos gibt es einen Avatar.
  - https://www.lego.com/life/digital-safety
- **Nintendo-Freundescodes:**
  - 12 Ziffern, an das Konto gebunden.
  - Sie lassen sich neu ausstellen, danach 30 Tage lang nicht erneut.
  - https://en-americas-support.nintendo.com/app/answers/detail/a_id/22438/~/how-to-view-or-change-your-friend-code
- **ANTON (Lern-App):**
  - Lehrkräfte erzeugen Login-Codes.
  - 2021 gab es eine Lücke, über die Klarnamen ohne Passwort abrufbar waren.
  - https://www.t-online.de/digital/internet/id_89626460/lern-app-anton-sicherheitsluecke-geschlossen-.html

## Datenschutz und Jugendschutz

- **Art. 8 DSGVO:** Beruht die Verarbeitung auf Einwilligung, gilt in Deutschland die Grenze 16 Jahre. Darunter müssen die Eltern zustimmen.
  - https://www.e-recht24.de/dsgvo/12862-dsgvo-art8.html
- **Pseudonyme** wie Benutzername, Freundescode und Punktestand bleiben für den Betreiber personenbezogen, wenn er sie zuordnen kann.
  - EuGH C-413/23 P, 2025: https://eur-lex.europa.eu/eli/C/2025/5551/oj/eng
- **§ 25 TDDDG** erfasst jede Speicherung auf dem Endgerät, also auch localStorage.
  - Ohne Einwilligung geht es nur, wenn die Speicherung für den gewünschten Dienst unbedingt erforderlich ist.
  - https://www.gesetze-im-internet.de/ttdsg/__25.html
- **Schulen:** Verarbeitet jemand außerhalb der Schule Daten in ihrem Auftrag, braucht es einen Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO). Die Einzelheiten regelt jedes Bundesland.
  - https://www.km.bayern.de/recht/datenschutz-an-schulen
- **§ 24a JuSchG**
  - verweist auf Art. 28 DSA.
  - Als sichere Voreinstellung nennt er unter anderem Kommunikation nur mit einem selbst gewählten Kreis und pseudonyme Nutzung.
  - https://www.gesetze-im-internet.de/juschg/__24a.html
- **UWG Anhang Nr. 28** verbietet in Werbung die unmittelbare Aufforderung an Kinder, etwas zu kaufen oder die Eltern dazu zu bringen.
  - Im Fall „Runes of Magic“ genügte dem BGH der Satz „Schnapp Dir …“ mit einem Link (I ZR 34/12).
  - https://www.gesetze-im-internet.de/uwg_2004/anhang.html
  - https://www.vzbv.de/urteile/runes-magic-unzulaessige-kaufaufforderung-kinder
- **Buy Me a Coffee** verlangt laut einer Drittquelle ein Mindestalter von 18. **Nicht geprüft**, die offizielle Seite war nicht abrufbar.
  - https://www.lilachbullock.com/buy-me-a-coffee-fees/
- **Fanshop und Spielwährungen:**
  - Die EU-Verbraucherschutzbehörden (CPC) haben im März 2025 Grundsätze für Spielwährungen beschlossen: keine verschleierten Preise, kein Zeitdruck, keine direkte Kaufaufforderung an Kinder.
  - https://commission.europa.eu/topics/consumers/consumer-rights-and-complaints/enforcement-consumer-protection/coordinated-actions/social-media-online-games-and-search-engines_de
- **Britischer Children's Code, Standard 13:**
  - Keine Anstupser (Nudges) zu schlechteren Entscheidungen.
  - Gilt nicht in Deutschland, ist aber ein brauchbarer Maßstab.
  - https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/

## Touch

- **Mindestgrößen für Bedienflächen:**
  - Apple: 44 × 44 pt. https://developer.apple.com/design/tips
  - Material Design: 48 × 48 dp.
  - WCAG: 24 px auf Stufe AA, 44 px auf Stufe AAA.
- **Knöpfe statt Joystick:** Für Plattformer funktionieren getrennte Richtungsknöpfe besser als ein Stick.
  - https://gamedeveloper.com/design/mikey-shorts-a-case-study-of-optimizing-controls-for-mobile-platformers
  - https://www.yorku.ca/mack/hcii2022a.html
- **`touch-action: none`** schaltet Scrollen und Zoomen durch den Browser ab. Ohne diese Angabe bricht der Browser laufende Pointer-Ereignisse ab.
  - https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action
- **iOS-Zoom:** Safari ignoriert seit iOS 10 `user-scalable=no`.
  - https://webkit.org/?p=7367
- **Vollbild:** Die Fullscreen API geht auf dem iPad (ab Safari 16.4), auf dem iPhone nur für Videos.
  - https://caniuse.com/mdn-api_element_requestfullscreen
- **Phaser:** Standardmäßig ist nur ein Touch-Zeiger aktiv; mit `input.activePointers` gehen bis zu 10.
  - https://docs.phaser.io/api-documentation/class/input-inputmanager
- **Touch-Gerät erkennen:** `@media (any-pointer: coarse)`. Ein Gerät kann gleichzeitig `fine` und `coarse` sein, etwa ein Notebook mit Touchscreen.
  - https://developer.mozilla.org/docs/Web/CSS/@media/any-pointer

## Offene Rechtsfragen: Anwältin oder Anwalt fragen, nicht raten

1. Ist ein Spendenknopf oder „Buy Me a Coffee“ in einem Kinderspiel „Werbung“ im Sinne von UWG Anhang Nr. 28?
2. Auf welcher Rechtsgrundlage läuft ein Backend für Kinder unter 16: Einwilligung der Eltern oder berechtigtes Interesse?
3. Ist eine Freundesliste mit Punktevergleich eine „Online-Plattform“ nach DSA und damit von § 24a JuSchG erfasst?
4. Wer ist im Schulbetrieb Verantwortlicher, wer Auftragsverarbeiter?
5. Was muss ins Impressum (§ 5 DDG)?
