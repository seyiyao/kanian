# 🛡️ Sanovia Admin-Panel & Security Center Testplan

## Allgemein
- [x] Login funktioniert
- [x] Session persistiert korrekt

## Nutzerverwaltung
- [x] Benutzerübersicht zeigt ALLE Benutzer an
- [x] Rollenauswahl funktioniert mit dynamischen Rollen
- [x] Rollenwechsel funktioniert korrekt
- [x] Selbst-Rollenwechsel ist gesperrt (Admin kann sich selbst nicht downgraden)
- [x] Benutzer löschen funktioniert
- [x] Passwort zurücksetzen funktioniert
- [x] Erfolgsmeldungen und Fehlermeldungen korrekt sichtbar

## Rollen- & Rechteverwaltung
- [x] Rollenübersicht aufrufbar
- [x] Berechtigungsübersicht aufrufbar
- [x] Berechtigungen korrekt geladen (genutzt vs. ungenutzt)

## Security Center
- [x] Passwortregeln sichtbar
- [x] Letzte Passwortänderungen für jeden Benutzer korrekt sichtbar
- [x] Keine Fehler bei User ohne Passwort-Änderungen

## Fehlerbehandlung
- [x] Fehlerhafte Eingaben geben verständliche Fehlermeldungen
- [x] 500er Errors zeigen schöne Fehlerseite

## Backup & Export
- [x] Backup Download funktioniert
- [x] Exporte CSV / PDF funktionieren

---

✅ Ergebnis: Nach Durchführung aller Tests > Freigabe für Produktion 🚀
