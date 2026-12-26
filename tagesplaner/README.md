# Tagesplaner

Web-App ohne Server und Konto. Alle Einträge liegen im `localStorage` des Geräts (Schlüssel `tagesplaner-v1`).

## Termine aus dem iPhone-Kalender übernehmen
Eine Web-App darf nicht selbst auf den Kalender zugreifen. Ein Kurzbefehl kopiert die Termine, in der App werden sie eingefügt.

### Kurzbefehl anlegen
Name: `Termine für Planer`. Aktionen in dieser Reihenfolge:

| Nr. | Aktion | Einstellung |
|---|---|---|
| 1 | Kalenderereignisse suchen | **Alle** Bedingungen; Startdatum innerhalb der nächsten 60 Tage; Kalender ist *gewünschter Kalender* |
| 2 | Mit jedem wiederholen | aus **Kalenderereignisse**; nicht die Aktion „Wiederholen“ mit Anzahl nehmen |
| 3 | Text (in der Wiederholung) | dreimal die Variable „Objekt wiederholen“, eingestellt auf **Startdatum**, **Enddatum** und **Titel**, dazwischen ` \| ` |
| 4 | Wiederholung beenden | entsteht automatisch |
| 5 | Text kombinieren | Ergebnisse der Wiederholung, **Neue Zeilen** |
| 6 | In Zwischenablage kopieren | |

Zwei Filter „Kalender ist …“ zusammen mit „Alle“ finden nichts, weil ein Termin nur in einem Kalender liegt. Ein Kurzbefehl mit zwei Kalendern über eine Variable hat beim ersten Versuch nicht funktioniert.

### Benutzen
1. Kurzbefehl starten.
2. In der App: Termine, „Aus Kalender“, „Einfügen“, Anzahl prüfen, „Übernehmen“.

Jede Übernahme ersetzt die künftigen Termine aus dem Kalender. Bereich, Fahrzeit und Notiz bleiben bei gleichem Titel erhalten, selbst eingetragene Termine ebenso.

Zeilenformat: `Start | Ende | Titel`. Erkannt werden ISO-Datum, `15.01.2027, 15:00` und `15. Jan. 2027 um 15:00`.

## Stundenplan aus einer Datei laden
Unter „Schule“, „Aus Datei laden“. Ersetzt nur den Stundenplan. `wd` ist der Wochentag (1 = Montag).

```json
{
  "app": "tagesplaner-stundenplan",
  "lessons": [
    { "wd": 1, "start": "08:00", "end": "08:45", "name": "Mathe" }
  ]
}
```

## Reihenfolge selbst festlegen
Am Griff mit den sechs Punkten ziehen, in den To-do-Listen und im Tagesplan. Feste Zeiten (Schule, Termine, Hobbys mit Uhrzeit) lassen sich nicht verschieben. Gespeichert wird in `tasks.*.pos` (Listen) und `settings.plan[Datum]` (Tagesplan).

## Hinweise für Änderungen
- `index.html` enthält die ganze App, `ferien.js` die Ferien und Feiertage bis 2030.
- Bei jeder Änderung in `sw.js` die Nummer in `CACHE` erhöhen.
- Vorhandene Daten müssen lesbar bleiben: neue Felder in `clean()` mit einem Standardwert ergänzen.
- Beispiele in Code und Doku immer erfinden, nie echte Einträge verwenden.
