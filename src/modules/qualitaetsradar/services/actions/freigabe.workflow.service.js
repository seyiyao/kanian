const { massnahmen } = require('../../models');
const { createTicket } =
  require('@tasks-services/ticket/ticket.create.service');
const { isUUID } = require('@utils/type.utils');
const audit = require('@utils/audit/audit.helper');

async function freigabeWorkflow(req) {
  const pgClient = req.pgClient;

  await pgClient.query('BEGIN');

  try {
    const {
      frage_id,
      antwort,
      session_id,
      teamId,
      due_date,
      extra_beschreibung,
      urgency,
      massnahme_text
      // ❌ fachbereich bewusst entfernt
    } = req.body;

    const user = req.session.tenantUser;
    const b = user?.begehungen;

    if (!b) {
      throw new Error('❌ Kein Begehungszugriff.');
    }

    // 🔎 Defensive Normalisierung
    const cleanTeamId = String(teamId || '').trim();
    const cleanFrageId = String(frage_id || '').trim();
    const cleanSessionId = String(session_id || '').trim();
    const cleanText = String(massnahme_text || '').trim();

    // 🔐 Strikte Validierung
    if (!isUUID(cleanFrageId)) {
      throw new Error('❌ Ungültige frage_id.');
    }

    if (!isUUID(cleanSessionId)) {
      throw new Error('❌ Ungültige session_id.');
    }

    if (!cleanTeamId) {
      throw new Error('❌ Bitte ein Team auswählen.');
    }

    if (!isUUID(cleanTeamId)) {
      throw new Error('❌ Ungültige teamId.');
    }

    if (!cleanText) {
      throw new Error('❌ Maßnahmetext fehlt.');
    }

    // --------------------------------------------------
    // 🔐 SESSION + THEME (EIN QUERY = FIX)
    // --------------------------------------------------

    const sessionRes = await pgClient.query(
      `
SELECT s.pruefbereich_id, pb.theme, s.durchfuehrender_user_id
      FROM begehungen_sessions s
      JOIN begehungen_pruefbereiche pb
        ON pb.uuid = s.pruefbereich_id
      WHERE s.uuid = $1
        AND s.mandant_id = $2
      LIMIT 1
      `,
      [cleanSessionId, req.mandant_id]
    );

    if (sessionRes.rowCount === 0) {
      throw new Error('❌ Sitzung nicht gefunden.');
    }

    const pruefbereichId = sessionRes.rows[0].pruefbereich_id;
    const dbTheme = sessionRes.rows[0].theme;
    const sessionOwnerId = sessionRes.rows[0].durchfuehrender_user_id;
    // --------------------------------------------------
    // 🔐 RBAC (JETZT KORREKT POSITIONIERT)
    // --------------------------------------------------

if (b.role === 'expert') {

  if (
    !Array.isArray(b.themes) ||
    !b.themes.includes(dbTheme)
  ) {
    throw new Error(
      '❌ Du darfst nur Maßnahmen aus deinem Fach freigeben.'
    );
  }

} else if (user.system_role === 'management') {

  // 🔥 MANAGEMENT (System Role!)
  if (sessionOwnerId !== user.id) {
    throw new Error(
      '❌ Du darfst nur Maßnahmen aus deinen eigenen Begehungen freigeben.'
    );
  }

} else if (b.role !== 'qmb') {

  throw new Error('❌ Keine Berechtigung zur Freigabe.');

}

    // --------------------------------------------------
    // 🔎 Kontextinformationen
    // --------------------------------------------------

    const gleicheFrage = await pgClient.query(
      `
      SELECT
        m.uuid,
        t.ticket_nr,
        t.status
      FROM begehungen_massnahmen m
      JOIN tickets t
        ON t.id = m.ticket_id
       AND t.tenant_id = m.mandant_id
      WHERE
        m.mandant_id = $1
        AND m.frage_id = $2
        AND t.status NOT IN ('verified','closed','archived')
      LIMIT 5
      `,
      [req.mandant_id, cleanFrageId]
    );

    const gleicherBereich = await pgClient.query(
      `
      SELECT
        m.uuid,
        t.ticket_nr,
        t.status
      FROM begehungen_massnahmen m
      JOIN tickets t
        ON t.id = m.ticket_id
       AND t.tenant_id = m.mandant_id
      JOIN begehungen_sessions s
        ON s.uuid = m.session_id
      WHERE
        m.mandant_id = $1
        AND s.pruefbereich_id = $2
        AND t.status NOT IN ('verified','closed','archived')
      LIMIT 5
      `,
      [req.mandant_id, pruefbereichId]
    );

    const aehnlich = await pgClient.query(
      `
      SELECT
        m.uuid,
        m.massnahme_text,
        t.ticket_nr
      FROM begehungen_massnahmen m
      LEFT JOIN tickets t
        ON t.id = m.ticket_id
       AND t.tenant_id = m.mandant_id
      WHERE
        m.mandant_id = $1
        AND m.massnahme_text ILIKE $2
      LIMIT 5
      `,
      [req.mandant_id, `%${cleanText}%`]
    );

    // --------------------------------------------------
    // 🔒 DUPLICATE CHECK
    // --------------------------------------------------

    const duplicateCheck = await pgClient.query(
      `
      SELECT 1
      FROM begehungen_massnahmen m
      JOIN tickets t
        ON t.id = m.ticket_id
       AND t.tenant_id = m.mandant_id
      JOIN begehungen_sessions s
        ON s.uuid = m.session_id
      WHERE
        m.mandant_id = $1
        AND m.frage_id = $2
        AND s.pruefbereich_id = $3
        AND t.status NOT IN ('verified','closed','archived')
      LIMIT 1
      `,
      [
        req.mandant_id,
        cleanFrageId,
        pruefbereichId
      ]
    );

    if (duplicateCheck.rowCount > 0) {

      await audit(
        user,
        req.mandant_id,
        req.tenantSlug,
        'MASSNAHME_DUPLICATE_BLOCK',
        'Freigabe blockiert – Duplicate Maßnahme',
        {
          event_type: 'SECURITY',
          metadata: {
            frage_id: cleanFrageId,
            pruefbereich_id: pruefbereichId
          }
        },
        req.originalUrl,
        'Begehungen'
      );

      throw new Error(
        '⚠️ Für diese Frage im Prüfbereich existiert bereits eine offene Maßnahme.'
      );
    }

    // --------------------------------------------------
    // 🎫 Ticket
    // --------------------------------------------------

    const ticket = await createTicket({
      pgClient,
      tenant_id: req.mandant_id,
      tenantSlug: req.tenantSlug,
      user_id: user.id,
      validated: {
        title: `Maßnahme: ${cleanText}`,
        description: [
          antwort ? `📝 Antwort: ${antwort}` : '',
          `✅ Maßnahme: ${cleanText}`,
          extra_beschreibung || ''
        ].filter(Boolean).join('\n\n'),
        source_type: null,
        source_id: null,
        assignee_team_id: cleanTeamId,
        due_date: due_date || null,
        status: 'open',
        urgency: urgency || 'medium'
      },
      uploadedFiles: [],
      originalUrl: req.originalUrl
    });

    // --------------------------------------------------
    // 🧱 Maßnahme
    // --------------------------------------------------

    const neueMassnahme = await massnahmen.createMassnahme(
      pgClient,
      {
        mandant_id: req.mandant_id,
        session_id: cleanSessionId,
        frage_id: cleanFrageId,
        beschreibung: cleanText,
        ticket_id: ticket.id,
        user_id: user.id
      }
    );

    const linkRes = await pgClient.query(`
      UPDATE tickets
      SET source_type = 'begehung',
          source_id = $1
      WHERE id = $2
        AND tenant_id = $3
    `, [
      neueMassnahme.uuid,
      ticket.id,
      req.mandant_id
    ]);

    if (linkRes.rowCount === 0) {
      throw new Error('❌ Ticket-Verknüpfung fehlgeschlagen.');
    }

    await pgClient.query('COMMIT');

    return {
      massnahmeId: neueMassnahme.uuid,
      frage_id: cleanFrageId,
      session_id: cleanSessionId,
      kontext: {
        gleicheFrage: gleicheFrage.rows,
        gleicherBereich: gleicherBereich.rows,
        aehnlich: aehnlich.rows
      }
    };

  } catch (err) {
    await pgClient.query('ROLLBACK');
    throw err;
  }
}

module.exports = { freigabeWorkflow };