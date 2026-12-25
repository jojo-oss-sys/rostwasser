# Rostwasser

Ein Western-Krimi für die Leinwand und eure Handys. 4 bis 8 Spieler, am schönsten zu fünft, etwa eine Stunde.

**Spielen:** https://jojo-oss-sys.github.io/rostwasser/

1. Auf dem großen Bildschirm „Stadt öffnen“ wählen. Dort erscheint ein QR-Code.
2. Alle scannen ihn mit dem Handy, geben ihren Namen ein und suchen sich eine Figur aus.
3. Los geht’s. Fehlt jemand, spielt der Computer mit.

## Wie das ohne Server geht

Der Spieltisch läuft im Browser der Leinwand. Die Handys sprechen mit ihm über einen öffentlichen Vermittler
(MQTT über WebSocket, drei Anbieter zur Auswahl). Alle Nachrichten sind mit einem Schlüssel aus dem Tischcode
verschlüsselt (AES-GCM). Gespeichert wird nur im eigenen Browser.

Mitgelieferte Bibliotheken: three.js und qrcode-generator, beide MIT-Lizenz, siehe `LIZENZEN.txt`.
