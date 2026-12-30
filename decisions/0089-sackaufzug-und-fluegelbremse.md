# 0089 — Sackaufzug und Flügelbremse: zwei Koop-Stellen für „In der Mühle“

- **Status:** Angenommen
- **Datum:** 2026-12-30
- **Setzt um:** Karte „In der Mühle“ der Ideenseite, freigegeben mit der Reihenfolge Wallhecken, Mühle, Moor; Plan [2026-12-30-muehle](../plaene/2026-12-30-muehle.md)
- **Baut auf:** [0053](0053-koop-stellen-und-leveltyp.md) (Koop-Stellen, Koop-Level, Nachweis zu zweit), [0050](0050-gleich-rechnen-korrekt-gerundet.md) (deterministische Spiellogik)
- **Betrifft:** `src/logik/koop-stellen.ts`, `src/logik/schraegen.ts`, `src/logik/auflage.ts`, `src/logik/level-koop-probe.ts`, `src/logik/level-muehle.ts`, `src/logik/level-liste.ts`, `src/spiel/koop-stellen.ts`, `src/spiel/koop-bauten.ts`, `src/spiel/muehle-bild.ts`, `src/spiel/szene-probe.ts`, `werkzeug/koop-stellen-pruefen.mjs`, `werkzeug/koop-buehne-pruefen.mjs`, `werkzeug/level-pruefen.mjs`

## Kontext

Das zweite neue Koop-Level spielt an der Galerieholländer-Mühle in Ostgroßefehn
([wissen/2026-12-30-muehle-ostgrossefehn.md](../wissen/2026-12-30-muehle-ostgrossefehn.md)).
Die Ideenseite verlangt zwei Dinge, die es noch nicht gibt: einen **Sackaufzug** („geht einer
runter, kommt der andere hoch“) und draußen eine **Flügelbremse** („einer hält die Bremse, der
andere fährt auf dem Flügel zur Galerie“). Mühlenflügel, die tragen, gibt es seit „An der Wieke“.
Für beide Stellen gelten die Regeln aus 0053: Nichts klemmt einen Wolf ein, keiner sitzt fest,
und wer allein ist, kommt zurück.

## Entscheidung

1. **Sackaufzug** (`AUFZUEGE`, Eintrag `{ a, b, oben, unten, schild? }`): zwei Körbe, je
   2 Kacheln breit, an einem Seil über zwei Rollen. In Ruhe hängt Korb A oben (Zeile `oben`),
   Korb B steht unten. Der Zustand ist eine Zahl `s` von 0 (Ruhe) bis 1 (A unten, B oben).
   - **Wer schwerer ist, sinkt:** Auf welchem Korb mehr Wölfe stehen, der fährt hinunter,
     3 Kacheln je Sekunde. Bei Gleichstand sinkt der Korb, den zuletzt einer betreten hat.
     Betreten beide im selben Schritt, sinkt der obere.
   - **Leer fährt er zurück:** Stehen beide Körbe 1 s leer, gehen sie mit 1,5 Kacheln je
     Sekunde in die Ruhelage. Wer allein in A steigt, fährt hinunter und kommt nach dem
     Aussteigen wieder an den Anfang. Keiner bleibt unten hängen.
   - **Kein Korb sinkt auf einen Wolf.** Steht unter einem sinkenden Korb einer, hält der Korb
     0,15 Kacheln über dessen Kopf an (`aufzugSchritt`, Eingang `frei`).
   - **Oben zwischen den Körben steht eine Wand mit Tür.** Der Riegel liegt auf der Seite von
     Korb B. Wer mit B ankommt, schiebt ihn im Vorbeigehen auf, und der andere steigt wieder die
     Treppe hinauf und kommt durch die Tür nach. Niemand muss den Korb ein zweites Mal fahren.
     Die Tür (`TUEREN`) ist eine Sperre wie die Pforte aus 0053, nur 3,6 statt 2,4 Kacheln hoch:
     Gleich dahinter liegt der Schacht von Korb B, über den man springt.
   - Wände (`WAENDE`) und Böden (`BOEDEN`) sind neue Bauteile für Koop-Level: Wände sind Mauern,
     Böden tragen nur von oben wie die Galerie.
2. **Flügelbremse** (`BREMSEN`, Eintrag `{ platte, muehle, ast }`): Die Mühle steht still,
   solange keiner auf der Platte steht. Steht einer darauf, dreht sie sich wie im Wind.
   - Geht er herunter, laufen die Flügel dreimal so schnell bis zur nächsten Ruhestellung nach
   (ein Viertel der Umdrehung, alle 4 s Mühlenzeit) und stehen dann wie ein „+“. So steht die
   Mühle nach dem Bremsen immer gleich, und in Ruhe trägt kein Flügel dort, wo man hinkommt.
   - Aufsteigen geht nur vom **Ast der Weide**, 4,75 Kacheln hoch: allein zu hoch, mit
     Räuberleiter sicher, oben Platz für einen. Der steigende Flügel holt den Wolf dort ab.
   - Wer zur Nabe läuft, kommt auf die **Galerie**. Ein Flügel trägt hier nur bis 5° über der
     Waagerechten (`traegtBis` je Mühle, sonst 42° wie an der Wieke). Steiler hinauf fährt keiner,
     sonst wäre der Abstand zum Plattensteher größer als das Bild hoch ist, und die Blase holte
     ihn mit hinauf.
   - Die Platte liegt mindestens 12 Kacheln vom Ast. Im Nachlauf läuft keiner allein hinüber.
   - Die Mühlenzeit jeder gebremsten Mühle steht im Koop-Stand. Die Szene gibt sie an
     `schraegen()` weiter (`zeiten`). Ohne Bremse rechnet jede Mühle wie bisher mit der Spieluhr;
     die Wieke bleibt Bild für Bild gleich.
3. **`level:pruefen` wacht über beide Stellen** (`koopRegeln`):
   - Der Aufzug hebt 5,9 bis 7 Kacheln, mehr als die Räuberleiter, und man sieht die Fahrt.
   - Oben zwischen den Körben ist Platz für Absatz, Wand und Tür. Über der Tür reicht die Wand
     so hoch, dass auch die Räuberleiter nicht hinüberkommt.
   - Der Riegel liegt bei Korb B, Korb A auf der Seite der Treppe.
   - Bei der Bremse ist die Mühle ohne Versatz da, die Platte steht an Land, der Ast hat die
     richtige Höhe. Die Galerie ist weder vom Boden noch vom Ast zu erreichen.
   - Kein Flügel kommt dem Boden so nah, dass man allein hinaufspringt. In Ruhe trägt keiner
     beim Ast.
   - Der steigende Flügel kommt am Ast vorbei, und oben liegt er über der Galerie.
   - Von der Platte bis hinter die Galerie und vom Schild bis hinter beide Körbe läuft kein Fuchs.
4. **Deterministisch nach 0050:** Beide Stellen rechnen in `src/logik` nur mit Grundrechenarten,
   `Math.min/max/abs` und den Winkeln aus `schraegen.ts`. Die Mühle von Ostgroßefehn ist selbst
   gezeichnet (`muehle-bild.ts`, nur Bild, keine Spiellogik). Der Koop-Stand trägt `aufzuege` und
   `bremsen` nur, wenn das Level welche hat; die Prüfsummen der Schleuse bleiben gleich.
5. **„In der Mühle“** (`level-muehle.ts`) steht in `KOOP_LEVEL` hinter „Im Wallheckenland“ und
   öffnet sich, wenn das Wallheckenland zusammen geschafft ist ([0091](0091-koop-level-in-einer-reihe.md)).
   Die feste Folge läuft in der CI im Browser wie die der anderen Koop-Level.

## Begründung

- **Gegengewicht statt Knopf:** Ein Korb, der mit dem Wolf sinkt, erklärt sich selbst. Das Schild
  zeigt den Rest: einer runter, einer rauf.
- **Tür statt zweiter Fahrt:** Sonst müsste der Obere wieder hinunterfahren, damit der Untere
  hinaufkommt. Dabei landete der Obere wieder unten. Mit der Tür kommen beide ans Ziel, und der
  Aufzug fährt leer zurück.
- **Ruhestellung „+“:** Eine Mühle, die irgendwo stehen bleibt, wäre mal begehbar und mal nicht.
  Mit fester Ruhestellung gilt in Ruhe immer dasselbe, und `level:pruefen` kann es nachrechnen.

## Erwogen und verworfen

- **Plattform an einem Seil mit Physik-Gewicht:** Arcade rechnet keine Seile. Ein eigenes
  Gewichtsmodell wäre schwerer deterministisch zu halten als die Zahl `s`.
- **Bremse als Hebel, den einer hält:** Eine Platte gibt es schon und kennt jedes Kind.
- **Flügel tragen bis 42° wie an der Wieke:** Dann führe der Reiter über die Galerie hinaus, und
  die Blase zöge den Plattensteher hinterher (am 30.12. so gemessen).

## Ausprobieren und prüfen

- `?level=koop-probe&spieler=2&buehnen`: Flügelbremse und Sackaufzug hinter den drei alten
  Stellen. `?level=muehle&spieler=2`: das Level.
- `node werkzeug/koop-stellen-pruefen.mjs`: Logik ohne Browser.
  - Sackaufzug: allein sinkt der Korb, wartet und fährt zurück. Wer allein unten in B steht,
    bleibt unten. Zu zweit kommt einer hinauf.
  - Stehen beide, steht der Aufzug. Wer zuletzt einsteigt, sinkt. Kein Korb sinkt auf einen Wolf.
  - Flügelbremse: Ohne Platte steht die Mühle, mit Platte dreht sie sich. Danach läuft sie genau
    in die Ruhestellung. Von der Platte zum Ast ist man länger unterwegs, als sie nachläuft.
  - Dazu die roten Fälle der Regeln.
- `node werkzeug/koop-buehne-pruefen.mjs`, Teile 6 und 7: im Browser mit echten Tasten.
  - Allein kein Ast, mit Platte dreht die Mühle, danach steht sie in Ruhestellung.
  - Räuberleiter auf den Ast, der Flügel holt, oben auf die Galerie, der Hebel öffnet die Tür.
  - Allein fährt der Korb hinunter und zurück. Zu zweit kommt einer hinauf.
  - Die Tür hält, bis der Riegel geschoben ist.
- `probe/muehle-zuzweit.json` (Regie `werkzeug/regie/muehle.mjs`): die feste Folge zu zweit mit
  allen drei Pokalen.

## Konsequenzen

- Zwei neue Stellen für künftige Koop-Level. Wände, Böden und Türen taugen auch für andere
  Gebäude.
- Die Galerie sieht man nur, wenn man mit dem Flügel hinauffährt. Das Silber dort ist ein
  Versteck, das man zu zweit findet.
- Offene Fragen an den Betreiber stehen im Plan: Platte als Bremse, die höher gezeichnete Mühle,
  das Innere als Schnitt rechts neben dem Turm, der Titel.
