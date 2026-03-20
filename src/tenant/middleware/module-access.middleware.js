'use strict';

const ModuleService = require('../tenant/services/module.service');

/**
 * 🧩 Middleware zum Schutz einzelner Module
 * Wird mit requireModule('module.key') eingebunden.
 */
module.exports = (moduleKey) => async (req, res, next) => {
  try {
    const tenantId = req.session?.user?.tenant_id;
    if (!tenantId) {
      console.warn('⚠️ [ModuleAccess] Kein Tenant erkannt.');
      return res.status(401).render('unauthorized', {
        layout: 'layout',
        title: 'Nicht angemeldet',
      });
    }

    // PostgreSQL-Client abrufen
    const client = typeof req.pgClient === 'function' ? await req.pgClient() : req.pgClient;
    if (!client) {
      console.error('❌ [ModuleAccess] Kein Datenbank-Client verfügbar.');
      return res.status(500).render('error', {
        layout: 'layout',
        title: 'Serverfehler',
        errorCode: 500,
        errorTitle: 'Kein Datenbankzugriff',
        errorMessage: 'Es konnte keine Verbindung zur Datenbank hergestellt werden.',
      });
    }

    // 🔍 Aktive Module laden
    const modules = await ModuleService.getActiveModules(client, tenantId);
    const activeKeys = modules.map((m) => m.key);

    // 🚫 Zugriff verweigern, wenn Modul nicht aktiv
    if (!activeKeys.includes(moduleKey)) {
      console.warn(`🚫 Modul "${moduleKey}" ist für Tenant ${tenantId} deaktiviert.`);
      return res.status(403).render('unauthorized', {
        layout: 'layout',
        title: '403 – Kein Zugriff',
      });
    }

    return next();
  } catch (err) {
    console.error('❌ [ModuleAccess] Fehler:', err);
    return res.status(500).render('error', {
      layout: 'layout',
      title: 'Fehler',
      errorCode: 500,
      errorTitle: 'Interner Serverfehler',
      errorMessage: 'Beim Prüfen der Modulberechtigung ist ein Fehler aufgetreten.',
      errorStack: err.stack,
    });
  }
};
