# 🔒 KANIAN – REGLES METIER

# Layout Architecture 1.0
(Enterprise UI Domain Separation)

---

## Status

Version: 1.0  
Status: Verbindlich  
Gültig ab: sofort  
Geltungsbereich: gesamte Plattform

---

# 1 Ziel

Diese Datei definiert die verbindliche Layout-Architektur der KANIAN Plattform.

Sie stellt sicher:

Trennung Plattform UI  
Trennung Tenant Admin UI  
Trennung Business UI  
Trennung Auth UI

Diese Regeln sind Teil der Sicherheitsarchitektur.

Layouts sind Bestandteil der Security Boundary.

---

# 2 Layout Domains

KANIAN verwendet vier Layout-Domänen.

Core Layout  
Admin Layout  
Business Layout  
Auth Layout

Diese Layouts dürfen nicht vermischt werden.

---

# 3 Core Layout

Pfad:

src/core/admin/views/core-layout.ejs

Zweck:

Plattformsteuerung  
Tenant Verwaltung  
Systemadministration  
Support

Zulässig:

superadmin  
core-admin

Unzulässig:

Businessrollen  
Tenant Admin

Core Layout darf niemals innerhalb der Tenant Anwendung verwendet werden.

---

# 4 Admin Layout

Pfad:

views/admin-layout.ejs

Zweck:

Tenant Administration

Benutzerverwaltung  
Rollenverwaltung  
Teams  
Audit

Zulässig:

system_role = admin

Unzulässig:

superadmin  
employee  
lead  
expert  
management  
qm

Admin Layout gehört zur TENANT ADMIN DOMAIN.

---

## 4.1 Admin Cockpit

Das Admin Layout implementiert das Tenant Admin Cockpit.

Das Admin Cockpit dient ausschließlich der Mandantenadministration.

Funktionen:

Benutzerverwaltung
Rollenverwaltung
Teamverwaltung
Permissions
Audit Log
Systemdiagnose

Das Admin Cockpit ist keine Business Anwendung.

Unzulässig im Admin Cockpit:

Tasks
Qualitätsradar
Business Reports
Module Subnavigation
Tenant Sidebar

Das Admin Cockpit verwendet ausschließlich:

Admin Header
Admin Panels
Admin KPI Row

Navigation erfolgt über:

Top Navigation (Global)
Cockpit Panels (Domain Navigation)

Diese Architektur verhindert Navigation Leakage zwischen Admin Domain und Business Domain.

# 5 Business Layout

Pfad:

views/layout.ejs

Zweck:

Tenant Anwendung

Dashboard  
Tasks  
Qualitätsradar  
Reports

Zulässig:

employee  
lead  
expert  
management  
qm

Unzulässig:

superadmin  
core-admin

---

# 6 Auth Layout

Pfad:

views/partials/auth-layout.ejs

Zweck:

Login  
Password Reset  
Session Recovery

Auth Layout darf keine Business Navigation enthalten.

Unzulässig:

Sidebar  
Module Subnavigation  
User Navigation

---

# 7 Layout Isolation (Hard Rule)

Folgende Kombinationen sind unzulässig:

Admin Layout innerhalb Business Route  
Core Layout innerhalb Tenant Route  
Business Layout im Auth Bereich  
Auth Layout innerhalb App Navigation

Admin Layout darf keine Business Partials laden.

Unzulässig:

views/partials/sidebar.ejs
views/partials/module-subnav.ejs

Business Layout darf keine Admin Partials laden.

Unzulässig:

views/partials/admin-header.ejs
---

# 8 Layout Auswahl

Layout wird ausschließlich serverseitig bestimmt.

Unzulässig:

Layoutsteuerung durch Query Parameter  
Layoutsteuerung durch Client

Layout wird gesetzt durch Controller.

Beispiel:

res.render('page', { layout: 'layout' })
res.render('admin-page', { layout: 'admin-layout' })

---

# 9 Sicherheitsanforderungen

Alle Layouts müssen enthalten:

CSRF Token  
CSP Nonce  
Session Kontext

Diese Werte werden über res.locals gesetzt.

---

# 10 CSS Isolation

Layouts verwenden getrennte CSS Dateien.

Business → /css/main.css  
Admin → /css/admin/admin.css  
Core → /css/core.css

---

# 11 Script Security

Inline Scripts müssen CSP Nonce verwenden.

nonce="<%= cspNonce %>"

---

# 12 Template Safety

Templates müssen defensive defaults verwenden.

typeof variable !== 'undefined'

---

# 13 Governance

Änderungen an Layouts erfordern:

Code Review  
Security Review  
UI Regression Test

---

# Version

KANIAN_LAYOUT_ARCHITECTURE_REGLES_METIER_1.0