# 0060 — Weltweite Bestenliste: eine Liste je Level und Kategorie, eingetragen wird nur, was der Dienst nachgespielt hat

- **Status:** Angenommen für den lokalen Bau. Betrieb erst nach Klärung der Rechtsfragen, wie
  [0052](0052-weiterspielen-auf-anderen-geraeten.md). **Seit 25.12.2026 als Proof of Concept im
  Betrieb, der Prüfer läuft**, vor der Rechtsklärung: [0064](0064-online-funktionen-als-poc-im-betrieb.md). Rangfolge (Punkt 6), Grenzen und
  Fristen (Punkt 9) und die Zuordnung eines Laufs zu zweit (Punkt 10) hat der Betreiber am
  25.12.2026 bestätigt.
- **Datum:** 2026-12-25
- **Punkt 4 und 7 ergänzt durch:** [0082](0082-sprung-nur-bei-neuem-druck.md) (ein Lauf trägt seine
  Regelfassung `regel` und wird nach ihr nachgespielt, auch bei der Nachprüfung)
- **Schalter in Punkt 8 geändert durch:** [0066](0066-ein-schalter-online.md) (kein eigener Schalter mehr, die Liste kommt mit „Online“)
- **Punkt 5 (Scheitern des Nachspielens) und Punkt 8 (was die Liste zeigt) geändert durch:**
  [0080](0080-pruefer-heilt-und-bestenliste-vorlaeufig.md) (technische Fehler verwerfen keinen Lauf;
  bis zur Prüfung steht ein Lauf vorläufig mit den Werten des Geräts in der Liste)
- **Setzt um:** Entscheidungen des Betreibers vom 25.12.2026 (eine Liste, Namen aus den
  Wortlisten, Nachspielen auf dem Dienst); [0049](0049-lokal-zu-zweit.md) Punkt 7
  („eine eigene Koop-Ablage gibt es noch nicht“)
- **Ergänzt:** [0049](0049-lokal-zu-zweit.md) (lokal zu zweit), [0052](0052-weiterspielen-auf-anderen-geraeten.md)
  (Abgleich-Dienst, Profil-ID und Geheimnis), [0004](0004-offline-zuerst-backend-spaeter.md) (offline zuerst)
- **Grundlage:** [wissen/2026-12-25-bestenliste-nachspielen.md](../wissen/2026-12-25-bestenliste-nachspielen.md)
- **Betrifft:** `src/logik/lauf.ts`, `src/logik/bestenliste.ts`, `src/spiel/laufbuch.ts`,
  `src/spiel/lauf-ablage.ts`, `src/spiel/szene-bestenliste.ts`, `src/spiel/szene-probe.ts`,
  `src/spiel/szene-menue.ts`, `src/pruefen.html`, `src/pruefen.ts`, `vite.config.ts`,
  `server/bestenliste.mjs`, `server/pruefer/`, `server/datenbank.mjs` (Migration 2),
  `server/abgleich-dienst.mjs`, `deploy/pruefer.Dockerfile`

## Kontext

Kinder wollen sehen, wo sie stehen – nicht nur gegen sich selbst. Eine Liste über alle Geräte
braucht einen Dienst, und ein Dienst, der Zahlen vom Gerät glaubt, trägt jede erfundene Zeit
ein. Das Spiel ist offline zuerst ([0004](0004-offline-zuerst-backend-spaeter.md)): Es läuft
ganz im Browser, also kann jeder alles am Gerät ändern. Was dagegen hilft, ist die
Eigenschaft, auf die das Projekt ohnehin baut: Das Spiel rechnet aus Startwert und Tasten Bit
für Bit dasselbe ([0041](0041-sechzig-schritte-und-zwischenbilder.md), [0050](0050-gleich-rechnen-korrekt-gerundet.md)).
Ein Lauf lässt sich also als Eingaben verschicken und auf dem Dienst nachrechnen.

Zu zweit Geschafftes zählt bisher nirgends ([0049](0049-lokal-zu-zweit.md) Punkt 7). Spur K
baut parallel den Online-Koop ([0058](0058-online-koop-eingabe-gleichlauf.md)); dessen Läufe
sollen in dieselbe Liste passen.

## Entscheidung

1. **Eine Liste weltweit, keine Gruppen, keine Klassen.** Je Level eine Liste „allein“ und
   eine „zu zweit“ (lokal und online zu zweit zusammen). Ein Level nur für zwei (Schleuse) hat
   keine Liste „allein“, die Testbühnen haben keine. Angezeigt werden die ersten zehn und der
   eigene Platz.

2. **Namen nur aus den Wortlisten.** In der Liste steht der Profilname, den der Dienst ohnehin
   kennt (Stand des Profils, [0052](0052-weiterspielen-auf-anderen-geraeten.md)) – nur wenn er
   aus `alleNamen()` stammt und seine Zahl erlaubt ist ([0047](0047-profile-auf-dem-geraet.md));
   sonst nimmt der Dienst keinen Lauf an. Dazu eine **vierstellige Nummer**, aus der Profil-ID
   gerechnet (FNV-1a, 1000 bis 9999): „Flinker Wolf 7 · 4821“. Sie ist auf jedem gekoppelten
   Gerät dieselbe, verrät die ID nicht und hält gleiche Namen auseinander. Kein Freitext, keine
   Moderation, keine neuen Personendaten.

3. **Identität wie beim Weiterspielen.** Eingereicht wird mit Profil-ID und Geheimnis aus
   [0052](0052-weiterspielen-auf-anderen-geraeten.md), erst wenn der Dienst das Profil kennt.
   Wird das Profil gelöscht, gehen seine Läufe mit (Fremdschlüssel mit `ON DELETE CASCADE`),
   auf dem Gerät ebenso.

4. **Ein Lauf ist Startzustand plus Eingaben** (`src/logik/lauf.ts`, Version 1):

   | Feld | Inhalt |
   |---|---|
   | `art`, `version` | `"fehntjer-woelfe-lauf"`, 1 |
   | `bau` | Kennung des Spiels, das gespielt hat – nur zur Auskunft |
   | `level`, `levelPruefsumme` | Level und Prüfsumme seiner Daten (`levelPruefsumme`) |
   | `spieler` | 1 oder 2 |
   | `startwert`, `physikRest` | Zufall des Laufs; angesparte Physikzeit vor Bild 1 (ms) |
   | `takt` | `"mensch"`: Länge jedes Bildes steht dabei; `"fest"`: jedes Bild 1/60 s |
   | `bilder` | Zahl der Bilder bis einschließlich des Bildes, in dem der Wolf durchs Tor geht |
   | `eingaben` | Base64, je Bild ein Byte je Spieler (Bits wie `alsByte`), zu zweit abwechselnd |
   | `deltaMs` | Base64, je Bild eine Float64 (little endian), nur im Takt „mensch“ |
   | `geraet` | Pokal, Bälle, Zeit, wie das Gerät sie sah – **nie eingetragen** |

   **Die Zeit der Liste ist die Summe der Bildlängen** (fest: Bilder × 1/60 s), auf ms gerundet.
   Sie ist nie kürzer als die Spieluhr, die jedes Bild auf 50 ms kappt; ein Ruckler macht einen
   Lauf also nicht schneller. Grenzen: höchstens 130 000 Bilder, 15 Minuten Spielzeit, je Bild
   0 bis 250 ms (Phaser glättet längere Pausen ohnehin), 2 MiB je Anfrage.

5. **Eingetragen wird nur, was der Dienst nachgespielt hat.** Ein Pruef-Arbeiter
   (`server/pruefer/arbeiter.mjs`) holt eingereichte Läufe aus einer Warteschlange in der
   Datenbank (`FOR UPDATE SKIP LOCKED`) und spielt sie in **kopflosem Chromium** auf einer
   eigenen Prüfseite nach (`src/pruefen.html`, gebaut mit `vite build --mode pruefen` – das
   ausgelieferte Spiel ändert sich dadurch nicht). Urteil (`urteilen`): nicht anerkannt, wenn
   die Leveldaten nicht passen (`leveldaten`), der Wolf nicht durchs Tor kommt
   (`nicht-geschafft`) oder das Tor nicht genau im letzten Bild liegt (`laenge`). Sonst kommen
   Pokal und Bälle aus dem Nachspielen, die Zeit aus den Bildlängen. Je Lauf höchstens 120 s,
   ein Browser je Arbeiter (einstellbar), nach 50 Läufen ein frischer Browser; scheitert das
   Nachspielen selbst, geht der Lauf zurück in die Schlange, nach drei Versuchen gilt er als nicht
   anerkannt.

   *Warum Chromium und nicht Node:* Beides rechnet gemessen bitgleich (zwölf Bestwege, vier
   menschliche Läufe, jede Zwischenprüfsumme). Der Node-Weg braucht aber jsdom, fünf
   Nachbildungen (Bild, Canvas, Fenster) und einen Flicken in Phaser, prüft nicht das
   ausgelieferte Spiel und brauchte während eines Laufs bis zu 860 MB Heap gegen 55 MB im
   Browser. Messwerte: [wissen](../wissen/2026-12-25-bestenliste-nachspielen.md).

6. **Rangfolge:** erst der Pokal (Platin vor Gold vor Silber vor Bronze), dann die
   Bälle, dann die Zeit, bei Gleichstand wer früher eingereicht hat. So zählt zuerst, was das
   Spiel als Ziel setzt ([0026](0026-platin-ist-vollstaendigkeit.md)), und unter gleich
   Vollständigen die Schnelligkeit. Ein Profil steht je Liste einmal, mit seinem besten Lauf;
   ein schlechterer bleibt „überholt“ (gültig, aber nicht gezeigt).

7. **Spielfassungen.** Ein Lauf gilt nur für die Leveldaten, mit denen er gespielt wurde:
   **eine Liste je Level, Kategorie und Leveldaten-Prüfsumme.** Ändert sich ein Level, beginnt
   seine Liste neu; die alte bleibt mit ihrer Prüfsumme abrufbar (archiviert), ihre Läufe ohne
   gespeicherte Eingaben. Läufe für Leveldaten, die der Dienst nicht kennt, sind sofort nicht
   anerkannt. Ändert eine neue Spielfassung nur den Code, nicht die Leveldaten, spielt der
   Arbeiter in ruhigen Momenten jeden eingetragenen Lauf mit dem neuen Bau noch einmal nach;
   kommt etwas anderes heraus, fällt er heraus („nicht mehr nachspielbar“). Dafür bleiben die
   Eingaben des jeweils besten Laufs gespeichert. Bis Dienst und Arbeiter einer neuen Fassung
   laufen, prüft der alte Bau; ein Gerät mit neuerer Fassung reicht in dieser Zeit Läufe ein,
   die der alte Bau anders rechnen kann – Betrieb: Spiel, Dienst und Arbeiter zusammen
   ausrollen.

8. **Im Spiel.**
   - **Laufbuch** (`src/spiel/laufbuch.ts`): schreibt jeden Lauf ab `create()` mit, am
     Ereignis `preupdate` wie der Mitschnitt – Tasten beider Wölfe und Bildlänge. Ein Lauf mit
     Bot, Messung oder Unverwundbarkeit zählt nicht; `?level=` startet keins.
   - **Ablage** (`src/spiel/lauf-ablage.ts`): in IndexedDB, nicht im localStorage (ein Lauf ist
     einige hundert KB). Je Profil, Level und Kategorie der beste noch nicht eingereichte Lauf.
     Auch offline und bei ausgeschaltetem Schalter; eingereicht wird, sobald alles offen ist,
     auch Tage später.
   - **Menü:** Kachel „Bestenliste“ mit Level (Pfeilknöpfe) und Kategorie, Top 10, eigener
     Platz, Status des eigenen Laufs: „noch nicht eingereicht“, „wird geprüft“, „eingetragen“,
     „nicht anerkannt“ mit Grund. Bedienbar mit Tastatur, Maus, Finger und Gamepad
     (Steuerkreuz oder Stick, A, B).
   - **Schalter hinter der Elternschranke**, zuerst aus, auf eigener Seite, erreichbar von
     „Weiterspielen“ und aus der Liste. Er schaltet „Weiterspielen“ mit ein und sagt das, denn
     ohne Profil beim Dienst gibt es keine Liste. „Weiterspielen“ aus schaltet auch ihn aus.
     Ohne Schalter fragt die Liste kein Netz.
   - **Eigener Bauschalter `VITE_BESTENLISTE=an`**, wirksam nur zusammen mit
     `VITE_ABGLEICH_DIENST`. Ohne ihn gibt es weder Kachel noch Laufbuch noch Szene, und das
     Spiel verhält sich wie vorher. Eigener Schalter statt nur der Dienstadresse, weil
     „Weiterspielen“ und die Liste getrennt freigegeben werden können: Die Liste veröffentlicht
     Namen und Leistungen, der Abgleich nicht.

9. **Im Dienst** (`server/bestenliste.mjs`, eigene Wege im Abgleich-Dienst, nur mit
   `ABGLEICH_BESTENLISTE=an`):

   | Weg | Inhalt |
   |---|---|
   | `POST /bestenliste/lauf` | `{id, geheimnis, lauf}` → `{nr, status, grund?}` |
   | `POST /bestenliste/stand` | `{id, geheimnis, nummern}` → Status, Werte und Platz der eigenen Läufe |
   | `POST /bestenliste/liste` | `{level, kategorie, levelPruefsumme?, id?, geheimnis?}` → erste zehn, eigener Platz, Gesamtzahl |

   Tabelle `bestenliste_lauf` (Migration 2): Profil, Level, Leveldaten-Prüfsumme, Kategorie,
   Status, Grund, Hash des Laufs (derselbe Lauf zweimal ist einer), Zeiten, nachgespielte Werte,
   Bau der Prüfseite und der Lauf selbst, solange er gebraucht wird. Kein Name, keine IP, kein
   Gerät. Grenzen: 30 Einreichungen je IP und Stunde (nur im Speicher), 40 je Profil und Tag,
   höchstens 3 offene je Profil, 2 MiB nur für diesen Weg (die anderen behalten ihre
   64 KB). Nicht anerkannte und überholte Läufe verschwinden nach sieben Tagen.

10. **Zu zweit und online zu zweit: dasselbe Format.** Ein Lauf zu zweit ist ein Startzustand
    und je Bild die Tasten beider Spieler, abwechselnd Spieler 1, Spieler 2. Lokal zu zweit
    schreibt das Laufbuch im Takt „mensch“ mit. Online zu zweit
    ([0058](0058-online-koop-eingabe-gleichlauf.md)) zeichnet der Gleichlauf selbst auf
    (`fern-lauf`, [probe/archiv-schema.md](../probe/archiv-schema.md) Abschnitt 5); kein
    Laufbuch. `laufAusFern` (`src/logik/lauf.ts`) macht daraus einen Lauf: Takt `"fest"` (der
    Gleichlauf rechnet jedes Bild mit 1/60 s), `startwert` des Gastgebers, `physikRest` 0, die
    Folge Bild für Bild als Masken, Bild 1 der Aufzeichnung als Bild 0 des Laufs, `bilder` bis
    einschließlich des Bildes am Tor. Nur ein geschaffter Lauf wird einer. Der Dienst kennt
    `fern-lauf` nicht; er bekommt einen gewöhnlichen Lauf zu zweit. Die Spielszene legt ihn ab,
    sobald der Gleichlauf das Bild am Tor fertig gerechnet hat. Beide Geräte haben dieselbe Folge und
    damit denselben Lauf. **Wem der Lauf gehört:** dem Profil, das ihn einreicht –
    lokal das aktive Profil, online reicht jedes Gerät denselben Lauf für sein eigenes Profil
    ein; derselbe Lauf zählt also für beide Kinder. Ein Lauf, der von einem übertragenen Stand
    statt vom Levelanfang beginnt, passt nicht in Version 1. Online gilt auch ein Lauf, in dem
    der andere mittendrin gegangen ist (seine Tasten sind ab dann leer, wie in 0058).

## Begründung

- Nachspielen ist die einzige Prüfung, die ohne Vertrauen ins Gerät auskommt, und die
  Werkzeuge dafür gibt es schon (Bestweg, Mitschnitt, Prüfsummen). Die Prüfung von Ende zu Ende
  (`werkzeug/bestenliste-pruefen.mjs`) zeigt: halbierte Zeit, geleerte oder veränderte Tasten,
  abgeschnittene oder verlängerte Läufe, falsche Leveldaten und verkürzte Bildlängen kommen
  nicht in die Liste.
- Die Zeit aus den Bildlängen statt aus der Spieluhr kann man nicht durch Ruckeln verkürzen.
- Eine Liste je Leveldaten ist ehrlich: Ein Lauf auf einem leichteren alten Level ist kein
  Vergleich mit einem auf dem neuen.

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| Werte vom Gerät eintragen, „Plausibilität“ prüfen | Jede plausible erfundene Zeit käme durch. |
| Nur Prüfsummen mitschicken | Prüfsummen beweisen nichts, wenn das Gerät sie selbst rechnet. |
| Nachspielen in Node mit jsdom | Bitgleich, aber fünf Nachbildungen, ein Phaser-Flicken, viel mehr Speicher (Punkt 5). |
| Nachspielen im Dienst selbst | Sekunden Rechenzeit je Lauf blockierten den Dienst; ein Browser gehört nicht in den Container des Dienstes. |
| Gruppen, Klassen, Vereine | Entscheidung des Betreibers: eine Liste. |
| Freie Namen oder Spitznamen | Keine Moderation, kein Freitext von Kindern ([0047](0047-profile-auf-dem-geraet.md)). |
| Eine Liste über alle Levelfassungen | Vergleicht Ungleiches; alte Läufe wären mit neuen Daten nicht nachspielbar. |
| Alte Einträge bei neuer Spielfassung einfach behalten | Ein Fehler, der einen Lauf erst möglich machte, bliebe in der Liste. |
| Läufe im localStorage | Wenige MB für alles; ein Lauf ist einige hundert KB. |
| Nur hinter `VITE_ABGLEICH_DIENST` | Abgleich und Liste sollen getrennt freigegeben werden können (Punkt 8). |

## Konsequenzen

- Restrisiken, die offline zuerst nicht ausschließt: Wer das Spiel verlangsamt oder Bild für
  Bild spielt (Zeitlupe, „TAS“), erzeugt einen echten, nachspielbaren Lauf – seine Zeit ist
  dann aber die lange Summe seiner Bildlängen, schneller wird er dadurch nicht; nur genauer.
  Ein Programm, das perfekte Tasten erzeugt, ist von einem sehr guten Kind nicht zu
  unterscheiden. Den Startwert wählt das Gerät; wer viele Startwerte durchprobiert, findet
  günstigen Zufall. Ein Lauf darf nicht kopiert werden, ist aber nirgends öffentlich.
- Ein Arbeiter braucht etwa 1,5 GB Speicher je Browser und Chromium im Container
  (`deploy/pruefer.Dockerfile`, Vorlage, nicht betrieben).
- Das Laufbuch kostet je Bild ein bis zwei Byte und eine Zahl; die Ablage wächst um höchstens
  einen Lauf je Profil, Level und Kategorie.
- Prüfungen: `werkzeug/bestenliste-einheit.mjs` (CI, ohne Browser),
  `werkzeug/bestenliste-pruefen.mjs` (Dienst und Arbeiter, echte und gefälschte Läufe),
  `werkzeug/bestenliste-spiel-pruefen.mjs` (im Spiel: Mitschreiben bitgenau, ganzer Lauf bis
  in die Liste), `werkzeug/bestenliste-fern-pruefen.mjs` (online zu zweit: Lauf in beiden
  Ablagen, von der Prüfseite anerkannt).
- Vor dem Betrieb zu klären: Rechtsgrundlage und Texte (wie [0052](0052-weiterspielen-auf-anderen-geraeten.md));
  ob Läufe aus Firefox und Safari geprüft angenommen werden –
  gemessen rechnen alle Engines gleich ([0058](0058-online-koop-eingabe-gleichlauf.md), Befund C1),
  im Betrieb sollte das trotzdem an echten Läufen beobachtet werden.

## Nachtrag 25.12.2026: im Betrieb, der Prüfer läuft

Die Bestenliste ist als Proof of Concept in Betrieb ([0064](0064-online-funktionen-als-poc-im-betrieb.md)).
Der Dienst bietet die Wege unter `https://api.fehntjer-woelfe.de/bestenliste/…`; das ausgelieferte
Spiel ist mit `VITE_BESTENLISTE=an` gebaut. Der Prüf-Arbeiter läuft als eigenes Image aus
`deploy/pruefer.Dockerfile` mit einem Browser zugleich und ist von außen nicht erreichbar; die
Vorlage oben ist damit betrieben. Der Schalter hinter der Elternschranke steht zuerst auf Aus.
Offen bleiben Rechtsgrundlage und Texte und die Beobachtung echter Läufe aus Firefox und Safari.

## Nachtrag 31.12.2026: Melden im Markt (0094)

Für den Markt der Level aus dem Levelmaker kommt das Melden dazu ([0094](0094-levelmaker-und-markt.md)):
feste Gründe statt Freitext, nach drei Meldungen verschiedener Profile ausgeblendet, bis der Betreiber
entscheidet. Für die Bestenliste bleibt es bei Punkt 2: kein Freitext, keine Moderation. Die Prüfseite
nimmt seit 0094 zu einem Lauf auch einen Bauplan an (`nachspielen(lauf, bauplan)`); der Dienst nutzt das
erst mit dem Markt.

Mit dem Leitstand (Stufe 3 von 0094) kann der Betreiber einem Profil einen Namen per Freitext geben. Ein
solcher Name ist vom Server signiert und darf dann auch in der Liste stehen; Spieler selbst wählen
weiter nur aus den Wortlisten. Der Betreiber kann Einträge für ungültig erklären, löschen und ändern
(Zeit, Bälle, Rang); jeder Eingriff ist als „vom Betreiber korrigiert“ mit Grund gekennzeichnet, steht
im Protokoll, und der ursprüngliche Wert lässt sich wiederherstellen. Im Leitstand bearbeiteter
Fortschritt eines Profils kommt nicht von selbst in die Liste.
