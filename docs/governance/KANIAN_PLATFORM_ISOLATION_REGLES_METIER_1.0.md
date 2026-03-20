Perfekt.
Bevor wir irgendetwas umbauen, wird **die Trennung verbindlich dokumentiert**.

Unten bekommst du eine **vollständig ersetzbare, enterprise-taugliche `.md`-Datei** für deine Plattform-Trennung.

Diese Datei ist die oberste Architektur-Regel für Core ↔ Tenant Isolation.

---

# 📄 Datei

```
docs/governance/KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.0.md
```

---

# 🔒 KANIAN – REGLES MÉTIER

# Plattform-Isolation 1.0

*(Core ↔ Tenant Trennung – Enterprise Hardened)*

---

## Status

Verbindlich
Version: 1.0
Gültig ab: sofort
Gilt für: Gesamtplattform

---

# 1️⃣ Grundprinzip

KANIAN besteht aus zwei strikt getrennten Sicherheitsdomänen:

1. **Core-App (Plattform-Ebene)**
2. **Tenant-App (Produkt-Ebene)**

Diese beiden Domänen:

* dürfen niemals Session-Daten teilen
* dürfen niemals Benutzerkontexte teilen
* dürfen niemals operative Daten austauschen
* dürfen niemals gegenseitige Authentifizierung akzeptieren

Es existiert **keine hybride Identitätsschicht**.

---

# 2️⃣ Architektur-Topologie

## 2.1 Prozesse

Core und Tenant laufen als:

* getrennte Express-Instanzen
* getrennte Prozesse
* getrennte Ports

Beispiel:

```
core.localhost:3000
demo.localhost:4000
```

Eine gemeinsame Express-App ist unzulässig.

---

## 2.2 Code-Isolation

Core darf keine Module aus Tenant importieren.
Tenant darf keine Module aus Core importieren.

Zulässig ist ausschließlich:

```
/shared/utils
```

Shared darf enthalten:

* Logger
* Crypto
* UUID
* Validierung
* Hilfsfunktionen

Shared darf nicht enthalten:

* Auth-Logik
* DB-Logik
* Business-Domain
* Mandantenlogik

---

# 3️⃣ Session-Isolation

## 3.1 Separate Cookies

Core:

```
name: core.sid
domain: core.localhost
```

Tenant:

```
name: tenant.sid
domain: .localhost
```

Die Cookie-Namen dürfen niemals identisch sein.

---

## 3.2 Separate Session-Objekte

Core:

```
req.session.coreUser
```

Tenant:

```
req.session.tenantUser
```

Unzulässig:

* req.session.user
* req.session.identity
* req.session.ownerUser
* Mischstrukturen

Eine Session darf niemals beide Identitäten enthalten.

---

## 3.3 Keine Cross-Domain-Prüfung

Unzulässig:

```
if (req.session.coreUser) ...
```

im Tenant-Code.

Unzulässig:

```
if (req.session.tenantUser) ...
```

im Core-Code.

---

# 4️⃣ Datenbank-Isolation

## 4.1 Core

Core darf ausschließlich:

* Meta-DB nutzen
* Tenant-Konfiguration verwalten
* Setup-Tokens erzeugen

Core darf niemals:

* Tenant-Datenbank öffnen
* Tenant-Daten direkt manipulieren
* Tenant-User lesen

---

## 4.2 Tenant

Tenant darf ausschließlich:

* Eigene Mandanten-DB nutzen

Tenant darf niemals:

* Meta-DB lesen
* Core-User prüfen
* Plattform-Daten lesen

---

# 5️⃣ Mandantenauflösung

Mandant wird ausschließlich über Hostname bestimmt:

```
req.hostname
```

Unzulässig:

* Mandant aus Session
* Mandant aus Body
* Mandant aus Query
* Mandant aus Cookie

Host ist einzige Wahrheit.

---

# 6️⃣ Kommunikationsregel

Zwischen Core und Tenant existiert genau ein Kommunikationskanal:

## Setup-/Onboarding-Link

Ablauf:

1. Core erstellt Mandant
2. Core erzeugt Setup-Token
3. Core sendet Mail mit:

```
https://demo.domain/setup?token=XYZ
```

4. Tenant validiert Token
5. Token wird einmalig verbraucht
6. Erster Tenant-User wird erstellt
7. Token wird invalidiert

Danach:

Keine weitere direkte Kommunikation.

---

# 7️⃣ Sicherheitsinvarianten

Unzulässige Zustände:

* Core-User kann Tenant-Route betreten
* Tenant-User kann Core-Route betreten
* Eine Session enthält beide Identitäten
* Cookie-Namen sind identisch
* Mandant wird aus Session gelesen
* Core öffnet Tenant-DB
* Tenant öffnet Meta-DB

---

# 8️⃣ Rollenverständnis

Core-User:

> Plattform-Verwalter
> Kein Kunde
> Kein Produktnutzer

Tenant-User:

> Kunde
> Nutzt Produkt
> Kennt Plattform nicht

Diese Rollen sind nicht kombinierbar innerhalb einer Session.

---

# 9️⃣ Audit-Pflicht

Auditpflichtig sind:

* Mandanten-Erstellung
* Setup-Link-Erstellung
* Setup-Link-Verbrauch
* Tenant-Aktivierung
* Tenant-Deaktivierung

Audit darf niemals Session-Daten übertragen.

---

# 🔟 Änderungsregel

Änderungen an dieser Trennung erfordern:

1. Versionsanhebung dieser Datei
2. Code-Review
3. Sicherheitsprüfung
4. Regressionstest

Keine Abweichung darf ohne Dokumentation erfolgen.

---

# 1️⃣1️⃣ Executive Summary

KANIAN garantiert:

* Strikte Plattform-/Produkt-Trennung
* Session-Isolation
* Cookie-Isolation
* Datenbank-Isolation
* Host-basierte Mandantenauflösung
* Keine Cross-Authentifizierung
* Deterministische Sicherheitsdomänen

Core ist Verwaltungssoftware.
Tenant ist Produkt.

Beide sind logisch getrennt, auch wenn sie im selben Repository liegen.

---

# 🔐 Version

```
KANIAN_PLATFORM_ISOLATION_1.0
```

---

Wenn du möchtest, machen wir jetzt:

👉 **Technische Checkliste zur Umsetzung (Schritt-für-Schritt)**
oder
👉 **Refactor-Plan mit konkreten Code-Änderungen**

Jetzt bauen wir das sauber – nicht improvisiert.
