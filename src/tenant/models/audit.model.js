// 📁 src/tenant/models/audit.model.js
// 🔐 Audit Model – Wrapper auf zentrale Audit-Engine
// - Kein eigener DB-Connect für Audit-Logging
// - Keine pgClient-Weitergabe
// - Business-Audit läuft ausschließlich über audit-client

const corePool = require('../database/corePool');
const { logAudit } = require('@infrastructure/audit/audit-client');
const { isUUID } = require('@utils/type.utils');

const Audit = {};

/**
 * 🔐 Generischen Eintrag ins zentrale Audit-Log schreiben
 * → Wrapper auf logAudit()
 */
Audit.logAction = async (data) => {
  if (!isUUID(data.tenant_id)) {
    console.debug(`[Audit] ⏩ Übersprungen: keine gültige tenant_id für action="${data.action}"`);
    return;
  }

  try {
    await logAudit({
      user: {
        id: isUUID(data.user_id) ? data.user_id : null,
        tenant_id: data.tenant_id,
        tenantSlug: data.tenant_slug || 'system'
      },
      tenant_id: data.tenant_id,
      tenantSlug: data.tenant_slug || 'system',
      action: data.action,
      description: data.description || '',
      event_type: data.event_type || null,
      metadata: data.details || {},
      before: data.before || null,
      after: data.after || null,
      module: data.entity || null,
      url:
        data.entity && data.entity_id
          ? `/audit/${data.entity}/${data.entity_id}`
          : null
    });
  } catch (err) {
    console.error('[Audit] Fehler beim Schreiben ins zentrale audit_log:', err.message);
  }
};

/**
 * 🧼 Cleaning Log Audit
 */
Audit.logCleaning = async ({
  tenant_id,
  tenant_slug,
  log_id,
  user_id,
  action,
  details,
  before,
  after
}) => {
  return Audit.logAction({
    tenant_id,
    tenant_slug,
    entity: 'cleaning_log',
    entity_id: log_id,
    action: action || 'create',
    user_id,
    details,
    before,
    after
  });
};

/**
 * 🎫 Ticket Audit
 */
Audit.logTicket = async ({
  tenant_id,
  tenant_slug,
  ticket_id,
  user_id,
  action,
  details,
  before,
  after
}) => {
  return Audit.logAction({
    tenant_id,
    tenant_slug,
    entity: 'ticket',
    entity_id: ticket_id,
    action: action || 'create',
    user_id,
    details,
    before,
    after
  });
};

/**
 * 📅 Alle anstehenden Audits zurückgeben (Core-DB)
 */
Audit.getUpcomingAudits = async () => {
  let client;
  try {
    client = await corePool.connect();
    const sql = `
      SELECT 
        id,
        name,
        start_date,
        end_date,
        created_by,
        'audit' AS module
      FROM audits
      WHERE start_date >= CURRENT_DATE
      ORDER BY start_date ASC
    `;
    const res = await client.query(sql);
    return res.rows;
  } catch (err) {
    console.error('[Audit] Fehler beim Abrufen geplanter Audits:', err.message);
    return [];
  } finally {
    client?.release();
  }
};

/**
 * Neues Audit erstellen (Core-DB)
 */
Audit.createAudit = async (data) => {
  let client;
  try {
    client = await corePool.connect();
    const sql = `
      INSERT INTO audits (name, start_date, end_date, created_by)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `;
    const values = [
      data.name,
      data.start_date,
      data.end_date,
      data.created_by
    ];
    const res = await client.query(sql, values);
    return res.rows[0];
  } finally {
    client?.release();
  }
};

/**
 * Einzelnes Audit abrufen
 */
Audit.getAuditById = async (id) => {
  let client;
  try {
    client = await corePool.connect();
    const res = await client.query(
      'SELECT * FROM audits WHERE id = $1',
      [id]
    );
    return res.rows[0];
  } finally {
    client?.release();
  }
};

/**
 * Bestehendes Audit aktualisieren
 */
Audit.updateAudit = async (id, data) => {
  let client;
  try {
    client = await corePool.connect();
    const sql = `
      UPDATE audits
      SET name = $1, start_date = $2, end_date = $3
      WHERE id = $4
    `;
    await client.query(sql, [
      data.name,
      data.start_date,
      data.end_date,
      id
    ]);
  } finally {
    client?.release();
  }
};

/**
 * Audit löschen
 */
Audit.deleteAudit = async (id) => {
  let client;
  try {
    client = await corePool.connect();
    await client.query('DELETE FROM audits WHERE id = $1', [id]);
  } finally {
    client?.release();
  }
};

module.exports = Audit;
