// 📄 src/modules/tasks/models/read/ticket.search.read.model.js

const { isUUID } = require('@utils/type.utils');

/**
 * 🔍 Erweiterte Suche
 * (1:1 aus searchAdvanced übernommen)
 */
async function search(client, tenant_id, filters) {
  if (!isUUID(tenant_id)) throw new Error('Ungültige tenant_id');

  const { status, assignee_id, urgency, due_from, due_to, tags, query } = filters;

  let sql = `
    SELECT t.*,
           t.source_type,
           t.ticket_nr,
           u.name AS assignee_name,
           tm.name AS assignee_team_name,
           g.inventarnummer AS geraet_inventarnummer,
           c.name           AS material_name,
           cl.id            AS cleaning_log_id,
           cl.comment       AS cleaning_comment,
           o.status         AS bestellung_status,
           ac.name          AS bestellung_assetname,
           o.menge          AS bestellung_menge,
           o.nach_lager     AS bestellung_lager_uuid,
           l.name           AS bestellung_lagername,
           CASE 
             WHEN t.source_type = 'cleaning_log'
               THEN COALESCE(fz.nummer, fsb.name, fb.name, t.location, '–')
             ELSE t.location
           END AS location_readable
    FROM tickets t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    LEFT JOIN asset_wartungen w
      ON w.id = t.source_id::uuid
     AND t.source_type = 'wartung'
    LEFT JOIN assets g ON g.uuid = w.asset_id
    LEFT JOIN asset_catalog c ON c.uuid = g.asset_id
    LEFT JOIN facility_cleaning_logs cl
      ON cl.id = t.source_id::uuid
     AND t.source_type = 'cleaning_log'
    LEFT JOIN asset_orders o
      ON o.uuid = t.source_id::uuid
     AND t.source_type = 'bestellung'
    LEFT JOIN asset_catalog ac ON ac.uuid = o.asset_id
    LEFT JOIN asset_lagerorte l ON l.uuid = o.nach_lager
    LEFT JOIN facility_bereiche fb ON fb.uuid = cl.bereich_id
    LEFT JOIN facility_subbereiche fsb ON fsb.uuid = cl.subbereich_id
    LEFT JOIN facility_zimmer fz ON fz.uuid = cl.zimmer_id
    WHERE t.tenant_id = $1
  `;

  const params = [tenant_id];
  let idx = 2;

  if (status) { sql += ` AND t.status = $${idx++}`; params.push(status); }
  if (assignee_id && isUUID(assignee_id)) { sql += ` AND t.assignee_id = $${idx++}`; params.push(assignee_id); }
  if (urgency) { sql += ` AND t.urgency = $${idx++}`; params.push(urgency); }
  if (due_from) { sql += ` AND t.due_date >= $${idx++}`; params.push(due_from); }
  if (due_to) { sql += ` AND t.due_date <= $${idx++}`; params.push(due_to); }
  if (tags?.length) { sql += ` AND t.tags && $${idx++}::text[]`; params.push(tags); }

  if (query) {
    sql += ` AND (t.title ILIKE $${idx} OR t.description ILIKE $${idx})`;
    params.push(`%${query}%`);
    idx++;
  }

  sql += ' ORDER BY t.created_at DESC';

  const { rows } = await client.query(sql, params);
  return rows;
}

/**
 * 🧮 Dynamische Filter-Liste
 * (1:1 aus listTicketsWithFilters übernommen)
 */
async function listWithFilters(client, tenantId, filters = {}) {
  if (!isUUID(tenantId)) throw new Error('Ungültige tenant_id');

  const {
    status,
    urgency,
    team_id,
    assignee_id,
    due_from,
    due_to,
    query
  } = filters;

  let sql = `
    SELECT t.*,
           t.tenant_slug,
           t.source_type,
           t.ticket_nr,
           u.name  AS assignee_name,
           tm.name AS assignee_team_name,
           g.inventarnummer AS geraet_inventarnummer,
           c.name           AS material_name,
           cl.id            AS cleaning_log_id,
           cl.comment       AS cleaning_comment,
           o.status         AS bestellung_status,
           ac.name          AS bestellung_assetname,
           o.menge          AS bestellung_menge,
           o.nach_lager     AS bestellung_lager_uuid,
           l.name           AS bestellung_lagername
    FROM tickets t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    LEFT JOIN asset_wartungen w
      ON w.id = t.source_id::uuid
     AND t.source_type = 'wartung'
    LEFT JOIN assets g ON g.uuid = w.asset_id
    LEFT JOIN asset_catalog c ON c.uuid = g.asset_id
    LEFT JOIN facility_cleaning_logs cl
      ON cl.id = t.source_id::uuid
     AND t.source_type = 'cleaning_log'
    LEFT JOIN asset_orders o
      ON o.uuid = t.source_id::uuid
     AND t.source_type = 'bestellung'
    LEFT JOIN asset_catalog ac ON ac.uuid = o.asset_id
    LEFT JOIN asset_lagerorte l ON l.uuid = o.nach_lager
    WHERE t.tenant_id = $1
  `;

  const params = [tenantId];
  let idx = 2;

  if (status) { sql += ` AND t.status = $${idx++}`; params.push(status); }
  if (urgency) { sql += ` AND t.urgency = $${idx++}`; params.push(urgency); }
  if (team_id && isUUID(team_id)) { sql += ` AND t.assignee_team_id = $${idx++}`; params.push(team_id); }
  if (assignee_id && isUUID(assignee_id)) { sql += ` AND t.assignee_id = $${idx++}`; params.push(assignee_id); }
  if (due_from) { sql += ` AND t.due_date >= $${idx++}`; params.push(due_from); }
  if (due_to) { sql += ` AND t.due_date <= $${idx++}`; params.push(due_to); }

  if (query) {
    sql += ` AND (t.title ILIKE $${idx} OR t.description ILIKE $${idx})`;
    params.push(`%${query}%`);
    idx++;
  }

  sql += ' ORDER BY t.created_at DESC';

  const { rows } = await client.query(sql, params);
  return rows;
}

module.exports = {
  search,
  listWithFilters
};
