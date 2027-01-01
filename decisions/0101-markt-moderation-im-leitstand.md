# 0101 — Moderation des Markts im Leitstand: Gemeldetes ansehen, zurückholen, entziehen, löschen, Erbauer sperren

- **Status:** Angenommen (Entscheidungen des Betreibers vom 01.01.2027)
- **Datum:** 2027-01-01
- **Plan:** [Leitstand für den Betreiber](../plaene/2026-12-31-leitstand.md), Abschnitt „Markt-Moderation (g)“ und „Umgesetzt: Markt-Moderation“
- **Ergänzt:** [0096](0096-leitstand.md) (Register der Aktionen, Protokoll, Rückgängig, Rollen ohne Anmeldung), [0099](0099-levelmarkt.md) (Melden, Status der Level), [0094](0094-levelmaker-und-markt.md) Punkt 4 (Melden statt Moderation)
- **Betrifft:** neu `server/leitstand/markt.mjs`, `server/leitstand/markt-bild.mjs`, `werkzeug/markt-beispiel.mjs`; geändert `server/levelmarkt-schema.mjs` (Migration `moderation-1`), `server/levelmarkt.mjs`, `server/datenbank.mjs`, `server/abgleich-dienst.mjs`, `server/abgleich-einrichten.mjs`, `server/leitstand/schema.mjs` (Migration 4), `server/leitstand/einrichten.mjs`, `server/leitstand/aktionen.mjs`, `server/leitstand/ansichten.mjs`, `server/leitstand-dienst.mjs`, `server/leitstand/seite/`, `src/logik/levelmarkt.ts`, `src/spiel/levelmarkt-ablage.ts`, `src/spiel/szene-levelmarkt.ts`, `src/datenschutz.html`, die Prüfungen `leitstand-pruefen`, `leitstand-seite-pruefen`, `levelmarkt-pruefen`, `betreiber-pruefen`

## Kontext

Der Markt (ADR 0099) blendet ein Level nach drei Meldungen verschiedener Profile aus. Was danach geschieht,
war offen: Die Felder `status` und `meldungen` standen bereit, der Leitstand las sie nicht. Der Plan zum
Leitstand sah für die Moderation das Register der Aktionen aus Stufe 2 vor, eine Ansicht „Gemeldet“ und
eine Zählung für die Überwachung.

Der Betreiber hat am 01.01.2027 entschieden:

- Eine Liste der Level im Markt, zu filtern nach gemeldet oder ausgeblendet, sichtbar, entfernt; zu
  sortieren nach neu oder meisten Meldungen. Eine Detailansicht mit einer schlichten Vorschau des
  Bauplans, ohne Bilder des Spiels, und den Meldungen mit Gründen und Zahl.
- Aktionen: Freigabe entziehen, endgültig löschen (mit Bestätigung), Gemeldetes zurückholen (wieder
  sichtbar, die Meldungen gelten als erledigt, drei neue sind nötig), Erbauer sperren und entsperren.
- Gesperrt heißt: Das Profil reicht nichts ein, bewertet und meldet nicht; seine Level sind nicht zu sehen;
  Spielen geht weiter. Entsperren stellt alles wieder her, außer einzeln entzogenen oder gelöschten Leveln.
  Das Kind bekommt keinen Hinweis, nur beim Einreichen einen freundlichen, neutralen Satz.
- Jede Aktion mit Grund, Vorschau, Protokoll (400 Tage) und Rückgängig wie in Stufe 2; nur das endgültige
  Löschen lässt sich nicht zurücknehmen und verlangt, den Namen des Levels einzutippen.
- Eigene Rolle ohne Anmeldung mit `SECURITY DEFINER`-Funktionen und Spaltenrechten, wie der Korrektor.

## Entscheidung

1. **Ansicht „Markt“** im Leitstand (eigener Reiter in der Leiste):
   - Liste mit Auswahl „Gemeldet oder ausgeblendet“ (Vorgabe), „Sichtbar im Markt“, „Entfernt“, „Von
     gesperrten Erbauern“, „Alle“ und Reihenfolge „Neueste zuerst“ oder „Meiste Meldungen zuerst“, 20 je
     Seite. Jede Zeile: Levelname, Status, offene Meldungen, Erbauer mit Namen und Nummer wie in der
     Bestenliste, Tag der Einreichung, Fußbälle.
   - Detail: eine Skizze des Bauplans als SVG (Boden, Wasser, Hügel, Stege, Bälle, Gegner, Pokale, Ziel),
     gerechnet auf dem Dienst (`markt-bild.mjs`), gezeichnet nur mit Rechtecken und Kreisen; die offenen
     Meldungen je Grund mit Zahl, jede Meldung mit Zeit und ob erledigt; Stimmen, Favoriten, was der
     Erbauer selbst geschafft hat; die Eingriffe an diesem Level und an seinem Erbauer mit „Rückgängig“.
   - Die Übersicht zeigt eine Karte „Markt“ (gemeldet, davon ausgeblendet, entfernt, gesperrte Erbauer),
     `/gesund/zaehlung` das Feld `marktGemeldet` für die Überwachung. Die Profilansicht zeigt eine Karte
     „Markt“ mit der Sperre und dem Knopf zum Sperren oder Entsperren.
2. **Fünf Aktionen** im Register von `aktionen.mjs` (Grund, Kennung `einmal`, Transaktion und Protokoll
   wie in Stufe 2):
   - `markt-freigabe-entziehen`: `offen` oder `ausgeblendet` → `entfernt`. Der Erbauer sieht das Level nicht
     mehr unter „Meine“ (wie bisher bei `entfernt`).
   - `markt-zurueckholen`: `ausgeblendet`, `entfernt` oder `offen` mit offenen Meldungen → `offen`; alle
     offenen Meldungen werden erledigt.
   - `markt-loeschen`: die Zeile in `markt_level` weg, Stimmen, Favoriten und Meldungen mit ihr
     (`ON DELETE CASCADE`). Nur mit dem eingetippten Namen des Levels (Groß- und Kleinschreibung und
     Leerzeichen zählen nicht). Das Protokoll behält Name, Status und Zahlen, nicht den Bauplan. Nicht
     umkehrbar.
   - `erbauer-sperren`, `erbauer-entsperren`: Zeile in `markt_sperre` anlegen oder entfernen.
   Jeder Eintrag hält in `vorher.markt` und `nachher.markt` den Zustand des Ziels fest (`{status,
   schliessen, oeffnen}` am Level, `{gesperrt, seit}` am Erbauer). Zurückgenommen wird wie in Stufe 2 nur,
   solange der Zustand noch dem `nachher` entspricht, und jeder Eintrag nur einmal; sonst 409. Die
   Rücknahme ist selbst so ein Eintrag.
3. **Meldungen werden erledigt, nicht gelöscht.** Neue Spalte `markt_meldung.erledigt` (Zeitpunkt).
   `markt_level.meldungen` zählt nur offene, und nur offene blenden aus. Meldet dasselbe Profil nach dem
   Zurückholen erneut, wird seine Meldung wieder offen (eine je Profil bleibt). Rückgängig öffnet genau die
   Meldungen wieder, die das Zurückholen geschlossen hat: Die Marke ist je Level eindeutig.
4. **Die Sperre ist ein Filter, kein Status.** Neue Tabelle `markt_sperre (profil, seit)`, Fremdschlüssel
   auf `abgleich_profil` mit `ON DELETE CASCADE`. Sichtbar ist ein Level, wenn sein Status `offen` ist und
   sein Erbauer nicht gesperrt. Der Status der Level bleibt unberührt.
   - Einreichen: 403 `Einreichen ruht`, geprüft gleich nach der Anmeldung und noch einmal in der
     Transaktion. Das Spiel zeigt `MARKT_RUHT`: „Gerade kannst du keine Level in den Markt schicken. Bauen
     und Spielen geht weiter!“
   - Bewerten und Melden: dieselbe Antwort wie sonst, gespeichert wird nichts. Die Grenzen je Profil und IP
     gelten vorher wie immer.
   - Fremde öffnen, merken und bewerten die Level eines gesperrten Erbauers nicht (404 wie bei
     ausgeblendeten). Unter „Meine“ sieht er seine Level unverändert.
   - Spielen, auch Favoriten auf dem Gerät, geht weiter.
5. **Datensparsam:** Wer gemeldet, bewertet oder gemerkt hat, liest der Leitstand nicht. Die Rolle des
   Moderators hat auf `markt_meldung.profil`, `markt_bewertung.profil` und `markt_favorit.profil` kein
   `SELECT`, auch nicht auf Lauf und Prüfbau eines Levels, auf `abgleich_profil` gar keins. Die Liste nennt
   den Erbauer mit Namen und Nummer; seine Profil-ID steht nur in der Detailansicht, weil Sperren und der
   Weg zu seinem Profil sie brauchen. Einträge an einem Level (`ziel_art = 'markt-level'`) tragen Level-ID
   und Namen, keine Profil-ID; Einträge an einem Erbauer (`ziel_art = 'profil'`) verlieren mit dem Profil
   sofort ihren Bezug wie alle anderen.
6. **Rechte:** Die neue Rolle `leitstand_moderator` (ohne Anmeldung) besitzt die zehn Funktionen der
   Moderation (`markt_levels`, `markt_level_lesen`, `markt_meldungen`, `markt_level_sperren`,
   `markt_level_status`, `markt_meldungen_markieren`, `markt_level_loeschen`, `markt_erbauer`,
   `markt_sperre_setzen`, `markt_zaehlung`), alle `SECURITY DEFINER` mit festem `search_path` und
   `row_security = off`. Der Dienst des Leitstands darf sie nur ausführen. Die Spaltenrechte vergibt der
   Abgleich (`MODERATOR_SPALTEN` in `datenbank.mjs`): lesen, was die Ansicht zeigt; ändern nur `status`,
   `meldungen`, `geaendert` an `markt_level` und `erledigt` an `markt_meldung`; `DELETE` auf `markt_level`;
   `INSERT` und `DELETE` auf `markt_sperre`. Die Laufzeitrolle des Abgleichs liest `markt_sperre` nur.
   - Die Leitstand-Migration bricht ab, wenn die Rolle fehlt, und nennt die SQL-Zeilen.
   - Der Abgleich startet auch ohne die Rolle: Er vergibt die übrigen Rechte und warnt einmal mit der
     SQL-Zeile.
   - Fehlen dem Leitstand die Rechte, antworten die Wege des Markts 503 mit einer klaren Meldung; Übersicht
     und alles andere laufen weiter.
7. **Migrationen:** `moderation-1` ist eine benannte Migration des Markts in dessen eigener Buchung
   (`levelmarkt_migration`), nicht nummeriert und nur hinzufügend (`CREATE TABLE IF NOT EXISTS`,
   `ADD COLUMN IF NOT EXISTS`). Der Leitstand bekommt Migration 4 mit den Funktionen.

## Begründung

- **Sperre als Filter:** Entsperren muss genau das wiederherstellen, was vorher galt, und einzeln
  entzogene Level draußen lassen. Würde die Sperre den Status jedes Levels ändern, müsste sie sich den alten
  Status merken und mit späteren Eingriffen abgleichen. Als eigene Zeile ist sie eine Tatsache über das
  Profil, und jedes Level behält seinen Status. Das Kind sieht unter „Meine“ nichts Neues; das verlangt die
  Entscheidung „kein Hinweis“.
- **Stille Antworten beim Bewerten und Melden:** Ein Fehler würde dem Kind die Sperre verraten. Nur das
  Einreichen braucht eine Antwort, weil sonst ein Level scheinbar verschwindet; dort steht ein Satz, der
  weder Schuld noch Strafe nennt.
- **Erledigt statt gelöscht:** So bleibt die Regel „eine Meldung je Profil“ erhalten, die Geschichte eines
  Levels bleibt sichtbar, und Rückgängig kann die Meldungen genau wiederherstellen.
- **Endgültiges Löschen mit DELETE:** Der Plan sah „Status, kein DELETE“ vor. Der Betreiber will ein
  wirklich endgültiges Löschen, etwa für einen beleidigenden Bauplan; dafür gibt es „Freigabe entziehen“
  als umkehrbaren Weg. Das Eintippen des Namens verhindert ein Löschen aus Versehen.
- **Eigene Rolle statt Korrektor:** Jede Rolle kann genau eine Sache. Der Korrektor ändert die
  Bestenliste, der Moderator den Markt; ein Fehler in einer Funktion reicht nicht in den anderen Bereich.
  Wie in Stufe 2 ändert der Dienst des Leitstands keine Tabelle des Abgleichs mit eigenen Rechten
  (Befund H1 bleibt geschlossen).
- **Abgleich startet ohne Moderator:** Der Abgleich ist der Dienst, den die Kinder brauchen. Eine fehlende
  Rolle für den Verwaltungsbereich darf ihn nicht anhalten; die Leitstand-Migration dagegen kann sinnvoll
  nur mit der Rolle laufen.

## Verworfene Alternativen

- **Status `gesperrt` an jedem Level:** siehe Begründung; Entsperren müsste den alten Status raten.
- **Meldungen beim Zurückholen löschen:** Die Regel „drei verschiedene Profile“ bliebe, aber Rückgängig
  wäre nicht mehr genau, und die Gründe früherer Meldungen wären weg.
- **Melder im Leitstand zeigen:** Für die Entscheidung über ein Level genügen Grund, Zahl und Zeit. Eine
  Rückfrage beim meldenden Kind gibt es nicht. Wer wiederholt grundlos meldet, fällt im Markt ohnehin
  nicht ins Gewicht, weil eine Meldung je Profil zählt.
- **Gesperrte dürfen nicht mehr spielen:** nicht gewünscht; das Spielen fremder Level schadet niemandem.
- **Rechte an den Korrektor:** siehe Begründung.
- **Vorschau mit den Bildern des Spiels:** nicht gewünscht; die Seite des Leitstands lädt keine fremden
  Dateien, und für die Entscheidung genügt die Skizze.

## Konsequenzen

- Im Betrieb einmalig als Superuser: `CREATE ROLE leitstand_moderator NOLOGIN; GRANT leitstand_moderator
  TO leitstand;`, dann `abgleich-migration`, `abgleich`, `leitstand-migration`, `leitstand`. Einzelheiten
  im Plan, Abschnitt „Umgesetzt: Markt-Moderation“.
- Neuer Kindertext `MARKT_RUHT` in `src/logik/levelmarkt.ts`. Ein Spiel ohne diese Änderung zeigt beim
  Einreichen eines gesperrten Profils den allgemeinen Fehler.
- Die Datenschutzerklärung (Entwurf) beschreibt Einsicht und Eingriffe im Markt und die Sperre.
- Einträge an einem Level bleiben nach dem Löschen des Profils mit Level-ID und Namen bis zu 400 Tage im
  Protokoll; beides führt nicht mehr zu einem Profil.
- Die Detailansicht ruft ein Level auch dann ab, wenn es nicht mehr im Markt ist; gelöschte Level gibt es
  nicht mehr (404).
- Ändert der Levelmaker (Stufe 4) Spalten von `markt_level`, die der Moderator liest, müssen
  `MODERATOR_SPALTEN` und die Funktionen der Migration 4 mitgehen (neue Migration des Leitstands).
