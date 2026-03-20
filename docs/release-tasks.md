# 🔝 Release-Checkliste – Aufgaben- & Tickets-Modul

🎯 **Ziel**

Diese Checkliste ist **Pflicht vor jedem Release** des Aufgaben-/Tickets-Moduls.  
Sie stellt sicher, dass Rollen, Rechte, UX und Audit-Anforderungen
eines professionellen SaaS-Systems erfüllt sind.

⛔ Ein Release ohne vollständig abgehakte Liste ist **nicht zulässig**.

---

## 👥 Rollen & Berechtigungen

- [ ] **Employee**
  - [ ] Sieht nur „Meine Aufgaben“
  - [ ] Sieht **kein Kanban**
  - [ ] Kann nur eigene Aufgaben bearbeiten
  - [ ] Erkennt jederzeit den nächsten Schritt

- [ ] **Lead**
  - [ ] Sieht Team-Übersicht
  - [ ] Kann Aufgaben zuweisen
  - [ ] Kann Status gemäß Flow ändern
  - [ ] Sieht Kanban

- [ ] **QM**
  - [ ] Sieht QM-Dashboard
  - [ ] Sieht nur geprüfte & abgeschlossene Aufgaben
  - [ ] Kann **eigene Aufgaben erstellen**
  - [ ] Kann **eigene Aufgaben abschließen**
  - [ ] Kann **keine fremden Aufgaben ändern**
  - [ ] Kann **keine Zuweisungen ändern**
  - [ ] UI ist faktisch **read-only** (außer eigene Aufgaben)

---

## 🧭 UX & Produktlogik

- [ ] Leere Zustände beantworten: **„Was soll ich jetzt tun?“**
- [ ] Jede Detailseite zeigt einen **klaren nächsten Schritt**
- [ ] Keine technischen Begriffe im UI (z. B. Status-Codes)
- [ ] Statusänderungen sind nachvollziehbar & logisch
- [ ] Abschluss fühlt sich **final & eindeutig** an

---

## 🧾 Audit & Historie

- [ ] Jede relevante Aktion erzeugt einen Audit-Eintrag
- [ ] Audit-Texte sind fachlich verständlich
- [ ] Status-Overrides sind klar gekennzeichnet
- [ ] Historie zeigt:
  - [ ] Wer?
  - [ ] Wann?
  - [ ] Von → Zu?

---

## 📤 Exporte

- [ ] CSV-Export funktioniert
- [ ] PDF-Export funktioniert
- [ ] Exporte enthalten:
  - [ ] Ticket-/Aufgaben-Nr.
  - [ ] Status (lesbar)
  - [ ] Ersteller
  - [ ] Verantwortlicher
  - [ ] Zeitstempel
  - [ ] Tenant-Referenz
- [ ] Export ist QM- & Audit-tauglich

---

## 🧪 Smoke-Tests

- [ ] 5-Minuten-Test **bestanden**
- [ ] Erstnutzer versteht den Flow ohne Erklärung
- [ ] Keine Rolle sieht Funktionen, die sie nicht braucht
- [ ] Fehlerfälle zeigen verständliche Meldungen

👉 Referenz: `docs/5min-task-test.md`

---

## 🚀 Release-Freigabe

| Status | Bedeutung |
|------|----------|
| ✅ Alle Punkte erfüllt | Release freigegeben |
| ⚠️ Einzelne Punkte offen | Release blockiert |
| ❌ Kritische Punkte offen | Kein Release |

---

**Freigegeben von:** ______________________  
**Datum:** ______________________  
**Version / Commit:** ______________________
