// 📄 ticket.create.model.js

const { isUUID } = require('@utils/type.utils');

// 🔎 Hilfsfunktion: Lagerort-Name ermitteln
async function getLagerortName(client, value) {
  if (!value || String(value).trim() === '') return 'unbekannt';
  const raw = String(value).trim();
  if (!isUUID(raw)) return raw;

  const { rows } = await client.query(
    'SELECT name FROM asset_lagerorte WHERE uuid = $1 LIMIT 1',
    [raw]
  );

  return rows[0]?.name?.trim() || 'unbekannt';
}

/**
 * 🎫 Neues Ticket anlegen
 */
async function create(client, data) {

  if (!data || !isUUID(data.tenant_id)) {
    throw new Error('❌ Ungültige oder fehlende tenant_id beim Ticket-Erstellen');
  }

  if (!isUUID(data.id)) {
    throw new Error('❌ Ungültige Ticket-ID');
  }

  if (!data.ticket_nr) {
    throw new Error('❌ ticket_nr fehlt');
  }

  const title = String(data.title || '').trim();
  if (title === '') throw new Error('❌ Titel darf nicht leer sein');

  const location = await getLagerortName(client, data.location || 'unbekannt');
  const urgency = ['low', 'medium', 'high'].includes(data.urgency)
    ? data.urgency
    : 'medium';

  const description = data.description != null ? String(data.description) : null;
  const photo_url = data.photo_url || null;
  const source_type = data.source_type || null;
  const source_id = data.source_id || null;
  const assignee_id = data.assignee_id || null;
  const assignee_team_id = data.assignee_team_id || null;
  const assignee_team = data.assignee_team || null;
  const due_date = data.due_date || null;
  const status = data.status || 'open';
  const attachments = JSON.stringify(
    Array.isArray(data.attachments) ? data.attachments : []
  );
  const tags = Array.isArray(data.tags) ? data.tags : [];

  const result = await client.query(
    `
    INSERT INTO tickets (
      id,
      tenant_id,
      tenant_slug,
      created_by,
      updated_by,
      title,
      location,
      description,
      urgency,
      photo_url,
      source_type,
      source_id,
      assignee_id,
      assignee_team_id,
      assignee_team,
      due_date,
      tags,
      status,
      ticket_nr,
      created_at,
      updated_at,
      closed_at,
      attachments
    )
    VALUES (
      $1,$2,$3,$4,$5,
      $6,$7,$8,$9,$10,
      $11,$12,$13,$14,$15,
      $16,$17,$18,$19,
      NOW(),NOW(),
      NULL,$20
    )
    RETURNING id, ticket_nr, status, title, tenant_id, source_type, source_id
    `,
    [
      data.id,
      data.tenant_id,
      data.tenant_slug || null,
      data.created_by,
      data.updated_by || null,
      title,
      location,
      description,
      urgency,
      photo_url,
      source_type,
      source_id,
      assignee_id,
      assignee_team_id,
      assignee_team,
      due_date,
      tags,
      status,
      data.ticket_nr,
      attachments
    ]
  );

  if (!result.rows[0]) {
    throw new Error('❌ Ticket konnte nicht erstellt werden');
  }

  return result.rows[0];
}

module.exports = { create };