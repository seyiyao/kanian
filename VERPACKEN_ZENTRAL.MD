Gut.Jetzt machen wir es Enterprise-klar, ohne Emotion, ohne Marketing-Blabla.
Du bekommst:
1. Vollständige Stakeholder-Sichtanalyse

2. Produkt-Repositionierung

3. Enterprise-Verpackungsstrategie

4. Konkreter Umsetzungsplan (Phase + Datei + Aktion + Ziel/Warum)


Alles strukturiert.

---
 TEIL 1 – VOLLSTÄNDIGE SICHTWEISEN (Enterprise-Level)

---
 Geschäftsführer / Träger
Was sie wirklich wollen
Haftungsminimierung
Organisationssicherheit
Keine systematischen Mängel
MD-Stabilität
Steuerbarkeit mehrerer Häuser
Überblick ohne Detailtiefe
Eskalationsfähigkeit
Risikofrüherkennung

Sie denken in:
Risiko
Reputation
Geld
Strukturen
Verantwortlichkeit

Nicht in: Begehungen.

---
Ihr Kernproblem
„Wo habe ich Organisationsverschulden?“

---
Was deine App ihnen liefert (Enterprise formuliert)
Transparente Risikolage
Frühwarnsystem
Fristenmonitoring
Eskalationslogik
Trendanalyse über Zeit
Nachweisfähigkeit bei Prüfung


---
 Einrichtungsleitung / PDL
Was sie wollen
Keine Überraschungen
Klarheit
Aufgabenverteilung
weniger Konflikte
weniger Chaos vor Prüfungen
Planbarkeit

Sie denken in:
Alltag
Teamführung
Umsetzbarkeit
Druckreduktion


---
Ihr Kernproblem
„Ich verliere den Überblick.“

---
Was deine App liefert
Zentrale Maßnahmenliste
Fristenübersicht
Status-Transparenz
Team-Zuordnung
Nachvollziehbarkeit


---
 QmB
Was sie wollen
Struktur
Nachweisbarkeit
nicht Sündenbock sein
weniger Excel
weniger Chaos
echte Governance


---
Ihr Kernproblem
„Ich trage Verantwortung, aber habe keine Durchsetzungsmacht.“

---
Was deine App liefert
Automatische Maßnahmenvorschläge
Dokumentationskette
Verantwortungszuweisung
Wirksamkeitsnachweis
Prüfungsfähigkeit


---
 MD / Heimaufsicht / Gesundheitsamt
Sie wollen:
Systematik
Nachhaltigkeit
Nachweisbarkeit
Verantwortlichkeit
Wirksamkeitsprüfung
keine Wiederholungsfehler

Sie fragen:
„Wie stellen Sie sicher, dass erkannte Mängel strukturiert behoben werden und nachhaltig wirken?“
Deine App antwortet:
Mit einer geschlossenen Governance-Kette.

---
 TEIL 2 – PRODUKT NEU DEFINIEREN
Nicht:
Begehungs-App
Sondern:
> Digitales Qualitäts-Governance-System für Pflegeeinrichtungen


Oder härter:
> Haftungs- und Risikosteuerungssystem für Pflegeorganisationen



---
 TEIL 3 – ENTERPRISE VERPACKUNG
Du brauchst 3 Ebenen:

---
Ebene 1 – Operativ (PDL / QmB)
Begehung
Maßnahmen
Fristen
Teams
Tickets


---
Ebene 2 – Governance (Leitung)
Offene Maßnahmen
Überfällige
Negativtrend
Wiederholungsquote
Bearbeitungszeit


---
Ebene 3 – Executive (Träger)
5 Kennzahlen:
1. Gesamt-Risikotrend

2. Kritische Prüfbereiche

3. Überfällige Maßnahmen %

4. Durchschnittliche Umsetzungsdauer

5. Wiederholungsquote


Das verkauft.

---
 TEIL 4 – ENTERPRISE UMSETZUNGSPLAN
Jetzt konkret mit Dateien.

---
 PHASE 1 – Executive Dashboard

---
 Datei:
src/modules/qualitaetsradar/controllers/stats/stats.overview.controller.js
 Aktion:
Erweitern um:
offeneMassnahmenCount
overdueCount
avgCompletionTime
negativQuoteTrend
repeatIssueRate

 Ziel:
Management-taugliches KPI-Dashboard.
Warum: Geschäftsführer denken in Kennzahlen.

---
 PHASE 2 – Wirksamkeitsnachweis-Modul

---
 Datei:
actions.freigeben.controller.js
 Aktion:
Nach Erledigung: Trigger für Wirksamkeitsprüfung (Follow-Up-Flag)

---
 Datei:
massnahmen.status.service.js
 Aktion:
Neuer Status: wirksamkeitsprüfung

---
 DB:
Tabelle ergänzen:
massnahmen_followup
massnahme_id
followup_date
followup_result
repeated_issue (boolean)

 Ziel:
Nachweis, dass Maßnahme nachhaltig wirkt.
MD-relevant.

---
 PHASE 3 – Risiko-Klassifizierung

---
 Datei:
actions.freigeben.controller.js
 Aktion:
Feld ergänzen:
risk_level
low / medium / high / critical

---
 Model:
begehungen_massnahmen
Spalte hinzufügen:
risk_level

---
 Ziel:
Nicht alle Maßnahmen gleich behandeln.
Enterprise-Governance.

---
 PHASE 4 – Eskalationslogik

---
 Datei:
massnahmen.status.service.js
 Aktion:
Wenn:
status = offen
due_date < NOW()

→ automatische Eskalation

---
 Integration:
Notification-Service erweitern

---
 Ziel:
Fristen werden aktiv überwacht.
Haftungsminimierung.

---
 PHASE 5 – Wiederholungsanalyse

---
 Datei:
actions.service.js
 Aktion:
Bei Vorschlag prüfen:
Wie oft gleiche frage_id negativ?
Über Zeitraum X?

Kennzahl speichern.

---
 Ziel:
Strukturelle Risiken sichtbar machen.

---
 PHASE 6 – Executive Export

---
 Datei:
export.stats.pdf.controller.js
 Aktion:
Management-Version erzeugen:
KPIs
Trends
kritische Bereiche

Nicht nur Detaildaten.

---
 Ziel:
Prüfungsmappe auf Knopfdruck.

---
 PHASE 7 – Mandantenübergreifende Träger-Sicht (optional)
Falls Multi-Haus:
 Neues Modul:
tenant-aggregate.dashboard.controller.js
 Aktion:
Aggregierte KPI über alle Häuser.

---
 Ziel:
Träger-Argument.

---
 ENTERPRISE POSITIONIERUNG NACH IMPLEMENTIERUNG
Dann kannst du sagen:
> Unser System stellt nicht nur Begehungen digital dar, sondern schafft eine geschlossene Qualitäts-Governance-Kette mit Fristenkontrolle, Risikobewertung, Eskalationsmechanismus und Wirksamkeitsnachweis – prüfungssicher und haftungsreduzierend.


Das ist Enterprise.

---
 WICHTIG
Bevor du alles baust:
Baue Phase 1 + Phase 2.
Dashboard + Wirksamkeitsnachweis.
Das ist 80% des Verkaufsarguments.

---
 Letzte ehrliche Einschätzung
Dein System ist bereits:
Solide.
Aber noch nicht: Enterprise-verpackt.
Das ist ein Unterschied.
Du brauchst keine 20 neuen Features.
Du brauchst:
KPI-Übersetzung
Wirksamkeitsmodul
Risikoebene
Eskalation

Dann ist es kein Tool mehr.
Dann ist es Governance-Infrastruktur.

---
Wenn du willst, gehe ich jetzt noch tiefer:
 Ich definiere dir die 5 exakten Executive-KPIs mit Berechnungslogik.
Oder wir analysieren: Was davon ist realistisch in 60 Tagen umsetzbar?
Du entscheidest.
