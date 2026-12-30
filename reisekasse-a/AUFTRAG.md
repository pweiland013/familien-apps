# Auftrag: Reisekasse

## Ziel
Web-App fürs iPhone: Ausgaben in Baht unterwegs schnell erfassen und in Euro
sehen. Ohne Konto, ohne Server, ohne Netz nutzbar.

## Abnahmekriterien
1. Eine Ausgabe besteht aus Betrag in Baht, Kategorie und optionaler Notiz.
   Datum ist heute, lässt sich aber ändern. Mit Betrag, Kategorie und
   Speichern ist sie erfasst.
2. Kategorien: Essen, Unterkunft, Transport, Tauchen, Einkauf, Sonstiges.
3. Den Kurs trage ich selbst ein (1 € = x Baht). Es gibt keinen
   vorbelegten Kurs; solange er fehlt, bittet die App darum.
4. Schon beim Tippen steht der Eurobetrag da. Beispiel: Kurs 38,
   380 Baht = 10,00 €.
5. Jede Ausgabe behält ihren Kurs. Ein neuer Kurs ändert alte nicht.
6. Sichtbar sind Summe heute, Summe gesamt und Summen je Kategorie,
   jeweils in Baht und Euro.
7. Ausgaben lassen sich ändern und löschen; Löschen fragt nach.
8. Komma und Punkt als Dezimalzeichen funktionieren. Leere, negative und
   unsinnige Beträge werden mit verständlichem Hinweis abgelehnt.
9. Der Tageswechsel richtet sich nach der Uhrzeit des iPhones, nicht nach UTC.
10. CSV-Export, der sich in deutschem Excel richtig öffnet, sowie
    Sicherung als Datei und Wiederherstellen daraus.
11. Nach dem ersten Laden läuft alles im Flugmodus, auch nach dem Neustart.
12. Lesbar bei 375 Punkten Breite, dunkles Anthrazit, dezente Akzente.
13. Beim Ändern einer Ausgabe lässt sich auch ihr Kurs korrigieren. Das
    wirkt nur auf diese Ausgabe.
14. Bei einer neuen Ausgabe ist keine Kategorie vorausgewählt. Fehlt sie
    beim Speichern, erscheint ein verständlicher Hinweis.
15. Beim Erfassen verdeckt die iPhone-Tastatur den Knopf "Speichern" nicht
    dauerhaft: Das Antippen einer Kategorie schließt sie.

## Grenzen
- Kein Budget, keine weiteren Währungen, kein automatischer Kursabruf.
- Keine externen Bibliotheken, Schriften oder Dienste.
- Das Repo ist öffentlich: nur erfundene Beispieldaten.
- tagesplaner/ und buecherregal/ nicht ändern. Die Apps teilen sich eine
  Adresse: eigene Namen für Speicher und Cache nutzen und nur den eigenen
  Cache löschen.

## Ablauf
- Zuerst kurzer Plan und ein Entwurf der Oberfläche, dann auf mein Ja warten.
- Automatische Tests für Umrechnung, Eingaben, Summen, Datum, Export und
  Wiederherstellen.
- Am Ende je Kriterium: erfüllt, nicht erfüllt oder nicht geprüft, mit Beleg.
- Commit und Push erst nach meiner Freigabe.
