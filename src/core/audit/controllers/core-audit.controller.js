// 📁 src/core/admin/audit/controllers/core-audit.controller.js

const {
  getPaginatedAuditLogs
} = require('@infrastructure/audit/audit-read.service');

const corePool = require('@core/database/corePool');

/**
 * 🧾 HTML-Seite für Core-Audit-Log mit Dropdown & Pagination
 */
exports.showCoreAuditLog = async (req, res) => {
  try {
    const { rows: tenants } = await corePool.query(
      'SELECT id, slug FROM tenants WHERE is_active = true ORDER BY slug ASC'
    );

    res.render('core-audit-log', {
      layout: 'core-layout',
      title: 'Zentrales Audit-Log',
      user: req.session.coreUser,
      tenants
    });

  } catch (err) {
    console.error('❌ Fehler beim Laden der Tenants:', err.message);

    res.status(500).render('error', {
      errorCode: 500,
      errorTitle: 'Fehler beim Audit-Log',
      errorMessage: err.message
    });
  }
};

/**
 * 🔄 JSON-Endpunkt für paginierte Logs (AJAX)
 */
exports.getPaginatedLogs = async (req, res) => {
  const {
    page = 1,
    limit = 50,
    filter = '',
    year = '',
    month = '',
    tenant_id = '',
    tenant_slug = ''
  } = req.query;

  const isSuperadmin =
  ['superadmin','owner'].includes(
    req.session?.coreUser?.role
  );
  try {
    const result = await getPaginatedAuditLogs({
      page,
      limit,
      filter,
      year,
      month,
      tenant_id,
      tenant_slug,
      isSuperadmin
    });

    res.json(result);

  } catch (err) {
    console.error('❌ Fehler bei Core-Audit:', err.message);
    res.status(500).json({ error: 'Fehler beim Laden der Logs.' });
  }
};