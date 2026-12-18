# NEXUS

[Netzwerk öffnen](https://christian1binder.github.io/nexus/) · [Apps](https://christian1binder.github.io/nexus/#apps) · [Statistik](https://christian1binder.github.io/nexus/#statistik)

Animierte Übersicht der öffentlichen GitHub-Projekte von Christian1Binder. NEXUS selbst und private Repositories sind ausgenommen. Läuft als statische Website ohne Build, externe Bibliotheken, Trackingdienst oder Zugangsdaten.

## Bedienung

- Ein Knoten zeigt Details. Die Schaltfläche darunter öffnet die App oder das Repository.
- Pfeiltasten wechseln die Gruppe von sechs Projekten. Mit / öffnet sich die Suche. Der Stern speichert Favoriten lokal.
- Über den Schalter rechts oben lassen sich Animation und Status ändern. Die Voreinstellung berücksichtigt die Bewegungsreduktion des Betriebssystems.
- Ein Klick auf GitHub im Seitenkopf aktualisiert die Projektdaten. NEXUS fragt beim Start und alle 30 Minuten im sichtbaren Tab die öffentliche API ab. Cache bedeutet, dass der letzte lokale Stand oder die öffentliche Momentaufnahme vom 18.12.2026 angezeigt wird.

## Entwürfe

Ein aktiver Pages-Link sagt nichts über den Entwicklungsstand aus. Ein Entwurf mit Link erhält „Vorschau“, ohne Link „Zum Repository“. Die Regeln gelten in dieser Reihenfolge.

1. Lokaler Status in den Einstellungen. „Automatisch“ entfernt die lokale Ausnahme.
2. Archivierte Repositories erhalten „Archiviert“.
3. Das GitHub-Topic entwurf, draft, wip, prototype, prototyp oder work-in-progress oder ein entsprechender Hinweis in der Beschreibung markiert einen Entwurf. Das Topic released, stable oder freigegeben setzt eine Freigabe. Widersprüchliche Entwurfshinweise haben Vorrang.
4. Die Liste drafts in [catalog.js](catalog.js) markiert vorläufig eingestufte Projekte. Hier stehen auch Kategorien, feste Startpfade und externe Websites. Leere Repositories ohne App-Link gelten automatisch als Entwurf.
5. Die übrigen Einträge zeigen ihren Veröffentlichungsort. „GitHub Pages“ bedeutet aktivierte Pages-Funktion, keine Prüfung der Erreichbarkeit oder Freigabe.

## Was wird gezählt?

- Lokale Starts zählen Klicks auf die Startschaltfläche dieses Browsers. Sie erfassen weder Direktzugriffe auf die Zielseiten noch eindeutige Besucher. Die Einträge liegen ausschließlich im lokalen Browserspeicher. Beim nächsten Start einer App werden Einträge älter als 90 Tage verworfen.
- Push-Datum, Größe, Stars und Forks stammen aus GitHub. Die Commits betreffen den Standardbranch. Das Diagramm nutzt bis zu 100 aktuelle Commits, ersatzweise bis zu 30 aus der Momentaufnahme. Ein Pluszeichen markiert einen möglicherweise unvollständigen Zeitraum.
- „GitHub-Traffic“ öffnet die geschützte GitHub-Ansicht für Repository-Aufrufe und Klone. Die Website enthält keine privaten Traffic-Daten. Für appübergreifende Besucherzahlen ist eine separate Messung in den Ziel-Apps nötig.
- Die bewegten Partikel sind dekorativ und zeigen keine einzelnen Besucher an.

## Betrieb

GitHub Pages veröffentlicht main aus dem Stammverzeichnis. Für den lokalen Betrieb reicht das Öffnen der index.html. Alle Dateien im selben Verzeichnis belassen.
