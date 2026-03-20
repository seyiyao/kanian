# 🔝 5-Minuten-Produktions-Test – Tasks / Tickets

🎯 **Ziel**

Dieser Test prüft in maximal **5 Minuten**, ob das Tasks-/Tickets-Modul
für einen neuen Nutzer **ohne Erklärung verständlich und benutzbar** ist.

👉 Maßstab:  
**„Ein Erstnutzer versteht den Flow intuitiv.“**

---

## 👤 Testrolle

Standard-Test mit:

- Rolle: **Employee**
- Voraussetzungen:
  - Eingeloggt
  - Keine vorherige Nutzung (Intro sichtbar beim ersten Aufruf)

Optional:
- Wiederholen als **Lead** (Team-Flow)
- Wiederholen als **QM** (Review-Flow)

---

## ⏱️ Testdauer

⏰ **Maximal 5 Minuten**  
⛔ Wenn etwas erklärt werden muss → **Test nicht bestanden**

---

## ✅ Testskript (Schritt für Schritt)

---

### **1️⃣ Aufgabe anlegen**

**Aktion**

- Menü → „Neue Aufgabe“ / „Neues Ticket“
- Titel eingeben
- Beschreibung eingeben
- Speichern

**Erwartung**

- Aufgabe wird erfolgreich erstellt
- Nutzer landet automatisch auf der Detailseite
- Klar erkennbar:
  - Titel
  - Status = „Offen“
  - Konkrete Handlungsaufforderung („Was soll ich jetzt tun?“)

✅ **Bestanden**, wenn kein Nachdenken nötig ist

---

### **2️⃣ Aufgabe öffnen**

**Aktion**

- Zur Übersicht „Meine Aufgaben“
- Soeben erstellte Aufgabe anklicken

**Erwartung**

- Detailseite öffnet sich
- Status-Stepper ist sichtbar
- Klar erkennbar:
  - Wo stehe ich?
  - Was ist der nächste Schritt?

❌ **Durchgefallen**, wenn unklar ist, was zu tun ist

---

### **3️⃣ Status ändern**

**Aktion**

- Button „Übernehmen“ oder „In Bearbeitung“
- Danach „Zur Prüfung freigeben“

**Erwartung**

- Status ändert sich korrekt
- UI zeigt den neuen Status sofort
- „Nächster Schritt“-Hinweis passt zum Status

⚠️ **Warnsignal**, wenn:
- Button unerwartet fehlt
- Aktion nicht erklärt ist

---

### **4️⃣ Kommentar hinzufügen**

**Aktion**

- Kommentar schreiben
- Optional: Anhang hinzufügen
- Kommentar speichern

**Erwartung**

- Kommentar erscheint sofort
- Autor + Zeitstempel sichtbar
- Keine Seitenerklärung nötig

✅ Kommentar-Flow muss selbsterklärend sein

---

### **5️⃣ Aufgabe erledigen**

**Aktion**

- Status auf „Erledigt“ setzen
- Bestätigungsdialog lesen & bestätigen

**Erwartung**

- Deutlicher Hinweis:
  - Aufgabe ist abgeschlossen
  - Keine weiteren Änderungen möglich
- Status = „Erledigt“
- Historie aktualisiert

🎯 Abschluss fühlt sich **final, eindeutig und unumkehrbar** an

---

## 🧠 UX-Check (nach dem Test)

Beantworte **ehrlich**:

- ❓ Wusstest du jederzeit, was zu tun ist?
- ❓ Gab es Begriffe, die verwirrten?
- ❓ War klar, warum manche Buttons sichtbar / unsichtbar sind?
- ❓ War der Abschluss eindeutig?

👉 **Wenn eine Antwort „Nein“ ist → Verbesserung nötig**

---

## 🟢 Ergebnisbewertung

| Ergebnis | Bedeutung |
|-------|---------|
| ✅ Bestanden | Go-Live bereit |
| ⚠️ Teilweise | UX nachschärfen |
| ❌ Nicht bestanden | Blocker vor Release |

---

## 📌 Notizen / Feedback

_(frei ausfüllen nach Test)_

