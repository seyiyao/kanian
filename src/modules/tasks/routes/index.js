/**
 * =========================================================
 * 📁 src/modules/tasks/routes/index.js
 * =========================================================
 *
 * 🔒 KANIAN Tasks Module – Enterprise Routing Entry
 *
 * Architekturprinzipien:
 * - Zentrale Auth- & Tenant-Isolation
 * - Modul-Zugriff vor Feature-Routen
 * - Strikte Routing-Reihenfolge (Konfliktprävention)
 * - Keine doppelte Middleware in Sub-Routern
 *
 * WICHTIG:
 * Die Reihenfolge der router.use(...) Statements ist
 * sicherheits- und funktionskritisch.
 *
 * Änderungen nur mit Architekturfokus durchführen.
 * =========================================================
 */

const express = require('express');
const router = express.Router();

/* =========================================================
 * 🔐 BASIS-SICHERHEIT (GLOBAL FÜR DAS GESAMTE MODUL)
 * =========================================================
 *
 * 1. isTenantAuthenticated
 *    → Session + Login + Mandantenkontext vorhanden
 *
 * 2. tenantDbMiddleware
 *    → Isolierte DB-Verbindung pro Mandant
 *    → Verhindert Cross-Tenant-Zugriffe
 *
 * 3. requirePermission('module.tasks')
 *    → Modulzugriff auf Tasks-System
 *    → Feature-Rechte werden in Sub-Routern geprüft
 *
 * Diese Middleware darf NICHT in Sub-Routern wiederholt
 * werden (Performance + Klarheit).
 * =========================================================
 */

const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const tenantDbMiddleware =
  require('@core/tenant/middleware/tenantDb.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

router.use(isTenantAuthenticated);
router.use(tenantDbMiddleware);
router.use(requirePermission('module.tasks'));

/* =========================================================
 * 📦 FEATURE ROUTES
 * =========================================================
 *
 * ⚠️ ROUTING-REIHENFOLGE IST KRITISCH
 *
 * create.routes MUSS vor ticket.routes stehen,
 * da ticket.routes dynamische :id Parameter enthält.
 *
 * Beispiel:
 *   /new darf NICHT von /:id abgefangen werden.
 *
 * Reihenfolge-Regel:
 * 1. Read-only Listen
 * 2. Create (statische Pfade wie /new)
 * 3. Ticket-Detail-Routen (/:id)
 * 4. Status-Änderungen
 * 5. Assignments
 * 6. Exports
 *
 * Änderungen nur mit vollständiger Routenprüfung.
 * =========================================================
 */

/**
 * 📖 READ ROUTES
 * - /my
 * - /team
 * - /list
 * - /kanban
 * - /sla
 * - /governance/monitor
 * - /search
 * - /archive
 */
router.use(require('./read.routes'));

/**
 * ✏️ CREATE ROUTES
 * - /new
 * - POST /
 *
 * MUSS VOR ticket.routes registriert werden.
 */
router.use(require('./create.routes'));

/**
 * 🎟️ TICKET DETAIL ROUTES
 * - /:id
 * - /:id/transitions
 */
router.use(require('./ticket.routes'));

/**
 * 🔄 STATUS ROUTES
 * - /:id/status
 */
router.use(require('./status.routes'));

/**
 * 👥 ASSIGNMENT ROUTES
 * - /:id/take
 * - /:id/assign
 * - /:id/assign-team
 */
router.use(require('./assign.routes'));

/**
 * 📤 EXPORT ROUTES
 * - /export
 * - /:id/export
 */
router.use(require('./export.routes'));

/* =========================================================
 * 🔐 ENTERPRISE GARANTIEN
 * =========================================================
 *
 * ✔ Tenant-Isolation enforced
 * ✔ Modul-Zugriff zentral geprüft
 * ✔ Feature-Rechte granular geprüft
 * ✔ Keine Route ohne Auth
 * ✔ Keine ungeschützte ID-Route
 * ✔ Governance-Endpunkte separat abgesichert
 *
 * Audit-ready:
 * - ISO 27001
 * - Revisionssicherheit
 * - Multi-Tenant SaaS
 *
 * =========================================================
 */

module.exports = router;