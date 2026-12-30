# Protokoll Reisekasse, Variante A (schlank)

Ablauf: ein Entwickler, danach genau ein frischer Reviewer. Der Reviewer bekam nur Auftrag und Code.

## Ergänzungen aus der Prüfung des Entwurfs (keine Fehler)
Vom Auftraggeber vor dem Bauen ergänzt:
- Kriterium 13: Kurs einer Ausgabe beim Ändern korrigieren. Ersetzt die Festlegung „Kurs ist fest“.
- Kriterium 14: keine Kategorie vorausgewählt, Hinweis beim Speichern.
- Kriterium 15: Antippen einer Kategorie schließt die Tastatur.

## Fehler aus den Tests
In der App: keine.

In den Tests selbst:
- T1: Die Testhilfe konnte nicht auf die Namen der Seite zugreifen, der erste Lauf brach ab.
- T2: Die neue Messung für lange Notizen war zu streng (Rundung auf Bruchteile eines Pixels) und maß zunächst nur das Textfeld, nicht den Text.

## Fehler vom Reviewer
| Nr. | Schwere | Befund | Ergebnis |
|---|---|---|---|
| R1 | mittel | Lange Notiz schiebt den Eurobetrag aus der Karte | behoben, Test ergänzt |
| R2 | mittel | Kein Hinweis auf den Home-Bildschirm, möglicher Datenverlust im Safari-Tab | Hinweis ergänzt, erscheint nur auf iPhone und iPad im Tab; auf dem iPhone geprüft |
| R3 | niedrig | Nach Zurückstellen der Uhr speichert die App nicht | behoben, Test ergänzt |
| R4 | niedrig | „Fertig“ im Notizfeld speichert sofort | behoben: schließt nur die Tastatur, Test ergänzt |
| R5 | niedrig | Falsche Meldung, wenn gespeicherte Daten verschwunden sind | behoben, Test ergänzt |
| R6 | niedrig | Ändern einer anderswo gelöschten Ausgabe geht still verloren | behoben: Hinweis, Test ergänzt |
| R7 | niedrig | Beiseitegelegte defekte Daten nicht erreichbar | behoben: Knopf zum Sichern, Test ergänzt |
| R8 | niedrig | Tests belegen weniger als ihr Name sagt | CSV wird ganz verglichen, Namen berichtigt, Teilen-Dialog nachgebildet, lange Notizen ergänzt |

## Fehler, den der Entwickler beim Beheben selbst gefunden hat
Nicht vom Reviewer gemeldet, aufgefallen beim Beheben von R5:

| Nr. | Schwere | Befund | Ergebnis |
|---|---|---|---|
| E1 | hoch (Datenverlust, aber seltene Lage) | Waren die gespeicherten Daten bei offener App verschwunden, verwarf Löschen oder ein neuer Kurs auch die noch angezeigten Ausgaben | behoben: Es wird nichts überschrieben, die App rät zu Sicherung und Wiederherstellen. Test für das Löschen ergänzt |

## Fehler, die der Auftraggeber findet
Keine. Der Test auf dem iPhone und in Excel ist bestanden.

## Zusätzliche unabhängige Prüfung
Ein Claude-Chat außerhalb dieses Ablaufs hat den Commit `5a70ff4` geprüft: kein Befund. E1 wurde dort auch für den Kurswechsel getestet. (Angabe des Auftraggebers)

## Korrekturrunden
- An der App: 1 (nach dem Review)
- Nur an den Tests: 3 (einmal T1, zweimal T2)

## Aufwand
- Zeitaufwand des Auftraggebers: 20 bis 25 Minuten (geschätzt)
- Sitzung laut /usage, Stand 11:36 Uhr: rechnerisch 3,37 $, KI-Arbeitszeit 10 min 11 s, Dauer 48 min 32 s
- Opus 5.6: 1,7k Eingabe, 77,7k Ausgabe, 2,7m Cache gelesen, 186,1k Cache geschrieben
- Reviewer nach Angabe des Entwicklers: rund 78.000 Tokens
- Nur zur Einordnung: Sitzungslimit von 11 % auf 22 %, ganzes Konto, bei zeitweise verdoppeltem Limit

Für den Vergleich mit Variante B zählt die Zeile „Sitzung laut /usage“.
