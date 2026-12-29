# 0086 — Zu zweit trägt jeder Wolf seinen Look; ein Lauf zu zweit steht unter beiden Namen

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/logik/look-teilen.ts` (neu), `src/logik/fern-protokoll.ts` (Fassung 3, `look` im
  `hallo`), `src/logik/fern-sitzung.ts`, `src/logik/bestenliste.ts` (`paarName`, `GAST_NAME`),
  `src/spiel/szene-probe.ts` (eine Textur je Wolf, am Tor beide Profile), `src/spiel/fern-spiel.ts`,
  `src/spiel/fanshop-ablage.ts`, `src/spiel/lauf-ablage.ts` (Platz beim Einreichen),
  `src/spiel/szene-bestenliste.ts`, `src/spiel/spielstand.ts`, `server/bestenliste.mjs`,
  `server/datenbank.mjs` (Umstellung 4), `src/datenschutz.html`, `werkzeug/zuzweit-pruefen.mjs`,
  `werkzeug/fern-pruefen.mjs`, `werkzeug/fern-logik-pruefen.mjs`, `werkzeug/bestenliste-einheit.mjs`,
  `werkzeug/bestenliste-pruefen.mjs`, `werkzeug/bestenliste-spiel-pruefen.mjs`,
  `werkzeug/bestenliste-fern-pruefen.mjs`
- **Ändert:** aus [0076](0076-raum-bleibt-und-zustimmung-zu-zweit.md) Punkt 1 („Profilfarben oder
  Looks werden nicht geschickt“) und die verworfene Alternative „Look über die Leitung“; aus
  [0058](0058-online-koop-eingabe-gleichlauf.md) „Beide Wölfe tragen online den ausgelieferten Look“;
  aus [0083](0083-zu-zweit-oeffnet-level-und-profil-fuer-spieler-2.md) Punkt 7 und beide offenen
  Punkte; aus [0060](0060-weltweite-bestenliste.md) Punkt 6 („ein Profil steht je Liste einmal“) für
  die Liste zu zweit und Punkt 10 („wem der Lauf gehört“)
- **Hält fest an:** dem Gleichlauf und seinen Prüfsummen (0058), Namen nur aus den Wortlisten (0047,
  0060), Eintragen nur nach dem Nachspielen (0060), der vorläufigen Liste (0080), der Farbe je Platz
  (0049, 0076)

## Kontext

Seit 0083 wählt Spieler 2 am selben Gerät sein Profil und bekommt seine Punkte. Zwei Dinge blieben
offen und wurden vom Betreiber am 29.12. entschieden:

- **„Spieler 2 immer im eigenen Look.“** Bisher trug nur Spieler 1 den Look aus dem Fanshop. Spieler 2
  am selben Gerät und beide Wölfe online liefen im ausgelieferten Wolf. Wer sich im Fanshop etwas
  gekauft hat, sah es zu zweit nicht.
- **„Lauf zu zweit in der Bestenliste unter beiden Namen.“** Lokal reichte nur Spieler 1 ein. Online
  reichte jedes Gerät denselben Lauf für sein Profil ein. Das gab zwei Einträge für einen Lauf, und
  keiner zeigte, dass zwei gespielt haben.

## Entscheidung

### Der Look

1. **Jeder Wolf in seinem Look.** Am selben Gerät trägt Spieler 2 den Look seines Profils, wenn er
   eins gewählt hat. Online zeigt jedes Gerät beide Wölfe im jeweils eigenen Look. Spieler 2 ohne
   Profil trägt den ausgelieferten Wolf wie bisher.
2. **Ohne Profil bleibt die Unterscheidung, die es schon gibt:** das schwarze Schild „Spieler 2“, der
   schwarze Ring seiner Blase und der schwarze Strich unter seiner Kartenreihe. Spieler 1 hat das alles
   in Rot. Haben beide denselben Look, gilt dasselbe.
3. **Eine Textur je Wolf.** Die Levelszene baut für jeden Look eine umgefärbte Textur
   (`lookTextur`, [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md)), mit denselben Bildnamen und
   Größen wie der Atlas, und legt die Animationen je Textur an. Gleiche Looks teilen sich eine Textur.
   Das Feld `texturen` der Szene ist im Spielstand als reine Anzeige eingeordnet.
4. **Online reist der Look als Artikelnamen.** Das `hallo` (Fassung 3) trägt `look`: die Kennungen
   der getragenen Artikel, die nicht zur Grundausstattung gehören, etwa `["trikot-blau", "kappe"]`.
   Höchstens 12, je Kennung `[a-z0-9-]{1,40}`, keine doppelt. Eine ungültige Liste macht das ganze
   `hallo` ungültig. Bilder gehen nicht über die Leitung. Das empfangende Gerät baut den Look aus
   seinem eigenen Katalog nach (`lookAusKennungen`). Was es nicht kennt, lässt es weg, ebenso einen
   zweiten Artikel für denselben Platz.
5. **Der Look rechnet nicht mit.** Er steht weder im Spielstand noch in den Prüfsummen, und der
   Gleichlauf kennt ihn nicht. Zwei Geräte mit verschiedenen Looks laufen bitgleich.
6. **Im Raum und in der Verbindungsanzeige** stehen weiter die ausgelieferten Wölfe.

### Die Bestenliste zu zweit

7. **Jedes Profil reicht selbst ein.** Ein Lauf zu zweit wird für jedes beteiligte Profil eingereicht,
   mit dessen Kennung und Geheimnis, dazu `spielerNr` (1 oder 2). Am selben Gerät reicht das Gerät für
   beide Profile ein, online jedes Gerät für sein eigenes. Spielt Spieler 2 ohne Profil, reicht Spieler 1
   mit `gast: true` ein.
8. **Ein Eintrag je Lauf.** Zeilen mit derselben Laufkennung sind ein Eintrag. Der Name lautet
   „Name 1 & Name 2“, in der Reihenfolge der Plätze, mit Gast „Name & Gast“. Hat erst einer
   eingereicht, steht der Eintrag unter seinem Namen, bis der andere nachkommt.
9. **Ein Eintrag je Paar.** Das Paar sind die beteiligten Profile (sortiert, mit Gast als eigenes
   Paar). Je Paar steht der beste Lauf in der Liste. Ein schlechterer Lauf desselben Paars wird nach
   dem Eintragen „überholt“. Mit einem anderen Partner steht ein Profil ein weiteres Mal in der Liste.
10. **Eigener Eintrag für beide.** Für jedes beteiligte Profil ist der Eintrag „eigen“: hervorgehoben,
    und unten steht „Dein Platz“. Der Status des eigenen Laufs gilt für den Eintrag des Paars.
11. **Grenzen beim Dienst (400):** höchstens zwei Profile je Lauf, jeder Platz einmal, mit Gast nur
    ein Profil, `spielerNr` nur 1 oder 2, `gast` nur `true`. Bei einem Lauf allein beachtet der Dienst
    beides nicht.
12. **Einmal nachgespielt.** Das Urteil des Prüf-Arbeiters gilt für alle wartenden Zeilen desselben
    Laufs. Reicht der zweite erst nach dem Urteil ein, übernimmt seine Zeile es gleich.
13. **Profil gelöscht:** Seine Zeilen gehen mit (wie bisher). Der Eintrag bleibt unter dem anderen
    Profil stehen.
14. **Datenbank:** Umstellung 4 fügt `spieler_nr` (leer erlaubt) und `gast` (Vorgabe `false`) hinzu,
    dazu einen Index auf `kennung`. Vorhandene Zeilen bleiben, wie sie sind. Alte Läufe online zu zweit,
    die beide Geräte schon eingereicht haben, haben dieselbe Kennung und werden so von selbst zu einem
    Eintrag mit beiden Namen. Ohne Platz ordnet der Dienst nach der Einreichung.

## Begründung

- **Warum jedes Profil selbst einreicht.** Der Dienst kennt ein Profil nur über sein Geheimnis. Würde
  einer für beide einreichen, bräuchte er das Geheimnis des anderen, oder der Dienst müsste fremde
  Namen auf Zuruf annehmen. Online soll der Gastgeber das Geheimnis des Gasts nie bekommen. So steht ein
  Name nur auf einem Lauf, wenn dieses Profil genau diese Tasten selbst eingereicht hat. Niemand kann
  ein fremdes Kind in seinen Lauf schreiben. Am selben Gerät liegen beide Geheimnisse ohnehin auf dem
  Gerät (0083 Punkt 6). Online reichte schon bisher jedes Gerät für sein Profil ein (0060 Punkt 10).
  Neu ist nur, dass beide Zeilen zu einem Eintrag werden.
- **Warum ein Eintrag je Paar.** Zwei Zeilen für einen Lauf schoben andere aus den ersten zehn. Ein
  Eintrag je Profil passt zu zweit nicht, denn dasselbe Kind spielt mal mit der Schwester, mal mit
  einem Freund. Jedes Paar hat seinen eigenen Platz, und ein Kind sieht jede Runde, die es zu zweit
  gut gespielt hat.
- **Warum „Gast“.** Spieler 2 ohne Profil hat keinen Namen aus den Wortlisten. Nur den Namen von
  Spieler 1 zu zeigen sähe in der Liste zu zweit aus, als hätte er allein gespielt. „Gast“ sagt, dass
  zwei gespielt haben, und verrät nichts über den Mitspieler.
- **Warum Artikelnamen statt Bilder.** Wenige Bytes statt eines Bildes. Das andere Gerät färbt
  ohnehin selbst um, und die Datenschutzseite kann in einem Satz sagen, was übertragen wird. Ein Bau
  mit anderem Katalog bricht nichts: Unbekanntes fällt weg.
- **Warum Fassung 3.** Das `hallo` hat ein neues Feld. Beide Geräte müssen ohnehin denselben Bau haben,
  aber der Treff weist eine andere Fassung schon beim Öffnen ab, mit einer klaren Meldung.

## Verworfene Alternativen

- **Spieler 1 reicht für beide ein.** Siehe oben: Dafür bräuchte er das fremde Geheimnis, oder fremde
  Namen ließen sich anhängen.
- **Ein Eintrag je Profil, wie allein.** Derselbe Lauf stünde zweimal da, und ein Kind könnte nur mit
  einem Partner in der Liste stehen.
- **Ohne Profil nur der Name von Spieler 1.** Sähe aus wie allein gespielt (siehe Begründung).
- **Der fertige Look als Bild über die Leitung.** Viel mehr Daten, und ein Bild ließe sich nicht so
  einfach prüfen wie eine Liste bekannter Namen.
- **Den Look in den Spielstand nehmen.** Er ändert nichts an der Welt. Er gehört nicht in die
  Prüfsummen, sonst liefen zwei Geräte mit verschiedenen Looks auseinander.

## Konsequenzen

- **Speicher:** Zu zweit liegt eine zweite umgefärbte Textur im Speicher, etwa 29 MB (4025 × 1888
  Bildpunkte). Haben beide denselben Look, bleibt es bei einer.
- **Ältere Bauten** können online nicht mit diesem zusammen spielen. Das war wegen der Baukennung schon
  so.
- **Auf dem Gerät** hebt jedes Profil je Level nur seinen besten Lauf zu zweit auf. Ein schlechterer
  Lauf mit einem anderen Partner wird darum nicht eingereicht, obwohl der Dienst ihn als eigenes Paar
  zeigen würde. Das bleibt offen (siehe unten).
- **Ein Eintrag unter einem Namen:** Ist das Profil von Spieler 2 am selben Gerät noch nicht beim
  Dienst angemeldet, wartet sein Lauf auf dem Gerät. Bis dahin steht der Eintrag nur unter Spieler 1.
- **Prüfungen:**
  - Look im `hallo`, `lookKennungen` und `lookAusKennungen`, Partner-Look in der Sitzung:
    `fern-logik-pruefen.mjs`.
  - Am selben Gerät zwei Texturen, im Bild nachgezählt (braunes Fell und blaues Trikot), ohne Profil
    der ausgelieferte Wolf: `zuzweit-pruefen.mjs`.
  - Online mit zwei Looks: Der Look kommt an, beide Geräte zeigen beide Wölfe gleich, und die Schleuse
    endet bitgleich wie die feste Folge: `fern-pruefen.mjs`.
  - `paarName`: `bestenliste-einheit.mjs`.
  - Paare beim Dienst (Einreichen, vorläufig, einmal nachgespielt, eigen für beide, Grenzen,
    „überholt“, zweiter Partner, Gast, Profil gelöscht, Aufräumen): `bestenliste-pruefen.mjs`
    Abschnitt 10. Der Lauf online zu zweit wird dort in Abschnitt 2 ein Eintrag mit beiden Namen.
  - Die Liste zu zweit im Spiel: `bestenliste-spiel-pruefen.mjs` Abschnitt 3c.
  - Der Platz beim Ablegen online: `bestenliste-fern-pruefen.mjs`.
- **Offen:**
  - Je Partner einen eigenen besten Lauf auf dem Gerät aufheben. Online kennt das Gerät nur den
    Spielnamen des Partners, nicht seine Profilkennung.
  - Ob der Raum und die Verbindungsanzeige online auch die Looks zeigen sollen.
