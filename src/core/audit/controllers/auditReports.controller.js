// 📁 src/core/controllers/auditReports.controller.js
const corePool = require('@core/database/corePool');

async function listAuditReports(req, res) {
  try {
    const { rows } = await corePool.query(`
      SELECT id, created_at, environment, duration_seconds, fixed_summary, status, message
      FROM core_audit_reports
      ORDER BY created_at DESC
      LIMIT 100
    `);
    res.render('audit-reports', {
      title: 'Audit-Berichte',
      reports: rows,
      layout: 'core-layout',
      user: req.session.coreUser || null,
    });
  } catch (err) {
    console.error('❌ Fehler beim Laden der Audit-Berichte:', err.message);
    res.status(500).render('error', {
      errorCode: 500,
      errorTitle: 'Fehler beim Laden der Audit-Berichte',
      errorMessage: err.message,
    });
  }
}

module.exports = { listAuditReports };
