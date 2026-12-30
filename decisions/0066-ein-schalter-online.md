# 0066 — Ein Schalter „Online“ statt drei, der Fanshop geht mit Online auf, Kinder werden an Erwachsene verwiesen

- **Status:** Angenommen; „mit Online aus geht nichts ins Internet“ gilt seit [0088](0088-fehlerberichte.md) für alles außer Fehlerberichten, die einen eigenen Schalter haben
- **Datum:** 2026-12-28
- **Ändert:** Punkt 1 von [0065](0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md) (je eine
  Zeile für „Weiterspielen“ und „Online“), die Schalter aus
  [0052](0052-weiterspielen-auf-anderen-geraeten.md) („Weiterspielen“),
  [0058](0058-online-koop-eingabe-gleichlauf.md) („Online“ nur für zu zweit) und
  [0060](0060-weltweite-bestenliste.md) Punkt 8 („Bestenliste“, schaltet „Weiterspielen“ mit ein),
  den Fanshop aus [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md) (immer offen)
- **Hält fest an:** der Rechenaufgabe aus [0045](0045-hauptmenue-vor-der-levelauswahl.md) Punkt 6,
  „zuerst aus“ aus 0052, 0058, 0060 und [0064](0064-online-funktionen-als-poc-im-betrieb.md),
  den Bauvariablen `VITE_ABGLEICH_DIENST`, `VITE_TREFF_DIENST`, `VITE_BESTENLISTE`,
  [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst)
- **Betrifft:** `src/logik/einstellungen.ts`, `src/spiel/online.ts`, `src/spiel/szene-menue.ts`
  (Seiten `erwachsene`, `onlineschalter`, `fanshopzu`, `schonda`, Fanshop-Kachel),
  `src/spiel/szene-bestenliste.ts`, `src/spiel/abgleich-ablage.ts`, `src/spiel/lauf-ablage.ts`,
  `werkzeug/menue-pruefen.mjs`, `fanshop-laden-pruefen.mjs`, `profile-pruefen.mjs`,
  `weiterspielen-pruefen.mjs`, `bestenliste-spiel-pruefen.mjs`

## Kontext

Hinter „Für Erwachsene“ standen drei Schalter, jeder mit eigener Seite und eigenem Text:
„Weiterspielen“ (0052), „Online“ für zu zweit an zwei Geräten (0058) und „Bestenliste“ (0060), die
„Weiterspielen“ mit einschaltete. Wer das Spiel für sein Kind einrichtet, musste drei Dinge
verstehen und drei Entscheidungen treffen, die am Ende dasselbe bedeuten: Das Spiel geht ins
Internet. Die Texte nannten Adressen wie `wss://…` und Wörter wie „Dienst“, „Treff“ und „Abgleich“,
die Eltern ohne Technikbezug nichts sagen.

Ein Testspieler fand auf einer dieser Seiten den roten Rahmen der Auswahl auf „An“ und die rote
Füllung auf „Aus“. Was galt, war nicht zu erkennen; ein Enter schaltete versehentlich ein. In der
Bestenliste stand „Die Bestenliste ist aus.“, ein Kind las das als „kaputt“.

Der Betreiber hat am 28.12.2026 entschieden: Alles geht offline, online ist es besser und schöner,
und man kann sich austauschen. Dafür soll es einen Schalter geben, der Fanshop soll an Online hängen,
und das Spiel soll an passenden Stellen ehrlich zeigen, was Online bringt.

## Entscheidung

1. **Ein Schalter „Online“** unter Zahnrad → „Für Erwachsene“ → Rechenaufgabe (0065). Er schaltet
   alles an, was der Bau kennt: Weiterspielen auf anderen Geräten (mit `VITE_ABGLEICH_DIENST`),
   Online zu zweit (mit `VITE_TREFF_DIENST`), die Bestenliste (zusätzlich mit
   `VITE_BESTENLISTE=an`), und er öffnet den Fanshop. Kennt der Bau nichts davon, gibt es den
   Schalter nicht. Zuerst steht er auf **Aus**. „Profile“ bleibt als eigene Zeile unter „Für
   Erwachsene“, die Spielerkarte unter „Profile“.

2. **Die Seite des Schalters** erklärt in einfachen Sätzen, je mit einem Bild, nur was der Bau
   kennt: weiterspielen mit Name, Farbe, Pokalen und Fanshop auf dem Server des Spiels; zu zweit
   nur über einen Code aus drei Bildern, kein Chat; die Bestenliste mit allen Kindern, die das
   Spiel spielen, Läufe als Tastendrücke; der Fanshop geht auf. Darunter, dass der Name
   ausgewürfelt ist und das Spiel mit Online aus nichts ins Internet schickt. Wird die
   Datenschutzerklärung ausgeliefert (0070), führt ein Knopf „Datenschutz“ zu ihr. Keine Adressen, keine
   Wörter „Dienst“, „Treff“, „Abgleich“, nichts in Klammern. Das gilt auch für die übrigen Texte,
   die Eltern oder Kinder lesen (Löschen, Spielerkarte, „Ich spiele schon“, Online zu zweit).

3. **Was gilt, ist eindeutig:** links als Satz („Online ist aus.“ oder „Online ist an.“), der
   geltende Knopf rot gefüllt mit Haken („✓ Aus“), und beim Öffnen steht die Wahl auf genau diesem
   Knopf. Enter ändert dann nichts.

4. **Migration:** Online ist an, wenn vorher irgendeiner der drei Schalter an war. Gespeichert
   bleibt es im gemeinsamen Schlüssel `fehntjer-woelfe:einstellungen`, Version 1, Feld `online`.
   Die alten Felder `abgleich` und `bestenliste` werden weiter geschrieben, immer gleich `online`.

5. **Der Fanshop geht mit Online auf.** Ist Online aus, trägt die Kachel ein Schloss über dem
   blassen Bild. Antippen zeigt dem Kind Bild und Satz „Der Fanshop geht mit Online auf. Frag einen
   Erwachsenen.“, mit „Zurück“ vorgewählt und „Für Erwachsene“ daneben; in den Laden geht es nicht.
   Punkte sammelt das Kind weiter, und was sein Wolf trägt, behält er, auch im Level. Offen zeigt
   die Kachel den Punktestand (Pokal und Zahl, eine kleine Stelle, die ein einheitliches
   Punkte-Bild später ersetzt). **In einem Bau ohne Online ist der Fanshop offen**, denn dort könnte
   ihn niemand aufschließen.

6. **Hinweise auf Online**, ehrlich und ohne Druck, nie blockierend, nie „schalte selbst ein“,
   immer „frag einen Erwachsenen“:
   - die Fanshop-Kachel mit Schloss und ihre Seite (Punkt 5);
   - die Bestenliste: „Die Bestenliste kommt mit Online.“, darunter, wer dort steht;
   - „Ich spiele schon“: Weiterspielen auf einem anderen Gerät geht mit Online;
   - von sich aus einmal je Sitzung eine Zeile unter „Wer spielt?“ (nur im Bau mit Weiterspielen).

   Die drei Seiten, die ein Kind selbst antippt, antworten jedes Mal; das ist die Antwort auf den
   Tipp. Was das Spiel von sich aus zeigt, kommt höchstens einmal je Sitzung und Stelle
   (`hinweisEinmal` in `spiel/online.ts`). Am Levelende steht hier nichts.

7. Von jeder dieser Seiten führt „Für Erwachsene“ über die Rechenaufgabe zum Schalter. Nach „An“
   geht es gleich dorthin weiter, wohin das Kind wollte (Fanshop, Liste, Kurzcode, gescannte
   Karte); „Zurück“ und eine falsche Antwort führen auf die Seite zurück. Von „Für Erwachsene“ aus
   bleibt die Schalterseite nach „An“ stehen und zeigt, was jetzt gilt.

## Begründung

- **Eine Entscheidung statt drei.** Für Eltern ist die Frage „darf das Spiel ins Internet?“; ob
  dabei ein Spielstand, ein Lauf oder Tasten an einen Partner gehen, ist Technik. Die Seite sagt
  es trotzdem, damit niemand blind zustimmt.
- **Migration „irgendeiner an“.** Nur so behält jeder, der eine Funktion eingeschaltet hatte, sie
  auch. Das schaltet für manche mehr ein, als sie gewählt hatten: Wer nur „Weiterspielen“ an hatte,
  hat jetzt auch die Bestenliste und Online zu zweit. Das wird in Kauf genommen, weil der PoC erst
  seit drei Tagen läuft, alle Schalter zuerst aus standen und der Name in der Bestenliste derselbe
  ausgewürfelte ist, der beim Weiterspielen ohnehin auf dem Server liegt. Die Alternative „nur wenn
  alle drei an waren“ hätte Kindern stillschweigend das Weiterspielen abgeschaltet.
- **Die alten Felder mitschreiben.** Eine ältere Fassung, auf die nach 0062 zurückgesetzt wird,
  liest dann denselben Stand, statt Online zu vergessen oder halb einzuschalten. Und ein altes
  `abgleich: true` kann ein späteres Ausschalten nicht wieder umwerfen, weil es nach dem ersten
  Schreiben immer gleich `online` ist. Die Version bleibt 1: Eine Version 2 würde eine ältere
  Fassung alle Einstellungen verwerfen lassen, auch Landschaft und Touch.
- **Fanshop an Online.** Der Fanshop ist der Teil, den Kinder am meisten wollen. Mit ihm hat Online
  einen Grund, den ein Kind versteht, ohne dass ein Kind selbst etwas einschalten kann. Gesammelt
  wird weiter, damit offline nichts verloren geht.
- **Fokus auf dem geltenden Wert** beseitigt den Widerspruch zwischen Rahmen und Füllung beim
  Öffnen; Satz und Haken sagen es auch dann, wenn die Wahl weiterwandert.

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| Drei Schalter behalten und nur die Texte verbessern | Drei Entscheidungen bleiben; der Unterschied zwischen ihnen ist für Eltern Technik |
| Ein Hauptschalter mit drei Unterschaltern | Wieder drei Entscheidungen, dazu eine Abhängigkeit, die man erklären muss |
| Migration nur, wenn alle drei an waren | Nimmt Kindern still eine Funktion, die ein Erwachsener eingeschaltet hatte |
| Migration auf Aus und einmal fragen | Fragen kann nur ein Erwachsener, und der sitzt nicht unbedingt daneben, wenn das Spiel startet |
| Einstellungen auf Version 2 | Eine ältere Fassung läse dann gar keine Einstellungen mehr (0062: Zurücksetzen ist ein Betriebsweg) |
| Fanshop auch im Bau ohne Online zu | Ein Schloss, das niemand öffnen kann |
| Hinweis auch am Levelende | Dort entsteht eine eigene Auswertung; ein Hinweis gehört nicht mitten in den Erfolg |
| Kinder direkt zum Schalter führen, ohne Rechenaufgabe | Der Schalter bleibt eine Entscheidung der Eltern |

## Datenschutz

Bisher wartete Online hinter drei Schaltern, und das Spiel sprach davon nur hinter der
Elternschranke. Jetzt zeigt es Kindern an drei Stellen, dass es etwas mit Online gibt, und
schickt sie zu einem Erwachsenen. Mehr Kinder werden so ihre Eltern fragen, und mehr Eltern werden
einschalten. Damit wird dringender, was 0064 als Bedingung für das Ende des PoC festhält:

- eine **Datenschutzerklärung**, die Eltern vor dem Einschalten lesen können, verlinkt von der
  Schalterseite;
- eine **Einwilligung der Eltern**, die mehr ist als eine Rechenaufgabe: Die Aufgabe hält Kinder
  fern, sie dokumentiert keine Zustimmung;
- die **Rechtsgrundlage** für Spielstände, Läufe und die öffentliche Bestenliste.

Die Datenschutzerklärung ist eine eigene Seite ([0070](0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md)).
Sobald der Bau sie ausliefert, steht auf der Schalterseite neben „Zurück“ ein Knopf
„Datenschutz“, der sie in einem eigenen Fenster öffnet; vorher gibt es den Knopf nicht. Bis dahin
sagt die Schalterseite in einfachen Worten, was ins Internet geht; sie ersetzt die Erklärung nicht.

## Konsequenzen

- Eltern treffen eine Entscheidung und lesen dafür eine Seite. Die Texte nennen keine Adressen
  mehr; wer die Adressen sucht, findet sie in 0064.
- Wer nur einen der früheren Schalter an hatte, hat jetzt alles an, was der Bau kennt (siehe
  Begründung).
- Ohne Online ist der Fanshop im ausgelieferten Spiel zu. Kinder, die ihn bisher nutzten, sehen das
  Schloss, bis ein Erwachsener einschaltet; ihr Wolf behält, was er trägt.
- Die Prüfungen laufen in beiden Bauten: ohne Dienste wie in der CI (kein Schalter, Fanshop offen,
  Punktestand auf der Kachel) und mit allen Diensten (Schloss, Erklärung, Schalter, Weiterspielen,
  Bestenliste).
- Offen: dieselbe Regel „Wahl auf dem geltenden Wert“ für die übrigen An/Aus-Reihen unter dem
  Zahnrad (Landschaft, Touch, Bildcode); das einheitliche Punkte-Bild für die Fanshop-Kachel.
