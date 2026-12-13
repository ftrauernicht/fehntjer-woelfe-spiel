# 0009 — Die Spielfigur läuft im Profil, nicht mit Gesicht zum Spieler

- **Status:** akzeptiert
- **Datum:** 2026-12-13
- **Betrifft:** Figurenaufbau, Animationsrichtung
- **Baut auf:** [ADR 0008](0008-teile-je-koerperteil-aus-bester-quelle.md)

## Kontext

Ein Jump'n'Run scrollt seitwärts. Die Figur muss nach rechts laufen — ihr Gesicht ist
aber das, woran sie erkannt wird. Beides zugleich geht nicht.

Ich hatte zunächst behauptet, klassische Maskottchen-Plattformer hielten das Gesicht zur
Kamera, und daraus die Dreiviertelansicht empfohlen. **Der Betreiber hat widersprochen,
und er hatte recht.** Nachgeprüft:

| Figur | Laufansicht |
|---|---|
| Sonic | Profil |
| Mario | Profil |
| Mega Man | Profil |
| Rayman | Profil |
| Kirby | fast frontal — hat aber kaum ein gerichtetes Gesicht |

Die Seitenansicht ist der Normalfall. Frontal bleiben vor allem Figuren ohne gerichtete
Schnauze. Ein Wolf hat eine.

## Entscheidung

**Die Spielfigur wird in Seitenansicht gebaut**, Grundlage ist die erzeugte Seitenpose
(`kunst/vorlage/seite.svg`). Die Dreiviertelfassung bleibt als `kunst/teile-figur`
erhalten — sie ist für Standbilder brauchbar, etwa im Menü oder auf der Website.

**Ferne Gliedmaßen kommen nicht aus dem Bild.** Im Profil verdeckt der Körper sie fast
vollständig; was übrig bleibt, ist ein dünner Rest, der sich nicht bewegen lässt. Sie
entstehen als **abgedunkelte Kopie der nahen** — Standardverfahren der
Ausschneide-Animation, und es erzeugt zugleich Tiefe.

## Begründung

Der entscheidende Punkt ist nicht Realismus, sondern **Lesbarkeit der Bewegungsrichtung**.
Eine frontal blickende Figur, die nach rechts läuft, liest sich als „schiebt sich
seitwärts". Im Profil ist in jedem Einzelbild klar, wohin es geht.

## Konsequenzen

**Positiv**

- Laufrichtung ist eindeutig
- Nahe Gliedmaßen sind im Profil vollständig sichtbar und sauber zu schneiden
- Kopieren der fernen Glieder ist billiger als Freistellen und verlässlicher

**Negativ**

- **Der Kopf ist der erzeugte und driftet** — schmalerer Schädel, längere Schnauze, also
  genau die Negativliste. Der kanonische Kopf aus dem Anstoß-Bild ist frontal und passt
  nicht auf einen Profilkörper. Das ist der größte offene Punkt
- Die Figur hat kaum sichtbares Bein zwischen Hosensaum und Socke. Knie sind dort
  bedeutungslos; die Beindrehpunkte sitzen am Hosensaum
- Das Profil zeigt **nur ein Auge**. Sonic und die meisten Funny-Animal-Maskottchen
  zeigen beide, auch im Profil — das abgewandte kleiner und näher am Nasenrücken. Unsere
  Vorlage tut das nicht

**Danach zu tun**

1. Den Kopf gegen die Negativliste prüfen und nötigenfalls neu erzeugen
2. Zweites Auge erwägen
