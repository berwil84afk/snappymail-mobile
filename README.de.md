# Mobile Swipe für SnappyMail

[English](README.md) | **Deutsch**

Ein Plugin für das Webmail [SnappyMail](https://snappymail.eu/), mit dem sich die Handy-Ansicht wie eine Mail-App bedienen lässt: Wischgesten in der Mail-Liste und in der geöffneten Mail, Herunterziehen zum Aktualisieren und größere Tippflächen.

Es bringt nur CSS und JavaScript mit. SnappyMail selbst wird nicht verändert, Updates funktionieren also weiter. Das Plugin speichert und versendet keine Mail-Daten.

Getestet mit SnappyMail 3.3.1 auf Android (Chrome). Voraussetzung ist SnappyMail 2.38 oder neuer.

## Funktionen

| Wo | Geste | Standard |
|---|---|---|
| Mail-Liste | Mail nach **links** wischen | Löschen (in den Papierkorb) |
| Mail-Liste | Mail nach **rechts** wischen | Gelesen / ungelesen |
| Mail-Liste | Außerhalb der Mails nach **rechts** wischen (z. B. auf der Suchleiste) | Ordnerleiste öffnen |
| Ordnerleiste | Auf der Leiste nach **links** wischen oder daneben tippen | Ordnerleiste schließen |
| Mail-Liste | Ganz oben **nach unten ziehen** | Liste aktualisieren |
| Geöffnete Mail | Nach **links** wischen | Nächste Mail |
| Geöffnete Mail | Nach **rechts** wischen | Vorige Mail |

Im Einzelnen:

- Beim Wischen in der Liste erscheint ein farbiger Hintergrund mit Symbol und Text (rot = Löschen, blau = gelesen/ungelesen, grün = Archivieren). Ausgelöst wird erst ab etwa einem Drittel der Breite. Kürzeres Wischen springt zurück, es passiert also nichts aus Versehen.
- Löschen nutzt die Papierkorb-Funktion von SnappyMail. Im Papierkorb und im Spam-Ordner fragt SnappyMail vor dem endgültigen Löschen nach.
- Scrollen und Antippen funktionieren wie gewohnt. Ein Tipp auf das Kästchen wählt die Mail weiterhin aus.
- In der geöffneten Mail blättert das Wischen nicht, solange Text markiert ist, die Seite vergrößert ist oder man eine breite Mail bzw. Tabelle seitlich scrollt.
- Die Bildschirmränder bleiben frei, weil Android dort seine eigene Zurück-Geste hat. Zurück zur Liste geht es mit ✖ oder der Zurück-Geste des Handys.
- Größere Tippflächen: Knöpfe mindestens 44 px, Zeilen in der Liste mindestens 56 px, breitere Ordnerleiste (80 % des Bildschirms, höchstens 320 px).
- Ein runder, schwebender „Schreiben“-Knopf unten rechts.
- Nur in der Handy-Ansicht von SnappyMail aktiv (Bildschirme bis 799 px Breite) und nur bei Touch-Bedienung. Am Desktop ändert sich nichts.

## Installation

1. `mobile-swipe-<version>.zip` unter [Releases](../../releases) herunterladen.
2. Das ZIP in den Plugin-Ordner deiner SnappyMail-Installation entpacken, per SFTP oder über den Dateimanager deines Hosters. Danach muss es so aussehen:
   ```
   <snappymail>/data/_data_/_default_/plugins/mobile-swipe/index.php
   ```
   Wenn der Datenordner verlegt wurde (`APP_DATA_FOLDER_PATH` in `include.php`), stattdessen `<Datenordner>/_data_/_default_/plugins/` nehmen.
3. Den Admin-Bereich öffnen (`https://<deine-snappymail-adresse>/?admin`) und **Erweiterungen** wählen.
4. **Erweiterungen aktivieren** einschalten, falls aus, und bei **Mobile Swipe** das Häkchen setzen.
5. Am Handy SnappyMail neu laden (oder ab- und wieder anmelden), damit der Browser die neuen Dateien holt.

### Aktualisieren

Den Ordner `mobile-swipe` durch die neue Version ersetzen und SnappyMail am Handy neu laden. Die Einstellungen bleiben erhalten.

### Entfernen

Im Admin-Bereich das Häkchen entfernen und den Ordner `mobile-swipe` löschen.

## Einstellungen

Admin-Bereich → Erweiterungen → Zahnrad neben Mobile Swipe:

| Einstellung | Auswahl | Standard |
|---|---|---|
| Wischen nach links in der Liste | Löschen, Archivieren, Gelesen/ungelesen, Nichts | Löschen |
| Wischen nach rechts in der Liste | Löschen, Archivieren, Gelesen/ungelesen, Nichts | Gelesen/ungelesen |
| Wischen nach links in der Mail | Nächste, Vorige, Zurück zur Liste, Nichts | Nächste |
| Wischen nach rechts in der Mail | Nächste, Vorige, Zurück zur Liste, Nichts | Vorige |
| Ordnerleiste per Wischen | an / aus | an |
| Herunterziehen zum Aktualisieren | an / aus | an |
| Schwebender Schreiben-Knopf | an / aus | an |

Die Einstellungen gelten für alle Benutzer der Installation. Im Admin-Bereich stehen die Bezeichnungen auf Englisch.

## Wenn etwas nicht klappt

- **Es passiert nichts:** Die Gesten gibt es nur in der Handy-Ansicht (schmaler Bildschirm) und bei Touch-Bedienung. Prüfen, ob das Häkchen im Admin-Bereich gesetzt ist, und die Seite am Handy neu laden.
- **Nach einem Update ist alles wie vorher:** Der Browser hat noch die alten Dateien. Ab- und wieder anmelden oder die Website-Daten der SnappyMail-Adresse löschen.
- **Archivieren tut nichts oder fragt nach einem Ordner:** In SnappyMail einen Archiv-Ordner festlegen (Einstellungen → Ordner → Systemordner).

## Lizenz

MIT, siehe [LICENSE](LICENSE).
