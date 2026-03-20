'use strict';

const {
  getPaginatedAuditLogs
} = require('@infrastructure/audit/audit-read.service');

const exportService = require('./audit-export.service');
const archiveService = require('./audit-archive.service');

const {
  parseAuditTimestamp,
  sanitizeText
} = require('@utils/audit/audit-format.util');


/* =====================================================
   Render Page
===================================================== */

exports.showAuditLog = (req, res) => {

  const user = req.session?.tenantUser || null;

  const archives = archiveService.getArchives(req);

  const hasPermission = perm =>
    user?.permissions?.includes(perm);

  res.render('admin-audit-log', {
    layout: 'admin-layout',
    title: 'Audit-Log – Kanian',
    user,
    archives,
    hasPermission
  });

};


/* =====================================================
   Pagination
===================================================== */

exports.getPaginatedLogs = async (req, res) => {

  try {

    const { page = 1, limit = 50, filter = '', year = '', month = '' } = req.query;

    const user = req.session?.tenantUser;

    if (!user) {
      return res.status(401).json({ error: 'Session ungültig.' });
    }

    const pageNum = Number.parseInt(page, 10) || 1;
    const limitNum = Number.parseInt(limit, 10) || 50;
    
    const yearNum = year ? Number.parseInt(year, 10) : null;
    const monthNum = month ? Number.parseInt(month, 10) : null;
    
    const result = await getPaginatedAuditLogs({
      page: pageNum,
      limit: limitNum,
      filter: sanitizeText(filter || ''),
      year: yearNum,
      month: monthNum,
      tenant_id: user.tenant_id,
      tenant_slug: user.tenantSlug
    });

    const logs = (result.logs || []).map(entry => {

      const ts = entry.timestamp || entry.created_at || null;

      return {

        timestamp: parseAuditTimestamp(ts),

        action: sanitizeText(
          entry.action ||
          entry.description ||
          '-'
        ),

        user_label: sanitizeText(
          entry.user_label ||
          (entry.user_id ? `User-${entry.user_id.substring(0,8)}` : '-')
        ),

        user_id: entry.user_id || null,

        ip_address: sanitizeText(
          (entry.ip_address || '-').replace('::ffff:', '')
        )

      };

    });

    res.json({
      total: result.total || 0,
      logs
    });

  } catch (err) {

    console.error('[Audit] Pagination error:', err);

    res.status(500).json({
      error: 'Audit-Ladefehler.'
    });

  }

};


/* =====================================================
   Export
===================================================== */

exports.exportAuditLogCSV = (req, res) =>
  exportService.exportCSV(req, res);

exports.exportAuditLogPDF = (req, res) =>
  exportService.exportPDF(req, res);