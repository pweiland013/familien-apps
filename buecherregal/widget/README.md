# Bücherregal-Widget fürs iPhone

Zeigt ein Bild des Regals auf dem Homescreen und öffnet beim Antippen die App. Der Umweg ist nötig, weil Web-Apps kein eigenes Widget mitbringen und das Fotos-Widget nur Fotos öffnet.

Ablauf beim Antippen: Widget (Scriptable) → Kurzbefehl `Regal` → Bücherregal.

## Voraussetzungen
- Bücherregal über Safari zum Home-Bildschirm hinzugefügt
- iCloud Drive eingeschaltet
- App [Scriptable](https://scriptable.app) installiert und einmal geöffnet

## Einrichten
1. **Kurzbefehl:** In der App Kurzbefehle einen neuen Kurzbefehl mit der Aktion „URL öffnen“ anlegen und genau `Regal` nennen. Adresse:
   ```text
   webapp://pweiland013.github.io/familien-apps/buecherregal/
   ```
   Einmal starten: Das eigene Regal muss sich öffnen.
2. **Bild:** Im Bücherregal ganz unten „Bild fürs Widget“, Größe wählen, „Bild sichern“, „In Dateien sichern“, iCloud Drive, Ordner `Scriptable`. Den Dateinamen nicht ändern.
3. **Skript:** `Buecherregal.js` in denselben Ordner legen. In Scriptable antippen und mit ▶ prüfen, ob das Bild erscheint.
4. **Widget:** Scriptable-Widget in derselben Größe hinzufügen, gedrückt halten, „Widget bearbeiten“, als Script `Buecherregal` wählen.

## Bild erneuern
Schritt 2 wiederholen und „Ersetzen“ wählen. Das Widget zieht nach einer Weile nach.

## Bekannte Grenzen
- Beim Antippen erscheinen kurz Scriptable und Kurzbefehle.
- `webapp://` ist von Apple nicht dokumentiert und kann mit einem iOS-Update wegfallen.
- Direkt aus Scriptable öffnete der `webapp://`-Link die App nicht, deshalb der Kurzbefehl.
- „App öffnen“ in Kurzbefehle listete die Web-App im Test nicht auf.
- Liegen mehrere Apps dieser Adresse auf demselben iPhone, könnte iOS die falsche öffnen (nicht getestet).
