'use strict';

const {
  getPaginatedAuditLogs
} = require('@infrastructure/audit/audit-read.service');

const {
  exportGenericCsv,
  exportGenericPdf
} = require('@tenant/services/exportService');

const { parseAuditTimestamp } =
  require('@utils/audit/audit-format.util');

const EXPORT_LIMIT = 5000;

function mapLogs(logs) {

  return logs.map(entry => ({
    timestamp: parseAuditTimestamp(
      entry.timestamp || entry.created_at
    ),
    action: entry.action || '-',
    user_label: entry.user_label || entry.user_id || '-',
    ip_address: (entry.ip_address || '').replace('::ffff:', '') || '-'
  }));

}

exports.exportCSV = async (req, res) => {

  const tenantSlug = req.session?.tenantUser?.tenantSlug;
  const tenantId = req.session?.tenantUser?.tenant_id;

  const { logs } = await getPaginatedAuditLogs({
    page: 1,
    limit: EXPORT_LIMIT,
    tenant_id: tenantId,
    tenant_slug: tenantSlug
  });

  const fields = [
    { key: 'timestamp', label: 'Zeitpunkt' },
    { key: 'action', label: 'Aktion' },
    { key: 'user_label', label: 'Benutzer' },
    { key: 'ip_address', label: 'IP-Adresse' }
  ];

  const mapped = mapLogs(logs);

  const file = exportGenericCsv(mapped, fields, 'audit-log.csv', tenantSlug);

  res.download(file, 'audit-log.csv');

};

exports.exportPDF = async (req, res) => {

  const tenantSlug = req.session?.tenantUser?.tenantSlug;
  const tenantId = req.session?.tenantUser?.tenant_id;

  const { logs } = await getPaginatedAuditLogs({
    page: 1,
    limit: EXPORT_LIMIT,
    tenant_id: tenantId,
    tenant_slug: tenantSlug
  });

  const fields = [
    { key: 'timestamp', label: 'Zeitpunkt' },
    { key: 'action', label: 'Aktion' },
    { key: 'user_label', label: 'Benutzer' },
    { key: 'ip_address', label: 'IP-Adresse' }
  ];

  const mapped = mapLogs(logs);

  const file = await exportGenericPdf(
    mapped,
    fields,
    'audit-log.pdf',
    'Audit-Log Übersicht',
    tenantSlug
  );

  res.download(file, 'audit-log.pdf');

};