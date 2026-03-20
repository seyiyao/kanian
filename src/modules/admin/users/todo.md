Sehr gute Idee. Für **KANIAN (Healthcare / Governance / Audit)** ist es sinnvoll, solche Dinge **geplant und dokumentiert** einzubauen statt ad-hoc.
Ich mache dir eine **Enterprise-To-Do-Liste**, die du später sauber implementieren kannst.

Ich strukturiere sie so, wie du es magst:

**Phase + Ziel + Aktion + Datei + Risiko**

---

# 🔐 KANIAN Security Hardening – Password Reset

## Enterprise To-Do Plan (Must Have)

---

# Phase 1 — Reset Abuse Protection

## Ziel

Verhindern, dass Administratoren oder Scripts massenhaft Passwörter zurücksetzen.

## Aktion

Rate-Limit für Passwort-Resets einbauen.

Regel:

```
max 3 Passwort-Resets pro Admin innerhalb 1 Stunde
```

Wenn überschritten:

```
HTTP 429
Password Reset Rate Limit exceeded
```

---

## Umsetzung

### Datei

```
src/modules/admin/users/controllers/user-reset-password.controller.js
```

### Neue Funktion

```
checkPasswordResetRateLimit()
```

Logik:

```
security_events
WHERE event_type = PASSWORD_RESET
AND user_id = admin
AND created_at > now() - 1 hour
```

Wenn >3 → blockieren.

---

## Risiko ohne Maßnahme

Admin könnte:

```
100 Accounts resetten
```

→ Security-Incident

---

# Phase 2 — Reset Self-Protection

## Ziel

Admin darf **sein eigenes Passwort nicht resetten**.

Warum:

```
Audit Bypass
Session Bypass
```

---

## Aktion

Blockieren:

```
if (user_id === admin.id)
```

Fehlermeldung:

```
Eigenes Passwort darf nicht zurückgesetzt werden.
```

---

## Datei

```
user-reset-password.controller.js
```

---

# Phase 3 — Security Event Logging

## Ziel

Alle Passwort-Resets müssen in **security_events** gespeichert werden.

Nicht nur Audit.

Audit = Governance
Security Events = Security Monitoring

---

## Aktion

Beim Reset zusätzlich loggen:

```
event_type: PASSWORD_RESET
admin_id
target_user_id
ip
user_agent
timestamp
```

---

## Tabelle

```
security_events
```

---

## Vorteil

Später möglich:

```
Security Dashboard
Anomaly Detection
SIEM Export
```

---

# Phase 4 — Reset Notification

## Ziel

Benutzer wird informiert, wenn sein Passwort geändert wurde.

---

## Aktion

E-Mail senden:

```
Ihr Passwort wurde von Administrator geändert.
Zeitpunkt: ...
IP: ...
Wenn Sie das nicht waren → Support kontaktieren.
```

---

## Datei

Neuer Mailer:

```
src/tenant/mailer/passwordResetMailer.js
```

---

## Vorteil

Verhindert:

```
heimliche Passwortübernahmen
```

---

# Phase 5 — Reset Cooldown

## Ziel

Verhindern, dass ein User ständig resetet wird.

---

## Aktion

Regel:

```
Passwort darf nur alle 10 Minuten resetet werden
```

Check:

```
password_history
WHERE user_id = target
AND created_at > now() - 10 minutes
```

---

## Vorteil

Schützt gegen:

```
Admin Fehler
Script Missbrauch
```

---

# Phase 6 — Remove Plain Password Display

## Ziel

Admin sieht **Passwort nicht mehr im UI**.

---

## Neuer Flow

```
Admin → Reset
↓
User bekommt Reset Link
↓
User setzt eigenes Passwort
```

---

## Umsetzung

Neue Tabelle:

```
password_reset_tokens
```

---

## Späterer Flow

```
/auth/reset-password/:token
```

---

# Phase 7 — Governance Hardening

## Ziel

Password Reset wird **High Risk Event**.

---

## Aktion

Audit Event erweitern:

```
risk_level: HIGH
category: SECURITY
```

---

## Vorteil

Im Audit Dashboard sichtbar:

```
Security Critical Events
```

---

# Phase 8 — Security Dashboard (optional)

## Ziel

Security Monitoring für Admin.

---

## Dashboard KPIs

```
Password resets today
Password resets last 7 days
Resets by admin
Resets by user
Suspicious resets
```

---

## Datei

```
src/modules/security/dashboard
```

---

# 📊 Zusammenfassung (KANIAN Enterprise Security)

| Phase   | Feature             | Wichtigkeit |
| ------- | ------------------- | ----------- |
| Phase 1 | Reset Rate Limit    | 🔴 Kritisch |
| Phase 2 | Self Reset Block    | 🔴 Kritisch |
| Phase 3 | Security Event Log  | 🔴 Kritisch |
| Phase 4 | Reset Notification  | 🟠 Hoch     |
| Phase 5 | Reset Cooldown      | 🟠 Hoch     |
| Phase 6 | Reset Link Flow     | 🟡 Mittel   |
| Phase 7 | Governance Risk Tag | 🟡 Mittel   |
| Phase 8 | Security Dashboard  | 🟢 Optional |

---

# ⭐ Meine Empfehlung für KANIAN

**Must Have (wirklich wichtig):**

```
Phase 1
Phase 2
Phase 3
Phase 4
```

Das ist **Enterprise SaaS Standard**.

---

Wenn du möchtest, kann ich dir zusätzlich noch eine **extrem wichtige Security-Liste für dein gesamtes System** erstellen:

**„KANIAN Security Hardening 1.0 (ISO / Healthcare Ready)”**

Das sind etwa **12 Maßnahmen**, die dein System wirklich auf **Enterprise-Niveau** bringen.
