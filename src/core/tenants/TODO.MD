## 🧩 **Phase 1 – Code-Hardening & Security Baseline** ( Wochen 1 – 6 )

### 🎯 Ziel

Stabiler, typisierter, testbarer Code.
Doppelte Logik entfernt, Provisioning vereinheitlicht, Secrets und CI/CD vorbereitet.

### 📁 Betroffene Dateien / Module

```
src/core/admin/tenants/controllers/tenants.controller.js
src/core/admin/tenants/models/tenants.model.js
src/core/admin/tenants/services/provisioning.service.js
src/core/admin/services/provisioning.service.js
src/core/admin/tenants/services/initTenantDb.service.js
src/core/admin/setup-token/**/*.js
src/logger/audit-logger.js
src/security/crypto.util.js (neu)
package.json / tsconfig.json / .eslintrc.js / jest.config.js
.github/workflows/ci.yml (neu)
```

### 🧩 Maßnahmen

1. **Provisioning vereinheitlichen**

   * Entferne `src/core/admin/services/provisioning.service.js`.
   * Konsolidiere Logik in
     `src/core/admin/tenants/services/provisioning.service.js` → nutze `pg-format`,
     füge Transaktion + Rollback hinzu.
   * Extrahiere Passwort-/Verschlüsselungsfunktionen in `src/security/crypto.util.js`.

2. **TypeScript-Migration + Lint/Test-Setup**

   * `tsconfig.json`, ESLint + Prettier + Husky.
   * Jest + Supertest für Controller-Tests.
   * Typdefinitionen für `Tenant`, `Invite`, `AuditEntry`.

3. **Error-Handling**

   * `asyncHandler()` Middleware, zentraler Error-Logger.

4. **Security-Baseline**

   * `helmet`, `express-rate-limit`, `csurf`.
   * Vault/KMS-Anbindung vorbereiten (Secret-Provider).
   * Entferne alle Klartext-Passwörter aus .env.

5. **CI/CD-Pipeline**

   * GitHub Action → build → lint → test → docker → deploy (staging).
   * `Dockerfile` + `docker-compose.yml` (Postgres + Redis + App).

### ✅ Erfolg

* Alle Tests grün im CI.
* Keine doppelten Services.
* Secrets nur Vault/KMS.
* ESLint + Prettier enforced.

---

## 🏗 **Phase 2 – Async Provisioning & Tenant-Lifecycle** ( Wochen 7 – 12 )

### 🎯 Ziel

Asynchrones, transaktionales Provisioning; idempotente Jobs; neuer Lifecycle-Status.

### 📁 Betroffene Dateien

```
src/core/admin/tenants/controllers/tenants.controller.js
src/core/admin/tenants/models/tenants.model.js
src/core/admin/tenants/services/provisioning.service.js
src/core/queues/provisionTenant.queue.js (neu)
src/core/logger/audit-logger.js
```

### 🧩 Maßnahmen

1. **BullMQ-Queue**

   * `createTenant()` legt Job in `provisionTenant.queue.js`.
   * Spalte `provision_status ENUM('pending','running','done','failed')`.
   * Worker führt DB-Anlage, Migration, Admin-User-Seed aus.

2. **Retry & Idempotenz**

   * JobKey = tenantSlug; erneuter Start → kein Duplikat.
   * Fehler → DLQ + Status `failed`.

3. **Audit & Logging**

   * `tenant_provision_logs` Tabelle.
   * LogAudit-Events „Start/Success/Fail“.

4. **Migration-Versionierung**

   * Flyway / Prisma Migrate; Schema-Version im Tenant.

### ✅ Erfolg

* Requests nicht mehr blockierend.
* Provisionierung wiederholbar und auditierbar.
* Status-Änderungen atomar.

---

## 🔐 **Phase 3 – Setup-Token & Onboarding-Wizard** ( Wochen 13 – 18 )

### 🎯 Ziel

Signierte Tokens, mehrstufiges Onboarding, Tenant-Aktivierung nach Setup.

### 📁 Betroffene Dateien

```
src/core/admin/setup-token/utils/setup-invite.util.js
src/core/admin/setup-token/audit/setup-audit.service.js
src/core/admin/setup-token/controllers/setup-token.controller.js
src/core/admin/setup-token/views/setup-token-center.ejs
src/core/admin/onboarding/controllers/onboarding.controller.js
src/core/admin/onboarding/views/onboarding.ejs
src/core/admin/onboarding/routes/onboarding.routes.js (neu)
src/tenant/middleware/rate-limit.middleware.js (neu)
```

### 🧩 Maßnahmen

1. **Token-Signatur**

   * JWT oder HMAC; Validierung in `setup-invite.util.js`.
   * `setup_invite_logs` → Spalte `valid BOOLEAN`.

2. **Rate-Limit**

   * Middleware `express-rate-limit` für Setup-Zugriffe.

3. **Onboarding-Wizard**

   * Flow: `generateInvite()` → `/setup?token` → Verify → Wizard → Activate.
   * 3 Steps: Account-Setup / Organisation / Fertig.
   * Nach Abschluss → `tenants.status = 'active'`.

4. **UI/UX-Verbesserung**

   * `setup-token-center.ejs`: Suchfeld, Filter, Pagination, Statusfarben.
   * Onboarding-View mit klaren Rollen-Hinweisen.

5. **Notifications**

   * `notify-admin.util.js`: TLS-Mail + Slack mit Retries.

### ✅ Erfolg

* Tokens zeitlich limitiert & signiert.
* Onboarding-Wizard funktioniert End-to-End.
* Audit-Logs für jede Token-Verwendung.

---

## ⚙️ **Phase 4 – DevOps & Observability** ( Wochen 19 – 24 )

### 🎯 Ziel

Betriebsreife mit CI/CD, Vault-Secrets, Monitoring und Health Checks.

### 📁 Betroffene Dateien

```
Dockerfile / docker-compose.yml / helm/
.github/workflows/deploy.yml
infrastructure/terraform/ (neu)
src/config/secrets.provider.js (neu)
src/database/corePool.js
src/core/routes/health.routes.js (neu)
src/core/routes/metrics.routes.js (neu)
src/core/observability/otel.config.js (neu)
src/core/admin/tenants/services/tenantBackup.service.js
```

### 🧩 Maßnahmen

1. **Containerisierung & IaC**

   * Terraform → DB, Redis, Vault, App.
   * Helm-Chart für K8s-Deployment.

2. **Vault / Secrets-Provider**

   * `secrets.provider.js` liest DB/Mail Secrets zur Laufzeit.

3. **Observability**

   * OpenTelemetry SDK → Grafana Stack (Loki + Prom + Tempo).
   * Endpoints `/healthz`, `/metrics`.

4. **Backups**

   * `tenantBackup.service.js` → S3 Upload + Retention 7 Tage.

5. **SLA/SLO**

   * 99.9 % Uptime, p95 < 300 ms, Alerting via Prometheus Rules.

### ✅ Erfolg

* CI/CD → Staging & Prod automatisch.
* Logs und Metrics sichtbar.
* Secrets nie mehr im Plaintext.

---

## 🎨 **Phase 5 – UX / Self-Service / Billing** ( Wochen 25 – 30 )

### 🎯 Ziel

Enterprise-UX, Tenant-Lifecycle, Billing und Self-Service.

### 📁 Betroffene Dateien

```
src/core/admin/tenants/models/tenants.model.js
src/core/admin/tenants/controllers/tenants.controller.js
src/core/admin/tenants/views/tenants-dashboard.ejs
src/core/admin/billing/services/stripe.service.js (neu)
src/core/admin/billing/webhooks/stripe.webhook.js (neu)
src/core/admin/self-service/controllers/self-service.controller.js (neu)
```

### 🧩 Maßnahmen

1. **Lifecycle-States**

   * Spalte `status ENUM('pending','active','suspended','archived')`.
   * Toggle-Buttons im Dashboard.
   * Suspend bei Zahlungsfehler (Stripe-Webhook).

2. **Self-Service-Portal**

   * Tenant-Owner: Plan wechseln, Benutzer verwalten, Branding.

3. **Billing**

   * Stripe Plans + Usage Metering + Webhook → Tenant-Status.
   * Tabelle `subscriptions`.

4. **Admin-Dashboard-SPA**

   * Next.js/React Frontend → Monitoring + Jobs + Audit Feeds.

### ✅ Erfolg

* Tenant-Lifecycle automatisiert.
* Self-Service vollständig.
* Stripe-Integration aktiv.

---

## 📊 **Phase 6 – Enterprise Extras ( optional )**

| Thema                     | Ziel                                     | Dateien                            |
| ------------------------- | ---------------------------------------- | ---------------------------------- |
| **Audit-Immutability**    | Hash-Chain / WORM-Storage für Audit-Logs | `logger/audit-logger.js`, Core DB  |
| **RBAC-UI**               | visuelle Rollenmatrix                    | `src/core/admin/roles/*`           |
| **Branding / Whitelabel** | Tenant-spezifisches Theme                | `views/layouts/*`                  |
| **Usage Analytics**       | Feature-Adoption / NPS                   | `src/analytics/posthog.service.js` |

---

## 📅 **Abhängigkeiten / Reihenfolge**

| Phase | Thema                          | Abhängigkeit |
| ----- | ------------------------------ | ------------ |
| 1     | Code-Hardening & Security      | –            |
| 2     | Async Provisioning & Lifecycle | 1            |
| 3     | Setup-Token & Onboarding       | 1 + 2        |
| 4     | DevOps & Observability         | 1–3          |
| 5     | UX / Billing / Self-Service    | 3 + 4        |
| 6     | Enterprise Extras              | 5            |

---

## ✅ **Endzustand (Zielbild)**

| Bereich                      | Status nach Umsetzung                       |
| ---------------------------- | ------------------------------------------- |
| **Codequalität**             | TypeScript, Tests > 80 %, ESLint + Prettier |
| **Security**                 | Vault/KMS, 2FA, Rate-Limit, Audit-Hash      |
| **Provisioning**             | Async, Retry-fähig, Status-tracked          |
| **Setup-Token & Onboarding** | Signiert, Wizard, Audit-vollständig         |
| **Lifecycle**                | pending → active → suspended → archived     |
| **DevOps**                   | CI/CD, IaC, Metrics, Backups                |
| **UX / Billing**             | Self-Service + Stripe + Admin-SPA           |
| **Compliance**               | DSGVO-/ISO 27001-ready, Audit WORM          |
