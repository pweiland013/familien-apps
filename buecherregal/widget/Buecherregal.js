// Widget: zeigt das Bild aus der Buecherregal-App und oeffnet sie beim Antippen
var fm = FileManager.iCloud();
var ordner = fm.documentsDirectory();
var namen = ["mittel", "gross", "klein"];
if (config.widgetFamily == "small") namen = ["klein", "mittel", "gross"];
if (config.widgetFamily == "large") namen = ["gross", "mittel", "klein"];

var widget = new ListWidget();
var gefunden = false;
for (var i = 0; i < namen.length; i++) {
  var pfad = fm.joinPath(ordner, "regal-widget-" + namen[i] + ".jpg");
  if (!gefunden && fm.fileExists(pfad)) {
    await fm.downloadFileFromiCloud(pfad);
    widget.backgroundImage = fm.readImage(pfad);
    gefunden = true;
  }
}
if (!gefunden) widget.addText("Kein Regalbild im Ordner Scriptable gefunden");

// startet den Kurzbefehl "Regal", der die App oeffnet
widget.url = "shortcuts://run-shortcut?name=Regal";
Script.setWidget(widget);
if (!config.runsInWidget) await widget.presentMedium();
Script.complete();
